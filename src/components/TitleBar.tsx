import React, { useEffect, useRef } from 'react';
import { Moon, RotateCcw, Search, Sun, X } from 'lucide-react';
import { ThemeMode } from '../types';

interface TitleBarProps {
  search: string;
  onSearchChange: (value: string) => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  undoCount: number;
  lastUndoLabel?: string;
  onUndo: () => void;
  isDesktopWin: boolean;
}

export const TitleBar: React.FC<TitleBarProps> = ({
  search,
  onSearchChange,
  theme,
  onToggleTheme,
  undoCount,
  lastUndoLabel,
  onUndo,
  isDesktopWin
}) => {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
        inputRef.current?.select();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <header className={`titlebar ${isDesktopWin ? 'titlebar-win' : ''}`}>
      <div className="titlebar-brand">
        <img src="./favicon.png" alt="" className="titlebar-icon" />
        <span className="titlebar-wordmark">Book Collection Tracker</span>
      </div>

      <div className="titlebar-search">
        <Search size={15} className="titlebar-search-icon" aria-hidden="true" />
        <input
          ref={inputRef}
          type="text"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search titles, authors, publishers... (Ctrl+K)"
          aria-label="Search books"
        />
        {search && (
          <button
            type="button"
            className="titlebar-search-clear"
            onClick={() => onSearchChange('')}
            aria-label="Clear search"
          >
            <X size={14} />
          </button>
        )}
      </div>

      <div className="titlebar-actions">
        <button
          type="button"
          className="icon-action-btn"
          onClick={onUndo}
          disabled={undoCount === 0}
          title={lastUndoLabel ? `Undo: ${lastUndoLabel} (Ctrl+Z)` : 'Nothing to undo'}
          aria-label="Undo last change"
        >
          <RotateCcw size={15} />
          {undoCount > 0 && <span className="action-count">{undoCount}</span>}
        </button>

        <button
          type="button"
          className="icon-action-btn"
          onClick={onToggleTheme}
          title={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
          aria-label="Toggle theme"
        >
          {theme === 'light' ? <Moon size={15} /> : <Sun size={15} />}
        </button>
      </div>
    </header>
  );
};
