import React from 'react';
import { Download, Eye, FileText, Image as ImageIcon } from 'lucide-react';
import { CATEGORY_LABELS } from '../data/vexCatalog';
import { LocalFileMap, VexFileItem, VexModelEntry } from '../types/vex';
import { findLocalFile } from '../utils/fileAccess';

export interface FlatFileRow {
  model: VexModelEntry;
  file: VexFileItem;
}

interface FilesTableProps {
  rows: FlatFileRow[];
  localFiles: LocalFileMap;
  onPreview: (model: VexModelEntry, file: VexFileItem) => void;
  onDownload: (model: VexModelEntry, file: VexFileItem) => void;
}

export const FilesTable: React.FC<FilesTableProps> = ({
  rows,
  localFiles,
  onPreview,
  onDownload,
}) => {
  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 text-xs font-medium text-slate-500 dark:text-slate-400">
              <th className="py-3 px-4 w-14 tabular-nums">№</th>
              <th className="py-3 px-4">Модель</th>
              <th className="py-3 px-4 w-28">Артикул</th>
              <th className="py-3 px-4">Файл инструкции</th>
              <th className="py-3 px-4 w-24">Формат</th>
              <th className="py-3 px-4 text-right w-44">Действия</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
            {rows.map(({ model, file }) => {
              const isLocal = Boolean(findLocalFile(localFiles, model.folderName, file.name));
              const ext = file.name.split('.').pop()?.toUpperCase() || 'FILE';
              return (
                <tr
                  key={`${model.id}-${file.name}`}
                  className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                >
                  <td className="py-2.5 px-4 font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    {String(model.id).padStart(2, '0')}
                  </td>
                  <td className="py-2.5 px-4">
                    <div className="font-medium text-slate-900 dark:text-slate-100">
                      {model.title}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {CATEGORY_LABELS[model.category]}
                    </div>
                  </td>
                  <td className="py-2.5 px-4 font-mono text-xs text-slate-600 dark:text-slate-300 tabular-nums whitespace-nowrap">
                    {model.kitCode}
                  </td>
                  <td className="py-2.5 px-4 max-w-xs">
                    <button
                      type="button"
                      onClick={() => onPreview(model, file)}
                      className="inline-flex items-center gap-2 max-w-full text-left font-mono text-xs text-slate-700 dark:text-slate-300 hover:text-red-600 dark:hover:text-red-400 transition-colors cursor-pointer"
                    >
                      {file.type === 'pdf' ? (
                        <FileText className="w-4 h-4 shrink-0 text-red-600 dark:text-red-400" />
                      ) : (
                        <ImageIcon className="w-4 h-4 shrink-0 text-sky-600 dark:text-sky-400" />
                      )}
                      <span className="truncate">{file.name}</span>
                    </button>
                  </td>
                  <td className="py-2.5 px-4 font-mono text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                    {ext}
                    {isLocal ? ' · Лок.' : ''}
                  </td>
                  <td className="py-2.5 px-4 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onPreview(model, file)}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        Открыть
                      </button>
                      <button
                        type="button"
                        onClick={() => onDownload(model, file)}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-white bg-red-600 hover:bg-red-700 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        Скачать
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
