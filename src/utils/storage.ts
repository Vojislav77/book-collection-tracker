import JSZip from 'jszip';
import { Book, CustomOptions, ReadingStatus, ThemeMode, ViewMode } from '../types';
import { DEFAULT_OPTIONS, INITIAL_BOOKS } from '../data/defaults';

const BOOKS_KEY = 'bookCollectionBooks';
const OPTIONS_KEY = 'bookCollectionOptions';
const THEME_KEY = 'bookCollectionTheme';
const VIEW_KEY = 'bookCollectionView';

function normalizeBook(raw: Partial<Book>, fallbackId: number): Book {
  const image = raw.image && raw.image !== '📷' ? String(raw.image) : '';
  const validStatuses: ReadingStatus[] = ['', 'To Read', 'Reading', 'Completed'];
  const status = validStatuses.includes(raw.status as ReadingStatus)
    ? (raw.status as ReadingStatus)
    : '';
  return {
    id: typeof raw.id === 'number' && !Number.isNaN(raw.id) ? raw.id : fallbackId,
    name: String(raw.name ?? ''),
    image,
    author: String(raw.author ?? ''),
    category: String(raw.category ?? ''),
    publisher: String(raw.publisher ?? ''),
    coverType: String(raw.coverType ?? ''),
    language: String(raw.language ?? 'English'),
    pages: Math.max(0, parseInt(String(raw.pages ?? 0), 10) || 0),
    condition: String(raw.condition ?? ''),
    status,
    rating: Math.min(5, Math.max(0, parseInt(String(raw.rating ?? 0), 10) || 0)),
    notes: String(raw.notes ?? '')
  };
}

export function loadBooks(): Book[] {
  try {
    const saved = localStorage.getItem(BOOKS_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) {
        return parsed.map((b, i) => normalizeBook(b, i + 1));
      }
    }
  } catch {
    // ignore corrupted data
  }
  return INITIAL_BOOKS.map((b) => ({ ...b }));
}

export function saveBooks(books: Book[]): boolean {
  try {
    localStorage.setItem(BOOKS_KEY, JSON.stringify(books));
    return true;
  } catch {
    return false;
  }
}

export function loadOptions(): CustomOptions {
  try {
    const saved = localStorage.getItem(OPTIONS_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (
        parsed &&
        Array.isArray(parsed.categories) &&
        Array.isArray(parsed.conditions) &&
        Array.isArray(parsed.covers)
      ) {
        return parsed;
      }
    }
  } catch {
    // ignore
  }
  return {
    categories: [...DEFAULT_OPTIONS.categories],
    conditions: [...DEFAULT_OPTIONS.conditions],
    covers: [...DEFAULT_OPTIONS.covers]
  };
}

export function saveOptions(options: CustomOptions): void {
  try {
    localStorage.setItem(OPTIONS_KEY, JSON.stringify(options));
  } catch {
    // ignore
  }
}

export function loadTheme(): ThemeMode {
  const saved = localStorage.getItem(THEME_KEY);
  return saved === 'dark' ? 'dark' : 'light';
}

export function saveTheme(theme: ThemeMode): void {
  localStorage.setItem(THEME_KEY, theme);
}

export function loadViewMode(): ViewMode {
  const saved = localStorage.getItem(VIEW_KEY);
  return saved === 'table' ? 'table' : 'grid';
}

export function saveViewMode(mode: ViewMode): void {
  localStorage.setItem(VIEW_KEY, mode);
}

export function resizeCoverImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.onload = (evt) => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file.'));
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = 300;
        canvas.height = 450;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas unavailable.'));
          return;
        }
        const ratio = Math.max(300 / img.width, 450 / img.height);
        const w = img.width * ratio;
        const h = img.height * ratio;
        ctx.drawImage(img, (300 - w) / 2, (450 - h) / 2, w, h);
        resolve(canvas.toDataURL('image/jpeg', 0.85));
      };
      img.src = String(evt.target?.result ?? '');
    };
    reader.readAsDataURL(file);
  });
}

function parseCsvLine(line: string): string[] {
  const cells: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let c = 0; c < line.length; c++) {
    const ch = line[c];
    if (ch === '"') {
      if (inQuotes && line[c + 1] === '"') {
        current += '"';
        c++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      cells.push(current);
      current = '';
    } else {
      current += ch;
    }
  }
  cells.push(current);
  return cells;
}

export async function buildCollectionZipBase64(books: Book[]): Promise<string> {
  const zip = new JSZip();
  const imagesFolder = zip.folder('images');

  const csvRows: (string | number)[][] = [
    [
      'Book Name',
      'Author',
      'Category',
      'Publisher',
      'Cover Type',
      'Language',
      'Pages',
      'Condition',
      'Image',
      'Status',
      'Rating',
      'Notes'
    ]
  ];

  books.forEach((b) => {
    let imageRef = '';
    if (b.image && b.image.startsWith('data:image')) {
      const base64 = b.image.split(',')[1];
      if (base64 && imagesFolder) {
        imagesFolder.file(`${b.id}.jpg`, base64, { base64: true });
        imageRef = `${b.id}.jpg`;
      }
    }
    csvRows.push([
      b.name,
      b.author,
      b.category,
      b.publisher,
      b.coverType,
      b.language,
      b.pages,
      b.condition,
      imageRef,
      b.status ?? '',
      b.rating ?? 0,
      (b.notes ?? '').replace(/\r?\n/g, ' ')
    ]);
  });

  const csv = csvRows
    .map((row) => row.map((cell) => `"${String(cell ?? '').replace(/"/g, '""')}"`).join(','))
    .join('\n');

  zip.file('collection.csv', csv);
  return zip.generateAsync({ type: 'base64' });
}

export async function parseCollectionZip(source: File | string): Promise<Book[]> {
  const zip =
    typeof source === 'string'
      ? await JSZip.loadAsync(source, { base64: true })
      : await JSZip.loadAsync(source);

  const csvFile = zip.file('collection.csv');
  if (!csvFile) {
    throw new Error('Invalid archive: collection.csv was not found in the ZIP.');
  }

  const csvText = await csvFile.async('string');
  const lines = csvText.split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length < 2) {
    throw new Error('CSV file is empty or contains no book rows.');
  }

  const headerCells = parseCsvLine(lines[0]).map((h) => h.trim().toLowerCase());
  const hasImageCol = headerCells.includes('image');
  const statusIdx = headerCells.indexOf('status');
  const ratingIdx = headerCells.indexOf('rating');
  const notesIdx = headerCells.indexOf('notes');

  const imagesFolder = zip.folder('images');
  const importedBooks: Book[] = [];

  for (let i = 1; i < lines.length; i++) {
    const cells = parseCsvLine(lines[i]);
    let image = '';
    if (hasImageCol && cells[8] && imagesFolder) {
      const imgFile = imagesFolder.file(cells[8]);
      if (imgFile) {
        const base64 = await imgFile.async('base64');
        image = `data:image/jpeg;base64,${base64}`;
      }
    }

    importedBooks.push(
      normalizeBook(
        {
          id: i,
          name: cells[0] || '',
          author: cells[1] || '',
          category: cells[2] || '',
          publisher: cells[3] || '',
          coverType: cells[4] || '',
          language: cells[5] || 'English',
          pages: parseInt(cells[6], 10) || 0,
          condition: cells[7] || '',
          image,
          status: statusIdx >= 0 ? (cells[statusIdx] as ReadingStatus) : '',
          rating: ratingIdx >= 0 ? parseInt(cells[ratingIdx], 10) || 0 : 0,
          notes: notesIdx >= 0 ? cells[notesIdx] || '' : ''
        },
        i
      )
    );
  }

  return importedBooks;
}
