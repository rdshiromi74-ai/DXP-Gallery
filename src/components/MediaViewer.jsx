import React, { useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  Bookmark,
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize2,
  Wand2,
  Download,
  Trash2,
  Star,
  Subtitles,
  Plus,
  Edit3,
  Check,
  X,
} from 'lucide-react';
import { formatBytes, formatDateLabel } from '../utils/mediaStore';

const SPEEDS = [0.5, 1, 1.5, 2];

function formatTime(sec = 0) {
  if (!Number.isFinite(sec)) return '00:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export default function MediaViewer({
  item,
  onClose,
  onEdit,
  onToggleFavorite,
  onMoveToTrash,
  onUpdateSubtitles,
}) {
  const videoRef = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [speedIdx, setSpeedIdx] = useState(1);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [showCC, setShowCC] = useState(true);
  const [addingSub, setAddingSub] = useState(false);
  const [editingSubId, setEditingSubId] = useState(null);
  const [subDraftText, setSubDraftText] = useState('');
  const [subDraftStart, setSubDraftStart] = useState('0');
  const [subDraftEnd, setSubDraftEnd] = useState('5');

  const subtitles = item?.subtitles || [];

  const activeCue = useMemo(() => {
    if (!showCC || !subtitles.length) return null;
    return subtitles.find((s) => currentTime >= Number(s.start) && currentTime <= Number(s.end));
  }, [showCC, subtitles, currentTime]);

  if (!item) return null;

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      v.play();
      setPlaying(true);
    } else {
      v.pause();
      setPlaying(false);
    }
  };

  const cycleSpeed = () => {
    const nextIdx = (speedIdx + 1) % SPEEDS.length;
    setSpeedIdx(nextIdx);
    if (videoRef.current) videoRef.current.playbackRate = SPEEDS[nextIdx];
  };

  const handleSeek = (e) => {
    const val = Number(e.target.value);
    if (videoRef.current) {
      videoRef.current.currentTime = val;
      setCurrentTime(val);
    }
  };

  const handleFullscreen = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.requestFullscreen) v.requestFullscreen();
    else if (v.webkitEnterFullscreen) v.webkitEnterFullscreen();
  };

  const handleDownload = () => {
    const a = document.createElement('a');
    a.href = item.src;
    a.download = item.name || `dxp-${item.id}`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  const saveSubtitleCue = () => {
    if (!subDraftText.trim()) return;
    const start = Math.max(0, Number(subDraftStart) || 0);
    const end = Math.max(start + 1, Number(subDraftEnd) || start + 4);
    let nextSubs;
    if (editingSubId) {
      nextSubs = subtitles.map((s) =>
        s.id === editingSubId ? { ...s, start, end, text: subDraftText.trim() } : s
      );
    } else {
      nextSubs = [
        ...subtitles,
        { id: `sub-${Date.now()}`, start, end, text: subDraftText.trim() },
      ].sort((a, b) => a.start - b.start);
    }
    onUpdateSubtitles?.(item.id, nextSubs);
    setAddingSub(false);
    setEditingSubId(null);
    setSubDraftText('');
  };

  const deleteSubtitleCue = (id) => {
    onUpdateSubtitles?.(
      item.id,
      subtitles.filter((s) => s.id !== id)
    );
  };

  return (
    <div className="sheet-overlay" style={{ background: '#121014' }}>
      {/* Top Media Showcase (Exact Screen 1 Clone) */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: '52%',
          background: '#0c0a0e',
          borderBottomLeftRadius: 32,
          borderBottomRightRadius: 32,
          overflow: 'hidden',
          boxShadow: '0 16px 40px rgba(0,0,0,0.48)',
          flexShrink: 0,
        }}
      >
        {item.type === 'video' ? (
          <video
            ref={videoRef}
            src={item.src}
            playsInline
            muted={muted}
            onClick={togglePlay}
            onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
            onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
            onEnded={() => setPlaying(false)}
            style={{ width: '100%', height: '100%', objectFit: 'contain', background: '#070508' }}
          />
        ) : (
          <img
            src={item.src}
            alt={item.name}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        )}

        {/* Live Subtitle Overlay on Video */}
        {item.type === 'video' && activeCue && (
          <div
            style={{
              position: 'absolute',
              left: 20,
              right: 20,
              bottom: 78,
              textAlign: 'center',
              pointerEvents: 'none',
            }}
          >
            <span
              style={{
                display: 'inline-block',
                padding: '6px 14px',
                borderRadius: 12,
                background: 'rgba(17, 15, 19, 0.78)',
                backdropFilter: 'blur(12px)',
                border: '1px solid rgba(255,255,255,0.22)',
                color: '#fff',
                fontSize: 13.5,
                fontWeight: 600,
              }}
            >
              {activeCue.text}
            </span>
          </div>
        )}

        {/* Floating Top Controls (Back + Bookmark) */}
        <div
          style={{
            position: 'absolute',
            top: 'calc(var(--safe-top) + 6px)',
            left: 16,
            right: 16,
            display: 'flex',
            justifyContent: 'space-between',
          }}
        >
          <button className="glass-circle-btn" onClick={onClose} aria-label="Back">
            <ChevronLeft size={21} />
          </button>
          <button className="glass-circle-btn" onClick={() => onToggleFavorite(item.id)} aria-label="Save">
            <Bookmark
              size={18}
              color="#fff"
              fill={item.favorite ? '#f4b6d4' : 'none'}
            />
          </button>
        </div>

        {/* Milky Frosted Video Scrubber Pill (Exact Screen 1 Look) */}
        {item.type === 'video' && (
          <div
            style={{
              position: 'absolute',
              left: 14,
              right: 14,
              bottom: 14,
              display: 'flex',
              flexDirection: 'column',
              gap: 6,
            }}
          >
            <div style={{ textAlign: 'right', fontSize: 11, fontWeight: 600, color: 'rgba(255,255,255,0.88)' }}>
              {formatTime(currentTime)} / {formatTime(duration)}
            </div>
            <div
              style={{
                borderRadius: 9999,
                padding: '8px 12px',
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                background: 'linear-gradient(90deg, rgba(255,255,255,0.34) 0%, rgba(210,180,204,0.28) 100%)',
                backdropFilter: 'blur(24px) saturate(160%)',
                WebkitBackdropFilter: 'blur(24px) saturate(160%)',
                border: '1px solid rgba(255,255,255,0.38)',
                boxShadow: 'inset 0 1px 1px rgba(255,255,255,0.55)',
              }}
            >
              <button
                onClick={cycleSpeed}
                style={{
                  border: 'none',
                  borderRadius: 9999,
                  background: '#ffffff',
                  color: '#1b0e19',
                  fontSize: 11.5,
                  fontWeight: 800,
                  padding: '5px 11px',
                  cursor: 'pointer',
                  flexShrink: 0,
                }}
              >
                {SPEEDS[speedIdx]}x
              </button>

              <button
                onClick={togglePlay}
                style={{ border: 'none', background: 'transparent', color: '#fff', cursor: 'pointer', display: 'flex', padding: 0 }}
              >
                {playing ? <Pause size={17} /> : <Play size={17} fill="#fff" />}
              </button>

              <input
                type="range"
                min="0"
                max={duration || 1}
                step="0.1"
                value={currentTime}
                onChange={handleSeek}
                className="glass-range"
                style={{ flex: 1 }}
              />

              <button
                onClick={() => setShowCC((c) => !c)}
                title="Toggle Subtitles"
                style={{
                  border: 'none',
                  background: showCC ? 'rgba(255,255,255,0.25)' : 'transparent',
                  color: '#fff',
                  borderRadius: 6,
                  padding: '2px 5px',
                  fontSize: 10,
                  fontWeight: 800,
                  cursor: 'pointer',
                }}
              >
                CC
              </button>

              <button
                onClick={() => setMuted((m) => !m)}
                style={{ border: 'none', background: 'transparent', color: '#fff', cursor: 'pointer', display: 'flex', padding: 0 }}
              >
                {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
              </button>

              <button
                onClick={handleFullscreen}
                style={{ border: 'none', background: 'transparent', color: '#fff', cursor: 'pointer', display: 'flex', padding: 0 }}
              >
                <Maximize2 size={15} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Monochrome Frosted Glass Sheet (Exact Screen 1 + Framer Prompt) */}
      <div
        style={{
          flex: 1,
          padding: '18px 18px calc(var(--safe-bottom) + 16px)',
          overflowY: 'auto',
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
        }}
      >
        <div>
          <div style={{ fontSize: 23, fontWeight: 700, letterSpacing: '-0.02em' }}>{item.name}</div>
          <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginTop: 4 }}>
            {formatDateLabel(item.dateKey)} · {formatBytes(item.size)} · {item.album || 'Imports'}
          </div>
        </div>

        {/* Owner Row (Screen 1 Exact Clone) */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              style={{
                width: 38,
                height: 38,
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #f4b6d4 0%, #8c527a 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 800,
                fontSize: 13,
                color: '#1b0c19',
              }}
            >
              AF
            </div>
            <div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>By</div>
              <div style={{ fontSize: 13.5, fontWeight: 700 }}>Ashen Fernando</div>
            </div>
          </div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 13.5, fontWeight: 700 }}>
            4.9 <Star size={16} fill="#f6db6b" color="#f6db6b" />
          </div>
        </div>

        {/* Subtitles Section for Videos (Monochrome Glass Panels!) */}
        {item.type === 'video' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ fontSize: 13.5, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6 }}>
                <Subtitles size={15} /> Subtitles ({subtitles.length})
              </div>
              <button
                className="glass-pill-btn"
                style={{ padding: '5px 11px', fontSize: 11.5 }}
                onClick={() => {
                  setEditingSubId(null);
                  setSubDraftStart(String(Math.floor(currentTime)));
                  setSubDraftEnd(String(Math.floor(currentTime) + 4));
                  setSubDraftText('');
                  setAddingSub((v) => !v);
                }}
              >
                <Plus size={13} /> Add Subtitle
              </button>
            </div>

            {addingSub && (
              <div className="mono-glass-panel" style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
                <input
                  value={subDraftText}
                  onChange={(e) => setSubDraftText(e.target.value)}
                  placeholder="Type caption text…"
                  style={{
                    borderRadius: 12,
                    border: '1px solid rgba(255,255,255,0.2)',
                    background: 'rgba(0,0,0,0.35)',
                    color: '#fff',
                    padding: '8px 10px',
                    fontSize: 12.5,
                    outline: 'none',
                  }}
                />
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <input
                    type="number"
                    min="0"
                    value={subDraftStart}
                    onChange={(e) => setSubDraftStart(e.target.value)}
                    placeholder="Start (s)"
                    style={{
                      width: 72,
                      borderRadius: 10,
                      border: '1px solid rgba(255,255,255,0.18)',
                      background: 'rgba(0,0,0,0.35)',
                      color: '#fff',
                      padding: '6px 8px',
                      fontSize: 12,
                    }}
                  />
                  <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>to</span>
                  <input
                    type="number"
                    min="1"
                    value={subDraftEnd}
                    onChange={(e) => setSubDraftEnd(e.target.value)}
                    placeholder="End (s)"
                    style={{
                      width: 72,
                      borderRadius: 10,
                      border: '1px solid rgba(255,255,255,0.18)',
                      background: 'rgba(0,0,0,0.35)',
                      color: '#fff',
                      padding: '6px 8px',
                      fontSize: 12,
                    }}
                  />
                  <button className="glass-pill-btn primary" style={{ marginLeft: 'auto', padding: '6px 12px', fontSize: 11.5 }} onClick={saveSubtitleCue}>
                    <Check size={13} /> Save
                  </button>
                  <button className="glass-circle-btn dark" style={{ width: 28, height: 28 }} onClick={() => setAddingSub(false)}>
                    <X size={13} />
                  </button>
                </div>
              </div>
            )}

            {subtitles.map((cue) => (
              <div
                key={cue.id}
                className="mono-glass-panel"
                style={{
                  padding: '10px 12px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 10,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: '50%',
                      background: '#ffffff',
                      color: '#151218',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 10,
                      fontWeight: 800,
                      flexShrink: 0,
                    }}
                  >
                    CC
                  </div>
                  <div>
                    <div style={{ fontSize: 12.5, fontWeight: 600 }}>{cue.text}</div>
                    <div style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>
                      {formatTime(cue.start)} → {formatTime(cue.end)}
                    </div>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button
                    className="glass-circle-btn dark"
                    style={{ width: 28, height: 28 }}
                    onClick={() => {
                      setEditingSubId(cue.id);
                      setSubDraftText(cue.text);
                      setSubDraftStart(String(cue.start));
                      setSubDraftEnd(String(cue.end));
                      setAddingSub(true);
                    }}
                  >
                    <Edit3 size={12} />
                  </button>
                  <button
                    className="glass-circle-btn dark"
                    style={{ width: 28, height: 28 }}
                    onClick={() => deleteSubtitleCue(cue.id)}
                  >
                    <Trash2 size={12} color="#ffadc0" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Primary Action Buttons */}
        <div style={{ display: 'flex', gap: 8, marginTop: 'auto' }}>
          {item.type === 'image' && (
            <button className="glass-pill-btn primary" style={{ flex: 1, padding: '12px 14px' }} onClick={() => onEdit(item)}>
              <Wand2 size={16} /> Edit Photo
            </button>
          )}
          <button
            className="glass-pill-btn"
            style={{ flex: item.type === 'video' ? 1 : 'none', padding: '12px 14px' }}
            onClick={handleDownload}
          >
            <Download size={16} /> Save
          </button>
          <button
            className="glass-pill-btn"
            style={{ padding: '12px 14px', color: '#ffb5c6' }}
            onClick={() => onMoveToTrash(item.id)}
            title="Move to Trash (60 days)"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
