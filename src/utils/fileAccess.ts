import { LocalFileMap, VexFileItem, VexModelEntry } from '../types/vex';

export function buildStaticFilePath(folderName: string, fileName: string): string {
  return `./instructions/${encodeURIComponent(folderName)}/${encodeURIComponent(fileName)}`;
}

export function getLocalMapKey(folderName: string, fileName: string): string {
  return `${folderName.trim().toLowerCase()}/${fileName.trim().toLowerCase()}`;
}

export function indexPickedDirectoryFiles(fileList: FileList): {
  map: LocalFileMap;
  matchedCount: number;
  totalPicked: number;
} {
  const map: LocalFileMap = new Map();
  let totalPicked = 0;

  for (let i = 0; i < fileList.length; i++) {
    const file = fileList[i];
    if (!file) continue;
    totalPicked++;

    const relPath = (file as File & { webkitRelativePath?: string }).webkitRelativePath || file.name;
    const segments = relPath.split('/').filter(Boolean);

    if (segments.length >= 2) {
      const fileName = segments[segments.length - 1];
      const parentFolder = segments[segments.length - 2];
      map.set(getLocalMapKey(parentFolder, fileName), file);
    }
    // Also store bare filename fallback if unique
    const bareKey = `*/${file.name.trim().toLowerCase()}`;
    if (!map.has(bareKey)) {
      map.set(bareKey, file);
    }
  }

  return { map, matchedCount: map.size, totalPicked };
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

export async function checkStaticAssetExists(url: string, expectedType: VexFileItem['type']): Promise<boolean> {
  try {
    const res = await fetch(url, { method: 'HEAD' });
    if (!res.ok) return false;
    const contentType = (res.headers.get('content-type') || '').toLowerCase();
    // Vite SPA dev server returns text/html for missing static files
    if (contentType.includes('text/html')) return false;
    if (expectedType === 'pdf' && contentType && !contentType.includes('pdf') && !contentType.includes('octet-stream')) {
      return false;
    }
    if (expectedType === 'image' && contentType && !contentType.includes('image') && !contentType.includes('octet-stream')) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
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

export function triggerDirectDownload(url: string, fileName: string): void {
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = fileName;
  anchor.rel = 'noopener noreferrer';
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
}
