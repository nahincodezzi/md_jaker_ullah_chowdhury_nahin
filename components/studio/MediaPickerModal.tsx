'use client';

import { useState } from 'react';
import { deleteMediaAction, renameMediaAction, uploadMediaAction } from '@/lib/actions/cms';

export interface MediaLibraryRow {
  id: string;
  filename: string;
  storage_path: string;
  public_url: string;
  mime_type: string;
  bytes: number;
  alt_text: string;
}

interface MediaPickerModalProps {
  open: boolean;
  mediaList: MediaLibraryRow[];
  aspectHint?: '4:5' | '16:10' | 'free';
  onClose: () => void;
  onSelect: (media: MediaLibraryRow) => void;
  onMediaMutated: (next: MediaLibraryRow[]) => void;
}

async function compressAndCropToWebp(file: File, aspectHint: '4:5' | '16:10' | 'free'): Promise<File> {
  if (file.type === 'image/svg+xml' || file.type === 'image/x-icon') return file;

  const imgBitmap = await createImageBitmap(file);
  const srcW = imgBitmap.width;
  const srcH = imgBitmap.height;

  let cropW = srcW;
  let cropH = srcH;
  let sx = 0;
  let sy = 0;

  if (aspectHint === '4:5') {
    const targetRatio = 4 / 5;
    const srcRatio = srcW / srcH;
    if (srcRatio > targetRatio) {
      cropW = Math.round(srcH * targetRatio);
      sx = Math.round((srcW - cropW) / 2);
    } else {
      cropH = Math.round(srcW / targetRatio);
      sy = Math.round((srcH - cropH) * 0.2);
    }
  } else if (aspectHint === '16:10') {
    const targetRatio = 16 / 10;
    const srcRatio = srcW / srcH;
    if (srcRatio > targetRatio) {
      cropW = Math.round(srcH * targetRatio);
      sx = Math.round((srcW - cropW) / 2);
    } else {
      cropH = Math.round(srcW / targetRatio);
      sy = Math.round((srcH - cropH) / 2);
    }
  }

  const maxDim = 1600;
  const scale = Math.min(1, maxDim / Math.max(cropW, cropH));
  const outW = Math.max(1, Math.round(cropW * scale));
  const outH = Math.max(1, Math.round(cropH * scale));

  const canvas = document.createElement('canvas');
  canvas.width = outW;
  canvas.height = outH;
  const ctx = canvas.getContext('2d');
  if (!ctx) return file;

  ctx.drawImage(imgBitmap, sx, sy, cropW, cropH, 0, 0, outW, outH);
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/webp', 0.88));
  if (!blob) return file;

  const webpName = file.name.replace(/\.[^.]+$/, '') + '.webp';
  return new File([blob], webpName, { type: 'image/webp' });
}

export function MediaPickerModal({
  open,
  mediaList,
  aspectHint = 'free',
  onClose,
  onSelect,
  onMediaMutated,
}: MediaPickerModalProps) {
  const [search, setSearch] = useState('');
  const [altText, setAltText] = useState('');
  const [uploading, setUploading] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  if (!open) return null;

  const filtered = mediaList.filter(
    (m) =>
      m.filename.toLowerCase().includes(search.toLowerCase()) ||
      m.alt_text.toLowerCase().includes(search.toLowerCase())
  );

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawFile = e.target.files?.[0];
    if (!rawFile) return;
    if (!altText.trim()) {
      setStatusMsg('Please enter mandatory Alt Text before uploading.');
      return;
    }

    setUploading(true);
    setStatusMsg(null);
    try {
      const processed = await compressAndCropToWebp(rawFile, aspectHint);
      const fd = new FormData();
      fd.set('file', processed);
      fd.set('alt_text', altText.trim());
      const res = await uploadMediaAction(fd);
      if (res.ok && res.media) {
        const nextList = [res.media as MediaLibraryRow, ...mediaList];
        onMediaMutated(nextList);
        setAltText('');
        setStatusMsg(`Uploaded ${(res.media as MediaLibraryRow).filename}`);
      }
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleDelete = async (item: MediaLibraryRow) => {
    if (!window.confirm(`Delete "${item.filename}"?`)) return;
    setStatusMsg(null);
    const res = await deleteMediaAction(item.id);
    if (!res.ok) {
      setStatusMsg(res.error);
      return;
    }
    onMediaMutated(mediaList.filter((m) => m.id !== item.id));
    setStatusMsg(`Deleted ${item.filename}`);
  };

  const handleRename = async (item: MediaLibraryRow) => {
    const nextAlt = window.prompt('Update Alt Text:', item.alt_text);
    if (!nextAlt || !nextAlt.trim()) return;
    await renameMediaAction(item.id, item.filename, nextAlt.trim());
    onMediaMutated(mediaList.map((m) => (m.id === item.id ? { ...m, alt_text: nextAlt.trim() } : m)));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4" role="dialog" aria-modal="true">
      <div className="flex max-h-[88vh] w-full max-w-4xl flex-col overflow-hidden rounded-xl border border-slate-700 bg-slate-900 text-slate-100">
        <div className="flex items-center justify-between border-b border-slate-800 px-4 py-3">
          <div>
            <h3 className="text-base font-semibold">Media Library</h3>
            <p className="text-xs text-slate-400">
              Auto-crops ({aspectHint}) and compresses uploads to WebP; SVGs are sanitized server-side.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-700 px-3 py-1 text-xs hover:bg-slate-800"
          >
            Close
          </button>
        </div>

        <div className="grid gap-3 border-b border-slate-800 bg-slate-950/60 p-4 md:grid-cols-3">
          <input
            type="search"
            placeholder="Search media by filename or alt text..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-slate-100"
          />
          <input
            type="text"
            placeholder="Mandatory Alt Text for new upload *"
            value={altText}
            onChange={(e) => setAltText(e.target.value)}
            className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-slate-100"
          />
          <label className="flex cursor-pointer items-center justify-center rounded-lg bg-emerald-600 px-3 py-2 text-xs font-medium text-white hover:bg-emerald-500">
            {uploading ? 'Processing...' : 'Upload Image / SVG'}
            <input
              type="file"
              accept="image/webp,image/png,image/jpeg,image/svg+xml"
              className="hidden"
              disabled={uploading}
              onChange={handleUpload}
            />
          </label>
        </div>

        {statusMsg && (
          <div className="border-b border-slate-800 bg-slate-800/70 px-4 py-2 text-xs text-amber-300">{statusMsg}</div>
        )}

        <div className="grid flex-1 grid-cols-2 gap-3 overflow-y-auto p-4 sm:grid-cols-3 md:grid-cols-4">
          {filtered.map((item) => (
            <div key={item.id} className="flex flex-col rounded-lg border border-slate-800 bg-slate-950 p-2">
              <div className="mb-2 aspect-video overflow-hidden rounded bg-slate-900">
                <img src={item.public_url} alt={item.alt_text} className="h-full w-full object-contain" />
              </div>
              <p className="truncate text-xs font-medium text-slate-200">{item.filename}</p>
              <p className="truncate text-[11px] text-slate-400">{item.alt_text}</p>
              <div className="mt-2 flex flex-wrap gap-1">
                <button
                  type="button"
                  onClick={() => {
                    onSelect(item);
                    onClose();
                  }}
                  className="flex-1 rounded bg-emerald-600 px-2 py-1 text-[11px] font-medium text-white hover:bg-emerald-500"
                >
                  Use
                </button>
                <button
                  type="button"
                  onClick={() => handleRename(item)}
                  className="rounded border border-slate-700 px-2 py-1 text-[11px] hover:bg-slate-800"
                >
                  Alt
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(item)}
                  className="rounded border border-red-900/60 px-2 py-1 text-[11px] text-red-400 hover:bg-red-950"
                >
                  Del
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
