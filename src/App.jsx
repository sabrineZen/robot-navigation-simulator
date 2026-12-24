import React, { useState } from "react";
import HomeScreen from "./components/HomeScreen.jsx";
import LevelScreen from "./components/LevelScreen.jsx";

export default function App() {
  const [selectedLevel, setSelectedLevel] = useState(1);
  const [activeScreen, setActiveScreen] = useState("home"); // "home" | "level"
  const [playerName, setPlayerName] = useState(() => {
    try {
      return sessionStorage.getItem("playerName") || "";
    } catch {
      return "";
    }
  });

  if (activeScreen === "home") {
    return (
      <HomeScreen
        selectedLevel={selectedLevel}
        playerName={playerName}
        onPlayerNameChange={setPlayerName}
        onSelectLevel={setSelectedLevel}
        onStart={(lvl, name) => {
          if (typeof name === "string") setPlayerName(name);
          setSelectedLevel(lvl);
          setActiveScreen("level");
        }}
      />
    );
  }

  return (
    <LevelScreen
      level={selectedLevel}
      playerName={playerName}
      onBackToHome={() => setActiveScreen("home")}
    />
  );
}