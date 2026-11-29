import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { AlertCircle, Check, ChevronDown, Plus, Search, Tag, X } from 'lucide-react';
import { toArabicErrorMessage } from '../services/httpClient';
import type { Category } from '../types/category';

export interface CategorySelectProps {
  value: string;
  onChange: (categoryId: string) => void;
  pendingCategoryName?: string;
  onPendingCategoryNameChange?: (name: string) => void;
  categories: Category[];
  onCreateCategory: (categoryName: string) => Promise<Category>;
  disabled?: boolean;
}

export function getCategoryDisplayName(cat?: Category | null): string {
  if (!cat) return '';
  return cat.categoryName || cat.name || cat.CategoryName || 'تصنيف بدون اسم';
}

export function CategorySelect({
  value,
  onChange,
  pendingCategoryName = '',
  onPendingCategoryNameChange,
  categories,
  onCreateCategory,
  disabled = false,
}: CategorySelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState('');
  const [highlightedIndex, setHighlightedIndex] = useState<number>(-1);

  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const createInputRef = useRef<HTMLInputElement>(null);
  const optionsListRef = useRef<HTMLUListElement>(null);
  const creatingRef = useRef(false);

  // Find the currently selected category object if any
  const selectedCategory = useMemo(
    () => categories.find((cat) => cat.id === value),
    [categories, value],
  );

  const trimmedPending = pendingCategoryName.trim();

  // Filter categories according to the search query
  const filteredCategories = useMemo(() => {
    const trimmed = search.trim().toLowerCase();
    if (!trimmed) return categories;
    return categories.filter((cat) =>
      getCategoryDisplayName(cat).toLowerCase().includes(trimmed),
    );
  }, [categories, search]);

  // Combined options: index 0 is "بدون تصنيف", followed by filtered categories
  const showUncategorized = useMemo(() => {
    const trimmed = search.trim().toLowerCase();
    if (!trimmed) return true;
    return 'بدون تصنيف'.includes(trimmed);
  }, [search]);

  // Close dropdown on outside click or escape
  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        if (isCreating && newCategoryName.trim()) {
          const cleanDraft = newCategoryName.trim();
          const existing = categories.find(
            (cat) =>
              getCategoryDisplayName(cat).trim().toLowerCase() ===
              cleanDraft.toLowerCase(),
          );
          if (existing) {
            onChange(existing.id);
            onPendingCategoryNameChange?.('');
          } else {
            onChange('');
            onPendingCategoryNameChange?.(cleanDraft);
          }
        }
        setIsOpen(false);
        setIsCreating(false);
        setCreateError('');
        setSearch('');
      }
    };

    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation(); // prevent outer TaskEditor from closing!
        if (isCreating) {
          setIsCreating(false);
          setCreateError('');
          searchInputRef.current?.focus();
        } else {
          setIsOpen(false);
          triggerRef.current?.focus();
        }
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [
    categories,
    isCreating,
    isOpen,
    newCategoryName,
    onChange,
    onPendingCategoryNameChange,
  ]);

  // Focus management when opening or toggling creation
  useEffect(() => {
    if (isOpen) {
      if (isCreating) {
        createInputRef.current?.focus();
      } else {
        searchInputRef.current?.focus();
      }
    }
  }, [isOpen, isCreating]);

  const handleToggleOpen = () => {
    if (disabled) return;
    if (isOpen) {
      setIsOpen(false);
      setIsCreating(false);
      setSearch('');
      setCreateError('');
    } else {
      setIsOpen(true);
      setIsCreating(false);
      setSearch('');
      setCreateError('');
      setHighlightedIndex(-1);
    }
  };

  const handleSelect = (categoryId: string) => {
    onChange(categoryId);
    onPendingCategoryNameChange?.('');
    setIsOpen(false);
    setIsCreating(false);
    setNewCategoryName('');
    setSearch('');
    setCreateError('');
    triggerRef.current?.focus();
  };

  const handleStartCreate = () => {
    setIsCreating(true);
    setNewCategoryName(search.trim() || trimmedPending);
    setCreateError('');
  };

  const handleCancelCreate = () => {
    setIsCreating(false);
    setNewCategoryName('');
    setCreateError('');
    searchInputRef.current?.focus();
  };

  const handleCreateNewCategory = async () => {
    if (creating || creatingRef.current) return;

    const trimmed = newCategoryName.trim();
    if (!trimmed) {
      setCreateError('اسم التصنيف مطلوب.');
      return;
    }
    if (trimmed.length < 3) {
      setCreateError('اسم التصنيف يجب أن يتكون من 3 أحرف على الأقل.');
      return;
    }
    if (trimmed.length > 100) {
      setCreateError('اسم التصنيف يجب ألا يتجاوز 100 حرف.');
      return;
    }

    // Check if category name already exists (case-insensitive)
    const existing = categories.find(
      (cat) =>
        getCategoryDisplayName(cat).trim().toLowerCase() ===
        trimmed.toLowerCase(),
    );
    if (existing) {
      // Auto-select existing category and finish
      handleSelect(existing.id);
      return;
    }

    creatingRef.current = true;
    setCreating(true);
    setCreateError('');
    try {
      const created = await onCreateCategory(trimmed);
      const createdId = created?.id?.trim();
      if (!createdId) {
        throw new Error('لم يُرجع الخادم معرّفًا صالحًا للتصنيف.');
      }
      // Automatically select newly created category and close dropdown
      handleSelect(createdId);
    } catch (err) {
      setCreateError(
        toArabicErrorMessage(err, 'تعذّر إنشاء التصنيف. يرجى المحاولة مرة أخرى.'),
      );
    } finally {
      creatingRef.current = false;
      setCreating(false);
    }
  };

  // Keyboard navigation inside dropdown search
  const handleSearchKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      const totalOptions = (showUncategorized ? 1 : 0) + filteredCategories.length;
      if (totalOptions > 0) {
        setHighlightedIndex((prev) => (prev + 1) % totalOptions);
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      const totalOptions = (showUncategorized ? 1 : 0) + filteredCategories.length;
      if (totalOptions > 0) {
        setHighlightedIndex((prev) => (prev - 1 + totalOptions) % totalOptions);
      }
    } else if (e.key === 'Enter') {
      e.preventDefault();
      e.stopPropagation();
      if (highlightedIndex === -1) {
        // If exact match exists or filtered has items
        if (showUncategorized && filteredCategories.length === 0) {
          handleSelect('');
        } else if (filteredCategories.length === 1) {
          handleSelect(filteredCategories[0].id);
        } else if (filteredCategories.length === 0 && search.trim()) {
          // If no matches, start creation with search text
          handleStartCreate();
        }
      } else {
        if (showUncategorized && highlightedIndex === 0) {
          handleSelect('');
        } else {
          const categoryIndex = showUncategorized
            ? highlightedIndex - 1
            : highlightedIndex;
          if (filteredCategories[categoryIndex]) {
            handleSelect(filteredCategories[categoryIndex].id);
          }
        }
      }
    }
  };

  return (
    <div
      ref={containerRef}
      className={`category-select-container ${isOpen ? 'is-open' : ''} ${
        disabled ? 'is-disabled' : ''
      }`}
    >
      {/* Trigger Button */}
      <button
        ref={triggerRef}
        type="button"
        className="category-select-trigger"
        onClick={handleToggleOpen}
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-label="اختيار التصنيف"
      >
        <span className="category-select-trigger-content">
          <Tag size={18} className="category-select-icon" aria-hidden="true" />
          <span
            className={`category-select-value ${
              !selectedCategory && !trimmedPending ? 'is-placeholder' : ''
            }`}
          >
            {selectedCategory
              ? getCategoryDisplayName(selectedCategory)
              : trimmedPending
                ? `${trimmedPending} (تصنيف جديد)`
                : 'بدون تصنيف'}
          </span>
        </span>

        <span className="category-select-trigger-actions">
          {(value || trimmedPending) && !disabled && (
            <span
              role="button"
              tabIndex={0}
              className="category-select-clear-btn"
              onClick={(e) => {
                e.stopPropagation();
                handleSelect('');
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  e.stopPropagation();
                  handleSelect('');
                }
              }}
              title="إزالة التصنيف"
              aria-label="إزالة التصنيف"
            >
              <X size={14} aria-hidden="true" />
            </span>
          )}
          <ChevronDown
            size={18}
            className={`category-select-chevron ${isOpen ? 'rotate' : ''}`}
            aria-hidden="true"
          />
        </span>
      </button>

      {/* Dropdown Popover */}
      {isOpen && (
        <div className="category-select-dropdown" role="dialog" aria-modal="false">
          {!isCreating ? (
            <>
              {/* Search Bar */}
              <div className="category-search-bar">
                <Search size={15} className="category-search-icon" aria-hidden="true" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setHighlightedIndex(-1);
                  }}
                  onKeyDown={handleSearchKeyDown}
                  placeholder="ابحث عن تصنيف..."
                  className="category-search-input"
                  aria-label="بحث في التصنيفات"
                />
                {search && (
                  <button
                    type="button"
                    className="category-search-clear-btn"
                    onClick={() => {
                      setSearch('');
                      searchInputRef.current?.focus();
                    }}
                    aria-label="مسح البحث"
                  >
                    <X size={13} aria-hidden="true" />
                  </button>
                )}
              </div>

              {/* Options List */}
              <ul
                ref={optionsListRef}
                className="category-options-list"
                role="listbox"
                aria-label="قائمة التصنيفات"
              >
                {/* Uncategorized Option */}
                {showUncategorized && (
                  <li
                    role="option"
                    aria-selected={!value && !trimmedPending}
                    className={`category-option-item ${!value && !trimmedPending ? 'is-selected' : ''} ${
                      highlightedIndex === 0 ? 'is-highlighted' : ''
                    }`}
                    onClick={() => handleSelect('')}
                  >
                    <span className="category-option-label">
                      <Tag size={15} className="category-option-icon" aria-hidden="true" />
                      <span>بدون تصنيف</span>
                    </span>
                    {!value && !trimmedPending && (
                      <Check size={16} className="category-option-check" aria-hidden="true" />
                    )}
                  </li>
                )}

                {/* Filtered Existing Categories */}
                {filteredCategories.map((cat, idx) => {
                  const optionIndex = showUncategorized ? idx + 1 : idx;
                  const isSelected = value === cat.id;
                  const isHighlighted = highlightedIndex === optionIndex;

                  return (
                    <li
                      key={cat.id}
                      role="option"
                      aria-selected={isSelected}
                      className={`category-option-item ${
                        isSelected ? 'is-selected' : ''
                      } ${isHighlighted ? 'is-highlighted' : ''}`}
                      onClick={() => handleSelect(cat.id)}
                    >
                      <span className="category-option-label">
                        <Tag size={15} className="category-option-icon" aria-hidden="true" />
                        <span>{getCategoryDisplayName(cat)}</span>
                      </span>
                      {isSelected && (
                        <Check size={16} className="category-option-check" aria-hidden="true" />
                      )}
                    </li>
                  );
                })}

                {/* No results message */}
                {!showUncategorized && filteredCategories.length === 0 && (
                  <li className="category-no-results">
                    لا توجد نتائج مطابقة لـ &laquo;{search}&raquo;
                  </li>
                )}
              </ul>

              {/* Bottom Action: Create Category */}
              <div className="category-select-footer">
                <button
                  type="button"
                  className="category-create-action-btn"
                  onClick={handleStartCreate}
                >
                  <Plus size={16} aria-hidden="true" />
                  <span>
                    {search.trim()
                      ? `إنشاء تصنيف «${search.trim()}»`
                      : trimmedPending
                        ? `تعديل التصنيف الجديد «${trimmedPending}»`
                        : 'إنشاء تصنيف جديد'}
                  </span>
                </button>
              </div>
            </>
          ) : (
            /* Inline Category Creator */
            <div className="category-inline-creator">
              <div className="category-creator-header">
                <span className="category-creator-title">
                  <Tag size={15} aria-hidden="true" />
                  إضافة تصنيف جديد
                </span>
                <button
                  type="button"
                  className="category-creator-close-btn"
                  onClick={handleCancelCreate}
                  disabled={creating}
                  aria-label="إلغاء وإغلاق"
                >
                  <X size={15} />
                </button>
              </div>

              <div className="category-creator-body">
                <div className="category-creator-input-container">
                  <input
                    ref={createInputRef}
                    type="text"
                    value={newCategoryName}
                    onChange={(e) => {
                      setNewCategoryName(e.target.value);
                      if (createError) setCreateError('');
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        e.stopPropagation();
                        void handleCreateNewCategory();
                      }
                    }}
                    maxLength={100}
                    placeholder="اسم التصنيف (3 - 100 حرف)..."
                    disabled={creating}
                    className="category-creator-input"
                  />
                  <small className="category-creator-count">
                    {newCategoryName.length}/100
                  </small>
                </div>

                {createError && (
                  <div className="category-creator-error" role="alert">
                    <AlertCircle size={14} aria-hidden="true" />
                    <span>{createError}</span>
                  </div>
                )}

                <div className="category-creator-actions">
                  <button
                    type="button"
                    className="category-creator-cancel-btn"
                    onClick={handleCancelCreate}
                    disabled={creating}
                  >
                    إلغاء
                  </button>
                  <button
                    type="button"
                    className="category-creator-submit-btn"
                    onClick={() => void handleCreateNewCategory()}
                    disabled={creating || !newCategoryName.trim()}
                  >
                    {creating ? (
                      <span className="button-spinner" />
                    ) : (
                      'إضافة التصنيف'
                    )}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
