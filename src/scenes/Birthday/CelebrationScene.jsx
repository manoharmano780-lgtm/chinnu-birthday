
import { useEffect, useState } from "react";
import "./CelebrationScene.css";

const photos = [
  "/images/birthday/chinnu-01.jpg",
  "/images/birthday/chinnu-02.jpg",
  "/images/birthday/chinnu-03.jpg",
  "/images/birthday/chinnu-04.jpg",
  "/images/birthday/chinnu-05.jpg",
  "/images/birthday/chinnu-06.jpg",
];

const captions = [
  "A little moment to remember ♡",
  "Your beautiful smile ✨",
  "A memory worth keeping 🌷",
  "Simply being you 💗",
  "A little piece of happiness",
  "Forever a lovely memory ♡",
];

function PhotoFrame({ src, index }) {
  const [failed, setFailed] = useState(false);

  return (
    <figure className={`memory-photo memory-photo-${index + 1}`}>
      <span className="photo-tape" />

      {!failed ? (
        <img
          src={src}
          alt={`Chinnu's birthday memory ${index + 1}`}
          onError={() => setFailed(true)}
        />
      ) : (
        <div className="photo-placeholder">
          <span>♡</span>
          <small>Add Chinnu's photo</small>
        </div>
      )}

      <figcaption>{captions[index]}</figcaption>
      <span className="photo-sparkle">✦</span>
    </figure>
  );
}

export default function CelebrationScene() {
  const [opened, setOpened] = useState(false);
  const [opening, setOpening] = useState(false);

  useEffect(() => {
    if (!opening) return;

    const timer = setTimeout(() => {
      setOpened(true);
      setOpening(false);
    }, 1200);

    return () => clearTimeout(timer);
  }, [opening]);

  return (
    <main className="celebration-scene">
      <div className="celebration-confetti" />

      {!opened ? (
        <section className={`celebration-welcome ${opening ? "envelope-opening" : ""}`}>
          <div className="birthday-bunting">
            <span>🎀</span><span>🎉</span><span>🎀</span>
            <span>🎈</span><span>🎀</span><span>🎉</span>
          </div>

          <p className="celebration-script">
            Look who's having a birthday...
          </p>

          <h1>
            Happy Birthday,
            <span> Chinnu ✨</span>
          </h1>

          <div className="birthday-date">
            A DAY MADE JUST FOR YOU ♡
          </div>

          <p className="welcome-caption">
            A tiny birthday surprise, made just for you.
          </p>

          <div className="envelope-area">
            <div className="envelope">
              <div className="envelope-paper">
                <span>For someone special...</span>
                <strong>A little something for you ♡</strong>
              </div>

              <div className="envelope-flap" />
              <div className="envelope-front" />
              <div className="envelope-bow">🎀</div>
              <div className="envelope-flower flower-one">🌸</div>
              <div className="envelope-flower flower-two">🌷</div>
              <div className="envelope-seal">♡</div>
            </div>
          </div>

          <button
            className="surprise-button"
            onClick={() => setOpening(true)}
            disabled={opening}
          >
            {opening ? "Opening your surprise... ✨" : "♡ Open your surprise ✨"}
          </button>

          <div className="welcome-teddy">
            <span>🎈</span>
            <span>🧸</span>
            <span>🎈</span>
          </div>
        </section>
      ) : (
        <section className="birthday-memory-page scrapbook-enter">
          <header className="memory-banner">
            <div className="banner-decoration">✿ ✧ 🎀 ✧ ✿</div>
            <p className="celebration-script">
              Look who's having a birthday...
            </p>
            <h1>Happy Birthday, Chinnu!</h1>
            <p className="banner-subtitle">
              A day as lovely and special as you are 💗
            </p>
            <div className="banner-decoration">
              🌷 ✨ 🎂 ✨ 🌷
            </div>
          </header>

          <div className="memory-intro">
            <span className="scrapbook-label">A LITTLE MEMORY BOOK</span>
            <h2>A little collection of beautiful memories...</h2>
            <p>
              Every picture holds a moment, every moment holds a memory,
              and every memory is a little reason to smile. ♡
            </p>
          </div>

          <div className="memory-gallery">
            {photos.map((photo, index) => (
              <PhotoFrame key={photo} src={photo} index={index} />
            ))}
          </div>

          <div className="memory-quote">
            <span>“</span>
            <p>
              Some people make ordinary days feel special.
              You are one of those people. 💗
            </p>
            <span>”</span>
          </div>

          <div className="teddy-celebration">
            <div className="teddy-heading">
              A little birthday friend came to celebrate! 
            </div>

            <div className="teddy-scene">
              <div className="teddy-string string-left" />
              <div className="teddy-string string-middle" />
              <div className="teddy-string string-right" />

              <div className="teddy-balloons">
                <span className="balloon balloon-pink">🎈</span>
                <span className="balloon balloon-purple">🎈</span>
                <span className="balloon balloon-yellow">🎈</span>
              </div>

              <div className="teddy-character">🧸</div>
              <div className="teddy-gifts">
                <span>🎁</span>
                <span>🎀</span>
                <span>🎁</span>
              </div>
            </div>

            <p className="teddy-caption">
              Sending you the biggest birthday hugs! ♡
            </p>
          </div>

          <div className="heartfelt-card">
            <div className="card-flower">🌷</div>
            <p className="celebration-script">
              A little note for you...
            </p>

            <h2>You deserve all the happiness in the world! 💕</h2>

            <p>
              I hope your days are filled with laughter, your heart with
              peace, your dreams with possibilities and your life with
              countless beautiful moments.
            </p>

            <p>
              Keep smiling, keep shining and never stop being the wonderful
              person you are. You deserve every bit of love and happiness
              coming your way.
            </p>

            <div className="heart-divider">♡ ✧ ♡ ✧ ♡</div>

            <h2 className="final-birthday-wish">
              HAPPY BIRTHDAY, CHINNU! 🎂💗
            </h2>

            <p className="forever-note">
              Made with lots of love, just for you ♡
            </p>
          </div>

          <footer className="celebration-footer">
            ✧ A beautiful day for a beautiful soul ✧
          </footer>
        </section>
      )}
    </main>
  );
}
