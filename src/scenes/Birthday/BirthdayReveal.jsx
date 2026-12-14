
import { useEffect, useState } from "react";
import "./BirthdayReveal.css";
import CelebrationScene from "./CelebrationScene";

const qualities = [
  "Courage", "Curiosity", "Kindness", "Patience",
  "Friendship", "Learning", "Responsibility", "Determination",
  "Confidence", "Resilience", "Discipline", "Creativity",
  "Strength", "Hope", "Gratitude", "Growth",
  "Perseverance", "Dreams",
];

export default function BirthdayReveal() {
  const [visible, setVisible] = useState(false);
  const [celebration, setCelebration] = useState(false);

  useEffect(() => {
    const revealBirthday = () => setVisible(true);

    window.addEventListener("birthday-door-open", revealBirthday);

    return () => {
      window.removeEventListener("birthday-door-open", revealBirthday);
    };
  }, []);

  if (celebration) return <CelebrationScene />;
  if (!visible) return null;

  return (
    <main className="birthday-reveal">
      <div className="reveal-content">

        <p className="reveal-eyebrow">✦ THE 19TH CHAPTER BEGINS ✦</p>

        <h1 className="reveal-main-title">
          18 Magical Keys Collected. A Beautiful New Chapter Begins! 💜
        </h1>

        <div className="reveal-divider" />

        <h2 className="reveal-greeting">Hey Chinnu...</h2>

        <p>
          Did you see that little girl collecting all those 18 magical keys?
        </p>

        <p>
          Every key represented more than just an object.It represented
          a year of growing, learning, changing, evolving and becoming the person{" "}
          <strong className="today-highlight">YOU ARE TODAY.</strong>
        </p>

        <h3 className="reveal-list-heading">
          And those 18 magical keys had their own beautiful meanings:
        </h3>

        <div className="quality-list">
          {qualities.map((quality, index) => (
            <div className="quality-item" key={quality}>
              <span className="quality-number">{index + 1}</span>
              <span className="quality-name">{quality}</span>
            </div>
          ))}
        </div>

        <div className="reveal-divider" />

        <h2 className="reveal-guess">But guess what?</h2>

        <h2 className="reveal-you-did-it">YOU DID IT TOO! 💜</h2>

        <p>
          Just like that little girl who collected all 18 magical keys,
          you too have completed your first 18 chapters of life. Each year
          brought its own lessons, challenges, laughter, dreams and
          beautiful memories.
        </p>

        <p>
          Some chapters were easy, some taught you patience, and some
          made you stronger. But through every little and big moment,
          you kept moving forward.
        </p>

        <h2 className="reveal-next-chapter">
          And now, here you are...
        </h2>

        <h2 className="reveal-welcome">
          WELCOME TO CHAPTER 19! 🎂
        </h2>

        <p className="personal-message">
          I just want to remind you how special you are to me.
          Having you in my life is one of the most beautiful things
          that has ever happened to me...
        </p>

        <button
          className="reveal-final"
          onClick={() => setCelebration(true)}
          aria-label="Open Chinnu's birthday celebration"
          style={{
            width: "100%",
            fontFamily: "Arial, sans-serif",
            cursor: "pointer",
            appearance: "none",
          }}
        >
          HAPPY 19TH BIRTHDAY, CHINNUU! 🎉💜
        </button>

        <div className="reveal-bottom-stars">✦ ✧ ✦</div>

      </div>
    </main>
  );
}
