// Укажите идентификатор вашего элемента на archive.org после загрузки PDF
// Например: 'vex-robotics-instructions-2026'
// Если оставить пустым '', PDF будут искаться локально в public/instructions/
export const ARCHIVE_ORG_ITEM_ID = 'vex-robotics-hexbug-instructions-2026';

// true — если загружали через CLI (ia upload) с сохранением подпапок
// false — если загружали через веб-интерфейс archive.org/upload (файлы в корне элемента)
export const ARCHIVE_ORG_PRESERVE_FOLDERS = true;

// false — картинки загружаются с GitHub Pages (быстрее), true — тоже с archive.org
export const ARCHIVE_ORG_USE_FOR_IMAGES = true;
