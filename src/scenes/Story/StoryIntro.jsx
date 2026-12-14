
import React from "react";
import "./StoryIntro.css";

export default function StoryIntro() {
  const startAdventure = () => {
    window.dispatchEvent(new Event("start-adventure"));
  };

  return (
    <main className="story-intro">
      <div className="story-atmosphere" />

      <div className="story-content">
        <p className="story-eyebrow">Hiiii CHINNUUU! ✨</p>

        <h1>
          Some birthdays deserve
          <br />
          more than just a wish...
        </h1>

        <p className="story-description">
          They deserve an unforgettable
          <br />
          <strong>ADVENTURE...</strong>
        </p>

        <p className="story-next">
          YOUR MISSION: SAVE THE LITTLE GIRL!
          <br />
          DODGE, JUMP AND HELP HER ESCAPE THE FOREST. 🌲
        </p>

        <button
          onClick={startAdventure}
          style={{
            marginTop: "32px",
            padding: "15px 38px",
            border: "1px solid rgba(255, 220, 150, 0.8)",
            borderRadius: "40px",
            background: "linear-gradient(135deg, #d6a64b, #8c5a20)",
            color: "#fff8e8",
            fontSize: "14px",
            fontWeight: "700",
            letterSpacing: "3px",
            cursor: "pointer",
            boxShadow: "0 0 25px rgba(225, 170, 75, 0.35)",
            transition: "all 0.3s ease"
          }}
        >
          ENTER THE ADVENTURE ✦
        </button>
      </div>
    </main>
  );
}
