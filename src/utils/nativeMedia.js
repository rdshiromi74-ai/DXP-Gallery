// ==========================================================================
// DXP Gallery — Native Android Device Gallery Bridge
// Automatically loads REAL photos & videos from the user's phone MediaStore
// inside the Android APK (gracefully skips on desktop/localhost).
// ==========================================================================

export async function loadPhoneMediaFromDevice(limit = 180) {
  try {
    const cap = typeof window !== 'undefined' ? window.Capacitor : null;
    const plugin = cap?.Plugins?.DXPMedia;
    if (!plugin || !cap.isNativePlatform?.()) {
      return { native: false, granted: false, items: [] };
    }

    const res = await plugin.requestAndLoad({ limit });
    if (!res?.granted) {
      return { native: true, granted: false, items: [] };
    }

    const items = (res.items || []).map((raw) => {
      const dt = new Date(raw.createdAtMs || Date.now());
      const webSrc = cap.convertFileSrc ? cap.convertFileSrc(raw.contentUri) : raw.contentUri;
      return {
        id: raw.id,
        name: raw.name || 'Untitled',
        type: raw.type || 'image',
        mimeType: raw.mimeType || 'image/jpeg',
        src: webSrc,
        createdAt: dt.toISOString(),
        dateKey: dt.toISOString().slice(0, 10),
        year: String(dt.getFullYear()),
        favorite: false,
        edited: false,
        size: raw.size || 0,
        album: raw.album || 'Camera',
        personIds: [],
        subtitles: [],
        tags: [raw.type || 'photo', String(dt.getFullYear()), raw.album || 'Camera'],
        isDeviceMedia: true,
      };
    });

    return { native: true, granted: true, items };
  } catch {
    return { native: false, granted: false, items: [] };
  }
}
