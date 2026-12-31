import React, { useState } from 'react';
import {
  Bookmark,
  Archive,
  BarChart3,
  Bell,
  Smartphone,
  Shield,
  ChevronRight,
  QrCode,
  SlidersHorizontal,
  Trash2,
  RefreshCw,
} from 'lucide-react';
import { formatBytes } from '../utils/mediaStore';

export default function SettingsView({
  media,
  trashCount,
  people,
  glassSettings,
  onUpdateGlass,
  onSyncPhoneGallery,
  onOpenGalleryFilter,
  onResetDemo,
}) {
  const [scrollY, setScrollY] = useState(0);
  const [showGlassControls, setShowGlassControls] = useState(false);

  const totalBytes = media.reduce((sum, m) => sum + (m.size || 0), 0);
  const photoCount = media.filter((m) => m.type === 'image').length;
  const videoCount = media.filter((m) => m.type === 'video').length;
  const savedCount = media.filter((m) => m.favorite).length;

  // Parallax & fade calculations based on scroll position
  const heroScale = Math.max(1, 1 + scrollY * 0.0012);
  const heroTranslate = scrollY * -0.35;
  const headerOpacity = Math.min(1, scrollY / 110);

  const rowsGroup1 = [
    {
      label: 'Saved',
      meta: `${savedCount}`,
      icon: Bookmark,
      onClick: () => onOpenGalleryFilter?.('favorites'),
    },
    {
      label: 'Trash (60 days)',
      meta: `${trashCount}`,
      icon: Archive,
      onClick: () => onOpenGalleryFilter?.('trash'),
    },
    {
      label: 'Analytics',
      meta: `${photoCount}P · ${videoCount}V`,
      icon: BarChart3,
      onClick: () => setShowGlassControls((v) => !v),
    },
  ];

  const rowsGroup2 = [
    {
      label: 'Sync Phone Gallery',
      meta: 'Auto',
      icon: RefreshCw,
      onClick: onSyncPhoneGallery,
    },
    {
      label: 'Liquid Glass',
      meta: `${glassSettings.blur}px`,
      icon: SlidersHorizontal,
      onClick: () => setShowGlassControls((v) => !v),
    },
    {
      label: 'Devices',
      meta: 'Android APK',
      icon: Smartphone,
      onClick: () => {},
    },
    {
      label: 'Privacy & Security',
      meta: 'Local',
      icon: Shield,
      onClick: () => {},
    },
    {
      label: 'Notifications',
      meta: 'On',
      icon: Bell,
      onClick: () => {},
    },
  ];

  return (
    <div
      onScroll={(e) => setScrollY(e.currentTarget.scrollTop)}
      style={{
        height: '100%',
        overflowY: 'auto',
        background: '#131115',
        position: 'relative',
      }}
    >
      {/* Floating collapsed glass header on scroll */}
      <div
        style={{
          position: 'sticky',
          top: 0,
          left: 0,
          right: 0,
          zIndex: 15,
          padding: 'calc(var(--safe-top) + 6px) 16px 10px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: `rgba(19, 17, 21, ${headerOpacity * 0.85})`,
          backdropFilter: headerOpacity > 0.1 ? 'blur(18px)' : 'none',
          WebkitBackdropFilter: headerOpacity > 0.1 ? 'blur(18px)' : 'none',
          borderBottom: headerOpacity > 0.6 ? '1px solid rgba(255,255,255,0.08)' : 'none',
          transition: 'background 0.2s ease',
        }}
      >
        <button className="glass-circle-btn" style={{ width: 40, height: 40 }} aria-label="QR Code">
          <QrCode size={18} />
        </button>

        <span
          style={{
            fontSize: 15,
            fontWeight: 700,
            opacity: headerOpacity,
            transform: `translateY(${(1 - headerOpacity) * 6}px)`,
            transition: 'opacity 0.2s ease, transform 0.2s ease',
          }}
        >
          Ashen Fernando
        </span>

        <button
          className="glass-pill-btn"
          style={{ padding: '7px 14px', fontSize: 12.5 }}
          onClick={() => setShowGlassControls((v) => !v)}
        >
          Edit
        </button>
      </div>

      {/* Parallax Crimson-Amber Portrait Banner (exact match to uploaded profile screen) */}
      <div
        style={{
          marginTop: -64,
          height: 292,
          position: 'relative',
          overflow: 'hidden',
          background:
            'radial-gradient(circle at 50% 34%, rgba(255, 134, 68, 0.92) 0%, rgba(206, 52, 34, 0.86) 44%, rgba(62, 16, 20, 0.95) 85%)',
        }}
      >
        {/* Subtle stylized silhouette portrait with parallax transform */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'center',
            transform: `translate3d(0, ${heroTranslate}px, 0) scale(${heroScale})`,
            willChange: 'transform',
          }}
        >
          <div
            style={{
              width: 154,
              height: 186,
              borderRadius: '77px 77px 20px 20px',
              background:
                'linear-gradient(180deg, rgba(24,8,10,0.92) 0%, rgba(16,8,12,0.98) 100%)',
              boxShadow: '0 0 60px rgba(255, 118, 56, 0.55)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 52,
              fontWeight: 800,
              color: 'rgba(255, 224, 212, 0.9)',
              letterSpacing: '-0.04em',
              marginBottom: 14,
            }}
          >
            DXP
          </div>
        </div>

        {/* Soft fade into monochrome profile surface */}
        <div
          style={{
            position: 'absolute',
            inset: 'auto 0 0 0',
            height: 120,
            background: 'linear-gradient(180deg, transparent 0%, rgba(19, 17, 21, 0.94) 85%, #131115 100%)',
          }}
        />
      </div>

      {/* Centered Identity */}
      <div style={{ textAlign: 'center', marginTop: -24, position: 'relative', zIndex: 2, paddingBottom: 18 }}>
        <div style={{ fontSize: 25, fontWeight: 800, letterSpacing: '-0.025em' }}>
          Ashen Fernando
        </div>
        <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.58)', marginTop: 2 }}>
          @ashen.fernando · {formatBytes(totalBytes)} · {people.length} People
        </div>
      </div>

      {/* Clean Monochrome Frosted Glass Menu List */}
      <div style={{ padding: '0 16px 124px', display: 'flex', flexDirection: 'column', gap: 14 }}>
        {/* Optional Expandable Glass Tuning Drawer */}
        {showGlassControls && (
          <div
            className="mono-glass-panel fade-in-up"
            style={{
              padding: 16,
              display: 'flex',
              flexDirection: 'column',
              gap: 12,
              borderColor: 'rgba(240, 108, 92, 0.34)',
            }}
          >
            <div style={{ fontSize: 13, fontWeight: 700, color: '#ffbeb4' }}>
              Liquid Glass Controls
            </div>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
                <span>Blur Intensity</span>
                <span>{glassSettings.blur}px</span>
              </div>
              <input
                type="range"
                min="8"
                max="34"
                value={glassSettings.blur}
                onChange={(e) => onUpdateGlass({ ...glassSettings, blur: Number(e.target.value) })}
                className="glass-range"
              />
            </label>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
                <span>Ambient Glow</span>
                <span>{Math.round(glassSettings.glow * 100)}%</span>
              </div>
              <input
                type="range"
                min="0.3"
                max="1.5"
                step="0.05"
                value={glassSettings.glow}
                onChange={(e) => onUpdateGlass({ ...glassSettings, glow: Number(e.target.value) })}
                className="glass-range"
              />
            </label>
            <button className="glass-pill-btn" style={{ width: '100%', fontSize: 12 }} onClick={onResetDemo}>
              <Trash2 size={13} /> Reset Demo Media
            </button>
          </div>
        )}

        {/* Group 1 */}
        <div className="mono-glass-panel" style={{ padding: '4px 0' }}>
          {rowsGroup1.map((row, idx) => {
            const Icon = row.icon;
            return (
              <button
                key={row.label}
                onClick={row.onClick}
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '13px 16px',
                  border: 'none',
                  borderTop: idx === 0 ? 'none' : '1px solid rgba(255,255,255,0.06)',
                  background: 'transparent',
                  color: '#fff',
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <span
                    style={{
                      width: 34,
                      height: 34,
                      borderRadius: 11,
                      background: 'rgba(255,255,255,0.09)',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Icon size={17} color="rgba(255,255,255,0.9)" />
                  </span>
                  <span style={{ fontSize: 14.5, fontWeight: 600 }}>{row.label}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'rgba(255,255,255,0.48)', fontSize: 12.5 }}>
                  <span>{row.meta}</span>
                  <ChevronRight size={16} />
                </div>
              </button>
            );
          })}
        </div>

        {/* Group 2 */}
        <div className="mono-glass-panel" style={{ padding: '4px 0' }}>
          {rowsGroup2.map((row, idx) => {
            const Icon = row.icon;
            return (
              <button
                key={row.label}
                onClick={row.onClick}
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '13px 16px',
                  border: 'none',
                  borderTop: idx === 0 ? 'none' : '1px solid rgba(255,255,255,0.06)',
                  background: 'transparent',
                  color: '#fff',
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <span
                    style={{
                      width: 34,
                      height: 34,
                      borderRadius: 11,
                      background: row.label === 'Sync Phone Gallery'
                        ? 'rgba(232, 92, 76, 0.24)'
                        : 'rgba(255,255,255,0.09)',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Icon size={17} color={row.label === 'Sync Phone Gallery' ? '#ff9f94' : 'rgba(255,255,255,0.9)'} />
                  </span>
                  <span style={{ fontSize: 14.5, fontWeight: 600 }}>{row.label}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'rgba(255,255,255,0.48)', fontSize: 12.5 }}>
                  <span>{row.meta}</span>
                  <ChevronRight size={16} />
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
