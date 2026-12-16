export type ReadingStatus = '' | 'To Read' | 'Reading' | 'Completed';

export interface Book {
  id: number;
  name: string;
  image: string;
  author: string;
  category: string;
  publisher: string;
  coverType: string;
  language: string;
  pages: number;
  condition: string;
  status?: ReadingStatus;
  rating?: number;
  notes?: string;
}

export interface CustomOptions {
  categories: string[];
  conditions: string[];
  covers: string[];
}

export type OptionType = 'categories' | 'conditions' | 'covers';

export interface HistoryEntry {
  action: string;
  options: CustomOptions;
  books: Book[];
}

export type SortField =
  | 'name'
  | 'author'
  | 'category'
  | 'coverType'
  | 'pages'
  | 'condition'
  | 'rating';

export type SortDirection = 'asc' | 'desc';

export type ViewMode = 'grid' | 'table';

export type ThemeMode = 'light' | 'dark';

export type NavScope =
  | 'all'
  | 'hardcover'
  | 'paperback'
  | 'other'
  | 'status:Reading'
  | 'status:Completed'
  | 'status:To Read'
  | `cat:${string}`;

export interface DesktopAPI {
  isDesktop: boolean;
  platform: string;
  setTheme: (theme: ThemeMode) => Promise<void>;
  saveZipFile: (
    defaultName: string,
    base64Data: string
  ) => Promise<{ canceled: boolean; filePath?: string }>;
  openZipFile: () => Promise<{
    canceled: boolean;
    filePath?: string;
    fileName?: string;
    base64Data?: string;
  }>;
}

declare global {
  interface Window {
    desktopAPI?: DesktopAPI;
  }
}
