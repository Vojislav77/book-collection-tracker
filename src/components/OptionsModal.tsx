import React, { useState } from 'react';
import { Check, Pencil, Plus, Trash2, X } from 'lucide-react';
import { Book, CustomOptions, OptionType } from '../types';

interface OptionsModalProps {
  isOpen: boolean;
  options: CustomOptions;
  books: Book[];
  onClose: () => void;
  onAddOption: (type: OptionType, name: string) => void;
  onRenameOption: (type: OptionType, oldName: string, newName: string) => void;
  onDeleteOption: (type: OptionType, name: string) => void;
}

const TAB_CONFIG: { key: OptionType; label: string; field: keyof Book; placeholder: string }[] = [
  { key: 'categories', label: 'Categories', field: 'category', placeholder: 'e.g., Cookbooks' },
  { key: 'conditions', label: 'Conditions', field: 'condition', placeholder: 'e.g., Mint' },
  { key: 'covers', label: 'Cover types', field: 'coverType', placeholder: 'e.g., Audiobook' }
];

export const OptionsModal: React.FC<OptionsModalProps> = ({
  isOpen,
  options,
  books,
  onClose,
  onAddOption,
  onRenameOption,
  onDeleteOption
}) => {
  const [activeTab, setActiveTab] = useState<OptionType>('categories');
  const [newName, setNewName] = useState('');
  const [editingItem, setEditingItem] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');

  if (!isOpen) return null;

  const tabMeta = TAB_CONFIG.find((t) => t.key === activeTab)!;
  const items = options[activeTab];

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) return;
    onAddOption(activeTab, trimmed);
    setNewName('');
  };

  const commitRename = (oldName: string) => {
    const trimmed = editValue.trim();
    if (trimmed && trimmed !== oldName) {
      onRenameOption(activeTab, oldName, trimmed);
    }
    setEditingItem(null);
    setEditValue('');
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-dialog modal-compact"
        role="dialog"
        aria-modal="true"
        aria-labelledby="options-modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <h2 id="options-modal-title">Manage library options</h2>
          <button type="button" className="icon-action-btn" onClick={onClose} aria-label="Close">
            <X size={16} />
          </button>
        </div>

        <div className="modal-tabs" role="tablist">
          {TAB_CONFIG.map((tab) => (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.key}
              className={`modal-tab ${activeTab === tab.key ? 'active' : ''}`}
              onClick={() => {
                setActiveTab(tab.key);
                setEditingItem(null);
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <form className="option-add-row" onSubmit={handleAdd}>
          <input
            type="text"
            placeholder={tabMeta.placeholder}
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
          />
          <button type="submit" className="primary-btn">
            <Plus size={15} />
            Add
          </button>
        </form>

        <div className="option-list">
          {items.map((item) => {
            const usedCount = books.filter((b) => b[tabMeta.field] === item).length;
            const isEditing = editingItem === item;

            return (
              <div key={item} className="option-row">
                {isEditing ? (
                  <div className="option-edit-inline">
                    <input
                      type="text"
                      value={editValue}
                      autoFocus
                      onChange={(e) => setEditValue(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') commitRename(item);
                        if (e.key === 'Escape') setEditingItem(null);
                      }}
                    />
                    <button
                      type="button"
                      className="row-icon-btn"
                      onClick={() => commitRename(item)}
                      aria-label="Save name"
                    >
                      <Check size={14} />
                    </button>
                    <button
                      type="button"
                      className="row-icon-btn"
                      onClick={() => setEditingItem(null)}
                      aria-label="Cancel rename"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="option-name-wrap">
                      <span className="option-name">{item}</span>
                      <span className="option-usage">{usedCount} books</span>
                    </div>
                    <div className="row-actions">
                      <button
                        type="button"
                        className="row-icon-btn"
                        onClick={() => {
                          setEditingItem(item);
                          setEditValue(item);
                        }}
                        title="Rename option"
                        aria-label={`Rename ${item}`}
                      >
                        <Pencil size={13} />
                      </button>
                      <button
                        type="button"
                        className="row-icon-btn danger"
                        disabled={usedCount > 0 || items.length <= 1}
                        onClick={() => onDeleteOption(activeTab, item)}
                        title={
                          items.length <= 1
                            ? 'Cannot delete the last remaining option'
                            : usedCount > 0
                            ? `In use by ${usedCount} book(s)`
                            : 'Delete option'
                        }
                        aria-label={`Delete ${item}`}
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>

        <div className="modal-footer">
          <button type="button" className="secondary-btn" onClick={onClose}>
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
