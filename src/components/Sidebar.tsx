import React, { useState } from 'react';
import {
  BookMarked,
  BookOpen,
  BookText,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Download,
  FolderOpen,
  Layers,
  Library,
  Settings2,
  Upload
} from 'lucide-react';
import { Book, NavScope } from '../types';

interface SidebarProps {
  books: Book[];
  categories: string[];
  activeScope: NavScope;
  onSelectScope: (scope: NavScope) => void;
  onOpenOptions: () => void;
  onImport: () => void;
  onExport: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  books,
  categories,
  activeScope,
  onSelectScope,
  onOpenOptions,
  onImport,
  onExport
}) => {
  const [categoriesOpen, setCategoriesOpen] = useState(false);

  const totalBooks = books.length;
  const hardcovers = books.filter((b) => b.coverType === 'Hardcover').length;
  const paperbacks = books.filter((b) => b.coverType === 'Paperback').length;
  const otherCovers = totalBooks - hardcovers - paperbacks;

  const readingCount = books.filter((b) => b.status === 'Reading').length;
  const completedCount = books.filter((b) => b.status === 'Completed').length;
  const toReadCount = books.filter((b) => b.status === 'To Read').length;

  const totalPages = books.reduce((sum, b) => sum + (b.pages || 0), 0);

  const categoryCounts = categories.reduce<Record<string, number>>((acc, cat) => {
    acc[cat] = books.filter((b) => b.category === cat).length;
    return acc;
  }, {});

  return (
    <aside className="sidebar" aria-label="Library navigation">
      <div className="sidebar-scroll">
        <div className="nav-section">
          <div className="nav-section-header">Library</div>
          <button
            type="button"
            className={`nav-item ${activeScope === 'all' ? 'active' : ''}`}
            onClick={() => onSelectScope('all')}
          >
            <Library size={16} />
            <span className="nav-item-label">All books</span>
            <span className="nav-count">{totalBooks}</span>
          </button>
          <button
            type="button"
            className={`nav-item ${activeScope === 'hardcover' ? 'active' : ''}`}
            onClick={() => onSelectScope('hardcover')}
          >
            <BookMarked size={16} />
            <span className="nav-item-label">Hardcovers</span>
            <span className="nav-count">{hardcovers}</span>
          </button>
          <button
            type="button"
            className={`nav-item ${activeScope === 'paperback' ? 'active' : ''}`}
            onClick={() => onSelectScope('paperback')}
          >
            <BookText size={16} />
            <span className="nav-item-label">Paperbacks</span>
            <span className="nav-count">{paperbacks}</span>
          </button>
          <button
            type="button"
            className={`nav-item ${activeScope === 'other' ? 'active' : ''}`}
            onClick={() => onSelectScope('other')}
          >
            <Layers size={16} />
            <span className="nav-item-label">Digital & other</span>
            <span className="nav-count">{otherCovers}</span>
          </button>
        </div>

        <div className="nav-section">
          <div className="nav-section-header">Reading shelf</div>
          <button
            type="button"
            className={`nav-item ${activeScope === 'status:Reading' ? 'active' : ''}`}
            onClick={() => onSelectScope('status:Reading')}
          >
            <BookOpen size={16} />
            <span className="nav-item-label">Reading</span>
            <span className="nav-count">{readingCount}</span>
          </button>
          <button
            type="button"
            className={`nav-item ${activeScope === 'status:Completed' ? 'active' : ''}`}
            onClick={() => onSelectScope('status:Completed')}
          >
            <CheckCircle2 size={16} />
            <span className="nav-item-label">Completed</span>
            <span className="nav-count">{completedCount}</span>
          </button>
          <button
            type="button"
            className={`nav-item ${activeScope === 'status:To Read' ? 'active' : ''}`}
            onClick={() => onSelectScope('status:To Read')}
          >
            <Clock size={16} />
            <span className="nav-item-label">To read</span>
            <span className="nav-count">{toReadCount}</span>
          </button>
        </div>

        <div className="nav-section">
          <div className="nav-section-row">
            <button
              type="button"
              className="nav-section-toggle"
              onClick={() => setCategoriesOpen((prev) => !prev)}
              aria-expanded={categoriesOpen}
            >
              {categoriesOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
              <span className="nav-section-header">Categories</span>
              <span className="nav-count">{categories.length}</span>
            </button>
            <button
              type="button"
              className="nav-inline-btn"
              onClick={onOpenOptions}
              title="Manage categories, conditions, and cover types"
              aria-label="Manage options"
            >
              <Settings2 size={14} />
            </button>
          </div>
          {categoriesOpen && (
            <div className="nav-category-list">
              {categories.map((cat) => {
                const scope: NavScope = `cat:${cat}`;
                return (
                  <button
                    key={cat}
                    type="button"
                    className={`nav-item ${activeScope === scope ? 'active' : ''}`}
                    onClick={() => onSelectScope(scope)}
                  >
                    <FolderOpen size={15} />
                    <span className="nav-item-label">{cat}</span>
                    <span className="nav-count">{categoryCounts[cat] || 0}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <div className="sidebar-footer">
        <div className="sidebar-metrics">
          <div className="metric-item">
            <span className="metric-label">Volumes</span>
            <span className="metric-value">{totalBooks}</span>
          </div>
          <div className="metric-divider" />
          <div className="metric-item">
            <span className="metric-label">Total pages</span>
            <span className="metric-value">{totalPages.toLocaleString()}</span>
          </div>
        </div>

        <div className="sidebar-io-row">
          <button type="button" className="secondary-btn" onClick={onImport}>
            <Upload size={14} />
            Import ZIP
          </button>
          <button type="button" className="accent-orange-btn" onClick={onExport}>
            <Download size={14} />
            Export ZIP
          </button>
        </div>
      </div>
    </aside>
  );
};
