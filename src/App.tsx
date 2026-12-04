import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  FolderUp,
  LayoutGrid,
  List,
  Moon,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sun,
  X,
} from 'lucide-react';
import heroWorkshopImg from './assets/images/vex_hero_workshop_1796408374977.jpg';
import seriesBattlebotsImg from './assets/images/vex_series_battlebots_1796408375034.jpg';
import seriesKineticImg from './assets/images/vex_series_kinetic_1796408375386.jpg';
import seriesSpaceImg from './assets/images/vex_series_space_1796408376187.jpg';
import { FilesTable, FlatFileRow } from './components/FilesTable';
import { GitHubPagesSection } from './components/GitHubPagesSection';
import { ModelCard } from './components/ModelCard';
import { PreviewModal } from './components/PreviewModal';
import { ROLE_LABELS, VEX_CATEGORIES, VEX_MODELS } from './data/vexCatalog';
import {
  LocalFileMap,
  VexBuildRole,
  VexCategoryId,
  VexFileItem,
  VexModelEntry,
} from './types/vex';
import {
  buildStaticFilePath,
  checkStaticAssetExists,
  countMatchedCatalogFiles,
  findLocalFile,
  indexPickedDirectoryFiles,
  triggerDirectDownload,
} from './utils/fileAccess';

type ViewMode = 'cards' | 'table';
type FileFormatFilter = 'all' | 'has-pdf' | 'pdf' | 'image';
type SortOption = 'id-asc' | 'title-asc' | 'kit-asc';

interface ActivePreview {
  model: VexModelEntry;
  file: VexFileItem;
}

interface NoticeMessage {
  text: string;
  tone: 'info' | 'warning';
}

export default function App() {
  const [darkMode, setDarkMode] = useState<boolean>(false);
  const [selectedCategory, setSelectedCategory] = useState<VexCategoryId>('all');
  const [selectedRole, setSelectedRole] = useState<VexBuildRole>('all');
  const [formatFilter, setFormatFilter] = useState<FileFormatFilter>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [viewMode, setViewMode] = useState<ViewMode>('cards');
  const [sortBy, setSortBy] = useState<SortOption>('id-asc');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState<boolean>(false);

  const [localFiles, setLocalFiles] = useState<LocalFileMap>(() => new Map());
  const [activePreview, setActivePreview] = useState<ActivePreview | null>(null);
  const [notice, setNotice] = useState<NoticeMessage | null>(null);

  const dirInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [darkMode]);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(null), 5000);
    return () => clearTimeout(timer);
  }, [notice]);

  const totalModels = VEX_MODELS.length;
  const totalFiles = useMemo(
    () => VEX_MODELS.reduce((sum, m) => sum + m.files.length, 0),
    []
  );
  const totalPdfs = useMemo(
    () =>
      VEX_MODELS.reduce(
        (sum, m) => sum + m.files.filter((f) => f.type === 'pdf').length,
        0
      ),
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

    const list = VEX_MODELS.filter((model) => {
      if (selectedCategory !== 'all' && model.category !== selectedCategory) {
        return false;
      }
      if (selectedRole !== 'all' && model.role !== selectedRole) {
        return false;
      }
      if (formatFilter === 'has-pdf' && !model.files.some((f) => f.type === 'pdf')) {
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

    const sorted = [...list];
    if (sortBy === 'title-asc') {
      sorted.sort((a, b) => a.title.localeCompare(b.title));
    } else if (sortBy === 'kit-asc') {
      sorted.sort((a, b) => a.kitCode.localeCompare(b.kitCode) || a.id - b.id);
    } else {
      sorted.sort((a, b) => a.id - b.id);
    }

    return sorted;
  }, [selectedCategory, selectedRole, formatFilter, searchQuery, sortBy]);

  const flatFileRows: FlatFileRow[] = useMemo(() => {
    const rows: FlatFileRow[] = [];
    for (const model of filteredModels) {
      for (const file of model.files) {
        if (formatFilter === 'pdf' && file.type !== 'pdf') continue;
        if (formatFilter === 'image' && file.type !== 'image') continue;
        rows.push({ model, file });
      }
    }
    return rows;
  }, [filteredModels, formatFilter]);

  const handleRequestMountFolder = () => {
    dirInputRef.current?.click();
  };

  const handleDirectoryPicked = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const { map } = indexPickedDirectoryFiles(files);
    const stats = countMatchedCatalogFiles(VEX_MODELS, map);
    setLocalFiles(map);

    if (stats.matchedFiles > 0) {
      setNotice({
        tone: 'info',
        text: `Папка подключена: сопоставлено ${stats.matchedFiles} из ${totalFiles} файлов (${stats.matchedModels} моделей).`,
      });
    } else {
      setNotice({
        tone: 'warning',
        text: `В выбранной папке не найдены файлы каталога (выбрано файлов: ${files.length}). Выберите корневую папку с каталогами 1_Ambush... — 107_VEX...`,
      });
    }
    e.target.value = '';
  };

  const handleDownloadFile = async (model: VexModelEntry, file: VexFileItem) => {
    const localFile = findLocalFile(localFiles, model.folderName, file.name);
    if (localFile) {
      const url = URL.createObjectURL(localFile);
      triggerDirectDownload(url, file.name);
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      return;
    }

    const staticUrl = buildStaticFilePath(model.folderName, file.name);
    const exists = await checkStaticAssetExists(staticUrl, file.type);
    if (exists) {
      triggerDirectDownload(staticUrl, file.name);
      return;
    }

    setNotice({
      tone: 'warning',
      text: `Файл "${file.name}" пока не найден в public/instructions/. Подключите локальную папку с инструкциями для скачивания.`,
    });
    setActivePreview({ model, file });
  };

  const resetFilters = () => {
    setSelectedCategory('all');
    setSelectedRole('all');
    setFormatFilter('all');
    setSearchQuery('');
    setSortBy('id-asc');
  };

  const hasActiveFilters =
    selectedCategory !== 'all' ||
    selectedRole !== 'all' ||
    formatFilter !== 'all' ||
    searchQuery.trim() !== '';

  const selectSeriesFromSpotlight = (categoryId: Exclude<VexCategoryId, 'all'>) => {
    setSelectedCategory(categoryId);
    setViewMode('cards');
    const el = document.getElementById('catalog');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-150">
      {/* Hidden directory picker input */}
      <input
        ref={dirInputRef}
        type="file"
        multiple
        webkitdirectory=""
        onChange={handleDirectoryPicked}
        className="hidden"
      />

      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <a
            href="#top"
            className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0"
          >
            VEX Архив
          </a>

          {/* Zone 2: 4 concise single-line nav links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-300">
            <a
              href="#catalog"
              onClick={() => setViewMode('cards')}
              className="hover:text-slate-900 dark:hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Каталог
            </a>
            <a
              href="#series"
              className="hover:text-slate-900 dark:hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Серии
            </a>
            <a
              href="#catalog"
              onClick={() => setViewMode('table')}
              className="hover:text-slate-900 dark:hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Файлы
            </a>
            <a
              href="#github-pages"
              className="hover:text-slate-900 dark:hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              GitHub Pages
            </a>
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handleRequestMountFolder}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <FolderUp className="w-4 h-4 shrink-0" />
              <span>
                {localStats.matchedFiles > 0
                  ? `Папка (${localStats.matchedFiles}/${totalFiles})`
                  : 'Подключить папку'}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Non-intrusive toast notice */}
      {notice && (
        <div className="fixed bottom-5 right-5 z-40 max-w-md bg-slate-900 dark:bg-slate-800 text-white border border-slate-700 rounded-xl px-4 py-3 shadow-lg flex items-start gap-3">
          <p className="text-xs sm:text-sm leading-relaxed flex-1">{notice.text}</p>
          <button
            type="button"
            onClick={() => setNotice(null)}
            aria-label="Скрыть уведомление"
            className="text-slate-400 hover:text-white shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <main id="top" className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Hero Split */}
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
            <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-center">
              <p className="text-xs font-medium text-red-600 dark:text-red-400">
                Библиотека схем и руководств по сборке
              </p>
              <h1 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-slate-100 text-balance leading-tight">
                Инструкции VEX Robotics с поиском и просмотром в браузере
              </h1>
              <p className="mt-3 text-base text-slate-600 dark:text-slate-400 max-w-xl leading-relaxed">
                Удобный каталог по всем 107 наборам и альтернативным сборкам: фильтрация по сериям,
                поиск по артикулу или имени файла, встроенный просмотр PDF и изображений и скачивание в один клик.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <a
                  href="#catalog"
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-slate-900 dark:bg-red-600 hover:bg-slate-800 dark:hover:bg-red-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  Открыть каталог
                  <ArrowUpRight className="w-4 h-4" />
                </a>
                <button
                  type="button"
                  onClick={handleRequestMountFolder}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <FolderUp className="w-4 h-4" />
                  Выбрать локальную папку с PDF
                </button>
              </div>
            </div>

            <div className="lg:col-span-5 relative min-h-[220px] lg:min-h-[300px] bg-slate-100 dark:bg-slate-800 border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-slate-800">
              <img
                src={heroWorkshopImg}
                alt="Модульные детали и манипулятор VEX Robotics на инженерном столе"
                referrerPolicy="no-referrer"
                className="w-full h-full lg:h-full object-cover"
              />
            </div>
          </div>

          {/* 4-column KPI strip in full-width row below hero split */}
          <div className="grid grid-cols-2 lg:grid-cols-4 border-t border-slate-200 dark:border-slate-800 divide-y lg:divide-y-0 lg:divide-x divide-slate-200 dark:divide-slate-800 bg-slate-50/70 dark:bg-slate-950/40">
            <div className="px-6 py-4">
              <div className="text-xs text-slate-500 dark:text-slate-400">Моделей и сборок</div>
              <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                {totalModels}
              </div>
            </div>
            <div className="px-6 py-4">
              <div className="text-xs text-slate-500 dark:text-slate-400">Файлов в индексе</div>
              <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                {totalFiles}
              </div>
            </div>
            <div className="px-6 py-4">
              <div className="text-xs text-slate-500 dark:text-slate-400">PDF-инструкций</div>
              <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                {totalPdfs}
              </div>
            </div>
            <div className="px-6 py-4">
              <div className="text-xs text-slate-500 dark:text-slate-400">Локально подключено</div>
              <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                {localStats.matchedFiles} / {totalFiles}
              </div>
            </div>
          </div>
        </section>

        {/* Key Series Spotlight */}
        <section id="series" className="mt-10">
          <div className="flex items-baseline justify-between gap-4 mb-4">
            <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100">
              Ключевые серии моделей
            </h2>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Нажмите на серию для быстрого фильтра
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <button
              type="button"
              onClick={() => selectSeriesFromSpotlight('kinetic')}
              className="group text-left bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 rounded-xl overflow-hidden transition-colors cursor-pointer"
            >
              <div className="aspect-[16/9] bg-slate-100 dark:bg-slate-800 overflow-hidden border-b border-slate-100 dark:border-slate-800">
                <img
                  src={seriesKineticImg}
                  alt="Кинетические машины VEX"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-[1.02]"
                />
              </div>
              <div className="p-4">
                <div className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                  {categoryCounts.kinetic} моделей · Шариковые механизмы
                </div>
                <div className="mt-1 text-base font-semibold text-slate-900 dark:text-slate-100">
                  Кинетические машины
                </div>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                  Hexcalator, Forklift, Screw Lift, Orbit, Hook Shot и модули моторизации.
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => selectSeriesFromSpotlight('battlebots')}
              className="group text-left bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 rounded-xl overflow-hidden transition-colors cursor-pointer"
            >
              <div className="aspect-[16/9] bg-slate-100 dark:bg-slate-800 overflow-hidden border-b border-slate-100 dark:border-slate-800">
                <img
                  src={seriesBattlebotsImg}
                  alt="BattleBots и боевые роботы VEX"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-[1.02]"
                />
              </div>
              <div className="p-4">
                <div className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                  {categoryCounts.battlebots} моделей · Арена и апгрейды
                </div>
                <div className="mt-1 text-base font-semibold text-slate-900 dark:text-slate-100">
                  BattleBots и боты
                </div>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                  Tombstone, Minotaur, Bite Force, End Game, Warhead и Boxing Bot.
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => selectSeriesFromSpotlight('space')}
              className="group text-left bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 rounded-xl overflow-hidden transition-colors cursor-pointer"
            >
              <div className="aspect-[16/9] bg-slate-100 dark:bg-slate-800 overflow-hidden border-b border-slate-100 dark:border-slate-800">
                <img
                  src={seriesSpaceImg}
                  alt="Космос и экспедиционная серия VEX"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-[1.02]"
                />
              </div>
              <div className="p-4">
                <div className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                  {categoryCounts.space} моделей · Космос и Shell
                </div>
                <div className="mt-1 text-base font-semibold text-slate-900 dark:text-slate-100">
                  Космос и серия Shell
                </div>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                  Rover, Orbital Shuttle, Aerial Drone, Mech Loader и Lunar Lander.
                </p>
              </div>
            </button>
          </div>
        </section>

        {/* Catalog Workspace */}
        <section id="catalog" className="mt-10">
          {/* Workspace Toolbar */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 mb-6">
            <div className="flex flex-col lg:flex-row lg:items-center gap-3">
              {/* Search input */}
              <div className="relative flex-1 min-w-0">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Поиск по модели, артикулу (406-4206), папке или имени файла (.pdf, .jpg)..."
                  aria-label="Поиск по каталогу инструкций"
                  className="w-full pl-10 pr-9 py-2.5 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-red-600/30 focus:border-red-600"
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

              {/* Right controls */}
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {/* Mobile sidebar toggle */}
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen((v) => !v)}
                  className="lg:hidden inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  Категории
                </button>

                {/* Sort select */}
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  aria-label="Сортировка"
                  className="px-3 py-2 text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-transparent rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600/30 cursor-pointer"
                >
                  <option value="id-asc">По номеру (1–107)</option>
                  <option value="title-asc">По названию (A–Z)</option>
                  <option value="kit-asc">По артикулу набора</option>
                </select>

                {/* Segmented View Switcher */}
                <div
                  className="inline-flex items-center p-1 bg-slate-100 dark:bg-slate-800 rounded-lg"
                  role="group"
                  aria-label="Режим отображения"
                >
                  <button
                    type="button"
                    onClick={() => setViewMode('cards')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      viewMode === 'cards'
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                    }`}
                  >
                    <LayoutGrid className="w-3.5 h-3.5" />
                    Карточки
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('table')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      viewMode === 'table'
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                    }`}
                  >
                    <List className="w-3.5 h-3.5" />
                    Таблица файлов
                  </button>
                </div>

                {/* Theme toggle */}
                <button
                  type="button"
                  onClick={() => setDarkMode((d) => !d)}
                  aria-label={darkMode ? 'Включить светлую тему' : 'Включить тёмную тему'}
                  title={darkMode ? 'Светлая тема' : 'Тёмная тема'}
                  className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors shrink-0 cursor-pointer"
                >
                  {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </div>

          <div className="flex flex-col lg:flex-row gap-6 items-start">
            {/* Sidebar Categories */}
            <aside
              className={`w-full lg:w-[270px] shrink-0 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-6 ${
                mobileFiltersOpen ? 'block' : 'hidden lg:block'
              }`}
            >
              <div>
                <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 px-2">
                  Категории моделей
                </div>
                <div className="mt-2 space-y-1">
                  {VEX_CATEGORIES.map((cat) => {
                    const active = selectedCategory === cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setSelectedCategory(cat.id)}
                        className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-sm transition-colors cursor-pointer ${
                          active
                            ? 'bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 font-medium'
                            : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                      >
                        <span className="truncate">{cat.label}</span>
                        <span className="font-mono text-xs tabular-nums text-slate-400 dark:text-slate-500">
                          {categoryCounts[cat.id]}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
                <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 px-2">
                  Тип сборки
                </div>
                <div className="mt-2 space-y-1">
                  {(
                    [
                      ['all', 'Все типы'],
                      ['primary', ROLE_LABELS.primary],
                      ['alt', ROLE_LABELS.alt],
                      ['motor', ROLE_LABELS.motor],
                      ['upgrade', ROLE_LABELS.upgrade],
                    ] as [VexBuildRole, string][]
                  ).map(([roleKey, label]) => {
                    const active = selectedRole === roleKey;
                    return (
                      <button
                        key={roleKey}
                        type="button"
                        onClick={() => setSelectedRole(roleKey)}
                        className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs transition-colors cursor-pointer ${
                          active
                            ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 font-medium'
                            : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
                <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 px-2">
                  Наличие файлов
                </div>
                <div className="mt-2 space-y-1">
                  {(
                    [
                      ['all', 'Все файлы'],
                      ['pdf', 'Только PDF-инструкции'],
                      ['image', 'Только изображения (JPG/PNG)'],
                    ] as [FileFormatFilter, string][]
                  ).map(([fmt, label]) => {
                    const active = formatFilter === fmt;
                    return (
                      <button
                        key={fmt}
                        type="button"
                        onClick={() => setFormatFilter(fmt)}
                        className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs transition-colors cursor-pointer ${
                          active
                            ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 font-medium'
                            : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {hasActiveFilters && (
                <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Сбросить фильтры
                  </button>
                </div>
              )}
            </aside>

            {/* Main Results Viewport */}
            <div className="flex-1 min-w-0 w-full">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4 text-xs text-slate-500 dark:text-slate-400">
                <div>
                  Показано моделей:{' '}
                  <span className="font-mono tabular-nums font-medium text-slate-800 dark:text-slate-200">
                    {filteredModels.length}
                  </span>{' '}
                  · файлов:{' '}
                  <span className="font-mono tabular-nums font-medium text-slate-800 dark:text-slate-200">
                    {flatFileRows.length}
                  </span>
                </div>

                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="text-red-600 dark:text-red-400 hover:underline cursor-pointer"
                  >
                    Сбросить фильтры
                  </button>
                )}
              </div>

              {filteredModels.length === 0 ? (
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-12 text-center">
                  <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                    Ничего не найдено
                  </h3>
                  <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
                    Попробуйте изменить поисковый запрос или выбрать другую категорию.
                  </p>
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="mt-5 inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                    Показать все 107 моделей
                  </button>
                </div>
              ) : viewMode === 'cards' ? (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                  {filteredModels.map((model) => (
                    <ModelCard
                      key={model.id}
                      model={model}
                      localFiles={localFiles}
                      onPreview={(m, f) => setActivePreview({ model: m, file: f })}
                      onDownload={handleDownloadFile}
                    />
                  ))}
                </div>
              ) : (
                <FilesTable
                  rows={flatFileRows}
                  localFiles={localFiles}
                  onPreview={(m, f) => setActivePreview({ model: m, file: f })}
                  onDownload={handleDownloadFile}
                />
              )}
            </div>
          </div>
        </section>

        {/* GitHub Pages Deployment Guide */}
        <GitHubPagesSection
          totalModels={totalModels}
          totalFiles={totalFiles}
          matchedLocalFiles={localStats.matchedFiles}
          onRequestMountFolder={handleRequestMountFolder}
        />
      </main>

      {/* Quiet Footer */}
      <footer className="mt-16 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <span>VEX Архив · Каталог инструкций по сборке робототехники</span>
          <span className="font-mono tabular-nums">
            {totalModels} папок · {totalFiles} файла · Готово для GitHub Pages
          </span>
        </div>
      </footer>

      {/* In-browser PDF & Image Viewer Modal */}
      {activePreview && (
        <PreviewModal
          model={activePreview.model}
          file={activePreview.file}
          allModels={VEX_MODELS}
          localFiles={localFiles}
          onClose={() => setActivePreview(null)}
          onSelectFile={(m, f) => setActivePreview({ model: m, file: f })}
          onDownload={handleDownloadFile}
          onRequestMountFolder={handleRequestMountFolder}
        />
      )}
    </div>
  );
}
