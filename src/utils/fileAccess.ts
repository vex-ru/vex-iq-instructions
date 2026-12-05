import {
  ARCHIVE_ORG_ITEM_ID,
  ARCHIVE_ORG_PRESERVE_FOLDERS,
  ARCHIVE_ORG_USE_FOR_IMAGES,
} from '../config/archive';
import { LocalFileMap, VexFileItem, VexModelEntry } from '../types/vex';

const blobUrlCache = new WeakMap<File, string>();

export function buildStaticFilePath(folderName: string, fileName: string): string {
  return `./instructions/${encodeURIComponent(folderName)}/${encodeURIComponent(fileName)}`;
}

export function buildArchiveOrgPath(folderName: string, fileName: string): string {
  const id = ARCHIVE_ORG_ITEM_ID.trim();
  if (ARCHIVE_ORG_PRESERVE_FOLDERS) {
    return `https://archive.org/download/${encodeURIComponent(id)}/${encodeURIComponent(folderName)}/${encodeURIComponent(fileName)}`;
  }
  return `https://archive.org/download/${encodeURIComponent(id)}/${encodeURIComponent(fileName)}`;
}

export function getLocalMapKey(folderName: string, fileName: string): string {
  return `${folderName.trim().toLowerCase()}/${fileName.trim().toLowerCase()}`;
}

export function indexPickedDirectoryFiles(fileList: FileList): {
  map: LocalFileMap;
  totalPicked: number;
} {
  const map: LocalFileMap = new Map();
  let totalPicked = 0;

  for (let i = 0; i < fileList.length; i++) {
    const file = fileList[i];
    if (!file) continue;
    totalPicked++;

    const relPath =
      (file as File & { webkitRelativePath?: string }).webkitRelativePath || file.name;
    const segments = relPath.split('/').filter(Boolean);

    if (segments.length >= 2) {
      const fileName = segments[segments.length - 1];
      const parentFolder = segments[segments.length - 2];
      map.set(getLocalMapKey(parentFolder, fileName), file);
    }

    const bareKey = `*/${file.name.trim().toLowerCase()}`;
    if (!map.has(bareKey)) {
      map.set(bareKey, file);
    }
  }

  return { map, totalPicked };
}

export function findLocalFile(
  localFiles: LocalFileMap,
  folderName: string,
  fileName: string
): File | undefined {
  const exact = localFiles.get(getLocalMapKey(folderName, fileName));
  if (exact) return exact;
  return localFiles.get(`*/${fileName.trim().toLowerCase()}`);
}

export function getCachedBlobUrl(file: File): string {
  const existing = blobUrlCache.get(file);
  if (existing) return existing;
  const created = URL.createObjectURL(file);
  blobUrlCache.set(file, created);
  return created;
}

export function resolveFileHref(
  localFiles: LocalFileMap,
  folderName: string,
  fileName: string,
  fileType: VexFileItem['type'] = 'pdf'
): string {
  const local = findLocalFile(localFiles, folderName, fileName);
  if (local) {
    return getCachedBlobUrl(local);
  }

  if (ARCHIVE_ORG_ITEM_ID.trim()) {
    if (fileType === 'pdf' || ARCHIVE_ORG_USE_FOR_IMAGES) {
      return buildArchiveOrgPath(folderName, fileName);
    }
  }

  return buildStaticFilePath(folderName, fileName);
}

export function countMatchedCatalogFiles(
  models: VexModelEntry[],
  localFiles: LocalFileMap
): { matchedFiles: number; matchedModels: number } {
  if (localFiles.size === 0) {
    return { matchedFiles: 0, matchedModels: 0 };
  }
  let matchedFiles = 0;
  let matchedModels = 0;

  for (const model of models) {
    let modelHasMatch = false;
    for (const file of model.files) {
      if (findLocalFile(localFiles, model.folderName, file.name)) {
        matchedFiles++;
        modelHasMatch = true;
      }
    }
    if (modelHasMatch) matchedModels++;
  }

  return { matchedFiles, matchedModels };
}
