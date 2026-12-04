export type VexCategoryId =
  | 'all'
  | 'kinetic'
  | 'launchers'
  | 'battlebots'
  | 'space'
  | 'build-blitz'
  | 'creatures'
  | 'vehicles';

export type VexBuildRole = 'all' | 'primary' | 'alt' | 'motor' | 'upgrade';

export type VexFileType = 'pdf' | 'image';

export interface VexFileItem {
  name: string;
  type: VexFileType;
}

export interface VexModelEntry {
  id: number;
  folderName: string;
  title: string;
  titleRu: string;
  category: Exclude<VexCategoryId, 'all'>;
  kitCode: string;
  role: Exclude<VexBuildRole, 'all'>;
  files: VexFileItem[];
  keywords: string;
}

export interface VexCategoryMeta {
  id: VexCategoryId;
  label: string;
  description: string;
}

export type LocalFileMap = Map<string, File>;
