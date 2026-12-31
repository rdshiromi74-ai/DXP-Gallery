import React, { useState } from 'react';
import { ScanFace, Edit3, Check, X, ChevronLeft } from 'lucide-react';
import { attachGlassSpotlight } from '../utils/liquidTilt';

export default function PeopleView({
  people,
  media,
  scanning,
  onRenamePerson,
  onSelectMedia,
}) {
  const [activePersonId, setActivePersonId] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [nameDraft, setNameDraft] = useState('');

  const activePerson = people.find((p) => p.id === activePersonId);
  const personMedia = activePerson
    ? media.filter((m) => (m.personIds || []).includes(activePerson.id) || (activePerson.mediaIds || []).includes(m.id))
    : [];

  return (
    <div
      className="fade-in-up"
      style={{
        padding: 'calc(var(--safe-top) + 12px) 18px 24px',
        display: 'flex',
        flexDirection: 'column',
        gap: 18,
      }}
    >
      {/* Header — NO manual Scan button (100% automatic!) */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {activePerson ? (
            <button className="glass-circle-btn dark" style={{ width: 40, height: 40 }} onClick={() => setActivePersonId(null)}>
              <ChevronLeft size={18} />
            </button>
          ) : (
            <div className="glass-circle-btn dark" style={{ width: 40, height: 40 }}>
              <ScanFace size={18} color="#f4b6d4" />
            </div>
          )}
          <div>
            <div style={{ fontSize: 19, fontWeight: 800 }}>
              {activePerson ? activePerson.name : 'People'}
            </div>
            <div style={{ fontSize: 11.5, color: 'var(--text-secondary)' }}>
              {activePerson
                ? `${personMedia.length} photos in collection`
                : scanning
                ? 'Auto-detecting faces…'
                : 'Auto-grouped on device'}
            </div>
          </div>
        </div>
      </div>

      {/* Subtle Monochrome Info Panel */}
      <div
        className="mono-glass-panel"
        style={{
          padding: 14,
          display: 'flex',
          alignItems: 'center',
          gap: 12,
        }}
      >
        <div
          style={{
            width: 40,
            height: 40,
            borderRadius: 14,
            background: 'rgba(255,255,255,0.1)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <ScanFace size={20} color="#e6e2e8" />
        </div>
        <div style={{ fontSize: 12, lineHeight: 1.45, color: 'var(--text-secondary)' }}>
          Faces are automatically detected and grouped into collections whenever photos are added. No button needed.
        </div>
      </div>

      {activePerson ? (
        <div className="media-grid">
          {personMedia.map((item) => (
            <div key={item.id} className="media-card" onClick={() => onSelectMedia(item)}>
              <img src={item.src} alt={item.name} />
              <div className="media-card-overlay">
                <div style={{ fontSize: 13, fontWeight: 700 }}>{item.name}</div>
                <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>{item.dateKey}</div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="media-grid">
          {people.map((person) => {
            const count = media.filter(
              (m) => (m.personIds || []).includes(person.id) || (person.mediaIds || []).includes(m.id)
            ).length;
            const isEditing = editingId === person.id;

            return (
              <div
                key={person.id}
                className="mono-glass-panel"
                onMouseMove={attachGlassSpotlight}
                onClick={() => !isEditing && setActivePersonId(person.id)}
                style={{
                  padding: 16,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 10,
                  textAlign: 'center',
                  cursor: 'pointer',
                }}
              >
                <img
                  src={person.avatar}
                  alt={person.name}
                  style={{
                    width: 84,
                    height: 84,
                    borderRadius: '50%',
                    objectFit: 'cover',
                    border: '2px solid rgba(255,255,255,0.48)',
                    boxShadow: '0 8px 22px rgba(0,0,0,0.34)',
                  }}
                />

                {isEditing ? (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 4, width: '100%' }}>
                    <input
                      value={nameDraft}
                      onChange={(e) => setNameDraft(e.target.value)}
                      autoFocus
                      onClick={(e) => e.stopPropagation()}
                      style={{
                        flex: 1,
                        minWidth: 0,
                        borderRadius: 10,
                        border: '1px solid rgba(255,255,255,0.35)',
                        background: 'rgba(0,0,0,0.4)',
                        color: '#fff',
                        padding: '4px 8px',
                        fontSize: 12,
                      }}
                    />
                    <button
                      className="glass-circle-btn dark"
                      style={{ width: 26, height: 26 }}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (nameDraft.trim()) onRenamePerson(person.id, nameDraft.trim());
                        setEditingId(null);
                      }}
                    >
                      <Check size={12} />
                    </button>
                    <button
                      className="glass-circle-btn dark"
                      style={{ width: 26, height: 26 }}
                      onClick={(e) => {
                        e.stopPropagation();
                        setEditingId(null);
                      }}
                    >
                      <X size={12} />
                    </button>
                  </div>
                ) : (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span style={{ fontSize: 14, fontWeight: 700 }}>{person.name}</span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setNameDraft(person.name);
                        setEditingId(person.id);
                      }}
                      style={{
                        border: 'none',
                        background: 'transparent',
                        color: 'var(--text-secondary)',
                        cursor: 'pointer',
                        padding: 2,
                      }}
                    >
                      <Edit3 size={12} />
                    </button>
                  </div>
                )}

                <span
                  style={{
                    fontSize: 11,
                    color: '#eae6ec',
                    fontWeight: 600,
                    background: 'rgba(255,255,255,0.1)',
                    padding: '3px 10px',
                    borderRadius: 9999,
                  }}
                >
                  {count} {count === 1 ? 'photo' : 'photos'}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
