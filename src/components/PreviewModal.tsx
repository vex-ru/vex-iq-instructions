import React, { useEffect, useMemo, useState } from 'react';
import {
  Download,
  ExternalLink,
  FileText,
  FolderUp,
  Image as ImageIcon,
  Maximize2,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { CATEGORY_LABELS, ROLE_LABELS } from '../data/vexCatalog';
import { LocalFileMap, VexFileItem, VexModelEntry } from '../types/vex';
import {
  buildStaticFilePath,
  checkStaticAssetExists,
  findLocalFile,
} from '../utils/fileAccess';

interface PreviewModalProps {
  model: VexModelEntry;
  file: VexFileItem;
  allModels: VexModelEntry[];
  localFiles: LocalFileMap;
  onClose: () => void;
  onSelectFile: (model: VexModelEntry, file: VexFileItem) => void;
  onDownload: (model: VexModelEntry, file: VexFileItem) => void;
  onRequestMountFolder: () => void;
}

export const PreviewModal: React.FC<PreviewModalProps> = ({
  model,
  file,
  allModels,
  localFiles,
  onClose,
  onSelectFile,
  onDownload,
  onRequestMountFolder,
}) => {
  const [resolvedUrl, setResolvedUrl] = useState<string | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'missing'>('loading');
  const [zoom, setZoom] = useState<number>(1);
  const [darkBackdrop, setDarkBackdrop] = useState<boolean>(false);

  const localFile = findLocalFile(localFiles, model.folderName, file.name);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  useEffect(() => {
    setZoom(1);
    let cancelled = false;

    if (localFile) {
      const blobUrl = URL.createObjectURL(localFile);
      setResolvedUrl(blobUrl);
      setStatus('ready');
      return () => URL.revokeObjectURL(blobUrl);
    }

    const staticUrl = buildStaticFilePath(model.folderName, file.name);
    setStatus('loading');
    setResolvedUrl(null);

    checkStaticAssetExists(staticUrl, file.type).then((exists) => {
      if (cancelled) return;
      if (exists) {
        setResolvedUrl(staticUrl);
        setStatus('ready');
      } else {
        setStatus('missing');
      }
    });

    return () => {
      cancelled = true;
    };
  }, [localFile, model.folderName, file.name, file.type]);

  const siblingModels = useMemo(
    () => allModels.filter((m) => m.kitCode === model.kitCode && m.files.length > 0),
    [allModels, model.kitCode]
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-xs p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={`Просмотр ${file.name}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex flex-col w-full max-w-6xl h-[90vh] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-2xl">
        {/* Top bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="font-mono tabular-nums">#{String(model.id).padStart(2, '0')}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{model.kitCode}</span>
              <span aria-hidden="true">·</span>
              <span>{CATEGORY_LABELS[model.category]}</span>
            </div>
            <h2 className="text-base sm:text-lg font-semibold text-slate-900 dark:text-slate-100 truncate">
              {model.title} — <span className="font-mono text-sm font-normal">{file.name}</span>
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {file.type === 'image' && status === 'ready' && (
              <div className="hidden sm:flex items-center gap-1 mr-2 p-1 bg-slate-200/70 dark:bg-slate-800 rounded-lg">
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.max(0.5, Number((z - 0.25).toFixed(2))))}
                  className="p-1.5 rounded-md text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-700 transition-colors cursor-pointer"
                  title="Уменьшить"
                >
                  <ZoomOut className="w-4 h-4" />
                </button>
                <span className="px-2 font-mono text-xs tabular-nums text-slate-700 dark:text-slate-300">
                  {Math.round(zoom * 100)}%
                </span>
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.min(3, Number((z + 0.25).toFixed(2))))}
                  className="p-1.5 rounded-md text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-700 transition-colors cursor-pointer"
                  title="Увеличить"
                >
                  <ZoomIn className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setZoom(1)}
                  className="p-1.5 rounded-md text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-700 transition-colors cursor-pointer"
                  title="Сбросить масштаб"
                >
                  <Maximize2 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setDarkBackdrop((v) => !v)}
                  className="px-2 py-1 text-xs font-medium rounded-md text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-700 transition-colors whitespace-nowrap cursor-pointer"
                >
                  {darkBackdrop ? 'Светлый фон' : 'Тёмный фон'}
                </button>
              </div>
            )}

            {status === 'ready' && resolvedUrl && (
              <>
                <a
                  href={resolvedUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  В новой вкладке
                </a>
                <button
                  type="button"
                  onClick={() => onDownload(model, file)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  Скачать
                </button>
              </>
            )}

            <button
              type="button"
              onClick={onClose}
              aria-label="Закрыть просмотр"
              className="p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Body: Viewer + Kit Siblings Sidebar */}
        <div className="flex flex-1 min-h-0 flex-col lg:flex-row">
          {/* Viewer canvas */}
          <div
            className={`flex-1 min-w-0 min-h-0 flex items-center justify-center overflow-auto ${
              darkBackdrop ? 'bg-slate-950' : 'bg-slate-100 dark:bg-slate-950/90'
            }`}
          >
            {status === 'loading' && (
              <div className="text-sm text-slate-500 dark:text-slate-400">
                Проверка файла...
              </div>
            )}

            {status === 'ready' && resolvedUrl && file.type === 'pdf' && (
              <iframe
                src={resolvedUrl}
                title={file.name}
                className="w-full h-full border-0 bg-white"
              />
            )}

            {status === 'ready' && resolvedUrl && file.type === 'image' && (
              <div className="p-6 flex items-center justify-center min-w-full min-h-full">
                <img
                  src={resolvedUrl}
                  alt={file.name}
                  referrerPolicy="no-referrer"
                  style={{ transform: `scale(${zoom})`, transformOrigin: 'center center' }}
                  className="max-w-full max-h-full object-contain rounded-lg shadow-md transition-transform duration-150"
                />
              </div>
            )}

            {status === 'missing' && (
              <div className="max-w-lg mx-auto p-8 text-center">
                <div className="w-12 h-12 mx-auto rounded-xl bg-slate-200/80 dark:bg-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-300">
                  {file.type === 'pdf' ? (
                    <FileText className="w-6 h-6" />
                  ) : (
                    <ImageIcon className="w-6 h-6" />
                  )}
                </div>
                <h3 className="mt-4 text-lg font-semibold text-slate-900 dark:text-slate-100">
                  Файл ещё не подключён
                </h3>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  В веб-сборке пока отсутствует файл{' '}
                  <span className="font-mono text-xs text-slate-800 dark:text-slate-200 break-all">
                    public/instructions/{model.folderName}/{file.name}
                  </span>
                  . Вы можете открыть файлы прямо с вашего компьютера без загрузки на сервер или добавить папки перед публикацией на GitHub Pages.
                </p>
                <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={onRequestMountFolder}
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <FolderUp className="w-4 h-4" />
                    Подключить локальную папку
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Right rail: Files in this model & related builds in same kit */}
          <aside className="w-full lg:w-80 border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-y-auto p-4 space-y-5 shrink-0">
            <div>
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Файлы модели ({model.files.length})
              </div>
              <div className="mt-2 space-y-1.5">
                {model.files.map((item) => {
                  const isActive = item.name === file.name;
                  return (
                    <button
                      key={item.name}
                      type="button"
                      onClick={() => onSelectFile(model, item)}
                      className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-left text-xs transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 font-medium'
                          : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      {item.type === 'pdf' ? (
                        <FileText className="w-4 h-4 shrink-0" />
                      ) : (
                        <ImageIcon className="w-4 h-4 shrink-0" />
                      )}
                      <span className="font-mono truncate">{item.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {siblingModels.length > 1 && (
              <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
                <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Сборки из набора {model.kitCode}
                </div>
                <div className="mt-2 space-y-1.5">
                  {siblingModels.map((sib) => {
                    const targetFile = sib.files.find((f) => f.type === 'pdf') || sib.files[0];
                    const isCurrentModel = sib.id === model.id;
                    return (
                      <button
                        key={sib.id}
                        type="button"
                        onClick={() => targetFile && onSelectFile(sib, targetFile)}
                        className={`w-full flex flex-col px-3 py-2 rounded-lg text-left transition-colors cursor-pointer ${
                          isCurrentModel
                            ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100'
                            : 'hover:bg-slate-50 dark:hover:bg-slate-800/60 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        <span className="text-xs font-medium truncate">{sib.title}</span>
                        <span className="text-[11px] text-slate-500 dark:text-slate-400">
                          {ROLE_LABELS[sib.role]} · {sib.files.length} ф.
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
};
