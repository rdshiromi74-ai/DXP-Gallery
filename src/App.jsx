import React, { useEffect, useMemo, useRef, useState } from 'react';
import SplashScreen from './components/SplashScreen';
import LiquidNavbar from './components/LiquidNavbar';
import GalleryView from './components/GalleryView';
import TimelineView from './components/TimelineView';
import PeopleView from './components/PeopleView';
import SettingsView from './components/SettingsView';
import MediaViewer from './components/MediaViewer';
import PhotoEditor from './components/PhotoEditor';
import SearchOverlay from './components/SearchOverlay';
import {
  seedInitialDemoIfEmpty,
  purgeExpiredTrash,
  getAllPeople,
  saveMediaItem,
  deleteMediaItem,
  savePerson,
  clearAllPeople,
} from './utils/mediaStore';
import { clusterMediaFaces } from './utils/faceDetector';
import { loadPhoneMediaFromDevice } from './utils/nativeMedia';

export default function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [activeTab, setActiveTab] = useState('gallery');
  const [galleryInitialFilter, setGalleryInitialFilter] = useState('all');
  const [allMedia, setAllMedia] = useState([]);
  const [people, setPeople] = useState([]);
  const [selectedMedia, setSelectedMedia] = useState(null);
  const [editingMedia, setEditingMedia] = useState(null);
  const [showSearch, setShowSearch] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [toast, setToast] = useState(null);
  const [glassSettings, setGlassSettings] = useState({ blur: 20, glow: 1 });
  const fileInputRef = useRef(null);

  const media = useMemo(() => allMedia.filter((m) => !m.deletedAt), [allMedia]);
  const trashMedia = useMemo(() => allMedia.filter((m) => !!m.deletedAt), [allMedia]);

  const notify = (msg) => {
    setToast(msg);
    clearTimeout(window.__dxpToastTimer);
    window.__dxpToastTimer = setTimeout(() => setToast(null), 2600);
  };

  const syncDeviceGallery = async (existingList = [], silent = true) => {
    const res = await loadPhoneMediaFromDevice(200);
    if (!res.native) {
      if (!silent) notify('Use + button to import photos on web');
      return existingList;
    }
    if (!res.granted) {
      notify('Allow Photos & Videos permission to load your gallery');
      return existingList;
    }
    if (res.items.length === 0) {
      if (!silent) notify('No device photos found');
      return existingList;
    }

    const existingIds = new Set(existingList.map((x) => x.id));
    const fresh = res.items.filter((x) => !existingIds.has(x.id));
    // Keep real device photos at the top and hide placeholder demo items once real phone media exists
    const nonDemoExisting = existingList.filter((x) => !String(x.id).startsWith('demo-'));
    const merged = [...fresh, ...nonDemoExisting];
    merged.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    if (!silent || fresh.length > 0) {
      notify(`Loaded ${res.items.length} photos & videos from phone`);
    }
    return merged;
  };

  useEffect(() => {
    (async () => {
      await seedInitialDemoIfEmpty();
      const kept = await purgeExpiredTrash();
      const ppl = await getAllPeople();
      const synced = await syncDeviceGallery(kept, true);
      setAllMedia(synced);
      setPeople(ppl);
      // Auto-detect faces silently
      runFaceScan(synced.filter((m) => !m.deletedAt), ppl, true);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    document.documentElement.style.setProperty('--glass-blur', `${glassSettings.blur}px`);
    document.documentElement.style.setProperty('--glass-glow', `${glassSettings.glow}`);
  }, [glassSettings]);

  const handleImportClick = () => fileInputRef.current?.click();

  const handleFilesSelected = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    const newItems = [];
    for (const file of files) {
      const isVideo = file.type.startsWith('video/');
      const dataUrl = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });

      const dt = new Date(file.lastModified || Date.now());
      const item = {
        id: `dxp-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
        name: file.name.replace(/\.[^/.]+$/, '') || 'Untitled',
        type: isVideo ? 'video' : 'image',
        mimeType: file.type,
        src: dataUrl,
        createdAt: dt.toISOString(),
        dateKey: dt.toISOString().slice(0, 10),
        year: String(dt.getFullYear()),
        favorite: false,
        edited: false,
        size: file.size,
        album: isVideo ? 'Videos' : 'Imports',
        personIds: [],
        subtitles: [],
        tags: [isVideo ? 'video' : 'photo', String(dt.getFullYear())],
      };

      await saveMediaItem(item);
      newItems.push(item);
    }

    e.target.value = '';
    const merged = [...newItems, ...allMedia];
    setAllMedia(merged);
    notify(`Imported ${newItems.length} ${newItems.length === 1 ? 'item' : 'items'}`);

    if (newItems.some((i) => i.type === 'image')) {
      runFaceScan(merged.filter((m) => !m.deletedAt), people, true);
    }
  };

  const runFaceScan = async (targetMedia, targetPeople, silent = true) => {
    setScanning(true);
    try {
      const localOnly = targetMedia.filter((m) => !m.isDeviceMedia).slice(0, 30);
      if (!localOnly.length) return;
      const { people: updatedPeople, updatedMedia, facesDetectedTotal } = await clusterMediaFaces(
        localOnly,
        targetPeople
      );
      for (const p of updatedPeople) await savePerson(p);
      for (const m of updatedMedia) await saveMediaItem(m);
      setPeople(updatedPeople);
      setAllMedia((prev) =>
        prev.map((item) => updatedMedia.find((u) => u.id === item.id) || item)
      );
      if (!silent && facesDetectedTotal > 0) {
        notify(`Auto-grouped ${facesDetectedTotal} faces`);
      }
    } finally {
      setScanning(false);
    }
  };

  const handleToggleFavorite = async (id) => {
    const target = allMedia.find((m) => m.id === id);
    if (!target) return;
    const updated = { ...target, favorite: !target.favorite };
    if (!updated.isDeviceMedia) await saveMediaItem(updated);
    setAllMedia((prev) => prev.map((m) => (m.id === id ? updated : m)));
    if (selectedMedia?.id === id) setSelectedMedia(updated);
    notify(updated.favorite ? 'Saved to Favorites' : 'Removed from Saved');
  };

  const handleMoveToTrash = async (id) => {
    const target = allMedia.find((m) => m.id === id);
    if (!target) return;
    const trashed = { ...target, deletedAt: new Date().toISOString() };
    await saveMediaItem(trashed);
    setAllMedia((prev) => prev.map((m) => (m.id === id ? trashed : m)));
    setSelectedMedia(null);
    notify('Moved to Trash (60 days to recover)');
  };

  const handleRestoreFromTrash = async (id) => {
    const target = allMedia.find((m) => m.id === id);
    if (!target) return;
    const restored = { ...target };
    delete restored.deletedAt;
    await saveMediaItem(restored);
    setAllMedia((prev) => prev.map((m) => (m.id === id ? restored : m)));
    notify('Recovered from Trash');
  };

  const handleDeleteForever = async (id) => {
    await deleteMediaItem(id);
    setAllMedia((prev) => prev.filter((m) => m.id !== id));
    notify('Permanently deleted');
  };

  const handleEmptyTrash = async () => {
    for (const item of trashMedia) await deleteMediaItem(item.id);
    setAllMedia((prev) => prev.filter((m) => !m.deletedAt));
    notify('Trash emptied');
  };

  const handleUpdateSubtitles = async (id, subtitles) => {
    const target = allMedia.find((m) => m.id === id);
    if (!target) return;
    const updated = { ...target, subtitles };
    await saveMediaItem(updated);
    setAllMedia((prev) => prev.map((m) => (m.id === id ? updated : m)));
    if (selectedMedia?.id === id) setSelectedMedia(updated);
    notify('Subtitles updated');
  };

  const handleSaveCopy = async (orig, editedDataUrl) => {
    const now = new Date();
    const copy = {
      ...orig,
      id: `dxp-copy-${Date.now()}`,
      name: `${orig.name} (Edit)`,
      src: editedDataUrl,
      mimeType: 'image/png',
      createdAt: now.toISOString(),
      dateKey: now.toISOString().slice(0, 10),
      year: String(now.getFullYear()),
      edited: true,
      isDeviceMedia: false,
    };
    await saveMediaItem(copy);
    setAllMedia((prev) => [copy, ...prev]);
    setEditingMedia(null);
    setSelectedMedia(copy);
    notify('Saved as a new copy');
  };

  const handleOverwrite = async (orig, editedDataUrl) => {
    const updated = { ...orig, src: editedDataUrl, mimeType: 'image/png', edited: true, isDeviceMedia: false };
    await saveMediaItem(updated);
    setAllMedia((prev) => prev.map((m) => (m.id === orig.id ? updated : m)));
    setEditingMedia(null);
    setSelectedMedia(updated);
    notify('Original photo updated');
  };

  const handleRenamePerson = async (personId, newName) => {
    const target = people.find((p) => p.id === personId);
    if (!target) return;
    const updated = { ...target, name: newName };
    await savePerson(updated);
    setPeople((prev) => prev.map((p) => (p.id === personId ? updated : p)));
    notify(`Renamed to ${newName}`);
  };

  const handleResetDemo = async () => {
    for (const m of allMedia) {
      if (!m.isDeviceMedia) await deleteMediaItem(m.id);
    }
    await clearAllPeople();
    const items = await seedInitialDemoIfEmpty();
    const ppl = await getAllPeople();
    setAllMedia(items);
    setPeople(ppl);
    notify('Gallery reset to defaults');
  };

  return (
    <div className="app-viewport">
      <div className="phone-shell">
        <div className="ambient-layer">
          {activeTab === 'timeline' && <div className="ambient-orb orb-timeline" />}
          <div className="ambient-orb orb-soft" />
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*,video/*"
          multiple
          hidden
          onChange={handleFilesSelected}
        />

        <main
          className="stage-scroll"
          style={activeTab === 'settings' ? { padding: 0, overflow: 'hidden' } : undefined}
        >
          {activeTab === 'gallery' && (
            <GalleryView
              key={galleryInitialFilter}
              media={media}
              trashMedia={trashMedia}
              people={people}
              initialFilter={galleryInitialFilter}
              onSelectMedia={setSelectedMedia}
              onImportClick={handleImportClick}
              onToggleFavorite={handleToggleFavorite}
              onRestoreFromTrash={handleRestoreFromTrash}
              onDeleteForever={handleDeleteForever}
              onEmptyTrash={handleEmptyTrash}
            />
          )}
          {activeTab === 'timeline' && (
            <TimelineView
              media={media}
              onSelectMedia={setSelectedMedia}
              onImportClick={handleImportClick}
            />
          )}
          {activeTab === 'people' && (
            <PeopleView
              people={people}
              media={media}
              scanning={scanning}
              onRenamePerson={handleRenamePerson}
              onSelectMedia={setSelectedMedia}
            />
          )}
          {activeTab === 'settings' && (
            <SettingsView
              media={media}
              trashCount={trashMedia.length}
              people={people}
              glassSettings={glassSettings}
              onUpdateGlass={setGlassSettings}
              onSyncPhoneGallery={async () => {
                const synced = await syncDeviceGallery(allMedia, false);
                setAllMedia(synced);
              }}
              onOpenGalleryFilter={(f) => {
                setGalleryInitialFilter(f);
                setActiveTab('gallery');
              }}
              onResetDemo={handleResetDemo}
            />
          )}
        </main>

        {/* Water-like Liquid Glass Draggable Navbar */}
        <LiquidNavbar
          activeTab={activeTab}
          onChangeTab={setActiveTab}
          onSearchClick={() => setShowSearch(true)}
        />

        {showSearch && (
          <SearchOverlay
            media={media}
            people={people}
            onClose={() => setShowSearch(false)}
            onSelectMedia={setSelectedMedia}
          />
        )}

        {selectedMedia && !editingMedia && (
          <MediaViewer
            item={selectedMedia}
            onClose={() => setSelectedMedia(null)}
            onEdit={(it) => setEditingMedia(it)}
            onToggleFavorite={handleToggleFavorite}
            onMoveToTrash={handleMoveToTrash}
            onUpdateSubtitles={handleUpdateSubtitles}
          />
        )}

        {editingMedia && (
          <PhotoEditor
            item={editingMedia}
            onClose={() => setEditingMedia(null)}
            onSaveCopy={handleSaveCopy}
            onOverwrite={handleOverwrite}
          />
        )}

        {toast && <div className="glass-toast">{toast}</div>}

        {showSplash && <SplashScreen onDone={() => setShowSplash(false)} />}
      </div>
    </div>
  );
}
