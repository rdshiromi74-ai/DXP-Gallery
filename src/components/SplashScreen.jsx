import React, { useEffect, useState } from 'react';

export default function SplashScreen({ onDone }) {
  const [progress, setProgress] = useState(0);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const start = performance.now();
    const duration = 1850;
    let rafId;

    const tick = (now) => {
      const pct = Math.min(100, ((now - start) / duration) * 100);
      setProgress(pct);
      if (pct < 100) {
        rafId = requestAnimationFrame(tick);
      } else {
        setExiting(true);
        setTimeout(() => onDone?.(), 620);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [onDone]);

  const radius = 68;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - progress / 100);

  return (
    <div className={`splash-overlay ${exiting ? 'exit' : ''}`}>
      <div className="ambient-layer">
        <div className="ambient-orb orb-1" />
        <div className="ambient-orb orb-2" />
      </div>

      <div className="splash-orb-ring">
        <svg className="ring-svg" viewBox="0 0 150 150">
          <circle
            cx="75"
            cy="75"
            r={radius}
            fill="none"
            stroke="rgba(255, 232, 246, 0.14)"
            strokeWidth="3.5"
          />
          <circle
            cx="75"
            cy="75"
            r={radius}
            fill="none"
            stroke="url(#dxpGrad)"
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
          />
          <defs>
            <linearGradient id="dxpGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="50%" stopColor="#f4b6d4" />
              <stop offset="100%" stopColor="#e38ec0" />
            </linearGradient>
          </defs>
        </svg>

        <div className="splash-logo-glass">
          <span className="splash-brand">DXP</span>
        </div>
      </div>

      <div className="splash-sub">Liquid Glass Gallery</div>
      <div className="splash-owner">Ashen Fernando</div>

      <div className="splash-bar-track">
        <div className="splash-bar-fill" style={{ width: `${progress}%` }} />
      </div>
    </div>
  );
}
