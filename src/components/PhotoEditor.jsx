import React, { useMemo, useState } from 'react';
import {
  ChevronLeft,
  RotateCcw,
  RotateCw,
  FlipHorizontal,
  FlipVertical,
  Copy,
  Save,
  Download,
  Check,
} from 'lucide-react';

const PRESETS = [
  { id: 'original', name: 'Original', brightness: 100, contrast: 100, saturate: 100, sepia: 0, hue: 0, blur: 0 },
  { id: 'liquid-rose', name: 'Liquid Rose', brightness: 105, contrast: 106, saturate: 118, sepia: 12, hue: -8, blur: 0 },
  { id: 'pastel-glow', name: 'Pastel Glow', brightness: 112, contrast: 92, saturate: 110, sepia: 8, hue: 6, blur: 0 },
  { id: 'obsidian', name: 'Obsidian', brightness: 92, contrast: 124, saturate: 88, sepia: 0, hue: 0, blur: 0 },
  { id: 'golden', name: 'Golden', brightness: 106, contrast: 108, saturate: 120, sepia: 28, hue: -4, blur: 0 },
  { id: 'mono', name: 'Mono Glass', brightness: 102, contrast: 118, saturate: 0, sepia: 0, hue: 0, blur: 0 },
];

export default function PhotoEditor({ item, onClose, onSaveCopy, onOverwrite }) {
  const [preset, setPreset] = useState('original');
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [saturate, setSaturate] = useState(100);
  const [sepia, setSepia] = useState(0);
  const [hue, setHue] = useState(0);
  const [blur, setBlur] = useState(0);
  const [rotation, setRotation] = useState(0);
  const [flipH, setFlipH] = useState(false);
  const [flipV, setFlipV] = useState(false);
  const [saving, setSaving] = useState(false);

  const filterString = useMemo(
    () =>
      `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturate}%) sepia(${sepia}%) hue-rotate(${hue}deg) blur(${blur}px)`,
    [brightness, contrast, saturate, sepia, hue, blur]
  );

  const applyPreset = (p) => {
    setPreset(p.id);
    setBrightness(p.brightness);
    setContrast(p.contrast);
    setSaturate(p.saturate);
    setSepia(p.sepia);
    setHue(p.hue);
    setBlur(p.blur);
  };

  const resetAll = () => {
    applyPreset(PRESETS[0]);
    setRotation(0);
    setFlipH(false);
    setFlipV(false);
  };

  const renderEditedDataUrl = () => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        const rad = (rotation * Math.PI) / 180;
        const swap = rotation % 180 !== 0;
        const canvas = document.createElement('canvas');
        canvas.width = swap ? img.height : img.width;
        canvas.height = swap ? img.width : img.height;
        const ctx = canvas.getContext('2d');
        ctx.filter = filterString;
        ctx.translate(canvas.width / 2, canvas.height / 2);
        ctx.rotate(rad);
        ctx.scale(flipH ? -1 : 1, flipV ? -1 : 1);
        ctx.drawImage(img, -img.width / 2, -img.height / 2);
        resolve(canvas.toDataURL('image/png'));
      };
      img.onerror = reject;
      img.src = item.src;
    });
  };

  const handleSave = async (mode) => {
    try {
      setSaving(true);
      const dataUrl = await renderEditedDataUrl();
      if (mode === 'download') {
        const a = document.createElement('a');
        a.href = dataUrl;
        a.download = `${item.name.replace(/\.[^/.]+$/, '')}-dxp-edit.png`;
        document.body.appendChild(a);
        a.click();
        a.remove();
      } else if (mode === 'copy') {
        await onSaveCopy(item, dataUrl);
      } else if (mode === 'overwrite') {
        await onOverwrite(item, dataUrl);
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="sheet-overlay">
      {/* Top Bar */}
      <div
        style={{
          padding: 'calc(var(--safe-top) + 6px) 16px 10px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <button className="glass-circle-btn" onClick={onClose} aria-label="Close Editor">
          <ChevronLeft size={20} />
        </button>
        <div style={{ fontSize: 16, fontWeight: 800 }}>DXP Studio Editor</div>
        <button className="glass-pill-btn" style={{ padding: '7px 12px', fontSize: 12 }} onClick={resetAll}>
          Reset
        </button>
      </div>

      {/* Live Preview Canvas */}
      <div
        style={{
          flex: '1 1 42%',
          margin: '0 16px',
          borderRadius: 28,
          overflow: 'hidden',
          background: '#070409',
          border: '1px solid rgba(255,236,247,0.22)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <img
          src={item.src}
          alt={item.name}
          style={{
            maxWidth: '100%',
            maxHeight: '100%',
            objectFit: 'contain',
            filter: filterString,
            transform: `rotate(${rotation}deg) scaleX(${flipH ? -1 : 1}) scaleY(${flipV ? -1 : 1})`,
            transition: 'transform 0.3s var(--spring)',
          }}
        />
      </div>

      {/* Controls Sheet */}
      <div
        className="liquid-glass"
        style={{
          marginTop: 12,
          borderTopLeftRadius: 30,
          borderTopRightRadius: 30,
          borderBottom: 'none',
          padding: '16px 18px calc(var(--safe-bottom) + 14px)',
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
          maxHeight: '48%',
          overflowY: 'auto',
        }}
      >
        {/* Presets Row */}
        <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 2 }}>
          {PRESETS.map((p) => (
            <button
              key={p.id}
              onClick={() => applyPreset(p)}
              className={`glass-pill-btn ${preset === p.id ? 'primary' : ''}`}
              style={{ padding: '6px 13px', fontSize: 11.5, flexShrink: 0 }}
            >
              {preset === p.id && <Check size={12} />} {p.name}
            </button>
          ))}
        </div>

        {/* Transform Buttons */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: 10 }}>
          <button className="glass-circle-btn" style={{ width: 38, height: 38 }} onClick={() => setRotation((r) => (r - 90) % 360)} title="Rotate Left">
            <RotateCcw size={16} />
          </button>
          <button className="glass-circle-btn" style={{ width: 38, height: 38 }} onClick={() => setRotation((r) => (r + 90) % 360)} title="Rotate Right">
            <RotateCw size={16} />
          </button>
          <button className="glass-circle-btn" style={{ width: 38, height: 38 }} onClick={() => setFlipH((v) => !v)} title="Flip Horizontal">
            <FlipHorizontal size={16} />
          </button>
          <button className="glass-circle-btn" style={{ width: 38, height: 38 }} onClick={() => setFlipV((v) => !v)} title="Flip Vertical">
            <FlipVertical size={16} />
          </button>
        </div>

        {/* Sliders */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px 14px' }}>
          {[
            { label: 'Brightness', val: brightness, min: 40, max: 180, set: setBrightness, unit: '%' },
            { label: 'Contrast', val: contrast, min: 40, max: 180, set: setContrast, unit: '%' },
            { label: 'Saturation', val: saturate, min: 0, max: 200, set: setSaturate, unit: '%' },
            { label: 'Warmth', val: sepia, min: 0, max: 100, set: setSepia, unit: '%' },
            { label: 'Hue Shift', val: hue, min: -180, max: 180, set: setHue, unit: '°' },
            { label: 'Soft Blur', val: blur, min: 0, max: 10, set: setBlur, unit: 'px' },
          ].map((s) => (
            <label key={s.label} style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5 }}>
                <span>{s.label}</span>
                <span style={{ color: 'var(--accent-pink)' }}>
                  {s.val}
                  {s.unit}
                </span>
              </div>
              <input
                type="range"
                min={s.min}
                max={s.max}
                value={s.val}
                onChange={(e) => s.set(Number(e.target.value))}
                className="glass-range"
              />
            </label>
          ))}
        </div>

        {/* Save Copy / Overwrite Original / Download */}
        <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
          <button
            className="glass-pill-btn primary"
            style={{ flex: 1, padding: '11px 10px', fontSize: 12 }}
            disabled={saving}
            onClick={() => handleSave('copy')}
          >
            <Copy size={14} /> Save Copy
          </button>
          <button
            className="glass-pill-btn"
            style={{ flex: 1, padding: '11px 10px', fontSize: 12 }}
            disabled={saving}
            onClick={() => handleSave('overwrite')}
          >
            <Save size={14} /> Overwrite
          </button>
          <button
            className="glass-pill-btn"
            style={{ padding: '11px 12px' }}
            disabled={saving}
            onClick={() => handleSave('download')}
            title="Export PNG"
          >
            <Download size={15} />
          </button>
        </div>
      </div>
    </div>
  );
}
