import React, { useMemo, useState } from 'react';
import {
  Plus,
  Heart,
  Play,
  Star,
  ChevronRight,
  Clock,
  FolderHeart,
  RotateCcw,
  Trash2,
  Wand2,
  Image as ImageIcon,
} from 'lucide-react';
import { attachGlassSpotlight } from '../utils/liquidTilt';
import { getDaysLeftInTrash } from '../utils/mediaStore';

const FOLDER_GRADIENTS = [
  'linear-gradient(135deg, rgba(244, 152, 202, 0.72) 0%, rgba(164, 72, 168, 0.62) 100%)',
  'linear-gradient(135deg, rgba(255, 198, 156, 0.72) 0%, rgba(214, 96, 152, 0.62) 100%)',
  'linear-gradient(135deg, rgba(166, 146, 255, 0.68) 0%, rgba(226, 118, 186, 0.62) 100%)',
  'linear-gradient(135deg, rgba(118, 214, 240, 0.62) 0%, rgba(154, 108, 218, 0.62) 100%)',
];

export default function GalleryView({
  media,
  trashMedia,
  people,
  initialFilter = 'all',
  onSelectMedia,
  onImportClick,
  onToggleFavorite,
  onRestoreFromTrash,
  onDeleteForever,
  onEmptyTrash,
}) {
  const [segment, setSegment] = useState('media'); // 'media' | 'albums'
  const [filter, setFilter] = useState(initialFilter); // 'all' | 'photos' | 'videos' | 'favorites' | 'trash'
  const [selectedAlbum, setSelectedAlbum] = useState(null);

  const counts = useMemo(
    () => ({
      all: media.length,
      photos: media.filter((m) => m.type === 'image').length,
      videos: media.filter((m) => m.type === 'video').length,
      favorites: media.filter((m) => m.favorite).length,
      trash: trashMedia.length,
    }),
    [media, trashMedia]
  );

  const filteredMedia = useMemo(() => {
    let list = media;
    if (selectedAlbum) list = list.filter((m) => (m.album || 'Imports') === selectedAlbum);
    if (filter === 'photos') return list.filter((m) => m.type === 'image');
    if (filter === 'videos') return list.filter((m) => m.type === 'video');
    if (filter === 'favorites') return list.filter((m) => m.favorite);
    return list;
  }, [media, filter, selectedAlbum]);

  const albums = useMemo(() => {
    const map = {};
    for (const item of media) {
      const key = item.album || 'Imports';
      if (!map[key]) map[key] = [];
      map[key].push(item);
    }
    return Object.entries(map).map(([name, items], idx) => ({
      name,
      count: items.length,
      cover: items[0],
      grad: FOLDER_GRADIENTS[idx % FOLDER_GRADIENTS.length],
    }));
  }, [media]);

  const heroItem = media.find((m) => m.favorite) || media[0];
  const secondaryItem = media.find((m) => m.id !== heroItem?.id) || media[1];

  return (
    <div className="fade-in-up" style={{ display: 'flex', flexDirection: 'column' }}>
      {/* ====== TOP BLUSH-MAUVE HEADER ZONE (100% Clone of Screen 2) ====== */}
      <div className="gallery-top-blush">
        {/* Top Row: Avatar Left + Circular Import Right */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 14,
            position: 'relative',
            zIndex: 2,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #f6d4e4 0%, #9c6282 100%)',
                border: '2px solid rgba(255, 255, 255, 0.72)',
                boxShadow: '0 6px 18px rgba(0, 0, 0, 0.25)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 800,
                fontSize: 15,
                color: '#1b0d19',
              }}
            >
              AF
            </div>
            <div>
              <div style={{ fontSize: 15, fontWeight: 800, letterSpacing: '-0.02em', lineHeight: 1.15 }}>
                DXP
              </div>
              <div style={{ fontSize: 11, color: 'rgba(255,248,252,0.82)', fontWeight: 500 }}>
                Ashen Fernando
              </div>
            </div>
          </div>

          <button className="glass-circle-btn" onClick={onImportClick} aria-label="Import Media">
            <Plus size={20} />
          </button>
        </div>

        {/* Centered Segmented Pill Switcher */}
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 18, position: 'relative', zIndex: 2 }}>
          <div className="segmented-pill">
            <div
              className="seg-thumb"
              style={{ transform: segment === 'media' ? 'translateX(0%)' : 'translateX(100%)' }}
            />
            <button
              className={segment === 'media' ? 'active' : ''}
              onClick={() => {
                setSegment('media');
                setSelectedAlbum(null);
              }}
            >
              My Gallery
            </button>
            <button className={segment === 'albums' ? 'active' : ''} onClick={() => setSegment('albums')}>
              Folders
            </button>
          </div>
        </div>

        {/* Large Featured Hero Card inside Blush Zone */}
        {heroItem && segment === 'media' && (
          <div
            className="liquid-glass liquid-glass-interactive"
            onMouseMove={attachGlassSpotlight}
            onClick={() => onSelectMedia(heroItem)}
            style={{
              borderRadius: 30,
              height: 248,
              position: 'relative',
              zIndex: 2,
              border: '1px solid rgba(255, 255, 255, 0.28)',
              boxShadow: '0 20px 44px rgba(24, 12, 24, 0.42)',
            }}
          >
            {heroItem.type === 'video' ? (
              <video src={heroItem.src} muted playsInline style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : (
              <img src={heroItem.src} alt={heroItem.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            )}
            <div
              style={{
                position: 'absolute',
                inset: 0,
                background:
                  'linear-gradient(180deg, rgba(226,158,198,0.12) 0%, rgba(154,68,144,0.18) 46%, rgba(112,38,118,0.82) 100%)',
              }}
            />

            {/* Top Badges */}
            <div
              style={{
                position: 'absolute',
                top: 14,
                left: 14,
                right: 14,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center' }}>
                {people.slice(0, 2).map((p, idx) => (
                  <img
                    key={p.id}
                    src={p.avatar}
                    alt={p.name}
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: '50%',
                      objectFit: 'cover',
                      border: '2px solid rgba(255,255,255,0.9)',
                      marginLeft: idx === 0 ? 0 : -10,
                    }}
                  />
                ))}
                <span
                  style={{
                    marginLeft: people.length ? -8 : 0,
                    padding: '4px 10px',
                    borderRadius: 9999,
                    background: '#ffffff',
                    color: '#1b0d19',
                    fontSize: 11,
                    fontWeight: 800,
                  }}
                >
                  +{media.length}
                </span>
              </div>

              <span
                style={{
                  padding: '5px 13px',
                  borderRadius: 9999,
                  background: '#ffffff',
                  color: '#1b0d19',
                  fontSize: 11.5,
                  fontWeight: 700,
                }}
              >
                Active
              </span>
            </div>

            {/* Bottom Info */}
            <div style={{ position: 'absolute', left: 18, right: 18, bottom: 16 }}>
              <div style={{ fontSize: 25, fontWeight: 700, letterSpacing: '-0.025em', marginBottom: 6 }}>
                {heroItem.name}
              </div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  fontSize: 12.5,
                  color: 'rgba(255,255,255,0.9)',
                }}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                  <Clock size={13} /> {heroItem.year}
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                  <Star size={13} fill="#f6db6b" color="#f6db6b" /> 4.9
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                  <Play size={12} /> {counts.videos}
                </span>
              </div>
              <div
                style={{
                  marginTop: 12,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  fontSize: 12.5,
                  color: 'rgba(255,255,255,0.9)',
                }}
              >
                <span>1 of {media.length}</span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3, fontWeight: 600 }}>
                  Continue <ChevronRight size={15} />
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ====== DEEP OBSIDIAN LOWER SECTION (100% Clone of Screen 2) ====== */}
      <div style={{ padding: '16px 18px 20px', display: 'flex', flexDirection: 'column', gap: 16 }}>
        {segment === 'media' ? (
          <>
            {/* Filter Tabs with Superscripts (including 60-day Trash!) */}
            <div className="category-tabs">
              {[
                { id: 'all', label: 'All Media', count: counts.all },
                { id: 'photos', label: 'Photos', count: counts.photos },
                { id: 'videos', label: 'Videos', count: counts.videos },
                { id: 'favorites', label: 'Saved', count: counts.favorites },
                { id: 'trash', label: 'Trash', count: counts.trash },
              ].map((t) => (
                <button
                  key={t.id}
                  className={`category-tab ${filter === t.id ? 'active' : ''}`}
                  onClick={() => setFilter(t.id)}
                >
                  {t.label}
                  <sup>{t.count}</sup>
                </button>
              ))}
            </div>

            {filter === 'trash' ? (
              /* ====== 60-DAY TRASH & RECOVERY VIEW ====== */
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div
                  className="mono-glass-panel"
                  style={{
                    padding: '13px 16px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 10,
                  }}
                >
                  <div style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                    Items stay in Trash for <b style={{ color: '#fff' }}>60 days</b> before permanent removal.
                  </div>
                  {trashMedia.length > 0 && (
                    <button
                      className="glass-pill-btn"
                      style={{ padding: '6px 12px', fontSize: 11, color: '#ffb5c6', flexShrink: 0 }}
                      onClick={onEmptyTrash}
                    >
                      Empty
                    </button>
                  )}
                </div>

                {trashMedia.length === 0 ? (
                  <div className="mono-glass-panel" style={{ padding: 34, textAlign: 'center' }}>
                    <Trash2 size={28} color="#9e98a2" style={{ marginBottom: 8 }} />
                    <div style={{ fontSize: 14, fontWeight: 600 }}>Trash is empty</div>
                  </div>
                ) : (
                  <div className="media-grid">
                    {trashMedia.map((item) => {
                      const daysLeft = getDaysLeftInTrash(item);
                      return (
                        <div key={item.id} className="media-card">
                          {item.type === 'video' ? (
                            <video src={item.src} muted playsInline />
                          ) : (
                            <img src={item.src} alt={item.name} />
                          )}
                          <span
                            style={{
                              position: 'absolute',
                              top: 10,
                              left: 10,
                              padding: '3px 9px',
                              borderRadius: 9999,
                              background: 'rgba(17,15,19,0.78)',
                              border: '1px solid rgba(255,255,255,0.22)',
                              fontSize: 10.5,
                              fontWeight: 700,
                              color: '#f6db6b',
                            }}
                          >
                            {daysLeft}d left
                          </span>
                          <div className="media-card-overlay" style={{ gap: 6 }}>
                            <div style={{ fontSize: 12, fontWeight: 700 }}>{item.name}</div>
                            <div style={{ display: 'flex', gap: 6 }}>
                              <button
                                className="glass-pill-btn primary"
                                style={{ flex: 1, padding: '5px 8px', fontSize: 10.5 }}
                                onClick={() => onRestoreFromTrash(item.id)}
                              >
                                <RotateCcw size={11} /> Recover
                              </button>
                              <button
                                className="glass-circle-btn dark"
                                style={{ width: 28, height: 28 }}
                                onClick={() => onDeleteForever(item.id)}
                                title="Delete Permanently"
                              >
                                <Trash2 size={12} color="#ffadc0" />
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            ) : (
              <>
                {/* Horizontal Split Highlight Card (EXACT Clone of "From Sketch to Vision") */}
                {filter === 'all' && !selectedAlbum && secondaryItem && (
                  <div
                    onClick={() => onSelectMedia(secondaryItem)}
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '132px 1fr',
                      gap: 14,
                      alignItems: 'center',
                      cursor: 'pointer',
                    }}
                  >
                    <div
                      style={{
                        width: 132,
                        height: 132,
                        borderRadius: 26,
                        overflow: 'hidden',
                        border: '1px solid rgba(255,255,255,0.2)',
                        boxShadow: '0 14px 30px rgba(0,0,0,0.34)',
                      }}
                    >
                      {secondaryItem.type === 'video' ? (
                        <video src={secondaryItem.src} muted playsInline style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      ) : (
                        <img src={secondaryItem.src} alt={secondaryItem.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      )}
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                      <div style={{ display: 'flex', alignItems: 'center' }}>
                        {people.slice(0, 2).map((p, idx) => (
                          <img
                            key={p.id}
                            src={p.avatar}
                            alt={p.name}
                            style={{
                              width: 28,
                              height: 28,
                              borderRadius: '50%',
                              objectFit: 'cover',
                              border: '2px solid #110f13',
                              marginLeft: idx === 0 ? 0 : -10,
                            }}
                          />
                        ))}
                        <span
                          style={{
                            marginLeft: people.length ? -8 : 0,
                            padding: '4px 9px',
                            borderRadius: 9999,
                            background: '#ffffff',
                            color: '#18131a',
                            fontSize: 11,
                            fontWeight: 800,
                          }}
                        >
                          +{media.length}
                        </span>
                      </div>

                      <div style={{ fontSize: 22, fontWeight: 700, lineHeight: 1.15, letterSpacing: '-0.02em' }}>
                        {secondaryItem.name}
                      </div>
                    </div>
                  </div>
                )}

                {selectedAlbum && (
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span style={{ fontSize: 13, fontWeight: 700, color: '#f4b6d4' }}>
                      Folder: {selectedAlbum}
                    </span>
                    <button
                      className="glass-pill-btn"
                      style={{ padding: '5px 12px', fontSize: 11 }}
                      onClick={() => setSelectedAlbum(null)}
                    >
                      All Media
                    </button>
                  </div>
                )}

                {/* Media Grid */}
                {filteredMedia.length === 0 ? (
                  <div className="mono-glass-panel" style={{ padding: 34, textAlign: 'center' }}>
                    <ImageIcon size={28} color="#9e98a2" style={{ marginBottom: 8 }} />
                    <div style={{ fontSize: 14, fontWeight: 600 }}>No items yet</div>
                  </div>
                ) : (
                  <div className="media-grid">
                    {filteredMedia.map((item) => (
                      <div key={item.id} className="media-card" onClick={() => onSelectMedia(item)}>
                        {item.type === 'video' ? (
                          <video src={item.src} muted playsInline preload="metadata" />
                        ) : (
                          <img src={item.src} alt={item.name} loading="lazy" decoding="async" />
                        )}

                        <div
                          style={{
                            position: 'absolute',
                            top: 10,
                            left: 10,
                            right: 10,
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                          }}
                        >
                          <div style={{ display: 'flex', gap: 5 }}>
                            {item.type === 'video' && (
                              <span
                                style={{
                                  width: 26,
                                  height: 26,
                                  borderRadius: '50%',
                                  background: 'rgba(17,15,19,0.62)',
                                  backdropFilter: 'blur(10px)',
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  border: '1px solid rgba(255,255,255,0.28)',
                                }}
                              >
                                <Play size={11} fill="#fff" color="#fff" />
                              </span>
                            )}
                            {item.edited && (
                              <span
                                style={{
                                  width: 26,
                                  height: 26,
                                  borderRadius: '50%',
                                  background: 'rgba(244,182,212,0.42)',
                                  backdropFilter: 'blur(10px)',
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  border: '1px solid rgba(255,255,255,0.4)',
                                }}
                              >
                                <Wand2 size={11} color="#fff" />
                              </span>
                            )}
                          </div>

                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onToggleFavorite(item.id);
                            }}
                            style={{
                              width: 28,
                              height: 28,
                              borderRadius: '50%',
                              border: '1px solid rgba(255,255,255,0.25)',
                              background: item.favorite ? 'rgba(244,182,212,0.45)' : 'rgba(17,15,19,0.45)',
                              backdropFilter: 'blur(10px)',
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              cursor: 'pointer',
                            }}
                          >
                            <Heart
                              size={13}
                              color={item.favorite ? '#ffe0ef' : '#fff'}
                              fill={item.favorite ? '#f4b6d4' : 'none'}
                            />
                          </button>
                        </div>

                        <div className="media-card-overlay">
                          <div
                            style={{
                              fontSize: 13,
                              fontWeight: 700,
                              whiteSpace: 'nowrap',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                            }}
                          >
                            {item.name}
                          </div>
                          <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>
                            {item.dateKey}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}
          </>
        ) : (
          /* ====== VIBRANT LIQUID GLASS FOLDERS (User Prompt #2) ====== */
          <div className="media-grid">
            {albums.map((album) => (
              <div
                key={album.name}
                className="liquid-folder-card"
                style={{ background: album.grad }}
                onClick={() => {
                  setSelectedAlbum(album.name);
                  setFilter('all');
                  setSegment('media');
                }}
              >
                {album.cover?.type === 'video' ? (
                  <video
                    src={album.cover.src}
                    muted
                    playsInline
                    style={{
                      position: 'absolute',
                      inset: 0,
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      opacity: 0.48,
                      mixBlendMode: 'overlay',
                    }}
                  />
                ) : (
                  <img
                    src={album.cover?.src}
                    alt={album.name}
                    style={{
                      position: 'absolute',
                      inset: 0,
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      opacity: 0.56,
                      mixBlendMode: 'overlay',
                    }}
                  />
                )}
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    padding: 16,
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    zIndex: 2,
                  }}
                >
                  <div
                    style={{
                      width: 44,
                      height: 44,
                      borderRadius: 15,
                      background: 'rgba(255,255,255,0.28)',
                      backdropFilter: 'blur(12px)',
                      border: '1px solid rgba(255,255,255,0.52)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <FolderHeart size={22} color="#fff" />
                  </div>
                  <div>
                    <div style={{ fontSize: 16, fontWeight: 800, color: '#fff' }}>{album.name}</div>
                    <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.86)', fontWeight: 600 }}>
                      {album.count} {album.count === 1 ? 'item' : 'items'}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
