// Part photos stored in the browser (IndexedDB), keyed by part id.
const DB = "drone-parts", STORE = "photos";
function open(): Promise<IDBDatabase> {
  return new Promise((res, rej) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE);
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
}
async function tx<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await open();
  return new Promise((res, rej) => {
    const req = fn(db.transaction(STORE, mode).objectStore(STORE));
    req.onsuccess = () => res(req.result);
    req.onerror = () => rej(req.error);
  });
}
export async function loadAllPhotos(): Promise<Record<string, string>> {
  const db = await open();
  return new Promise((res, rej) => {
    const out: Record<string, string> = {};
    const req = db.transaction(STORE).objectStore(STORE).openCursor();
    req.onsuccess = () => { const c = req.result; if (c) { out[String(c.key)] = c.value as string; c.continue(); } else res(out); };
    req.onerror = () => rej(req.error);
  });
}
export const savePhoto = (id: string, dataUrl: string) => tx("readwrite", (s) => s.put(dataUrl, id));
export const deletePhoto = (id: string) => tx("readwrite", (s) => s.delete(id));
/** "" stored = user removed the built-in photo. */
export async function resizeImage(file: File, max = 900): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image(); img.src = url; await img.decode();
    const k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
    const c = document.createElement("canvas");
    c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
    c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL("image/jpeg", 0.85);
  } finally { URL.revokeObjectURL(url); }
}
