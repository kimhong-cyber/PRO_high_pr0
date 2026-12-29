import { nowTimestamp } from '../icons.js';
import { state, notify } from '../store.js';

const urlRegistry = new Map();

/** Guesses a MIME type from an attachment filename extension. */
export function guessMimeType(filename = '') {
  const ext = String(filename).split('.').pop()?.toLowerCase() || '';
  if (ext === 'pdf') return 'application/pdf';
  if (ext === 'png') return 'image/png';
  if (ext === 'jpg' || ext === 'jpeg') return 'image/jpeg';
  if (ext === 'webp') return 'image/webp';
  if (ext === 'gif') return 'image/gif';
  if (ext === 'svg') return 'image/svg+xml';
  if (ext === 'txt') return 'text/plain';
  if (ext === 'csv') return 'text/csv';
  if (ext === 'json') return 'application/json';
  return 'application/octet-stream';
}

/**
 * Builds an attachment metadata record from a browser File, keeping both
 * an immediate Blob URL (for fast in-session viewing) and a Data URL (for reload persistence).
 */
export function createAttachmentRecord(file, uploadedAt = nowTimestamp()) {
  const id = `att-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const mimeType = file.type || guessMimeType(file.name);
  const blobUrl =
    typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function' ? URL.createObjectURL(file) : '';
  if (blobUrl) {
    urlRegistry.set(id, { url: blobUrl, mimeType });
  }
  const entry = {
    id,
    name: file.name,
    size: `${Math.max(1, Math.round(file.size / 1024))} KB`,
    mimeType,
    url: blobUrl,
    dataUrl: '',
    textContent: '',
    uploadedAt,
  };
  if (typeof FileReader !== 'undefined' && file.size <= 2 * 1024 * 1024) {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        entry.dataUrl = reader.result;
        if (state.drawer?.kind === 'attachment' && state.drawer?.file?.id === id) {
          notify();
        }
      }
    };
    reader.readAsDataURL(file);
    if (mimeType.startsWith('text/') || mimeType === 'application/json') {
      const txtReader = new FileReader();
      txtReader.onload = () => {
        if (typeof txtReader.result === 'string') {
          entry.textContent = txtReader.result;
          if (state.drawer?.kind === 'attachment' && state.drawer?.file?.id === id) {
            notify();
          }
        }
      };
      txtReader.readAsText(file);
    }
  }
  return entry;
}

/** Looks up the matching attachment object across active forms, saved records, or modal files. */
export function findAttachmentRecord({ attId, name, size, time }) {
  const pools = [
    ...Object.values(state.forms || {}).map((f) => f?.attachments),
    ...(state.prs || []).map((r) => r?.attachments),
    ...(state.prs || []).flatMap((r) =>
      (r?.items || []).flatMap((it) =>
        (it?.specRequests || []).flatMap((s) => [s?.requestFiles, s?.answerFiles])
      )
    ),
    ...(state.pqs || []).map((r) => r?.attachments),
    ...(state.pas || []).map((r) => r?.attachments),
    ...(state.pos || []).map((r) => r?.attachments),
    state.modal?.files,
  ];
  if (attId) {
    for (const list of pools) {
      if (!Array.isArray(list)) continue;
      const hit = list.find((a) => a && a.id === attId);
      if (hit) return hit;
    }
  }
  if (name) {
    for (const list of pools) {
      if (!Array.isArray(list)) continue;
      const hit = list.find((a) => a && a.name === name);
      if (hit) return hit;
    }
  }
  return { id: attId || '', name: name || 'Attachment', size: size || '', uploadedAt: time || '' };
}

/** Resolves a valid viewable source URL and MIME type for an attachment object. */
export function resolveAttachmentSource(file) {
  if (!file) return { src: '', mimeType: '' };
  const live = file.id ? urlRegistry.get(file.id) : null;
  const persistedSafeUrl = file.url && !file.url.startsWith('blob:') ? file.url : '';
  const src = live?.url || file.dataUrl || persistedSafeUrl || '';
  const mimeType = file.mimeType || live?.mimeType || guessMimeType(file.name);
  return { src, mimeType };
}
