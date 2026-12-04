import React, { useEffect, useMemo, useRef, useState } from 'react';
import { FolderUp, Moon, RotateCcw, Search, Sun, X } from 'lucide-react';
import { ModelCard } from './components/ModelCard';
import { ROLE_LABELS, VEX_CATEGORIES, VEX_MODELS } from './data/vexCatalog';
import { LocalFileMap, VexBuildRole, VexCategoryId } from './types/vex';
import { countMatchedCatalogFiles, indexPickedDirectoryFiles } from './utils/fileAccess';

type FileFormatFilter = 'all' | 'pdf' | 'image';

export default function App() {
  const [darkMode, setDarkMode] = useState<boolean>(false);
  const [selectedCategory, setSelectedCategory] = useState<VexCategoryId>('all');
  const [selectedRole, setSelectedRole] = useState<VexBuildRole>('all');
  const [formatFilter, setFormatFilter] = useState<FileFormatFilter>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [localFiles, setLocalFiles] = useState<LocalFileMap>(() => new Map());

  const dirInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  const totalFiles = useMemo(
    () => VEX_MODELS.reduce((sum, m) => sum + m.files.length, 0),
    []
  );

  const localStats = useMemo(
    () => countMatchedCatalogFiles(VEX_MODELS, localFiles),
    [localFiles]
  );

  const categoryCounts = useMemo(() => {
    const counts: Record<VexCategoryId, number> = {
      all: VEX_MODELS.length,
      kinetic: 0,
      launchers: 0,
      battlebots: 0,
      space: 0,
      'build-blitz': 0,
      creatures: 0,
      vehicles: 0,
    };
    for (const model of VEX_MODELS) {
      counts[model.category]++;
    }
    return counts;
  }, []);

  const filteredModels = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return VEX_MODELS.filter((model) => {
      if (selectedCategory !== 'all' && model.category !== selectedCategory) {
        return false;
      }
      if (selectedRole !== 'all' && model.role !== selectedRole) {
        return false;
      }
      if (formatFilter === 'pdf' && !model.files.some((f) => f.type === 'pdf')) {
        return false;
      }
      if (formatFilter === 'image' && !model.files.some((f) => f.type === 'image')) {
        return false;
      }

      if (!q) return true;

      const haystack = [
        String(model.id),
        model.folderName,
        model.title,
        model.titleRu,
        model.kitCode,
        model.keywords,
        ...model.files.map((f) => f.name),
      ]
        .join(' ')
        .toLowerCase();

      return haystack.includes(q);
    });
  }, [selectedCategory, selectedRole, formatFilter, searchQuery]);

  const handleDirectoryPicked = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const { map } = indexPickedDirectoryFiles(files);
    setLocalFiles(map);
    e.target.value = '';
  };

  const resetFilters = () => {
    setSelectedCategory('all');
    setSelectedRole('all');
    setFormatFilter('all');
    setSearchQuery('');
  };

  const hasActiveFilters =
    selectedCategory !== 'all' ||
    selectedRole !== 'all' ||
    formatFilter !== 'all' ||
    searchQuery.trim() !== '';

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-150">
      <input
        ref={dirInputRef}
        type="file"
        multiple
        webkitdirectory=""
        onChange={handleDirectoryPicked}
        className="hidden"
      />

      {/* Minimal Top Bar */}
      <header className="sticky top-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-6">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              resetFilters();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0"
          >
            Инструкции VEX
          </a>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => dirInputRef.current?.click()}
              className="inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              title="Открыть файлы напрямую с компьютера"
            >
              <FolderUp className="w-3.5 h-3.5" />
              <span>
                {localStats.matchedFiles > 0
                  ? `Папка (${localStats.matchedFiles}/${totalFiles})`
                  : 'Открыть с диска'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setDarkMode((d) => !d)}
              aria-label={darkMode ? 'Светлая тема' : 'Тёмная тема'}
              className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors cursor-pointer"
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Search & Filters */}
        <div className="space-y-4 mb-6">
          <div className="flex flex-col md:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Поиск по названию, артикулу (406-4206), папке или файлу..."
                aria-label="Поиск инструкций"
                className="w-full pl-10 pr-9 py-2.5 text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-red-600/30 focus:border-red-600"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Очистить поиск"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <select
                value={selectedRole}
                onChange={(e) => setSelectedRole(e.target.value as VexBuildRole)}
                aria-label="Тип сборки"
                className="px-3 py-2.5 text-xs font-medium bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-700 dark:text-slate-200 focus:outline-none cursor-pointer"
              >
                <option value="all">Все сборки</option>
                <option value="primary">{ROLE_LABELS.primary}</option>
                <option value="alt">{ROLE_LABELS.alt}</option>
                <option value="motor">{ROLE_LABELS.motor}</option>
                <option value="upgrade">{ROLE_LABELS.upgrade}</option>
              </select>

              <div className="inline-flex p-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl">
                {(
                  [
                    ['all', 'Все'],
                    ['pdf', 'С PDF'],
                    ['image', 'С фото'],
                  ] as [FileFormatFilter, string][]
                ).map(([fmt, label]) => (
                  <button
                    key={fmt}
                    type="button"
                    onClick={() => setFormatFilter(fmt)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                      formatFilter === fmt
                        ? 'bg-slate-900 dark:bg-red-600 text-white'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Horizontal Category Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {VEX_CATEGORIES.map((cat) => {
              const active = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-red-600 text-white'
                      : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <span>{cat.label}</span>
                  <span
                    className={`font-mono tabular-nums ${
                      active ? 'text-red-100' : 'text-slate-400 dark:text-slate-500'
                    }`}
                  >
                    {categoryCounts[cat.id]}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Results count */}
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>
              Найдено моделей:{' '}
              <strong className="font-mono tabular-nums text-slate-800 dark:text-slate-200">
                {filteredModels.length}
              </strong>
            </span>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 text-red-600 dark:text-red-400 hover:underline cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Сбросить
              </button>
            )}
          </div>
        </div>

        {/* Large Model Cards Grid */}
        {filteredModels.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-12 text-center">
            <p className="text-sm text-slate-600 dark:text-slate-400">
              По вашему запросу ничего не найдено.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-4 inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors cursor-pointer"
            >
              Показать все модели
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredModels.map((model) => (
              <ModelCard key={model.id} model={model} localFiles={localFiles} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
