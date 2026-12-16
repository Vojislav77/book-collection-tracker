import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { LayoutGrid, List, Plus, SlidersHorizontal } from 'lucide-react';
import {
  Book,
  CustomOptions,
  HistoryEntry,
  NavScope,
  OptionType,
  SortDirection,
  SortField,
  ThemeMode,
  ViewMode
} from './types';
import {
  buildCollectionZipBase64,
  loadBooks,
  loadOptions,
  loadTheme,
  loadViewMode,
  parseCollectionZip,
  resizeCoverImage,
  saveBooks,
  saveOptions,
  saveTheme,
  saveViewMode
} from './utils/storage';
import { TitleBar } from './components/TitleBar';
import { Sidebar } from './components/Sidebar';
import { BookGrid } from './components/BookGrid';
import { BookTable } from './components/BookTable';
import { BookInspector } from './components/BookInspector';
import { BookModal } from './components/BookModal';
import { OptionsModal } from './components/OptionsModal';

interface ToastMessage {
  id: number;
  text: string;
  canUndo?: boolean;
}

export const App: React.FC = () => {
  const [books, setBooks] = useState<Book[]>(() => loadBooks());
  const [options, setOptions] = useState<CustomOptions>(() => loadOptions());
  const [theme, setTheme] = useState<ThemeMode>(() => {
    const p = new URLSearchParams(window.location.search).get('theme');
    return p === 'dark' || p === 'light' ? p : loadTheme();
  });
  const [viewMode, setViewMode] = useState<ViewMode>(() => {
    const p = new URLSearchParams(window.location.search).get('view');
    return p === 'grid' || p === 'table' ? p : loadViewMode();
  });

  const [activeScope, setActiveScope] = useState<NavScope>('all');
  const [search, setSearch] = useState('');
  const [conditionFilter, setConditionFilter] = useState('');
  const [coverFilter, setCoverFilter] = useState('');
  const [sortField, setSortField] = useState<SortField | null>(null);
  const [sortDir, setSortDir] = useState<SortDirection>('asc');

  const [selectedBookId, setSelectedBookId] = useState<number | null>(() => {
    const p = new URLSearchParams(window.location.search).get('select');
    const id = p ? parseInt(p, 10) : NaN;
    return Number.isNaN(id) ? null : id;
  });
  const [isBookModalOpen, setIsBookModalOpen] = useState(false);
  const [editingBook, setEditingBook] = useState<Book | null>(null);
  const [isOptionsModalOpen, setIsOptionsModalOpen] = useState(false);

  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const isDesktopWin = Boolean(
    window.desktopAPI?.isDesktop && window.desktopAPI.platform === 'win32'
  );

  const showToast = useCallback((text: string, canUndo = false) => {
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    setToast({ id: Date.now(), text, canUndo });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 4200);
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    saveTheme(theme);
    window.desktopAPI?.setTheme(theme);
  }, [theme]);

  useEffect(() => {
    saveViewMode(viewMode);
  }, [viewMode]);

  useEffect(() => {
    const ok = saveBooks(books);
    if (!ok) {
      showToast('Could not save changes: local storage is full.');
    }
  }, [books, showToast]);

  useEffect(() => {
    saveOptions(options);
  }, [options]);

  const pushHistory = useCallback(
    (action: string, snapshotBooks: Book[] = books, snapshotOptions: CustomOptions = options) => {
      setHistory((prev) => {
        const next = [
          ...prev,
          {
            action,
            books: snapshotBooks.map((b) => ({ ...b })),
            options: {
              categories: [...snapshotOptions.categories],
              conditions: [...snapshotOptions.conditions],
              covers: [...snapshotOptions.covers]
            }
          }
        ];
        return next.length > 20 ? next.slice(next.length - 20) : next;
      });
    },
    [books, options]
  );

  const handleUndo = useCallback(() => {
    if (history.length === 0) return;
    const last = history[history.length - 1];
    setHistory((prev) => prev.slice(0, -1));
    setBooks(last.books);
    setOptions(last.options);
    showToast(`Undid: ${last.action}`);
  }, [history, showToast]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isBookModalOpen) setIsBookModalOpen(false);
        else if (isOptionsModalOpen) setIsOptionsModalOpen(false);
        else if (selectedBookId !== null) setSelectedBookId(null);
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !e.shiftKey) {
        const target = e.target as HTMLElement | null;
        const isEditingText =
          target &&
          (target.tagName === 'INPUT' ||
            target.tagName === 'TEXTAREA' ||
            target.isContentEditable);
        if (!isEditingText && history.length > 0) {
          e.preventDefault();
          handleUndo();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isBookModalOpen, isOptionsModalOpen, selectedBookId, history.length, handleUndo]);

  const selectedBook = useMemo(
    () => books.find((b) => b.id === selectedBookId) ?? null,
    [books, selectedBookId]
  );

  const filteredBooks = useMemo(() => {
    const q = search.trim().toLowerCase();

    const list = books.filter((book) => {
      if (activeScope === 'hardcover' && book.coverType !== 'Hardcover') return false;
      if (activeScope === 'paperback' && book.coverType !== 'Paperback') return false;
      if (
        activeScope === 'other' &&
        (book.coverType === 'Hardcover' || book.coverType === 'Paperback')
      ) {
        return false;
      }
      if (activeScope.startsWith('status:')) {
        const wantedStatus = activeScope.slice('status:'.length);
        if (book.status !== wantedStatus) return false;
      }
      if (activeScope.startsWith('cat:')) {
        const wantedCat = activeScope.slice('cat:'.length);
        if (book.category !== wantedCat) return false;
      }

      if (conditionFilter && book.condition !== conditionFilter) return false;
      if (coverFilter && book.coverType !== coverFilter) return false;

      if (q) {
        const matches =
          book.name.toLowerCase().includes(q) ||
          book.author.toLowerCase().includes(q) ||
          book.publisher.toLowerCase().includes(q) ||
          book.category.toLowerCase().includes(q);
        if (!matches) return false;
      }
      return true;
    });

    if (sortField) {
      list.sort((a, b) => {
        if (sortField === 'pages' || sortField === 'rating') {
          const valA = Number(a[sortField] ?? 0);
          const valB = Number(b[sortField] ?? 0);
          return sortDir === 'asc' ? valA - valB : valB - valA;
        }
        const valA = String(a[sortField] ?? '').toLowerCase();
        const valB = String(b[sortField] ?? '').toLowerCase();
        const cmp = valA.localeCompare(valB);
        return sortDir === 'asc' ? cmp : -cmp;
      });
    }

    return list;
  }, [books, activeScope, search, conditionFilter, coverFilter, sortField, sortDir]);

  const activeScopeTitle = useMemo(() => {
    if (activeScope === 'all') return 'All books';
    if (activeScope === 'hardcover') return 'Hardcovers';
    if (activeScope === 'paperback') return 'Paperbacks';
    if (activeScope === 'other') return 'Digital & other';
    if (activeScope.startsWith('status:')) return activeScope.slice('status:'.length);
    if (activeScope.startsWith('cat:')) return activeScope.slice('cat:'.length);
    return 'All books';
  }, [activeScope]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDir('asc');
    }
  };

  const handleSaveBook = (data: Omit<Book, 'id'>, editId?: number) => {
    if (editId) {
      pushHistory(`Edit "${data.name}"`);
      setBooks((prev) => prev.map((b) => (b.id === editId ? { ...b, ...data } : b)));
      showToast(`Saved "${data.name}"`);
    } else {
      const nextId = books.reduce((max, b) => Math.max(max, b.id), 0) + 1;
      pushHistory(`Add "${data.name}"`);
      setBooks((prev) => [...prev, { id: nextId, ...data }]);
      setSelectedBookId(nextId);
      showToast(`Added "${data.name}"`);
    }
    setIsBookModalOpen(false);
    setEditingBook(null);
  };

  const handleInspectorChange = (bookId: number, patch: Partial<Book>) => {
    setBooks((prev) => prev.map((b) => (b.id === bookId ? { ...b, ...patch } : b)));
  };

  const handleInlineUpdate = (
    bookId: number,
    field: 'name' | 'author' | 'publisher' | 'pages',
    rawValue: string
  ) => {
    const trimmed = rawValue.trim();
    setBooks((prev) =>
      prev.map((b) => {
        if (b.id !== bookId) return b;
        if (field === 'pages') {
          return { ...b, pages: Math.max(0, parseInt(trimmed, 10) || 0) };
        }
        return { ...b, [field]: trimmed };
      })
    );
  };

  const handleDeleteBook = (book: Book) => {
    pushHistory(`Delete "${book.name}"`);
    setBooks((prev) => prev.filter((b) => b.id !== book.id));
    if (selectedBookId === book.id) setSelectedBookId(null);
    showToast(`Deleted "${book.name}"`, true);
  };

  const handleUploadCover = (bookId: number) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      try {
        const dataUrl = await resizeCoverImage(file);
        pushHistory('Update cover image');
        setBooks((prev) => prev.map((b) => (b.id === bookId ? { ...b, image: dataUrl } : b)));
        showToast('Cover image updated');
      } catch {
        showToast('Could not read that image file');
      }
    };
    input.click();
  };

  const handleRemoveCover = (bookId: number) => {
    pushHistory('Remove cover image');
    setBooks((prev) => prev.map((b) => (b.id === bookId ? { ...b, image: '' } : b)));
    showToast('Cover image removed', true);
  };

  const handleAddOption = (type: OptionType, name: string) => {
    if (options[type].some((i) => i.toLowerCase() === name.toLowerCase())) {
      showToast(`"${name}" already exists`);
      return;
    }
    pushHistory(`Add option "${name}"`);
    setOptions((prev) => ({
      ...prev,
      [type]: [...prev[type], name].sort((a, b) => a.localeCompare(b))
    }));
    showToast(`Added "${name}"`);
  };

  const handleRenameOption = (type: OptionType, oldName: string, newName: string) => {
    if (options[type].some((i) => i.toLowerCase() === newName.toLowerCase())) {
      showToast(`"${newName}" already exists`);
      return;
    }
    const fieldMap: Record<OptionType, 'category' | 'condition' | 'coverType'> = {
      categories: 'category',
      conditions: 'condition',
      covers: 'coverType'
    };
    const field = fieldMap[type];
    pushHistory(`Rename "${oldName}" to "${newName}"`);
    setOptions((prev) => ({
      ...prev,
      [type]: prev[type]
        .map((v) => (v === oldName ? newName : v))
        .sort((a, b) => a.localeCompare(b))
    }));
    setBooks((prev) =>
      prev.map((b) => (b[field] === oldName ? { ...b, [field]: newName } : b))
    );
    if (type === 'categories' && activeScope === `cat:${oldName}`) {
      setActiveScope(`cat:${newName}`);
    }
    showToast(`Renamed "${oldName}" to "${newName}"`, true);
  };

  const handleDeleteOption = (type: OptionType, name: string) => {
    const fieldMap: Record<OptionType, 'category' | 'condition' | 'coverType'> = {
      categories: 'category',
      conditions: 'condition',
      covers: 'coverType'
    };
    const field = fieldMap[type];
    if (options[type].length <= 1) {
      showToast('Cannot delete the last remaining option');
      return;
    }
    const usedCount = books.filter((b) => b[field] === name).length;
    if (usedCount > 0) {
      showToast(`"${name}" is used by ${usedCount} book(s)`);
      return;
    }
    pushHistory(`Delete option "${name}"`);
    setOptions((prev) => ({
      ...prev,
      [type]: prev[type].filter((v) => v !== name)
    }));
    if (type === 'categories' && activeScope === `cat:${name}`) {
      setActiveScope('all');
    }
    showToast(`Deleted "${name}"`, true);
  };

  const handleExportZip = async () => {
    try {
      const base64 = await buildCollectionZipBase64(books);
      if (window.desktopAPI?.isDesktop) {
        const res = await window.desktopAPI.saveZipFile('book_collection.zip', base64);
        if (!res.canceled) {
          showToast(`Exported ${books.length} books to ZIP`);
        }
        return;
      }

      const binary = atob(base64);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
      const blob = new Blob([bytes], { type: 'application/zip' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'book_collection.zip';
      a.click();
      URL.revokeObjectURL(url);
      showToast(`Exported ${books.length} books to ZIP`);
    } catch {
      showToast('Failed to export ZIP archive');
    }
  };

  const mergeImportedOptions = (imported: Book[]) => {
    setOptions((prev) => {
      const nextCats = Array.from(
        new Set([...prev.categories, ...imported.map((b) => b.category).filter(Boolean)])
      ).sort((a, b) => a.localeCompare(b));
      const nextConds = Array.from(
        new Set([...prev.conditions, ...imported.map((b) => b.condition).filter(Boolean)])
      );
      const nextCovers = Array.from(
        new Set([...prev.covers, ...imported.map((b) => b.coverType).filter(Boolean)])
      );
      return { categories: nextCats, conditions: nextConds, covers: nextCovers };
    });
  };

  const applyImportedBooks = (imported: Book[]) => {
    if (
      !window.confirm(
        `Found ${imported.length} book(s) in archive. Replace your current collection?`
      )
    ) {
      return;
    }
    pushHistory(`Import ${imported.length} books`);
    setBooks(imported);
    mergeImportedOptions(imported);
    setSelectedBookId(null);
    showToast(`Imported ${imported.length} books`, true);
  };

  const handleImportZip = async () => {
    if (window.desktopAPI?.isDesktop) {
      try {
        const res = await window.desktopAPI.openZipFile();
        if (res.canceled || !res.base64Data) return;
        const imported = await parseCollectionZip(res.base64Data);
        applyImportedBooks(imported);
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Failed to import ZIP archive');
      }
      return;
    }

    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.zip';
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      try {
        const imported = await parseCollectionZip(file);
        applyImportedBooks(imported);
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Failed to import ZIP archive');
      }
    };
    input.click();
  };

  return (
    <div className="app-shell">
      <TitleBar
        search={search}
        onSearchChange={setSearch}
        theme={theme}
        onToggleTheme={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
        undoCount={history.length}
        lastUndoLabel={history[history.length - 1]?.action}
        onUndo={handleUndo}
        isDesktopWin={isDesktopWin}
      />

      <div className="app-body">
        <Sidebar
          books={books}
          categories={options.categories}
          activeScope={activeScope}
          onSelectScope={setActiveScope}
          onOpenOptions={() => setIsOptionsModalOpen(true)}
          onImport={handleImportZip}
          onExport={handleExportZip}
        />

        <main className="workspace">
          <div className="command-bar">
            <div className="command-heading">
              <h1>{activeScopeTitle}</h1>
              <span className="command-count">{filteredBooks.length}</span>
            </div>

            <div className="command-controls">
              <div className="filter-select-wrap">
                <SlidersHorizontal size={13} className="filter-icon" aria-hidden="true" />
                <select
                  value={conditionFilter}
                  onChange={(e) => setConditionFilter(e.target.value)}
                  aria-label="Filter by condition"
                >
                  <option value="">All conditions</option>
                  {options.conditions.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <select
                className="compact-select"
                value={coverFilter}
                onChange={(e) => setCoverFilter(e.target.value)}
                aria-label="Filter by cover type"
              >
                <option value="">All formats</option>
                {options.covers.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>

              <select
                className="compact-select"
                value={sortField ? `${sortField}:${sortDir}` : ''}
                onChange={(e) => {
                  const val = e.target.value;
                  if (!val) {
                    setSortField(null);
                    return;
                  }
                  const [f, d] = val.split(':') as [SortField, SortDirection];
                  setSortField(f);
                  setSortDir(d);
                }}
                aria-label="Sort books"
              >
                <option value="">Sort: Default</option>
                <option value="name:asc">Title (A–Z)</option>
                <option value="name:desc">Title (Z–A)</option>
                <option value="author:asc">Author (A–Z)</option>
                <option value="pages:desc">Pages (High–Low)</option>
                <option value="pages:asc">Pages (Low–High)</option>
                <option value="rating:desc">Rating (High–Low)</option>
              </select>

              <div className="view-switcher" role="radiogroup" aria-label="View mode">
                <button
                  type="button"
                  role="radio"
                  aria-checked={viewMode === 'grid'}
                  className={`view-switch-btn ${viewMode === 'grid' ? 'active' : ''}`}
                  onClick={() => setViewMode('grid')}
                  title="Shelf grid view"
                >
                  <LayoutGrid size={15} />
                </button>
                <button
                  type="button"
                  role="radio"
                  aria-checked={viewMode === 'table'}
                  className={`view-switch-btn ${viewMode === 'table' ? 'active' : ''}`}
                  onClick={() => setViewMode('table')}
                  title="Table view"
                >
                  <List size={15} />
                </button>
              </div>

              <button
                type="button"
                className="primary-btn"
                onClick={() => {
                  setEditingBook(null);
                  setIsBookModalOpen(true);
                }}
              >
                <Plus size={15} />
                Add book
              </button>
            </div>
          </div>

          <div className="workspace-content">
            {viewMode === 'grid' ? (
              <BookGrid
                books={filteredBooks}
                selectedId={selectedBookId}
                onSelect={(b) => setSelectedBookId(b.id)}
                onUploadCover={handleUploadCover}
              />
            ) : (
              <BookTable
                books={filteredBooks}
                selectedId={selectedBookId}
                sortField={sortField}
                sortDir={sortDir}
                onSort={handleSort}
                onSelect={(b) => setSelectedBookId(b.id)}
                onInlineUpdate={handleInlineUpdate}
                onUploadCover={handleUploadCover}
                onEdit={(b) => {
                  setEditingBook(b);
                  setIsBookModalOpen(true);
                }}
                onDelete={handleDeleteBook}
              />
            )}
          </div>
        </main>

        {selectedBook && (
          <BookInspector
            book={selectedBook}
            options={options}
            onClose={() => setSelectedBookId(null)}
            onChange={handleInspectorChange}
            onUploadCover={handleUploadCover}
            onRemoveCover={handleRemoveCover}
            onDelete={handleDeleteBook}
          />
        )}
      </div>

      <BookModal
        isOpen={isBookModalOpen}
        editingBook={editingBook}
        options={options}
        onClose={() => {
          setIsBookModalOpen(false);
          setEditingBook(null);
        }}
        onSave={handleSaveBook}
      />

      <OptionsModal
        isOpen={isOptionsModalOpen}
        options={options}
        books={books}
        onClose={() => setIsOptionsModalOpen(false)}
        onAddOption={handleAddOption}
        onRenameOption={handleRenameOption}
        onDeleteOption={handleDeleteOption}
      />

      {toast && (
        <div className="toast-banner" role="status" aria-live="polite">
          <span>{toast.text}</span>
          {toast.canUndo && history.length > 0 && (
            <button type="button" className="toast-undo-btn" onClick={handleUndo}>
              Undo
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default App;
