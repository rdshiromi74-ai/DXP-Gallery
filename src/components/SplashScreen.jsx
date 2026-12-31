import React, { useEffect, useState } from 'react';

export default function SplashScreen({ onDone }) {
  const [phase, setPhase] = useState('enter'); // 'enter' | 'focus' | 'exit'

  useEffect(() => {
    const t1 = setTimeout(() => setPhase('focus'), 120);
    const t2 = setTimeout(() => setPhase('exit'), 1320);
    const t3 = setTimeout(() => onDone?.(), 1820);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [onDone]);

  return (
    <div className={`modern-splash ${phase}`}>
      {/* Flowing Liquid Aurora Waves */}
      <div className="aurora-blob blob-a" />
      <div className="aurora-blob blob-b" />
      <div className="aurora-blob blob-c" />

      {/* Optical Refraction Micro-Droplets */}
      <div className="splash-droplet d1" />
      <div className="splash-droplet d2" />
      <div className="splash-droplet d3" />

      {/* Center Minimalist Wordmark with Optical Focus Pull */}
      <div className="splash-core">
        <div className="splash-prism-pill">
          <span className="splash-wordmark">DXP</span>
        </div>
        <div className="splash-meta">
          <span className="splash-dot" />
          <span>Ashen Fernando</span>
        </div>
      </div>
    </div>
  );
}
