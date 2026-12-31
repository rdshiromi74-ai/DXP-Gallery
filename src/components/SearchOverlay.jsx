import React, { useMemo, useState } from 'react';
import { Search, X, Play } from 'lucide-react';

export default function SearchOverlay({ media, people, onClose, onSelectMedia }) {
  const [query, setQuery] = useState('');

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return media.slice(0, 8);
    return media.filter((m) => {
      const personNames = (m.personIds || [])
        .map((id) => people.find((p) => p.id === id)?.name || '')
        .join(' ')
        .toLowerCase();
      return (
        (m.name || '').toLowerCase().includes(q) ||
        (m.dateKey || '').toLowerCase().includes(q) ||
        (m.year || '').toLowerCase().includes(q) ||
        (m.album || '').toLowerCase().includes(q) ||
        (m.type || '').toLowerCase().includes(q) ||
        (m.tags || []).join(' ').toLowerCase().includes(q) ||
        personNames.includes(q)
      );
    });
  }, [query, media, people]);

  return (
    <div
      className="sheet-overlay"
      style={{
        background: 'rgba(12, 8, 15, 0.82)',
        backdropFilter: 'blur(26px) saturate(180%)',
        WebkitBackdropFilter: 'blur(26px) saturate(180%)',
        padding: 'calc(var(--safe-top) + 12px) 18px 24px',
        gap: 16,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <div
          className="liquid-glass"
          style={{
            flex: 1,
            borderRadius: 9999,
            padding: '10px 16px',
            display: 'flex',
            alignItems: 'center',
            gap: 10,
          }}
        >
          <Search size={18} color="#f4b6d4" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search photos, videos, years, people…"
            style={{
              flex: 1,
              border: 'none',
              outline: 'none',
              background: 'transparent',
              color: '#fff',
              fontSize: 14,
              fontFamily: 'inherit',
            }}
          />
        </div>
        <button className="glass-circle-btn" onClick={onClose} aria-label="Close Search">
          <X size={18} />
        </button>
      </div>

      <div style={{ flex: 1, overflowY: 'auto' }}>
        <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 12 }}>
          {results.length} {results.length === 1 ? 'result' : 'results'}
        </div>
        <div className="media-grid">
          {results.map((item) => (
            <div
              key={item.id}
              className="media-card"
              onClick={() => {
                onSelectMedia(item);
                onClose();
              }}
            >
              {item.type === 'video' ? (
                <video src={item.src} muted playsInline />
              ) : (
                <img src={item.src} alt={item.name} />
              )}
              {item.type === 'video' && (
                <span
                  style={{
                    position: 'absolute',
                    top: 10,
                    left: 10,
                    width: 24,
                    height: 24,
                    borderRadius: '50%',
                    background: 'rgba(0,0,0,0.6)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Play size={11} fill="#fff" color="#fff" />
                </span>
              )}
              <div className="media-card-overlay">
                <div style={{ fontSize: 12.5, fontWeight: 700 }}>{item.name}</div>
                <div style={{ fontSize: 10.5, color: 'var(--text-secondary)' }}>{item.dateKey}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
