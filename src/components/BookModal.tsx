import React, { useEffect, useState } from 'react';
import { Camera, Star, X } from 'lucide-react';
import { Book, CustomOptions, ReadingStatus } from '../types';
import { LANGUAGES, READING_STATUSES } from '../data/defaults';
import { resizeCoverImage } from '../utils/storage';

interface BookModalProps {
  isOpen: boolean;
  editingBook: Book | null;
  options: CustomOptions;
  onClose: () => void;
  onSave: (data: Omit<Book, 'id'>, editId?: number) => void;
}

export const BookModal: React.FC<BookModalProps> = ({
  isOpen,
  editingBook,
  options,
  onClose,
  onSave
}) => {
  const [name, setName] = useState('');
  const [author, setAuthor] = useState('');
  const [category, setCategory] = useState('');
  const [publisher, setPublisher] = useState('');
  const [coverType, setCoverType] = useState('');
  const [language, setLanguage] = useState('English');
  const [pages, setPages] = useState('250');
  const [condition, setCondition] = useState('');
  const [status, setStatus] = useState<ReadingStatus>('To Read');
  const [rating, setRating] = useState(0);
  const [notes, setNotes] = useState('');
  const [image, setImage] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    if (editingBook) {
      setName(editingBook.name);
      setAuthor(editingBook.author);
      setCategory(editingBook.category || options.categories[0] || '');
      setPublisher(editingBook.publisher);
      setCoverType(editingBook.coverType || options.covers[0] || '');
      setLanguage(editingBook.language || 'English');
      setPages(String(editingBook.pages || 0));
      setCondition(editingBook.condition || options.conditions[0] || '');
      setStatus(editingBook.status || '');
      setRating(editingBook.rating || 0);
      setNotes(editingBook.notes || '');
      setImage(editingBook.image || '');
    } else {
      setName('');
      setAuthor('');
      setCategory(options.categories[0] || 'Fiction');
      setPublisher('');
      setCoverType(options.covers[0] || 'Hardcover');
      setLanguage('English');
      setPages('');
      setCondition(options.conditions[0] || 'Excellent');
      setStatus('To Read');
      setRating(0);
      setNotes('');
      setImage('');
    }
  }, [isOpen, editingBook, options]);

  if (!isOpen) return null;

  const handleFilePick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await resizeCoverImage(file);
      setImage(dataUrl);
    } catch {
      // ignore invalid image
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !author.trim()) return;
    onSave(
      {
        name: name.trim(),
        author: author.trim(),
        category,
        publisher: publisher.trim(),
        coverType,
        language,
        pages: Math.max(0, parseInt(pages, 10) || 0),
        condition,
        status,
        rating,
        notes: notes.trim(),
        image
      },
      editingBook?.id
    );
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="book-modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <h2 id="book-modal-title">{editingBook ? 'Edit book' : 'Add new book'}</h2>
          <button type="button" className="icon-action-btn" onClick={onClose} aria-label="Close">
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          <div className="modal-top-split">
            <label className="modal-cover-drop" title="Click to choose cover image">
              {image ? (
                <img src={image} alt="Cover preview" />
              ) : (
                <div className="modal-cover-empty">
                  <Camera size={22} />
                  <span>Add cover</span>
                </div>
              )}
              <input type="file" accept="image/*" onChange={handleFilePick} hidden />
            </label>

            <div className="modal-top-fields">
              <div className="inspector-field">
                <label htmlFor="m-name">Book title</label>
                <input
                  id="m-name"
                  type="text"
                  required
                  autoFocus
                  placeholder="e.g., The Name of the Wind"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>

              <div className="inspector-field">
                <label htmlFor="m-author">Author</label>
                <input
                  id="m-author"
                  type="text"
                  required
                  placeholder="e.g., Patrick Rothfuss"
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                />
              </div>

              <div className="inspector-grid-2">
                <div className="inspector-field">
                  <label htmlFor="m-pages">Pages</label>
                  <input
                    id="m-pages"
                    type="number"
                    min={1}
                    required
                    placeholder="320"
                    value={pages}
                    onChange={(e) => setPages(e.target.value)}
                  />
                </div>

                <div className="inspector-field">
                  <label>Rating</label>
                  <div className="star-picker">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        className="star-btn"
                        onClick={() => setRating(rating === star ? 0 : star)}
                        aria-label={`Rate ${star} of 5`}
                      >
                        <Star
                          size={16}
                          className={star <= rating ? 'star-filled' : 'star-empty'}
                        />
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="inspector-grid-2">
            <div className="inspector-field">
              <label htmlFor="m-cat">Category</label>
              <select
                id="m-cat"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                required
              >
                {options.categories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="inspector-field">
              <label htmlFor="m-cond">Condition</label>
              <select
                id="m-cond"
                value={condition}
                onChange={(e) => setCondition(e.target.value)}
                required
              >
                {options.conditions.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="inspector-grid-3">
            <div className="inspector-field">
              <label htmlFor="m-cover">Cover type</label>
              <select
                id="m-cover"
                value={coverType}
                onChange={(e) => setCoverType(e.target.value)}
                required
              >
                {options.covers.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="inspector-field">
              <label htmlFor="m-lang">Language</label>
              <select
                id="m-lang"
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                required
              >
                {LANGUAGES.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
            </div>

            <div className="inspector-field">
              <label htmlFor="m-status">Reading status</label>
              <select
                id="m-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as ReadingStatus)}
              >
                <option value="">None</option>
                {READING_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="inspector-field">
            <label htmlFor="m-pub">Publisher</label>
            <input
              id="m-pub"
              type="text"
              placeholder="Optional publisher name"
              value={publisher}
              onChange={(e) => setPublisher(e.target.value)}
            />
          </div>

          <div className="inspector-field">
            <label htmlFor="m-notes">Notes</label>
            <textarea
              id="m-notes"
              rows={2}
              placeholder="Optional notes about edition or reading progress"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          <div className="modal-footer">
            <button type="button" className="secondary-btn" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="primary-btn">
              {editingBook ? 'Save changes' : 'Add to library'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
