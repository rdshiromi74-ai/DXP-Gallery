import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Plus, Check, Image as ImageIcon, Play, Rocket, Layers } from 'lucide-react';
import { attachGlassSpotlight } from '../utils/liquidTilt';
import { formatDateLabel, formatBytes } from '../utils/mediaStore';

export default function TimelineView({ media, onSelectMedia, onImportClick }) {
  const years = useMemo(() => {
    const set = new Set(media.map((m) => m.year || new Date(m.createdAt).getFullYear().toString()));
    return Array.from(set).sort((a, b) => Number(b) - Number(a));
  }, [media]);

  const [selectedYear, setSelectedYear] = useState(years[0] || new Date().getFullYear().toString());
  const [selectedDateKey, setSelectedDateKey] = useState(null);

  const yearMedia = useMemo(() => media.filter((m) => (m.year || '') === selectedYear), [media, selectedYear]);

  const groupedByDate = useMemo(() => {
    const map = {};
    for (const item of yearMedia) {
      const key = item.dateKey || 'Unknown';
      if (!map[key]) map[key] = [];
      map[key].push(item);
    }
    return Object.entries(map).sort((a, b) => b[0].localeCompare(a[0]));
  }, [yearMedia]);

  const visibleGroups = selectedDateKey
    ? groupedByDate.filter(([k]) => k === selectedDateKey)
    : groupedByDate;

  const yearIdx = years.indexOf(selectedYear);

  const ringDays = groupedByDate.slice(0, 7).map(([key, items]) => {
    const d = new Date(`${key}T12:00:00`);
    const weekday = Number.isNaN(d.getTime()) ? 'DAY' : d.toLocaleDateString('en-US', { weekday: 'short' });
    const dayNum = Number.isNaN(d.getTime()) ? key.slice(-2) : d.getDate();
    const pct = Math.min(100, (items.length / Math.max(1, yearMedia.length)) * 100 * 2.2);
    return { key, weekday, dayNum, count: items.length, pct };
  });

  return (
    <div
      className="fade-in-up"
      style={{
        padding: 'calc(var(--safe-top) + 10px) 18px 28px',
        display: 'flex',
        flexDirection: 'column',
        gap: 18,
      }}
    >
      {/* Top Bar (Exact Screen 3 Clone) */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div className="glass-circle-btn dark">
          <ChevronLeft size={19} />
        </div>
        <button className="glass-circle-btn dark" onClick={onImportClick} aria-label="Import">
          <Plus size={19} />
        </button>
      </div>

      {/* Centered Year Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 18 }}>
        <button
          onClick={() => {
            setSelectedDateKey(null);
            setSelectedYear(years[Math.min(years.length - 1, yearIdx + 1)]);
          }}
          disabled={yearIdx >= years.length - 1}
          style={{
            border: 'none',
            background: 'transparent',
            color: '#fff',
            opacity: yearIdx < years.length - 1 ? 0.9 : 0.25,
            cursor: 'pointer',
          }}
        >
          <ChevronLeft size={20} />
        </button>

        <div style={{ fontSize: 23, fontWeight: 700, letterSpacing: '-0.02em' }}>
          {selectedYear}{' '}
          <span style={{ color: 'var(--text-muted)', fontWeight: 500, fontSize: 19 }}>
            1–{yearMedia.length}
          </span>
        </div>

        <button
          onClick={() => {
            setSelectedDateKey(null);
            setSelectedYear(years[Math.max(0, yearIdx - 1)]);
          }}
          disabled={yearIdx <= 0}
          style={{
            border: 'none',
            background: 'transparent',
            color: '#fff',
            opacity: yearIdx > 0 ? 0.9 : 0.25,
            cursor: 'pointer',
          }}
        >
          <ChevronRight size={20} />
        </button>
      </div>

      {/* 7-Day Ring Strip with Yellow Active Progress Arc (Screen 3 Clone) */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 6,
          overflowX: 'auto',
          padding: '2px 0',
        }}
      >
        {ringDays.map((d, idx) => {
          const active = selectedDateKey === d.key || (!selectedDateKey && idx === 0);
          const r = 19;
          const circ = 2 * Math.PI * r;
          const dashOffset = circ * (1 - d.pct / 100);
          return (
            <button
              key={d.key}
              onClick={() => setSelectedDateKey(selectedDateKey === d.key ? null : d.key)}
              style={{
                border: 'none',
                background: 'transparent',
                color: active ? '#ffffff' : 'var(--text-muted)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 7,
                cursor: 'pointer',
                minWidth: 46,
              }}
            >
              <span style={{ fontSize: 11, fontWeight: 600 }}>{d.weekday}</span>
              <div style={{ position: 'relative', width: 44, height: 44 }}>
                <svg width="44" height="44" style={{ transform: 'rotate(-90deg)' }}>
                  <circle
                    cx="22"
                    cy="22"
                    r={r}
                    fill={active ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.03)'}
                    stroke="rgba(255,255,255,0.16)"
                    strokeWidth="2.5"
                  />
                  {active && (
                    <circle
                      cx="22"
                      cy="22"
                      r={r}
                      fill="none"
                      stroke="#f6db6b"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeDasharray={circ}
                      strokeDashoffset={dashOffset}
                    />
                  )}
                </svg>
                <span
                  style={{
                    position: 'absolute',
                    inset: 0,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 11,
                    fontWeight: 700,
                  }}
                >
                  {d.dayNum}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Section Subtitle */}
      <div style={{ textAlign: 'center', fontSize: 13 }}>
        <span style={{ fontWeight: 700, color: '#fff' }}>Timeline</span>{' '}
        <span style={{ color: 'var(--text-muted)' }}>
          {selectedDateKey ? formatDateLabel(selectedDateKey) : `Year ${selectedYear}`}
        </span>
      </div>

      {/* Stacked Gradient Glass Cards (EXACT Screen 3 Clone) */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {visibleGroups.map(([dateKey, items], idx) => {
          const totalSize = items.reduce((s, x) => s + (x.size || 0), 0);
          const pct = Math.min(100, Math.round((items.length / Math.max(1, yearMedia.length)) * 100));
          const cardBg =
            idx === 0
              ? 'linear-gradient(135deg, rgba(164, 82, 146, 0.72) 0%, rgba(196, 108, 168, 0.42) 100%)'
              : idx === 1
              ? 'linear-gradient(135deg, rgba(126, 86, 86, 0.46) 0%, rgba(46, 30, 38, 0.56) 100%)'
              : 'rgba(255, 255, 255, 0.045)';

          return (
            <div
              key={dateKey}
              className="liquid-glass"
              onMouseMove={attachGlassSpotlight}
              style={{
                borderRadius: 24,
                padding: 15,
                background: cardBg,
                border: '1px solid rgba(255, 255, 255, 0.18)',
                display: 'flex',
                flexDirection: 'column',
                gap: 12,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 11 }}>
                  <div
                    style={{
                      width: 38,
                      height: 38,
                      borderRadius: '50%',
                      background: idx === 0 ? '#ffffff' : 'rgba(255,255,255,0.08)',
                      border: idx === 0 ? 'none' : '1px solid rgba(255,255,255,0.2)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    {idx === 0 ? (
                      <Rocket size={17} color="#181218" />
                    ) : (
                      <Layers size={16} color="rgba(255,255,255,0.8)" />
                    )}
                  </div>
                  <div>
                    <div style={{ fontSize: 14.5, fontWeight: 700 }}>{formatDateLabel(dateKey)}</div>
                    <div style={{ fontSize: 11.5, color: 'rgba(255,255,255,0.72)' }}>
                      {formatBytes(totalSize)}
                    </div>
                  </div>
                </div>

                <div style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 12.5, fontWeight: 700 }}>
                  <span
                    style={{
                      width: 18,
                      height: 18,
                      borderRadius: '50%',
                      background: '#ffffff',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Check size={11} color="#1a1219" strokeWidth={3} />
                  </span>
                  {pct}%
                </div>
              </div>

              {/* Thumbnail Strip */}
              <div style={{ display: 'flex', gap: 8, overflowX: 'auto' }}>
                {items.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => onSelectMedia(item)}
                    style={{
                      position: 'relative',
                      width: 72,
                      height: 86,
                      borderRadius: 14,
                      overflow: 'hidden',
                      flexShrink: 0,
                      border: '1px solid rgba(255,255,255,0.22)',
                      cursor: 'pointer',
                    }}
                  >
                    {item.type === 'video' ? (
                      <>
                        <video src={item.src} muted playsInline style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        <span
                          style={{
                            position: 'absolute',
                            right: 5,
                            bottom: 5,
                            width: 20,
                            height: 20,
                            borderRadius: '50%',
                            background: 'rgba(0,0,0,0.65)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                        >
                          <Play size={9} fill="#fff" color="#fff" />
                        </span>
                      </>
                    ) : (
                      <img src={item.src} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    )}
                  </div>
                ))}
              </div>

              {/* Bottom Metadata Row */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 11.5 }}>
                <span
                  style={{
                    padding: '4px 10px',
                    borderRadius: 9999,
                    background: 'rgba(17,15,19,0.52)',
                    border: '1px solid rgba(255,255,255,0.12)',
                    fontWeight: 600,
                  }}
                >
                  {selectedYear}
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 2, fontWeight: 600, color: 'rgba(255,255,255,0.9)' }}>
                  {items.length} {items.length === 1 ? 'item' : 'items'} <ChevronRight size={14} />
                </span>
              </div>
            </div>
          );
        })}

        {visibleGroups.length === 0 && (
          <div className="mono-glass-panel" style={{ padding: 28, textAlign: 'center' }}>
            <ImageIcon size={28} color="#9e98a2" style={{ marginBottom: 8 }} />
            <div style={{ fontSize: 13.5, color: 'var(--text-secondary)' }}>No media in this category.</div>
          </div>
        )}
      </div>
    </div>
  );
}
