
import React, { useMemo } from "react";
import "./StarIntro.css";

function Clouds() {
  return (
    <svg
      className="cloud-art"
      viewBox="0 0 1440 650"
      preserveAspectRatio="xMidYMax slice"
    >
      <defs>
        <linearGradient id="cloudColor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#c3c8d7" />
          <stop offset="35%" stopColor="#788ba7" />
          <stop offset="100%" stopColor="#263a56" />
        </linearGradient>
        <filter id="cloudTexture" x="-20%" y="-30%" width="140%" height="160%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.012 0.025"
            numOctaves="4"
            seed="8"
            result="noise"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="noise"
            scale="30"
            xChannelSelector="R"
            yChannelSelector="G"
          />
          <feGaussianBlur stdDeviation="7" />
        </filter>
      </defs>
      <g fill="url(#cloudColor)" filter="url(#cloudTexture)">
        <path d="M0 650 V390 C45 350 65 370 95 310 C135 215 225 240 245 315 C285 240 385 280 390 365 C470 315 545 380 545 455 C610 420 675 475 680 560 L720 650 Z" />
        <path d="M1440 650 V370 C1390 330 1360 365 1335 300 C1300 210 1210 235 1190 315 C1140 245 1050 285 1055 370 C980 310 910 385 920 465 C850 415 780 480 770 560 L740 650 Z" />
        <path d="M350 650 C390 580 470 570 510 620 C550 535 650 555 680 635 C740 555 850 570 880 650 Z" />
      </g>
    </svg>
  );
}

export default function StarIntro() {
  const stars = useMemo(
    () =>
      Array.from({ length: 180 }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        top: Math.random() * 90,
        delay: Math.random() * 5,
        duration: 2 + Math.random() * 4,
        size: 1 + Math.random() * 2.5,
      })),
    []
  );

  const beginJourney = () => {
    document.dispatchEvent(new Event("begin-journey"));
  };

  return (
    <main className="birthday-intro">
      <div className="night-glow" />

      <div className="star-field">
        {stars.map((star) => (
          <span
            key={star.id}
            className="tiny-star"
            style={{
              left: `${star.left}%`,
              top: `${star.top}%`,
              animationDelay: `${star.delay}s`,
              animationDuration: `${star.duration}s`,
              width: `${star.size}px`,
              height: `${star.size}px`,
            }}
          />
        ))}
      </div>

      <div className="birthday-heading">HAPPY BIRTHDAY</div>

      <svg
        className="name-art"
        viewBox="0 0 1000 300"
        role="img"
        aria-label="ROJAA"
      >
        <text
          className="name-fill"
          x="500"
          y="225"
          textAnchor="middle"
          textLength="780"
          lengthAdjust="spacingAndGlyphs"
        >
          ROJAA
        </text>
        <text
          className="name-stroke"
          x="500"
          y="225"
          textAnchor="middle"
          textLength="780"
          lengthAdjust="spacingAndGlyphs"
        >
          ROJAA
        </text>
      </svg>

      <div className="sparkle sparkle-one">✦</div>
      <div className="sparkle sparkle-two">✧</div>
      <div className="sparkle sparkle-three">✦</div>
      <div className="sparkle sparkle-four">✧</div>

      <button
        type="button"
        className="journey-button"
        onClick={beginJourney}
      >
        ENTER THE ADVENTURE <span>✧</span>
      </button>

      <Clouds />
    </main>
  );
}
