import React, { useState, useRef } from 'react';
import {
  Image as ImageIcon,
  Upload,
  Cloud,
  RefreshCw,
  ExternalLink,
  Eye,
  EyeOff,
  Trash2,
  Check,
  AlertCircle
} from 'lucide-react';
import { dataService, GalleryPhotoItem } from '../services/dataService';

interface AdminGalleryTabProps {
  photos: GalleryPhotoItem[];
  r2Configured: boolean;
  d1Configured: boolean;
  isOffline: boolean;
  isLoading: boolean;
  onRefresh: () => Promise<void> | void;
  onOpenPublicGallery: () => void;
  onNotifySuccess: (msg: string) => void;
  onNotifyError: (msg: string) => void;
}

const MAX_CLIENT_DIMENSION = 1800;
const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/avif']);

function formatBytes(bytes?: number): string {
  if (!bytes || !Number.isFinite(bytes)) return '—';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

async function optimizeImageForWeb(
  file: File
): Promise<{ blob: Blob; filename: string }> {
  // Skip tiny files or unsupported decode cases
  if (file.size <= 220 * 1024) {
    return { blob: file, filename: file.name };
  }

  try {
    const bitmap = await createImageBitmap(file);
    try {
      const scale = Math.min(1, MAX_CLIENT_DIMENSION / Math.max(bitmap.width, bitmap.height));
      const targetW = Math.max(1, Math.round(bitmap.width * scale));
      const targetH = Math.max(1, Math.round(bitmap.height * scale));

      const canvas = document.createElement('canvas');
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext('2d');
      if (!ctx) return { blob: file, filename: file.name };

      ctx.drawImage(bitmap, 0, 0, targetW, targetH);

      const webpBlob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob((res) => resolve(res), 'image/webp', 0.86)
      );

      if (webpBlob && webpBlob.size > 0 && webpBlob.size < file.size) {
        const baseName = file.name.replace(/\.[^.]+$/, '') || 'aneri-photo';
        return { blob: webpBlob, filename: `${baseName}.webp` };
      }
      return { blob: file, filename: file.name };
    } finally {
      bitmap.close();
    }
  } catch {
    return { blob: file, filename: file.name };
  }
}

const AdminGalleryTab: React.FC<AdminGalleryTabProps> = ({
  photos,
  r2Configured,
  d1Configured,
  isOffline,
  isLoading,
  onRefresh,
  onOpenPublicGallery,
  onNotifySuccess,
  onNotifyError
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [captionInput, setCaptionInput] = useState('');
  const [optimizeWebp, setOptimizeWebp] = useState(true);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<{ current: number; total: number } | null>(null);
  const [captionDrafts, setCaptionDrafts] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const handleFilesSelected = async (fileList: FileList | File[]) => {
    const rawFiles = Array.from(fileList || []);
    if (rawFiles.length === 0) return;

    const validFiles = rawFiles.filter((file) => {
      if (file.type && !ALLOWED_MIME_TYPES.has(file.type.toLowerCase())) {
        return false;
      }
      if (file.size > 10 * 1024 * 1024 && !optimizeWebp) {
        return false;
      }
      return true;
    });

    if (validFiles.length === 0) {
      onNotifyError('Выберите фото в формате JPG, PNG, WebP или AVIF (до 10 МБ). SVG не поддерживается.');
      return;
    }

    setUploadProgress({ current: 0, total: validFiles.length });
    let uploadedCount = 0;
    let lastError = '';

    for (let i = 0; i < validFiles.length; i++) {
      setUploadProgress({ current: i + 1, total: validFiles.length });
      const file = validFiles[i];

      const prepared = optimizeWebp
        ? await optimizeImageForWeb(file)
        : { blob: file, filename: file.name };

      if (prepared.blob.size > 10 * 1024 * 1024) {
        lastError = `Файл "${file.name}" превышает 10 МБ даже после сжатия.`;
        continue;
      }

      const res = await dataService.uploadAdminGalleryPhoto(
        prepared.blob,
        captionInput.trim() || undefined,
        prepared.filename
      );

      if (res.ok) {
        uploadedCount++;
      } else {
        lastError = res.error || 'Ошибка загрузки в R2.';
      }
    }

    setUploadProgress(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }

    if (uploadedCount > 0) {
      setCaptionInput('');
      await onRefresh();
      onNotifySuccess(
        uploadedCount === 1
          ? 'Фото загружено в Cloudflare R2 и сразу появилось в галерее.'
          : `Загружено фото в Cloudflare R2: ${uploadedCount} из ${validFiles.length}.`
      );
    }

    if (lastError && uploadedCount < validFiles.length) {
      onNotifyError(lastError);
    }
  };

  const handleSaveCaption = async (photo: GalleryPhotoItem) => {
    const draft = captionDrafts[photo.id];
    if (draft === undefined) return;
    setBusyId(photo.id);
    const res = await dataService.updateAdminGalleryPhoto({
      id: photo.id,
      caption: draft.trim() || null
    });
    setBusyId(null);

    if (res.ok) {
      setCaptionDrafts((prev) => {
        const next = { ...prev };
        delete next[photo.id];
        return next;
      });
      await onRefresh();
      onNotifySuccess('Подпись к фото обновлена.');
    } else {
      onNotifyError(res.error || 'Не удалось обновить подпись.');
    }
  };

  const handleToggleActive = async (photo: GalleryPhotoItem) => {
    const nextActive = photo.isActive ? 0 : 1;
    setBusyId(photo.id);
    const res = await dataService.updateAdminGalleryPhoto({
      id: photo.id,
      is_active: nextActive
    });
    setBusyId(null);

    if (res.ok) {
      await onRefresh();
      onNotifySuccess(nextActive ? 'Фото отображается в галерее.' : 'Фото скрыто из публичной галереи.');
    } else {
      onNotifyError(res.error || 'Не удалось изменить видимость фото.');
    }
  };

  const handleDelete = async (photo: GalleryPhotoItem) => {
    setBusyId(photo.id);
    const res = await dataService.deleteAdminGalleryPhoto(photo.id);
    setBusyId(null);
    setConfirmDeleteId(null);

    if (res.ok) {
      await onRefresh();
      onNotifySuccess('Фото удалено из Cloudflare R2 и базы D1.');
    } else {
      onNotifyError(res.error || 'Не удалось удалить фото.');
    }
  };

  return (
    <div className="space-y-6 max-w-6xl">
      {/* Header & R2 Status Card */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-stone-200 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-stone-100">
          <div className="space-y-1">
            <h2 className="text-lg font-serif font-bold text-stone-900 flex items-center gap-2">
              <ImageIcon size={18} className="text-primary shrink-0" />
              <span>Галерея работ (Cloudflare R2 + D1)</span>
            </h2>
            <p className="text-xs text-stone-600 leading-relaxed max-w-2xl">
              Загруженные сюда фотографии сохраняются в Cloudflare R2 и автоматически появляются в начале страницы «Галерея» на сайте.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onRefresh()}
              disabled={isLoading}
              className="px-3.5 py-2 rounded-xl border border-stone-200 bg-stone-50 hover:bg-stone-100 text-stone-700 text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <RefreshCw size={14} className={isLoading ? 'animate-spin' : ''} />
              <span>Обновить</span>
            </button>
            <button
              type="button"
              onClick={onOpenPublicGallery}
              className="px-3.5 py-2 rounded-xl bg-stone-900 hover:bg-primary text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
            >
              <ExternalLink size={14} />
              <span>Открыть галерею</span>
            </button>
          </div>
        </div>

        {/* Binding Status Pills */}
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <div
            className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border font-medium ${
              r2Configured
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-amber-50 border-amber-200 text-amber-800'
            }`}
          >
            <Cloud size={14} />
            <span>
              R2 Bucket (<span className="font-mono">GALLERY_BUCKET</span>):{' '}
              <strong>{r2Configured ? 'Подключён' : isOffline ? 'Только на aneri.lv' : 'Не привязан'}</strong>
            </span>
          </div>

          <div
            className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border font-medium ${
              d1Configured
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-stone-100 border-stone-200 text-stone-600'
            }`}
          >
            <span>
              Индекс D1: <strong>{d1Configured ? 'Подключён' : 'Офлайн'}</strong>
            </span>
          </div>

          <div className="text-stone-500 font-mono tabular-nums ml-auto">
            Фото в R2: <strong className="text-stone-900">{photos.length}</strong>
          </div>
        </div>

        {/* Cloudflare R2 Bucket Setup Notice if not active yet */}
        {!r2Configured && (
          <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-950 text-xs space-y-2">
            <div className="flex items-center gap-2 font-bold">
              <AlertCircle size={15} className="text-amber-700 shrink-0" />
              <span>Что нужно сделать один раз в Cloudflare Dashboard (привязка GALLERY_BUCKET уже прописана в wrangler.jsonc)</span>
            </div>
            <ol className="list-decimal list-inside space-y-1 text-amber-900 leading-relaxed">
              <li>
                В левом меню Cloudflare откройте <strong>R2 Object Storage → Create bucket</strong> и создайте бакет с точным именем{' '}
                <code className="px-1.5 py-0.5 rounded bg-white border border-amber-200 font-mono">aneri-gallery</code> (кнопка «+ Add» в Bindings отключена, так как привязки берутся из файла конфигурации).
              </li>
              <li>
                Загрузите свежий архив с сайтом в GitHub (<code className="px-1.5 py-0.5 rounded bg-white border border-amber-200 font-mono">pomellius-LV/anerilv</code>) — Cloudflare Pages автоматически подключит <code className="px-1.5 py-0.5 rounded bg-white border border-amber-200 font-mono">GALLERY_BUCKET</code> при сборке.
              </li>
            </ol>
          </div>
        )}
      </div>

      {/* Upload Panel */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-stone-200 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
          <div className="md:col-span-2">
            <label htmlFor="gallery-caption-input" className="block text-xs font-bold text-stone-700 mb-1.5">
              Подпись к фото (необязательно — для SEO и подсказки в галерее)
            </label>
            <input
              id="gallery-caption-input"
              type="text"
              maxLength={160}
              value={captionInput}
              onChange={(e) => setCaptionInput(e.target.value)}
              placeholder="Напр.: Balayage krāsošana un matu botokss · Rīga, Ķengarags"
              className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs text-stone-900 focus:outline-none focus:border-primary"
            />
          </div>

          <label className="inline-flex items-center gap-2.5 text-xs text-stone-700 font-medium py-2.5 px-3 rounded-xl bg-stone-50 border border-stone-200 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={optimizeWebp}
              onChange={(e) => setOptimizeWebp(e.target.checked)}
              className="rounded accent-primary"
            />
            <span>Сжать до 1800px WebP перед отправкой</span>
          </label>
        </div>

        {/* Dropzone */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            if (e.dataTransfer.files?.length) {
              handleFilesSelected(e.dataTransfer.files);
            }
          }}
          onClick={() => {
            if (!uploadProgress) fileInputRef.current?.click();
          }}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if ((e.key === 'Enter' || e.key === ' ') && !uploadProgress) {
              e.preventDefault();
              fileInputRef.current?.click();
            }
          }}
          className={`rounded-2xl border-2 border-dashed p-8 text-center transition-colors cursor-pointer ${
            isDragging
              ? 'border-primary bg-rose-50/70'
              : 'border-stone-300 bg-stone-50/70 hover:border-primary/70 hover:bg-stone-50'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp,image/avif,.jpg,.jpeg,.png,.webp,.avif"
            onChange={(e) => {
              if (e.target.files?.length) {
                handleFilesSelected(e.target.files);
              }
            }}
            className="hidden"
          />

          <div className="mx-auto w-12 h-12 rounded-2xl bg-white border border-stone-200 flex items-center justify-center text-primary shadow-sm mb-3">
            {uploadProgress ? <RefreshCw size={22} className="animate-spin" /> : <Upload size={22} />}
          </div>

          {uploadProgress ? (
            <div className="space-y-1">
              <p className="text-sm font-bold text-stone-900 tabular-nums">
                Загрузка в Cloudflare R2: {uploadProgress.current} / {uploadProgress.total}...
              </p>
              <p className="text-xs text-stone-500">Пожалуйста, не закрывайте страницу до завершения.</p>
            </div>
          ) : (
            <div className="space-y-1">
              <p className="text-sm font-bold text-stone-900">
                Перетащите фотографии сюда или нажмите, чтобы выбрать файлы
              </p>
              <p className="text-xs text-stone-500">
                Можно выбрать сразу несколько фото · JPG, PNG, WebP, AVIF (до 10 МБ на файл)
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Uploaded R2 Photos Grid */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-stone-200 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-bold uppercase tracking-wider text-stone-700">
            Загруженные фото в R2 ({photos.length})
          </h3>
          <span className="text-xs text-stone-500">Новые фото отображаются первыми в галерее</span>
        </div>

        {photos.length === 0 ? (
          <div className="py-12 text-center border border-dashed border-stone-200 rounded-xl space-y-2">
            <ImageIcon size={28} className="mx-auto text-stone-300" />
            <p className="text-xs font-semibold text-stone-600">
              В Cloudflare R2 пока нет загруженных фотографий.
            </p>
            <p className="text-xs text-stone-400">
              Базовые фото из архива портфолио по-прежнему отображаются на сайте.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {photos.map((photo) => {
              const draftCaption =
                captionDrafts[photo.id] !== undefined
                  ? captionDrafts[photo.id]
                  : photo.caption || '';
              const captionChanged =
                captionDrafts[photo.id] !== undefined &&
                captionDrafts[photo.id].trim() !== (photo.caption || '').trim();
              const isBusy = busyId === photo.id;

              return (
                <div
                  key={photo.id}
                  className={`rounded-2xl border overflow-hidden flex flex-col bg-stone-50/50 transition-opacity ${
                    photo.isActive ? 'border-stone-200' : 'border-stone-200 opacity-70'
                  }`}
                >
                  <div className="relative aspect-[4/3] bg-stone-900 overflow-hidden">
                    <img
                      src={photo.url}
                      alt={photo.caption || 'Salons Aneri photo'}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-2 left-2 flex items-center gap-1.5">
                      <span
                        className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider ${
                          photo.isActive
                            ? 'bg-emerald-600/90 text-white'
                            : 'bg-stone-800/90 text-stone-200'
                        }`}
                      >
                        {photo.isActive ? 'На сайте' : 'Скрыто'}
                      </span>
                    </div>
                    <span className="absolute top-2 right-2 px-2 py-0.5 rounded-md bg-stone-900/75 text-white text-[10px] font-mono tabular-nums">
                      {formatBytes(photo.sizeBytes)}
                    </span>
                  </div>

                  <div className="p-3.5 space-y-3 flex-1 flex flex-col justify-between bg-white">
                    <div className="flex items-center gap-1.5">
                      <input
                        type="text"
                        maxLength={160}
                        value={draftCaption}
                        onChange={(e) =>
                          setCaptionDrafts((prev) => ({
                            ...prev,
                            [photo.id]: e.target.value
                          }))
                        }
                        placeholder="Добавить подпись..."
                        className="flex-1 min-w-0 px-2.5 py-1.5 bg-stone-50 border border-stone-200 rounded-lg text-xs text-stone-800 focus:outline-none focus:border-primary"
                      />
                      {captionChanged && (
                        <button
                          type="button"
                          onClick={() => handleSaveCaption(photo)}
                          disabled={isBusy}
                          className="px-2.5 py-1.5 rounded-lg bg-primary hover:bg-rose-700 text-white text-xs font-bold inline-flex items-center gap-1 shrink-0"
                        >
                          <Check size={13} />
                          <span>OK</span>
                        </button>
                      )}
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-stone-100 text-xs">
                      <button
                        type="button"
                        onClick={() => handleToggleActive(photo)}
                        disabled={isBusy}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-stone-200 bg-stone-50 hover:bg-stone-100 text-stone-700 font-semibold transition-colors"
                      >
                        {photo.isActive ? <EyeOff size={13} /> : <Eye size={13} />}
                        <span>{photo.isActive ? 'Скрыть' : 'Показать'}</span>
                      </button>

                      {confirmDeleteId === photo.id ? (
                        <div className="inline-flex items-center gap-1">
                          <span className="text-stone-500 font-medium mr-1">Удалить?</span>
                          <button
                            type="button"
                            onClick={() => handleDelete(photo)}
                            disabled={isBusy}
                            className="px-2 py-1 rounded-lg bg-rose-600 text-white font-bold"
                          >
                            Да
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-2 py-1 rounded-lg bg-stone-200 text-stone-700 font-bold"
                          >
                            Нет
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(photo.id)}
                          disabled={isBusy}
                          title="Удалить фото из R2"
                          className="p-1.5 text-stone-400 hover:text-rose-600 rounded-lg transition-colors"
                        >
                          <Trash2 size={15} />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminGalleryTab;
