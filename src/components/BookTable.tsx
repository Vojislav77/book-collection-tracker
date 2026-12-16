import React from 'react';
import { ArrowDown, ArrowUp, ArrowUpDown, BookOpen, Camera, Pencil, Star, Trash2 } from 'lucide-react';
import { Book, SortDirection, SortField } from '../types';

interface BookTableProps {
  books: Book[];
  selectedId: number | null;
  sortField: SortField | null;
  sortDir: SortDirection;
  onSort: (field: SortField) => void;
  onSelect: (book: Book) => void;
  onInlineUpdate: (bookId: number, field: 'name' | 'author' | 'publisher' | 'pages', value: string) => void;
  onUploadCover: (bookId: number) => void;
  onEdit: (book: Book) => void;
  onDelete: (book: Book) => void;
}

function getConditionTone(condition: string): string {
  const key = condition.toLowerCase().replace(/\s+/g, '-');
  if (key === 'like-new') return 'cond-like-new';
  if (key === 'excellent') return 'cond-excellent';
  if (key === 'very-good') return 'cond-very-good';
  if (key === 'good') return 'cond-good';
  if (key === 'fair') return 'cond-fair';
  if (key === 'poor') return 'cond-poor';
  return 'cond-default';
}

export const BookTable: React.FC<BookTableProps> = ({
  books,
  selectedId,
  sortField,
  sortDir,
  onSort,
  onSelect,
  onInlineUpdate,
  onUploadCover,
  onEdit,
  onDelete
}) => {
  const renderSortIcon = (field: SortField) => {
    if (sortField !== field) return <ArrowUpDown size={13} className="sort-arrow muted" />;
    return sortDir === 'asc' ? (
      <ArrowUp size={13} className="sort-arrow active" />
    ) : (
      <ArrowDown size={13} className="sort-arrow active" />
    );
  };

  if (books.length === 0) {
    return (
      <div className="empty-workspace">
        <BookOpen size={40} strokeWidth={1.5} className="empty-icon" />
        <h3>No matching books</h3>
        <p>Adjust your search or filters, or add a new volume to your library.</p>
      </div>
    );
  }

  return (
    <div className="table-shell">
      <table className="book-table">
        <thead>
          <tr>
            <th className="col-cover">Cover</th>
            <th className="sortable" onClick={() => onSort('name')}>
              <span>Book title</span>
              {renderSortIcon('name')}
            </th>
            <th className="sortable" onClick={() => onSort('author')}>
              <span>Author</span>
              {renderSortIcon('author')}
            </th>
            <th className="sortable" onClick={() => onSort('category')}>
              <span>Category</span>
              {renderSortIcon('category')}
            </th>
            <th>Publisher</th>
            <th className="sortable" onClick={() => onSort('coverType')}>
              <span>Format</span>
              {renderSortIcon('coverType')}
            </th>
            <th className="sortable col-num" onClick={() => onSort('pages')}>
              <span>Pages</span>
              {renderSortIcon('pages')}
            </th>
            <th className="sortable" onClick={() => onSort('condition')}>
              <span>Condition</span>
              {renderSortIcon('condition')}
            </th>
            <th className="sortable" onClick={() => onSort('rating')}>
              <span>Rating</span>
              {renderSortIcon('rating')}
            </th>
            <th className="col-actions">Actions</th>
          </tr>
        </thead>
        <tbody>
          {books.map((book) => {
            const hasImage = Boolean(book.image && book.image.startsWith('data:image'));
            return (
              <tr
                key={book.id}
                className={book.id === selectedId ? 'selected' : ''}
                onClick={() => onSelect(book)}
              >
                <td className="col-cover">
                  <button
                    type="button"
                    className="table-thumb"
                    onClick={(e) => {
                      e.stopPropagation();
                      onUploadCover(book.id);
                    }}
                    title="Click to upload or replace cover"
                    aria-label={`Upload cover for ${book.name}`}
                  >
                    {hasImage ? (
                      <img src={book.image} alt="" />
                    ) : (
                      <Camera size={15} className="thumb-placeholder-icon" />
                    )}
                  </button>
                </td>
                <td
                  className="cell-title editable-cell"
                  contentEditable
                  suppressContentEditableWarning
                  onClick={(e) => e.stopPropagation()}
                  onBlur={(e) => onInlineUpdate(book.id, 'name', e.currentTarget.textContent || '')}
                  title="Click to edit title inline"
                >
                  {book.name}
                </td>
                <td
                  className="editable-cell"
                  contentEditable
                  suppressContentEditableWarning
                  onClick={(e) => e.stopPropagation()}
                  onBlur={(e) => onInlineUpdate(book.id, 'author', e.currentTarget.textContent || '')}
                  title="Click to edit author inline"
                >
                  {book.author}
                </td>
                <td>
                  <span className="table-category">{book.category}</span>
                </td>
                <td
                  className="editable-cell muted-cell"
                  contentEditable
                  suppressContentEditableWarning
                  onClick={(e) => e.stopPropagation()}
                  onBlur={(e) =>
                    onInlineUpdate(book.id, 'publisher', e.currentTarget.textContent || '')
                  }
                  title="Click to edit publisher inline"
                >
                  {book.publisher}
                </td>
                <td className="muted-cell">{book.coverType}</td>
                <td
                  className="editable-cell col-num"
                  contentEditable
                  suppressContentEditableWarning
                  onClick={(e) => e.stopPropagation()}
                  onBlur={(e) => onInlineUpdate(book.id, 'pages', e.currentTarget.textContent || '')}
                  title="Click to edit page count inline"
                >
                  {book.pages}
                </td>
                <td>
                  <span className={`condition-pill ${getConditionTone(book.condition)}`}>
                    {book.condition}
                  </span>
                </td>
                <td>
                  <div className="table-stars">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        size={12}
                        className={star <= (book.rating ?? 0) ? 'star-filled' : 'star-empty'}
                      />
                    ))}
                  </div>
                </td>
                <td className="col-actions">
                  <div className="row-actions" onClick={(e) => e.stopPropagation()}>
                    <button
                      type="button"
                      className="row-icon-btn"
                      onClick={() => onEdit(book)}
                      title="Edit book"
                      aria-label={`Edit ${book.name}`}
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      type="button"
                      className="row-icon-btn danger"
                      onClick={() => onDelete(book)}
                      title="Delete book"
                      aria-label={`Delete ${book.name}`}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};
