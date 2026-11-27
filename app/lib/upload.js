// Alleen in de browser gebruikt.

// Verkleint een foto vóór het uploaden, zodat telefoonfoto's (vaak 5 MB of meer) klein genoeg worden.
export async function shrinkImage(file, maxDim = 1600, quality = 0.82) {
  if (!file.type.startsWith('image/') || file.type === 'image/gif') return file;
  try {
    const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' });
    const scale = Math.min(1, maxDim / Math.max(bmp.width, bmp.height));
    const w = Math.round(bmp.width * scale);
    const h = Math.round(bmp.height * scale);
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    canvas.getContext('2d').drawImage(bmp, 0, 0, w, h);
    const blob = await new Promise((res) => canvas.toBlob(res, 'image/jpeg', quality));
    if (!blob) return file;
    const base = (file.name || 'foto').replace(/\.[^.]+$/, '');
    return new File([blob], `${base}.jpg`, { type: 'image/jpeg' });
  } catch {
    return file;
  }
}

// Geeft { url, name, mime, size } terug, of gooit een Error met een leesbare melding.
export async function uploadFile(file, purpose, actorId) {
  const prepared = await shrinkImage(file, purpose === 'photo' ? 600 : 1600);
  if (prepared.size > 4 * 1024 * 1024) throw new Error('Het bestand is te groot (maximaal 4 MB).');
  const form = new FormData();
  form.append('file', prepared);
  form.append('purpose', purpose);
  form.append('actorId', actorId);
  const r = await fetch('/api/upload', { method: 'POST', body: form });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || 'Uploaden mislukt.');
  return j;
}
