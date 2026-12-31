// ==========================================================================
// DXP Gallery — In-Browser Auto Face Detection & Person Clustering Engine
// Uses native FaceDetector API when available (Android Chrome/WebView)
// with a smart canvas portrait/skin-region fallback for universal support.
// ==========================================================================

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

function cropFaceThumbnail(img, box) {
  const canvas = document.createElement('canvas');
  canvas.width = 160;
  canvas.height = 160;
  const ctx = canvas.getContext('2d');
  const padX = box.width * 0.25;
  const padY = box.height * 0.25;
  const sx = Math.max(0, box.x - padX);
  const sy = Math.max(0, box.y - padY);
  const sw = Math.min(img.width - sx, box.width + padX * 2);
  const sh = Math.min(img.height - sy, box.height + padY * 2);
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, 160, 160);
  const data = ctx.getImageData(40, 40, 80, 80).data;
  let r = 0, g = 0, b = 0, count = 0;
  for (let i = 0; i < data.length; i += 16) {
    r += data[i];
    g += data[i + 1];
    b += data[i + 2];
    count++;
  }
  const signature = count ? [Math.round(r / count), Math.round(g / count), Math.round(b / count)] : [160, 120, 140];
  return {
    avatar: canvas.toDataURL('image/jpeg', 0.85),
    signature,
  };
}

function colorDistance(a, b) {
  if (!a || !b) return 999;
  return Math.sqrt(
    Math.pow((a[0] || 0) - (b[0] || 0), 2) +
    Math.pow((a[1] || 0) - (b[1] || 0), 2) +
    Math.pow((a[2] || 0) - (b[2] || 0), 2)
  );
}

// Lightweight fallback detector analyzing upper-center skin-tone probability region
function fallbackPortraitDetect(img) {
  try {
    const w = 160;
    const h = Math.max(120, Math.round((img.height / Math.max(1, img.width)) * w));
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0, w, h);
    const data = ctx.getImageData(0, 0, w, h).data;

    let minX = w, minY = h, maxX = 0, maxY = 0, skinPixels = 0;
    for (let y = Math.floor(h * 0.08); y < Math.floor(h * 0.72); y++) {
      for (let x = Math.floor(w * 0.14); x < Math.floor(w * 0.86); x++) {
        const i = (y * w + x) * 4;
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        const isSkin =
          r > 88 && g > 48 && b > 30 &&
          r > g && r > b &&
          Math.abs(r - g) > 12 &&
          r - b > 18;
        if (isSkin) {
          skinPixels++;
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }

    const total = w * h;
    if (skinPixels > total * 0.035 && maxX > minX + 18 && maxY > minY + 18) {
      const scaleX = img.width / w;
      const scaleY = img.height / h;
      return [
        {
          boundingBox: {
            x: minX * scaleX,
            y: minY * scaleY,
            width: Math.min((maxX - minX) * scaleX, img.width * 0.65),
            height: Math.min((maxY - minY) * scaleY, img.height * 0.65),
          },
        },
      ];
    }
  } catch {
    // Ignore CORS / canvas read failures
  }
  return [];
}

export async function detectFacesInImage(src) {
  const img = await loadImage(src);
  let faces = [];

  if (typeof window !== 'undefined' && 'FaceDetector' in window) {
    try {
      const detector = new window.FaceDetector({ fastMode: true, maxDetectedFaces: 6 });
      faces = await detector.detect(img);
    } catch {
      faces = fallbackPortraitDetect(img);
    }
  } else {
    faces = fallbackPortraitDetect(img);
  }

  return faces.map((f) => {
    const box = f.boundingBox || { x: 0, y: 0, width: img.width * 0.4, height: img.height * 0.4 };
    const { avatar, signature } = cropFaceThumbnail(img, box);
    return { box, avatar, signature };
  });
}

export async function clusterMediaFaces(mediaList, existingPeople = []) {
  const people = existingPeople.map((p) => ({
    ...p,
    mediaIds: [...(p.mediaIds || [])],
  }));
  const updatedMedia = [];
  let facesDetectedTotal = 0;

  for (const item of mediaList) {
    if (item.type !== 'image' || item.mimeType === 'image/svg+xml') {
      updatedMedia.push(item);
      continue;
    }

    try {
      const faces = await detectFacesInImage(item.src);
      const assignedIds = new Set(item.personIds || []);

      for (const face of faces) {
        facesDetectedTotal++;
        let matched = null;
        let bestDist = 48; // Similarity threshold

        for (const p of people) {
          const d = colorDistance(face.signature, p.signature);
          if (d < bestDist) {
            bestDist = d;
            matched = p;
          }
        }

        if (matched) {
          assignedIds.add(matched.id);
          if (!matched.mediaIds.includes(item.id)) {
            matched.mediaIds.push(item.id);
          }
        } else {
          const newId = `person-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
          const newPerson = {
            id: newId,
            name: `Person ${people.length + 1}`,
            avatar: face.avatar,
            signature: face.signature,
            mediaIds: [item.id],
          };
          people.push(newPerson);
          assignedIds.add(newId);
        }
      }

      updatedMedia.push({
        ...item,
        personIds: Array.from(assignedIds),
      });
    } catch {
      updatedMedia.push(item);
    }
  }

  return { people, updatedMedia, facesDetectedTotal };
}
