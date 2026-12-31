import React, { useRef, useState } from 'react';
import { Home, Calendar, Users, User, Search } from 'lucide-react';

const NAV_ITEMS = [
  { id: 'gallery', label: 'Gallery', icon: Home },
  { id: 'timeline', label: 'Timeline', icon: Calendar },
  { id: 'people', label: 'People', icon: Users },
  { id: 'settings', label: 'Profile', icon: User },
];

export default function LiquidNavbar({ activeTab, onChangeTab, onSearchClick }) {
  const trackRef = useRef(null);
  const [dragging, setDragging] = useState(false);
  const [dragPos, setDragPos] = useState(null); // 0..3 continuous index
  const [stretch, setStretch] = useState(1);
  const [rippleKey, setRippleKey] = useState(0);

  const activeIdx = Math.max(0, NAV_ITEMS.findIndex((n) => n.id === activeTab));
  const currentPos = dragPos !== null ? dragPos : activeIdx;

  const getPosFromClientX = (clientX) => {
    const rect = trackRef.current?.getBoundingClientRect();
    if (!rect) return activeIdx;
    const innerWidth = rect.width - 12;
    const rel = (clientX - rect.left - 6) / innerWidth;
    const idx = Math.max(0, Math.min(NAV_ITEMS.length - 1, rel * NAV_ITEMS.length - 0.5));
    return idx;
  };

  const handlePointerDown = (e) => {
    setDragging(true);
    const nextPos = getPosFromClientX(e.clientX);
    setDragPos(nextPos);
    setStretch(1.16);
    setRippleKey((k) => k + 1);
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const handlePointerMove = (e) => {
    if (!dragging) return;
    const nextPos = getPosFromClientX(e.clientX);
    const velocity = Math.abs(nextPos - (dragPos ?? activeIdx));
    setStretch(Math.min(1.28, 1.08 + velocity * 0.45));
    setDragPos(nextPos);
  };

  const handlePointerUp = (e) => {
    if (!dragging) return;
    const finalIdx = Math.round(getPosFromClientX(e.clientX));
    setDragging(false);
    setDragPos(null);
    setStretch(1);
    const target = NAV_ITEMS[finalIdx];
    if (target && target.id !== activeTab) {
      onChangeTab(target.id);
    }
  };

  const handleTabTap = (id) => {
    if (id !== activeTab) {
      setStretch(1.22);
      setRippleKey((k) => k + 1);
      onChangeTab(id);
      setTimeout(() => setStretch(1), 220);
    }
  };

  return (
    <>
      {/* SVG Liquid Refraction Filter (real water meniscus distortion) */}
      <svg
        width="0"
        height="0"
        style={{ position: 'absolute', pointerEvents: 'none' }}
        aria-hidden="true"
      >
        <defs>
          <filter id="dxp-liquid-refract" x="-10%" y="-10%" width="120%" height="120%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.014 0.032"
              numOctaves="2"
              seed="3"
              result="noise"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="noise"
              scale="6"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>

      <nav className="bottom-nav-dock" aria-label="Primary Navigation">
        <div
          ref={trackRef}
          className="liquid-nav-pill water-nav"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
        >
          {/* Animated refractive water droplet indicator */}
          <div
            className="water-droplet-lens"
            style={{
              transform: `translate3d(${currentPos * 100}%, 0, 0) scaleX(${stretch}) scaleY(${
                stretch > 1.05 ? 0.94 : 1
              })`,
              transition: dragging
                ? 'transform 0.08s linear'
                : 'transform 0.52s cubic-bezier(0.22, 1.38, 0.36, 1)',
            }}
          >
            <span key={rippleKey} className="droplet-ripple" />
            <span className="droplet-glint" />
          </div>

          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`nav-item-btn ${active ? 'active' : ''}`}
                onClick={(e) => {
                  e.stopPropagation();
                  handleTabTap(item.id);
                }}
                aria-label={item.label}
              >
                <Icon size={21} strokeWidth={active ? 2.35 : 1.85} />
              </button>
            );
          })}
        </div>

        <button
          type="button"
          className="nav-search-orb"
          onClick={onSearchClick}
          aria-label="Search Gallery"
        >
          <Search size={21} strokeWidth={2.1} />
        </button>
      </nav>
    </>
  );
}
