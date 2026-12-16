import React from 'react';
import { BookOpen, Camera, Star } from 'lucide-react';
import { Book } from '../types';

interface BookGridProps {
  books: Book[];
  selectedId: number | null;
  onSelect: (book: Book) => void;
  onUploadCover: (bookId: number) => void;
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

function getCoverAccentVariant(id: number): number {
  return (id % 4) + 1;
}

export const BookGrid: React.FC<BookGridProps> = ({
  books,
  selectedId,
  onSelect,
  onUploadCover
}) => {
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
    <div className="book-grid">
      {books.map((book) => {
        const isSelected = book.id === selectedId;
        const hasImage = Boolean(book.image && book.image.startsWith('data:image'));
        const variant = getCoverAccentVariant(book.id);

        return (
          <article
            key={book.id}
            className={`book-card ${isSelected ? 'selected' : ''}`}
            onClick={() => onSelect(book)}
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelect(book);
              }
            }}
          >
            <div className={`book-cover-wrap cover-variant-${variant}`}>
              {hasImage ? (
                <img src={book.image} alt={book.name} className="book-cover-img" />
              ) : (
                <div className="book-cover-fallback">
                  <div className="cover-spine" />
                  <div className="cover-fallback-body">
                    <span className="cover-fallback-cat">{book.category || 'Library'}</span>
                    <span className="cover-fallback-title">{book.name}</span>
                    <span className="cover-fallback-author">{book.author}</span>
                  </div>
                </div>
              )}

              <button
                type="button"
                className="cover-upload-overlay"
                onClick={(e) => {
                  e.stopPropagation();
                  onUploadCover(book.id);
                }}
                title="Upload cover image"
                aria-label={`Upload cover for ${book.name}`}
              >
                <Camera size={15} />
                <span>{hasImage ? 'Change cover' : 'Add cover'}</span>
              </button>
            </div>

            <div className="book-card-info">
              <h3 className="book-card-title" title={book.name}>
                {book.name}
              </h3>
              <p className="book-card-author" title={book.author}>
                {book.author || 'Unknown author'}
              </p>

              <div className="book-card-meta">
                <span className={`condition-pill ${getConditionTone(book.condition)}`}>
                  {book.condition || 'Unrated'}
                </span>
                <span className="book-card-pages">
                  {book.pages ? `${book.pages} p.` : book.coverType}
                </span>
              </div>

              {typeof book.rating === 'number' && book.rating > 0 && (
                <div className="book-card-rating" aria-label={`Rated ${book.rating} of 5`}>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      size={12}
                      className={star <= (book.rating ?? 0) ? 'star-filled' : 'star-empty'}
                    />
                  ))}
                  {book.status && <span className="book-card-status">{book.status}</span>}
                </div>
              )}
            </div>
          </article>
        );
      })}
    </div>
  );
};
