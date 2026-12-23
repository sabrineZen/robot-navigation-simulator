import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import findShortestPath from "./utils/findShortestPath";
import "./NavigationLevel.css";

const GRID_SIZE = 60;
const CELL_COUNT = GRID_SIZE * GRID_SIZE;
const START = 0;
const GOAL = CELL_COUNT - 1;
const MOVE_INTERVAL_MS = 90;

const LEVEL_DETAILS = {
    easy: {
        eyebrow: "Niveau 1 · Recherche d’itinéraire",
        title: "Trouver un chemin valide",
        description: "Placez les obstacles fixes, puis lancez le robot vers la destination.",
        allowEditingWhileRunning: false,
        showRandomObstacles: false,
        showMetrics: false,
    },
    medium: {
        eyebrow: "Niveau 2 · Obstacles en temps réel",
        title: "S’adapter aux obstacles",
        description: "Ajoutez ou retirez des obstacles pendant le déplacement pour recalculer la route.",
        allowEditingWhileRunning: true,
        showRandomObstacles: true,
        showMetrics: false,
    },
    hard: {
        eyebrow: "Niveau 3 · Recherche optimale",
        title: "Recherche du plus court chemin",
        description: "Le chemin optimal est recalculé en temps réel dans un temps de calcul mesuré.",
        allowEditingWhileRunning: true,
        showRandomObstacles: true,
        showMetrics: true,
    },
};

function NavigationLevel({ level }) {
    const levelDetails = LEVEL_DETAILS[level];
    const [obstacles, setObstacles] = useState(() => new Set());
    const [robot, setRobot] = useState(START);
    const [isRunning, setIsRunning] = useState(false);
    const [focusedCell, setFocusedCell] = useState(START);
    const [searchStats, setSearchStats] = useState(() => {
        const result = findShortestPath(GRID_SIZE, new Set(), START, GOAL);
        return {
            result,
            totalDurationMs: result.durationMs,
            calculationCount: 1,
        };
    });
    const gridRef = useRef(null);
    const navigate = useNavigate();
    const { state } = useLocation();
    const playerName = state?.playerName?.trim() || sessionStorage.getItem("playerName")?.trim() || "Joueur";

    const result = searchStats.result;
    const averageDurationMs = searchStats.totalDurationMs / searchStats.calculationCount;
    const allowedAverageDurationMs = 60 + GRID_SIZE * Math.log(GRID_SIZE / 60);
    const pathCells = useMemo(() => new Set(result.path), [result.path]);

    const recalculatePath = useCallback((nextObstacles, nextRobot) => {
        const nextResult = findShortestPath(GRID_SIZE, nextObstacles, nextRobot, GOAL);
        setSearchStats((current) => ({
            result: nextResult,
            totalDurationMs: current.totalDurationMs + nextResult.durationMs,
            calculationCount: current.calculationCount + 1,
        }));
    }, []);

    useEffect(() => {
        if (!isRunning || result.path.length === 0) return undefined;

        const timer = window.setInterval(() => {
            if (result.path.length === 1) {
                setIsRunning(false);
                return;
            }
            const nextRobot = result.path[1];
            setRobot(nextRobot);
            recalculatePath(obstacles, nextRobot);
        }, MOVE_INTERVAL_MS);

        return () => window.clearInterval(timer);
    }, [isRunning, result, obstacles, recalculatePath]);

    function toggleObstacle(index) {
        if (
            index === START ||
            index === GOAL ||
            index === robot ||
            (isRunning && !levelDetails.allowEditingWhileRunning)
        ) return;

        const next = new Set(obstacles);
        if (next.has(index)) next.delete(index);
        else next.add(index);
        setObstacles(next);
        recalculatePath(next, robot);
    }

    function handleGridKeyDown(event) {
        const row = Math.floor(focusedCell / GRID_SIZE);
        const column = focusedCell % GRID_SIZE;
        let nextCell = focusedCell;

        if (event.key === "ArrowUp" && row > 0) nextCell -= GRID_SIZE;
        else if (event.key === "ArrowDown" && row < GRID_SIZE - 1) nextCell += GRID_SIZE;
        else if (event.key === "ArrowLeft" && column > 0) nextCell -= 1;
        else if (event.key === "ArrowRight" && column < GRID_SIZE - 1) nextCell += 1;
        else return;

        event.preventDefault();
        setFocusedCell(nextCell);
        gridRef.current
            ?.querySelector(`[data-cell-index="${nextCell}"]`)
            ?.focus();
    }

    function addRandomObstacles() {
        const next = new Set();
        const targetCount = Math.floor(CELL_COUNT * 0.07);
        while (next.size < targetCount) {
            const index = Math.floor(Math.random() * CELL_COUNT);
            if (index !== START && index !== GOAL && index !== robot) next.add(index);
        }
        setObstacles(next);
        recalculatePath(next, robot);
    }

    function clearObstacles() {
        const next = new Set();
        setObstacles(next);
        recalculatePath(next, robot);
    }

    function resetSimulation() {
        const next = new Set();
        setIsRunning(false);
        setRobot(START);
        setObstacles(next);
        recalculatePath(next, START);
    }

    const polyline = result.path
        .map((index) => `${(index % GRID_SIZE) + 0.5},${Math.floor(index / GRID_SIZE) + 0.5}`)
        .join(" ");
    const hasPath = result.path.length > 0;
    const status = robot === GOAL
        ? "Destination atteinte"
        : !hasPath
            ? "Aucun chemin disponible"
            : isRunning
                ? "Robot en déplacement"
                : "Prêt à démarrer";

    return (
        <main className="navigation-level">
            <header className="simulator-header">
                <button className="simulator-back" onClick={() => navigate("/")}>
                    ← Menu
                </button>
                <div>
                    <p className="simulator-eyebrow">{levelDetails.eyebrow}</p>
                    <h1>{levelDetails.title}</h1>
                    <p className="simulator-player">Pseudo : {playerName}</p>
                    <p className="simulator-intro">
                        {levelDetails.description}
                    </p>
                </div>
            </header>

            <div className="simulator-layout">
                <section className="board-panel" aria-label="Simulation de navigation">
                    <div className="board-heading">
                        <span>Grille {GRID_SIZE} × {GRID_SIZE}</span>
                        <span className={`status-pill${!hasPath ? " status-pill--blocked" : ""}`}>
                            <span className="status-dot" />
                            {status}
                        </span>
                    </div>

                    <div
                        className="navigation-grid"
                        role="grid"
                        aria-label={`Grille de navigation de ${GRID_SIZE} par ${GRID_SIZE} cases`}
                        onKeyDown={handleGridKeyDown}
                        ref={gridRef}
                        style={{ "--grid-size": GRID_SIZE }}
                    >
                        {result.path.length > 1 && (
                            <svg
                                className="path-overlay"
                                viewBox={`0 0 ${GRID_SIZE} ${GRID_SIZE}`}
                                preserveAspectRatio="none"
                                aria-hidden="true"
                            >
                                <polyline points={polyline} />
                            </svg>
                        )}
                        {Array.from({ length: CELL_COUNT }, (_, index) => {
                            const isObstacle = obstacles.has(index);
                            const isRobot = robot === index;
                            const isStart = START === index;
                            const isGoal = GOAL === index;
                            const cellClasses = [
                                "grid-cell",
                                pathCells.has(index) && "grid-cell--path",
                                isObstacle && "grid-cell--obstacle",
                                isRobot && "grid-cell--robot",
                                isStart && "grid-cell--start",
                                isGoal && "grid-cell--goal",
                            ].filter(Boolean).join(" ");
                            const row = Math.floor(index / GRID_SIZE);
                            const column = index % GRID_SIZE;

                            return (
                                <button
                                    key={index}
                                    type="button"
                                    role="gridcell"
                                    className={cellClasses}
                                    data-cell-index={index}
                                    tabIndex={focusedCell === index ? 0 : -1}
                                    aria-label={`Ligne ${row + 1}, colonne ${column + 1}${isObstacle ? ", obstacle" : ""}${isRobot ? ", robot" : ""}${isGoal ? ", destination" : ""}`}
                                    aria-selected={pathCells.has(index)}
                                    onFocus={() => setFocusedCell(index)}
                                    onClick={() => toggleObstacle(index)}
                                >
                                    {isRobot ? "R" : isGoal ? "D" : ""}
                                </button>
                            );
                        })}
                    </div>

                    <p className="board-hint">
                        R : robot · D : destination · Utilisez les flèches du clavier pour parcourir la grille.
                    </p>
                </section>

                <aside className="control-panel">
                    <div className="control-card">
                        <h2>Contrôles</h2>
                        <div className="control-actions">
                            <button
                                className="control-button control-button--primary"
                                onClick={() => setIsRunning(true)}
                                disabled={!hasPath || robot === GOAL || isRunning}
                            >
                                ▶ Démarrer
                            </button>
                            <button
                                className="control-button"
                                onClick={() => setIsRunning(false)}
                                disabled={!isRunning}
                            >
                                ⏸ Pause
                            </button>
                            {levelDetails.showRandomObstacles && (
                                <button className="control-button" onClick={addRandomObstacles}>
                                    ✦ Obstacles aléatoires
                                </button>
                            )}
                            <button className="control-button" onClick={clearObstacles}>
                                Effacer les obstacles
                            </button>
                            <button className="control-button control-button--quiet" onClick={resetSimulation}>
                                ↺ Réinitialiser
                            </button>
                        </div>
                    </div>

                    {levelDetails.showMetrics && <div className="control-card">
                        <h2>Mesures en direct</h2>
                        <dl className="metrics-list">
                            <div>
                                <dt>Longueur du chemin</dt>
                                <dd>{hasPath ? `${result.path.length - 1} cases` : "—"}</dd>
                            </div>
                            <div>
                                <dt>Cases explorées</dt>
                                <dd>{result.explored.toLocaleString("fr-FR")}</dd>
                            </div>
                            <div>
                                <dt>Calcul du chemin</dt>
                                <dd>{result.durationMs.toFixed(2)} ms</dd>
                            </div>
                            <div>
                                <dt>Temps moyen / limite T(60)</dt>
                                <dd>
                                    {averageDurationMs.toFixed(2)} / {allowedAverageDurationMs.toFixed(2)} ms
                                </dd>
                            </div>
                            <div>
                                <dt>Budget moyen</dt>
                                <dd className={averageDurationMs <= allowedAverageDurationMs ? "metric-status--ok" : "metric-status--over"}>
                                    {averageDurationMs <= allowedAverageDurationMs ? "Respecté" : "Dépassé"}
                                </dd>
                            </div>
                            <div>
                                <dt>Obstacles actifs</dt>
                                <dd>{obstacles.size}</dd>
                            </div>
                        </dl>
                    </div>}

                    <p className="replan-note">
                        {levelDetails.allowEditingWhileRunning
                            ? "Le chemin est recalculé dès qu’un obstacle change, même pendant le déplacement."
                            : "Les obstacles restent fixes pendant le déplacement. Mettez le robot en pause pour les modifier."}
                    </p>
                </aside>
            </div>
        </main>
    );
}

export default NavigationLevel;