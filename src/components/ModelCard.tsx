import React, { useEffect, useState } from 'react';
import { Download, ExternalLink, FileText, FolderOpen, Image as ImageIcon } from 'lucide-react';
import { CATEGORY_LABELS, ROLE_LABELS } from '../data/vexCatalog';
import { LocalFileMap, VexModelEntry } from '../types/vex';
import { resolveFileHref } from '../utils/fileAccess';
import { BlueprintFallback } from './BlueprintFallback';

interface ModelCardProps {
  model: VexModelEntry;
  localFiles: LocalFileMap;
}

export const ModelCard: React.FC<ModelCardProps> = ({ model, localFiles }) => {
  const imageFile = model.files.find((f) => f.type === 'image');
  const imageHref = imageFile
    ? resolveFileHref(localFiles, model.folderName, imageFile.name, 'image')
    : null;

  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [imageHref]);

  const primaryPdf = model.files.find((f) => f.type === 'pdf');
  const mainHref = primaryPdf
    ? resolveFileHref(localFiles, model.folderName, primaryPdf.name, 'pdf')
    : imageHref;

  return (
    <article className="flex flex-col bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden transition-colors duration-150 hover:border-slate-300 dark:hover:border-slate-700">
      {/* Large uncropped image container */}
      {mainHref ? (
        <a
          href={mainHref}
          target="_blank"
          rel="noopener noreferrer"
          title={primaryPdf ? `Открыть PDF: ${primaryPdf.name}` : `Открыть: ${imageFile?.name}`}
          className="block w-full h-64 sm:h-72 bg-white dark:bg-slate-950 border-b border-slate-100 dark:border-slate-800 p-3 flex items-center justify-center overflow-hidden"
        >
          {imageHref && !imgFailed ? (
            <img
              src={imageHref}
              alt={model.title}
              loading="lazy"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="w-full h-full object-contain"
            />
          ) : (
            <BlueprintFallback model={model} />
          )}
        </a>
      ) : (
        <div className="w-full h-64 sm:h-72 bg-slate-50 dark:bg-slate-950 border-b border-slate-100 dark:border-slate-800 p-3 flex items-center justify-center">
          <BlueprintFallback model={model} />
        </div>
      )}

      {/* Card info & direct file links */}
      <div className="flex flex-col flex-1 p-5">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
          <span className="font-mono tabular-nums text-slate-700 dark:text-slate-300 font-medium">
            #{String(model.id).padStart(2, '0')}
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums">{model.kitCode}</span>
          <span aria-hidden="true">·</span>
          <span>{CATEGORY_LABELS[model.category]}</span>
          {model.role !== 'primary' && (
            <>
              <span aria-hidden="true">·</span>
              <span>{ROLE_LABELS[model.role]}</span>
            </>
          )}
        </div>

        <h2 className="mt-2 text-lg font-semibold text-slate-900 dark:text-slate-100 leading-snug">
          {model.title}
        </h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          {model.titleRu}
        </p>

        {/* Direct file actions: PDF opens in new tab only, Image opens in new tab, Download direct */}
        <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex-1 flex flex-col justify-end gap-2.5">
          {model.files.length === 0 ? (
            <div className="flex items-center gap-2 py-1 text-xs text-slate-400 dark:text-slate-500">
              <FolderOpen className="w-4 h-4 shrink-0" />
              <span>Нет файлов в папке</span>
            </div>
          ) : (
            model.files.map((file) => {
              const href = resolveFileHref(localFiles, model.folderName, file.name, file.type);
              const isPdf = file.type === 'pdf';
              return (
                <div
                  key={file.name}
                  className="flex flex-wrap items-center justify-between gap-2 text-xs"
                >
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-w-0 flex-1 flex items-center gap-2 text-slate-700 dark:text-slate-300 hover:text-red-600 dark:hover:text-red-400 transition-colors"
                    title={`Открыть в новой вкладке: ${file.name}`}
                  >
                    {isPdf ? (
                      <FileText className="w-4 h-4 shrink-0 text-red-600 dark:text-red-400" />
                    ) : (
                      <ImageIcon className="w-4 h-4 shrink-0 text-sky-600 dark:text-sky-400" />
                    )}
                    <span className="font-mono truncate">{file.name}</span>
                  </a>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                        isPdf
                          ? 'bg-red-600 hover:bg-red-700 text-white'
                          : 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200'
                      }`}
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      {isPdf ? 'Открыть PDF' : 'Открыть'}
                    </a>

                    <a
                      href={href}
                      download={file.name}
                      className="inline-flex items-center justify-center w-8 h-8 rounded-md border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0"
                      title={`Скачать ${file.name}`}
                      aria-label={`Скачать ${file.name}`}
                    >
                      <Download className="w-3.5 h-3.5" />
                    </a>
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
