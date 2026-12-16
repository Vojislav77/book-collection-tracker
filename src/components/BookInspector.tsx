import React from 'react';
import { Camera, ImageOff, Star, Trash2, X } from 'lucide-react';
import { Book, CustomOptions, ReadingStatus } from '../types';
import { LANGUAGES, READING_STATUSES } from '../data/defaults';

interface BookInspectorProps {
  book: Book | null;
  options: CustomOptions;
  onClose: () => void;
  onChange: (bookId: number, patch: Partial<Book>) => void;
  onUploadCover: (bookId: number) => void;
  onRemoveCover: (bookId: number) => void;
  onDelete: (book: Book) => void;
}

export const BookInspector: React.FC<BookInspectorProps> = ({
  book,
  options,
  onClose,
  onChange,
  onUploadCover,
  onRemoveCover,
  onDelete
}) => {
  if (!book) return null;

  const hasImage = Boolean(book.image && book.image.startsWith('data:image'));

  return (
    <aside className="inspector" aria-label="Book details">
      <div className="inspector-header">
        <h2>Book details</h2>
        <button
          type="button"
          className="icon-action-btn"
          onClick={onClose}
          title="Close details"
          aria-label="Close details panel"
        >
          <X size={16} />
        </button>
      </div>

      <div className="inspector-body">
        <div className="inspector-cover-row">
          <div className="inspector-cover-frame">
            {hasImage ? (
              <img src={book.image} alt={book.name} />
            ) : (
              <div className="inspector-cover-placeholder">
                <div className="cover-spine" />
                <div className="inspector-placeholder-text">
                  <span>{book.category || 'Book'}</span>
                  <strong>{book.name}</strong>
                </div>
              </div>
            )}
          </div>

          <div className="inspector-cover-controls">
            <button
              type="button"
              className="secondary-btn"
              onClick={() => onUploadCover(book.id)}
            >
              <Camera size={14} />
              {hasImage ? 'Replace cover' : 'Upload cover'}
            </button>
            {hasImage && (
              <button
                type="button"
                className="ghost-btn"
                onClick={() => onRemoveCover(book.id)}
              >
                <ImageOff size={14} />
                Remove cover
              </button>
            )}

            <div className="inspector-rating-block">
              <span className="field-label">Rating</span>
              <div className="star-picker">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    className="star-btn"
                    onClick={() =>
                      onChange(book.id, { rating: book.rating === star ? 0 : star })
                    }
                    aria-label={`Rate ${star} out of 5`}
                  >
                    <Star
                      size={17}
                      className={star <= (book.rating ?? 0) ? 'star-filled' : 'star-empty'}
                    />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="inspector-field">
          <label htmlFor="insp-status">Reading status</label>
          <div className="segmented-control" id="insp-status" role="radiogroup" aria-label="Reading status">
            {READING_STATUSES.map((status) => (
              <button
                key={status}
                type="button"
                role="radio"
                aria-checked={book.status === status}
                className={`segmented-option ${book.status === status ? 'active' : ''}`}
                onClick={() =>
                  onChange(book.id, {
                    status: (book.status === status ? '' : status) as ReadingStatus
                  })
                }
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        <div className="inspector-field">
          <label htmlFor="insp-name">Book title</label>
          <input
            id="insp-name"
            type="text"
            value={book.name}
            onChange={(e) => onChange(book.id, { name: e.target.value })}
          />
        </div>

        <div className="inspector-field">
          <label htmlFor="insp-author">Author</label>
          <input
            id="insp-author"
            type="text"
            value={book.author}
            onChange={(e) => onChange(book.id, { author: e.target.value })}
          />
        </div>

        <div className="inspector-grid-2">
          <div className="inspector-field">
            <label htmlFor="insp-category">Category</label>
            <select
              id="insp-category"
              value={book.category}
              onChange={(e) => onChange(book.id, { category: e.target.value })}
            >
              {!options.categories.includes(book.category) && book.category && (
                <option value={book.category}>{book.category}</option>
              )}
              {options.categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="inspector-field">
            <label htmlFor="insp-condition">Condition</label>
            <select
              id="insp-condition"
              value={book.condition}
              onChange={(e) => onChange(book.id, { condition: e.target.value })}
            >
              {!options.conditions.includes(book.condition) && book.condition && (
                <option value={book.condition}>{book.condition}</option>
              )}
              {options.conditions.map((cond) => (
                <option key={cond} value={cond}>
                  {cond}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="inspector-grid-2">
          <div className="inspector-field">
            <label htmlFor="insp-cover">Cover type</label>
            <select
              id="insp-cover"
              value={book.coverType}
              onChange={(e) => onChange(book.id, { coverType: e.target.value })}
            >
              {!options.covers.includes(book.coverType) && book.coverType && (
                <option value={book.coverType}>{book.coverType}</option>
              )}
              {options.covers.map((cov) => (
                <option key={cov} value={cov}>
                  {cov}
                </option>
              ))}
            </select>
          </div>

          <div className="inspector-field">
            <label htmlFor="insp-pages">Pages</label>
            <input
              id="insp-pages"
              type="number"
              min={0}
              value={book.pages}
              onChange={(e) =>
                onChange(book.id, { pages: Math.max(0, parseInt(e.target.value, 10) || 0) })
              }
            />
          </div>
        </div>

        <div className="inspector-grid-2">
          <div className="inspector-field">
            <label htmlFor="insp-publisher">Publisher</label>
            <input
              id="insp-publisher"
              type="text"
              value={book.publisher}
              onChange={(e) => onChange(book.id, { publisher: e.target.value })}
            />
          </div>

          <div className="inspector-field">
            <label htmlFor="insp-language">Language</label>
            <select
              id="insp-language"
              value={book.language}
              onChange={(e) => onChange(book.id, { language: e.target.value })}
            >
              {!LANGUAGES.includes(book.language) && book.language && (
                <option value={book.language}>{book.language}</option>
              )}
              {LANGUAGES.map((lang) => (
                <option key={lang} value={lang}>
                  {lang}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="inspector-field">
          <label htmlFor="insp-notes">Notes</label>
          <textarea
            id="insp-notes"
            rows={3}
            placeholder="Edition details, purchase location, or reading notes..."
            value={book.notes ?? ''}
            onChange={(e) => onChange(book.id, { notes: e.target.value })}
          />
        </div>
      </div>

      <div className="inspector-footer">
        <button type="button" className="danger-btn" onClick={() => onDelete(book)}>
          <Trash2 size={14} />
          Delete book
        </button>
      </div>
    </aside>
  );
};
