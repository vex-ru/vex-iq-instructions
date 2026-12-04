import React, { useState } from 'react';
import { Check, Copy, FolderUp, GitBranch } from 'lucide-react';

interface GitHubPagesSectionProps {
  totalModels: number;
  totalFiles: number;
  matchedLocalFiles: number;
  onRequestMountFolder: () => void;
}

export const GitHubPagesSection: React.FC<GitHubPagesSectionProps> = ({
  totalModels,
  totalFiles,
  matchedLocalFiles,
  onRequestMountFolder,
}) => {
  const [copiedCmd, setCopiedCmd] = useState(false);

  const deployCommands = `git init\ngit add .\ngit commit -m "Add VEX instructions archive"\ngit branch -M main\ngit remote add origin https://github.com/<username>/<repo>.git\ngit push -u origin main`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(deployCommands);
      setCopiedCmd(true);
      setTimeout(() => setCopiedCmd(false), 2000);
    } catch {
      // Clipboard API may be blocked in some contexts
    }
  };

  return (
    <section
      id="github-pages"
      className="mt-12 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-8"
    >
      <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
        <div className="max-w-2xl">
          <div className="flex items-center gap-2 text-xs font-medium text-red-600 dark:text-red-400">
            <GitBranch className="w-4 h-4" />
            <span>Публикация статического сайта</span>
          </div>
          <h2 className="mt-2 text-2xl font-semibold text-slate-900 dark:text-slate-100 text-balance">
            Развёртывание на GitHub Pages
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            Проект уже настроен для GitHub Pages: в конфигурации Vite указан относительный путь{' '}
            <code className="font-mono text-xs bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded">
              base: &apos;./&apos;
            </code>
            , а в репозитории подготовлен workflow{' '}
            <code className="font-mono text-xs bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded">
              .github/workflows/deploy.yml
            </code>
            .
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onRequestMountFolder}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <FolderUp className="w-4 h-4" />
            Проверить локальную папку ({matchedLocalFiles}/{totalFiles})
          </button>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-6 pt-6 border-t border-slate-100 dark:border-slate-800">
        <div>
          <div className="font-mono text-xs text-slate-400 dark:text-slate-500">Шаг 01</div>
          <h3 className="mt-1 text-sm font-semibold text-slate-900 dark:text-slate-100">
            Скопируйте папки с инструкциями
          </h3>
          <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            Поместите все {totalModels} папок (от <span className="font-mono">1_Ambush Striker Instructions</span> до{' '}
            <span className="font-mono">107_VEX Robotics The Vault Instructions</span>) внутрь каталога{' '}
            <span className="font-mono">public/instructions/</span>.
          </p>
        </div>

        <div>
          <div className="font-mono text-xs text-slate-400 dark:text-slate-500">Шаг 02</div>
          <h3 className="mt-1 text-sm font-semibold text-slate-900 dark:text-slate-100">
            Загрузите проект на GitHub
          </h3>
          <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            Создайте репозиторий на GitHub и отправьте файлы в ветку{' '}
            <span className="font-mono">main</span>. Все {totalFiles} PDF-инструкций и изображений попадут в сборку{' '}
            <span className="font-mono">dist/</span>.
          </p>
        </div>

        <div>
          <div className="font-mono text-xs text-slate-400 dark:text-slate-500">Шаг 03</div>
          <h3 className="mt-1 text-sm font-semibold text-slate-900 dark:text-slate-100">
            Включите GitHub Actions
          </h3>
          <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            Откройте на GitHub раздел <strong>Settings → Pages</strong> и выберите источник{' '}
            <strong>GitHub Actions</strong>. Сайт автоматически соберётся и станет доступен по ссылке GitHub Pages.
          </p>
        </div>
      </div>

      <div className="mt-6 relative rounded-lg bg-slate-950 text-slate-200 p-4 font-mono text-xs overflow-x-auto">
        <button
          type="button"
          onClick={handleCopy}
          className="absolute top-3 right-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs transition-colors cursor-pointer"
        >
          {copiedCmd ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          {copiedCmd ? 'Скопировано' : 'Копировать'}
        </button>
        <pre className="pr-24 leading-relaxed">{deployCommands}</pre>
      </div>
    </section>
  );
};
