import React from 'react';
import {
  ShieldCheck,
  Sparkles,
  Smartphone,
  HardDrive,
  ScanFace,
  Layers,
  Trash2,
} from 'lucide-react';
import { formatBytes } from '../utils/mediaStore';

export default function SettingsView({
  media,
  trashCount,
  people,
  glassSettings,
  onUpdateGlass,
  onResetDemo,
}) {
  const totalBytes = media.reduce((sum, m) => sum + (m.size || 0), 0);
  const photoCount = media.filter((m) => m.type === 'image').length;
  const videoCount = media.filter((m) => m.type === 'video').length;

  return (
    <div
      className="fade-in-up"
      style={{
        padding: 'calc(var(--safe-top) + 12px) 18px 28px',
        display: 'flex',
        flexDirection: 'column',
        gap: 16,
      }}
    >
      <div style={{ fontSize: 22, fontWeight: 800, letterSpacing: '-0.02em' }}>Settings</div>

      {/* Owner Card */}
      <div
        className="mono-glass-panel"
        style={{
          padding: 18,
          display: 'flex',
          alignItems: 'center',
          gap: 14,
          background:
            'linear-gradient(135deg, rgba(196, 114, 168, 0.34) 0%, rgba(42, 34, 44, 0.65) 100%)',
        }}
      >
        <div
          style={{
            width: 56,
            height: 56,
            borderRadius: 18,
            background: 'linear-gradient(135deg, #f6d4e4 0%, #9c6282 100%)',
            border: '2px solid rgba(255,255,255,0.6)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 20,
            fontWeight: 800,
            color: '#1b0d19',
          }}
        >
          DXP
        </div>
        <div>
          <div style={{ fontSize: 17, fontWeight: 800 }}>Ashen Fernando</div>
          <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
            Owner · DXP Liquid Glass v1.0.0
          </div>
          <div
            style={{
              marginTop: 5,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              fontSize: 10.5,
              fontWeight: 700,
              color: '#1b0d19',
              background: '#f4b6d4',
              padding: '2px 9px',
              borderRadius: 9999,
            }}
          >
            <ShieldCheck size={11} /> Local-First Private Vault
          </div>
        </div>
      </div>

      {/* Stats Grid (Monochrome Frosted Panels) */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
        {[
          { label: 'Photos', value: photoCount, icon: Layers },
          { label: 'Videos', value: videoCount, icon: Sparkles },
          { label: 'People (Auto)', value: people.length, icon: ScanFace },
          { label: 'Trash (60d)', value: trashCount, icon: Trash2 },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="mono-glass-panel"
              style={{ padding: 14, display: 'flex', alignItems: 'center', gap: 10 }}
            >
              <Icon size={18} color="#e6e2e8" />
              <div>
                <div style={{ fontSize: 16, fontWeight: 800 }}>{stat.value}</div>
                <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>{stat.label}</div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Storage Row */}
      <div className="mono-glass-panel" style={{ padding: '13px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 13, fontWeight: 600 }}>
          <HardDrive size={16} color="#e6e2e8" /> Storage Used
        </span>
        <span style={{ fontSize: 13, fontWeight: 700, color: '#f4b6d4' }}>{formatBytes(totalBytes)}</span>
      </div>

      {/* Liquid Glass Tuning Controls */}
      <div className="mono-glass-panel" style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ fontSize: 14, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
          <Sparkles size={16} color="#f4b6d4" /> Liquid Glass Tuning
        </div>

        <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5 }}>
            <span>Glass Blur</span>
            <span style={{ color: '#f4b6d4' }}>{glassSettings.blur}px</span>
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

        <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5 }}>
            <span>Pastel Glow</span>
            <span style={{ color: '#f4b6d4' }}>{Math.round(glassSettings.glow * 100)}%</span>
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

        <button className="glass-pill-btn" style={{ width: '100%' }} onClick={onResetDemo}>
          <Trash2 size={14} /> Reset Demo Library
        </button>
      </div>

      {/* Android APK Info */}
      <div className="mono-glass-panel" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 6 }}>
        <div style={{ fontSize: 13.5, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
          <Smartphone size={15} color="#f4b6d4" /> Android APK Ready (Capacitor)
        </div>
        <div style={{ fontSize: 11.5, lineHeight: 1.5, color: 'var(--text-secondary)' }}>
          Configured with <code>capacitor.config.json</code> &amp; GitHub Actions cloud build workflow to generate <b>app-debug.apk</b>.
        </div>
      </div>
    </div>
  );
}
