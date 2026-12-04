import React, { useEffect, useState } from 'react';
import { Download, Eye, FileText, FolderOpen, Image as ImageIcon } from 'lucide-react';
import { CATEGORY_LABELS, ROLE_LABELS } from '../data/vexCatalog';
import { LocalFileMap, VexFileItem, VexModelEntry } from '../types/vex';
import { buildStaticFilePath, findLocalFile } from '../utils/fileAccess';
import { BlueprintFallback } from './BlueprintFallback';

interface ModelCardProps {
  model: VexModelEntry;
  localFiles: LocalFileMap;
  onPreview: (model: VexModelEntry, file: VexFileItem) => void;
  onDownload: (model: VexModelEntry, file: VexFileItem) => void;
}

export const ModelCard: React.FC<ModelCardProps> = ({
  model,
  localFiles,
  onPreview,
  onDownload,
}) => {
  const imageFile = model.files.find((f) => f.type === 'image');
  const localThumbFile = imageFile
    ? findLocalFile(localFiles, model.folderName, imageFile.name)
    : undefined;

  const [thumbUrl, setThumbUrl] = useState<string | null>(null);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
    if (localThumbFile) {
      const objectUrl = URL.createObjectURL(localThumbFile);
      setThumbUrl(objectUrl);
      return () => URL.revokeObjectURL(objectUrl);
    }
    if (imageFile) {
      setThumbUrl(buildStaticFilePath(model.folderName, imageFile.name));
    } else {
      setThumbUrl(null);
    }
  }, [localThumbFile, imageFile, model.folderName]);

  const primaryPdf = model.files.find((f) => f.type === 'pdf');
  const primaryPreviewTarget = primaryPdf || imageFile;

  return (
    <article className="group flex flex-col bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden transition-colors duration-150 hover:border-slate-300 dark:hover:border-slate-700">
      {/* Thumbnail stage */}
      <div
        onClick={() => primaryPreviewTarget && onPreview(model, primaryPreviewTarget)}
        role={primaryPreviewTarget ? 'button' : undefined}
        tabIndex={primaryPreviewTarget ? 0 : undefined}
        onKeyDown={(e) => {
          if (primaryPreviewTarget && (e.key === 'Enter' || e.key === ' ')) {
            e.preventDefault();
            onPreview(model, primaryPreviewTarget);
          }
        }}
        className={`relative aspect-[16/10] w-full border-b border-slate-100 dark:border-slate-800 overflow-hidden ${
          primaryPreviewTarget ? 'cursor-pointer' : ''
        }`}
      >
        {thumbUrl && !imgFailed ? (
          <img
            src={thumbUrl}
            alt={model.title}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover bg-slate-50 dark:bg-slate-950 transition-transform duration-200 group-hover:scale-[1.02]"
          />
        ) : (
          <BlueprintFallback model={model} />
        )}
      </div>

      {/* Content */}
      <div className="flex flex-col flex-1 p-5">
        {/* Clean unboxed metadata row */}
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
          <span className="font-mono tabular-nums text-slate-700 dark:text-slate-300 font-medium">
            #{String(model.id).padStart(2, '0')}
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums">{model.kitCode}</span>
          <span aria-hidden="true">·</span>
          <span>{ROLE_LABELS[model.role]}</span>
        </div>

        <h3 className="mt-2 text-base font-semibold text-slate-900 dark:text-slate-100 leading-snug">
          {model.title}
        </h3>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400 line-clamp-2">
          {model.titleRu}
        </p>

        <div className="mt-2 text-xs text-slate-500 dark:text-slate-500 truncate">
          {CATEGORY_LABELS[model.category]}
        </div>

        {/* File list */}
        <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex-1 flex flex-col justify-end gap-2">
          {model.files.length === 0 ? (
            <div className="flex items-center gap-2 py-2 text-xs text-slate-400 dark:text-slate-500">
              <FolderOpen className="w-4 h-4 shrink-0" />
              <span>Папка пуста (0 файлов в архиве)</span>
            </div>
          ) : (
            model.files.map((file) => {
              const isLocal = Boolean(findLocalFile(localFiles, model.folderName, file.name));
              return (
                <div
                  key={file.name}
                  className="flex items-center justify-between gap-2 py-1.5 text-xs"
                >
                  <button
                    type="button"
                    onClick={() => onPreview(model, file)}
                    className="min-w-0 flex items-center gap-2 text-left text-slate-700 dark:text-slate-300 hover:text-red-600 dark:hover:text-red-400 transition-colors cursor-pointer"
                    title={`Открыть ${file.name}`}
                  >
                    {file.type === 'pdf' ? (
                      <FileText className="w-4 h-4 shrink-0 text-red-600 dark:text-red-400" />
                    ) : (
                      <ImageIcon className="w-4 h-4 shrink-0 text-sky-600 dark:text-sky-400" />
                    )}
                    <span className="font-mono truncate">{file.name}</span>
                  </button>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => onPreview(model, file)}
                      aria-label={`Просмотр ${file.name}`}
                      title={isLocal ? 'Просмотр (локальный файл)' : 'Просмотр в браузере'}
                      className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDownload(model, file)}
                      aria-label={`Скачать ${file.name}`}
                      title={`Скачать ${file.name}`}
                      className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-slate-500 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors cursor-pointer"
                    >
                      <Download className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </article>
  );
};
