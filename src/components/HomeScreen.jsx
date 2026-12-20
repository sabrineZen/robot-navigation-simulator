import React, { useEffect, useRef, useState } from "react";

const LEVELS = [
  {
    id: 1,
    tag: "LVL 01",
    difficulty: "Facile",
    title: "Obstacles fixes",
    description: "Trouver un chemin valide entre départ et arrivée.",
    accent: "#38bdf8",
    pattern: [
      [1, 0, 0, 0, 0],
      [1, 1, 0, 1, 0],
      [0, 0, 0, 1, 0],
      [0, 1, 1, 1, 0],
      [0, 0, 0, 0, 2],
    ],
  },
  {
    id: 2,
    tag: "LVL 02",
    difficulty: "Moyen",
    title: "Obstacles dynamiques",
    description: "Recalcul en temps réel quand le trajet est coupé.",
    accent: "#f59e0b",
    pattern: [
      [1, 0, 1, 0, 0],
      [0, 0, 1, 0, 1],
      [0, 1, 0, 0, 0],
      [0, 0, 0, 1, 0],
      [1, 0, 0, 0, 2],
    ],
  },
  {
    id: 3,
    tag: "LVL 03",
    difficulty: "Difficile",
    title: "Optimisation & temps",
    description: "Plus court chemin avec sélection dynamique sous contrainte.",
    accent: "#34d399",
    pattern: [
      [1, 0, 1, 0, 0],
      [0, 1, 1, 1, 0],
      [0, 0, 0, 1, 0],
      [1, 1, 0, 0, 0],
      [0, 0, 1, 0, 2],
    ],
  },
];

function MiniGridPreview({ pattern, accent, active }) {
  const [pulse, setPulse] = useState(0);

  useEffect(() => {
    if (!active) return;
    const id = setInterval(() => setPulse((p) => (p + 1) % 5), 420);
    return () => clearInterval(id);
  }, [active]);

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(5, 1fr)",
        gap: "3px",
        padding: "8px",
        borderRadius: "10px",
        background: "rgba(2, 6, 23, 0.7)",
        border: "1px solid rgba(148, 163, 184, 0.16)",
        width: "84px",
        height: "84px",
      }}
    >
      {pattern.flatMap((row, r) =>
        row.map((cell, c) => {
          const isRobot = cell === 1;
          const isGoal = cell === 2;
          const isWave = active && !isRobot && !isGoal && (r + c) % 5 === pulse;

          let bg = "rgba(30, 41, 59, 0.55)";
          if (isRobot) bg = accent;
          else if (isGoal) bg = "#f472b6";
          else if (isWave) bg = "rgba(248, 250, 252, 0.35)";

          return (
            <span
              key={`${r}-${c}`}
              style={{
                borderRadius: "2px",
                background: bg,
                transition: "background 0.25s ease",
              }}
            />
          );
        })
      )}
    </div>
  );
}

export default function HomeScreen({ selectedLevel = 1, onSelectLevel, onStart }) {
  const [hoveredId, setHoveredId] = useState(null);
  const safeLevel = LEVELS.some((l) => l.id === selectedLevel) ? selectedLevel : 1;
  const current = LEVELS.find((l) => l.id === safeLevel) || LEVELS[0];

  const levelRef = useRef(safeLevel);
  const selectRef = useRef(onSelectLevel);
  const startRef = useRef(onStart);
  levelRef.current = safeLevel;
  selectRef.current = onSelectLevel;
  startRef.current = onStart;

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.repeat) return;
      const tag = e.target?.tagName;

      if (e.key === "Enter" && tag !== "BUTTON") {
        startRef.current?.(levelRef.current);
      } else if (e.key === "ArrowRight") {
        const next = levelRef.current === 3 ? 1 : levelRef.current + 1;
        selectRef.current?.(next);
      } else if (e.key === "ArrowLeft") {
        const prev = levelRef.current === 1 ? 3 : levelRef.current - 1;
        selectRef.current?.(prev);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <div
      style={{
        minHeight: "100vh",
        background: `radial-gradient(circle at 50% 0%, ${current.accent}22 0%, #0f172a 38%, #020617 78%)`,
        color: "#f8fafc",
        fontFamily: "system-ui, -apple-system, sans-serif",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "32px 20px",
        gap: "28px",
        transition: "background 0.35s ease",
      }}
    >
      <div style={{ textAlign: "center", maxWidth: "680px" }}>
        <h1 style={{ margin: 0, fontSize: "2.1rem", letterSpacing: "-0.02em" }}>
          Navigation Intelligente d’un Robot
        </h1>
        <p style={{ margin: "10px 0 0", color: "#94a3b8", fontSize: "0.98rem" }}>
          Choisis ton niveau puis clique sur <strong>Commencer</strong> pour lancer le jeu.
        </p>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
          gap: "18px",
          width: "100%",
          maxWidth: "920px",
        }}
      >
        {LEVELS.map((lvl) => {
          const active = safeLevel === lvl.id;
          const hovered = hoveredId === lvl.id;

          return (
            <button
              key={lvl.id}
              type="button"
              onClick={() => onSelectLevel?.(lvl.id)}
              onMouseEnter={() => setHoveredId(lvl.id)}
              onMouseLeave={() => setHoveredId(null)}
              style={{
                textAlign: "left",
                padding: "20px",
                borderRadius: "16px",
                cursor: "pointer",
                background: active
                  ? `linear-gradient(160deg, ${lvl.accent}24, rgba(15, 23, 42, 0.96))`
                  : "rgba(15, 23, 42, 0.78)",
                border: active ? `2px solid ${lvl.accent}` : "1px solid #1e293b",
                color: "#f8fafc",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                gap: "16px",
                transform: hovered ? "translateY(-4px)" : "translateY(0)",
                transition: "all 0.18s ease",
                boxShadow: active ? `0 14px 32px ${lvl.accent}2e` : "none",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", gap: "12px" }}>
                <div>
                  <div style={{ fontSize: "0.8rem", fontWeight: 700, color: lvl.accent }}>
                    {lvl.tag} • {lvl.difficulty}
                  </div>
                  <h2 style={{ margin: "6px 0 6px", fontSize: "1.15rem" }}>{lvl.title}</h2>
                  <p style={{ margin: 0, fontSize: "0.88rem", color: "#94a3b8", lineHeight: 1.45 }}>
                    {lvl.description}
                  </p>
                </div>
                <MiniGridPreview pattern={lvl.pattern} accent={lvl.accent} active={active || hovered} />
              </div>

              <div
                style={{
                  fontSize: "0.84rem",
                  fontWeight: 600,
                  color: active ? lvl.accent : "#64748b",
                }}
              >
                {active ? "✓ Niveau actif" : "Cliquer pour sélectionner"}
              </div>
            </button>
          );
        })}
      </div>

      <button
        type="button"
        onClick={() => onStart?.(safeLevel)}
        style={{
          padding: "14px 34px",
          borderRadius: "12px",
          border: "none",
          background: `linear-gradient(90deg, ${current.accent}, #38bdf8)`,
          color: "#020617",
          fontSize: "1.05rem",
          fontWeight: 800,
          cursor: "pointer",
          boxShadow: `0 12px 28px ${current.accent}44`,
        }}
      >
        Commencer le Niveau {safeLevel} →
      </button>
    </div>
  );
}