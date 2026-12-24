// =============================================================================
// CUSTOM USER AUDIO STORE (IndexedDB Binary Persistence + Sync Blob URL Cache)
// Stores user-imported MP3/audio files offline on device (Web PWA & Android APK)
// without hitting localStorage's ~5MB quota. Hydrates ObjectURLs into memory so
// HTML5 <audio> playback starts synchronously inside user tap gestures.
// =============================================================================

export type CustomAudioKind = 'bgm' | 'ambient';

export type CustomBgmId = `custom_bgm_${string}`;
export type CustomAmbientId = `custom_ambient_${string}`;

export interface CustomAudioTrack {
  id: CustomBgmId | CustomAmbientId;
  kind: CustomAudioKind;
  name: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  durationSec?: number;
  addedAt: number;
}

interface StoredAudioRecord extends CustomAudioTrack {
  blob: Blob;
}

export interface AddAudioResult {
  added: CustomAudioTrack[];
  rejected: { fileName: string; reason: 'invalid_type' | 'too_large' | 'storage_error' }[];
}

const DB_NAME = 'grimoire_veil_custom_audio_v1';
const DB_VERSION = 1;
const STORE_NAME = 'audio_tracks';
const MAX_SINGLE_FILE_BYTES = 40 * 1024 * 1024; // 40 MB safety cap per file

const AUDIO_EXT_REGEX = /\.(mp3|m4a|wav|ogg|aac|flac|opus|webm)$/i;

export function isCustomBgmId(id: string | null | undefined): id is CustomBgmId {
  return typeof id === 'string' && id.startsWith('custom_bgm_');
}

export function isCustomAmbientId(id: string | null | undefined): id is CustomAmbientId {
  return typeof id === 'string' && id.startsWith('custom_ambient_');
}

export function formatAudioSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 KB';
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export function formatAudioDuration(sec?: number): string {
  if (!sec || !Number.isFinite(sec) || sec <= 0) return '';
  const total = Math.round(sec);
  const mins = Math.floor(total / 60);
  const rem = total % 60;
  return `${mins}:${rem.toString().padStart(2, '0')}`;
}

function cleanDisplayName(fileName: string): string {
  const noExt = fileName.replace(/\.[^/.]+$/, '').trim();
  const normalized = noExt.replace(/[_]+/g, ' ').replace(/\s{2,}/g, ' ').trim();
  return (normalized || fileName || 'Custom Audio').slice(0, 64);
}

function isLikelyAudioFile(file: File): boolean {
  if (file.type && file.type.toLowerCase().startsWith('audio/')) return true;
  if (AUDIO_EXT_REGEX.test(file.name)) return true;
  return false;
}

function probeDurationFromUrl(url: string): Promise<number | undefined> {
  return new Promise((resolve) => {
    try {
      const audio = new Audio();
      audio.preload = 'metadata';
      let settled = false;
      const done = (val?: number) => {
        if (settled) return;
        settled = true;
        audio.removeAttribute('src');
        audio.load();
        resolve(val);
      };
      const timer = window.setTimeout(() => done(undefined), 3000);
      audio.onloadedmetadata = () => {
        window.clearTimeout(timer);
        done(Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : undefined);
      };
      audio.onerror = () => {
        window.clearTimeout(timer);
        done(undefined);
      };
      audio.src = url;
    } catch {
      resolve(undefined);
    }
  });
}

class CustomAudioStoreService {
  private dbPromise: Promise<IDBDatabase | null> | null = null;
  private tracks: CustomAudioTrack[] = [];
  private blobUrls = new Map<string, string>();
  private hydrated = false;
  private listeners = new Set<() => void>();

  private notify() {
    for (const listener of this.listeners) {
      try {
        listener();
      } catch {
        // ignore subscriber errors
      }
    }
  }

  public subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private openDb(): Promise<IDBDatabase | null> {
    if (this.dbPromise) return this.dbPromise;
    if (typeof window === 'undefined' || !('indexedDB' in window)) {
      return Promise.resolve(null);
    }

    this.dbPromise = new Promise((resolve) => {
      try {
        const req = window.indexedDB.open(DB_NAME, DB_VERSION);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains(STORE_NAME)) {
            db.createObjectStore(STORE_NAME, { keyPath: 'id' });
          }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => resolve(null);
      } catch {
        resolve(null);
      }
    });
    return this.dbPromise;
  }

  public async hydrateAll(): Promise<CustomAudioTrack[]> {
    if (this.hydrated) return this.tracks;
    const db = await this.openDb();
    if (!db) {
      this.hydrated = true;
      return this.tracks;
    }

    try {
      const records = await new Promise<StoredAudioRecord[]>((resolve) => {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const store = tx.objectStore(STORE_NAME);
        const req = store.getAll();
        req.onsuccess = () => resolve((req.result as StoredAudioRecord[]) || []);
        req.onerror = () => resolve([]);
      });

      const nextTracks: CustomAudioTrack[] = [];
      for (const rec of records) {
        if (!rec || !rec.id || !rec.blob) continue;
        if (!this.blobUrls.has(rec.id)) {
          try {
            const url = URL.createObjectURL(rec.blob);
            this.blobUrls.set(rec.id, url);
          } catch {
            continue;
          }
        }
        nextTracks.push({
          id: rec.id,
          kind: rec.kind === 'ambient' ? 'ambient' : 'bgm',
          name: rec.name || cleanDisplayName(rec.fileName || 'Audio'),
          fileName: rec.fileName || 'audio.mp3',
          mimeType: rec.mimeType || 'audio/mpeg',
          sizeBytes: rec.sizeBytes || rec.blob.size || 0,
          durationSec: rec.durationSec,
          addedAt: rec.addedAt || Date.now(),
        });
      }

      nextTracks.sort((a, b) => a.addedAt - b.addedAt);
      this.tracks = nextTracks;
      this.hydrated = true;
      this.notify();
    } catch {
      this.hydrated = true;
    }

    return this.tracks;
  }

  public isHydrated(): boolean {
    return this.hydrated;
  }

  public getAllTracks(): CustomAudioTrack[] {
    return this.tracks;
  }

  public getTracksByKind(kind: CustomAudioKind): CustomAudioTrack[] {
    return this.tracks.filter((t) => t.kind === kind);
  }

  public getTrackById(id: string): CustomAudioTrack | undefined {
    return this.tracks.find((t) => t.id === id);
  }

  public getBlobUrl(id: string): string | null {
    return this.blobUrls.get(id) || null;
  }

  public getTotalSizeBytes(): number {
    return this.tracks.reduce((sum, t) => sum + (t.sizeBytes || 0), 0);
  }

  public async addFiles(kind: CustomAudioKind, files: FileList | File[]): Promise<AddAudioResult> {
    const fileArr = Array.from(files);
    const added: CustomAudioTrack[] = [];
    const rejected: AddAudioResult['rejected'] = [];

    const db = await this.openDb();

    for (let i = 0; i < fileArr.length; i++) {
      const file = fileArr[i];
      if (!isLikelyAudioFile(file)) {
        rejected.push({ fileName: file.name, reason: 'invalid_type' });
        continue;
      }
      if (file.size > MAX_SINGLE_FILE_BYTES) {
        rejected.push({ fileName: file.name, reason: 'too_large' });
        continue;
      }

      const rand = Math.random().toString(36).slice(2, 7);
      const id = (
        kind === 'bgm'
          ? `custom_bgm_${Date.now()}_${i}_${rand}`
          : `custom_ambient_${Date.now()}_${i}_${rand}`
      ) as CustomBgmId | CustomAmbientId;

      const mimeType = file.type || 'audio/mpeg';
      // Clone into an independent Blob so Android content:// file handles can safely close
      let storedBlob: Blob;
      try {
        const buffer = await file.arrayBuffer();
        storedBlob = new Blob([buffer], { type: mimeType });
      } catch {
        rejected.push({ fileName: file.name, reason: 'storage_error' });
        continue;
      }

      const blobUrl = URL.createObjectURL(storedBlob);
      const durationSec = await probeDurationFromUrl(blobUrl);

      const meta: CustomAudioTrack = {
        id,
        kind,
        name: cleanDisplayName(file.name),
        fileName: file.name,
        mimeType,
        sizeBytes: storedBlob.size,
        durationSec,
        addedAt: Date.now() + i,
      };

      const record: StoredAudioRecord = {
        ...meta,
        blob: storedBlob,
      };

      if (db) {
        const ok = await new Promise<boolean>((resolve) => {
          try {
            const tx = db.transaction(STORE_NAME, 'readwrite');
            tx.objectStore(STORE_NAME).put(record);
            tx.oncomplete = () => resolve(true);
            tx.onerror = () => resolve(false);
            tx.onabort = () => resolve(false);
          } catch {
            resolve(false);
          }
        });
        if (!ok) {
          URL.revokeObjectURL(blobUrl);
          rejected.push({ fileName: file.name, reason: 'storage_error' });
          continue;
        }
      }

      this.blobUrls.set(id, blobUrl);
      this.tracks = [...this.tracks, meta];
      added.push(meta);
    }

    if (added.length > 0) {
      this.notify();
    }
    return { added, rejected };
  }

  public async renameTrack(id: string, nextName: string): Promise<boolean> {
    const clean = nextName.trim().slice(0, 64);
    if (!clean) return false;
    const target = this.tracks.find((t) => t.id === id);
    if (!target) return false;

    const db = await this.openDb();
    if (db) {
      await new Promise<void>((resolve) => {
        try {
          const tx = db.transaction(STORE_NAME, 'readwrite');
          const store = tx.objectStore(STORE_NAME);
          const getReq = store.get(id);
          getReq.onsuccess = () => {
            const rec = getReq.result as StoredAudioRecord | undefined;
            if (rec) {
              rec.name = clean;
              store.put(rec);
            }
          };
          tx.oncomplete = () => resolve();
          tx.onerror = () => resolve();
        } catch {
          resolve();
        }
      });
    }

    this.tracks = this.tracks.map((t) => (t.id === id ? { ...t, name: clean } : t));
    this.notify();
    return true;
  }

  public async deleteTrack(id: string): Promise<boolean> {
    const exists = this.tracks.some((t) => t.id === id);
    if (!exists) return false;

    const db = await this.openDb();
    if (db) {
      await new Promise<void>((resolve) => {
        try {
          const tx = db.transaction(STORE_NAME, 'readwrite');
          tx.objectStore(STORE_NAME).delete(id);
          tx.oncomplete = () => resolve();
          tx.onerror = () => resolve();
        } catch {
          resolve();
        }
      });
    }

    const oldUrl = this.blobUrls.get(id);
    if (oldUrl) {
      try {
        URL.revokeObjectURL(oldUrl);
      } catch {
        // ignore
      }
      this.blobUrls.delete(id);
    }

    this.tracks = this.tracks.filter((t) => t.id !== id);
    this.notify();
    return true;
  }
}

export const customAudioStore = new CustomAudioStoreService();
