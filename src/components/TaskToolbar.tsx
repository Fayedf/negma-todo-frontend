import { Search, SlidersHorizontal, X } from 'lucide-react';
import type { TaskPriorityFilter } from '../types/task';

interface TaskToolbarProps {
  search: string;
  onSearchChange: (value: string) => void;
  priority: TaskPriorityFilter;
  onPriorityChange: (value: TaskPriorityFilter) => void;
  resultCount: number;
  searchInputRef?: React.Ref<HTMLInputElement>;
}

const priorityItems: { value: TaskPriorityFilter; label: string }[] = [
  { value: 'ALL', label: 'الكل' },
  { value: 'HIGH', label: 'عالية' },
  { value: 'MEDIUM', label: 'متوسطة' },
  { value: 'LOW', label: 'هادئة' },
];

export function TaskToolbar({
  search,
  onSearchChange,
  priority,
  onPriorityChange,
  resultCount,
  searchInputRef,
}: TaskToolbarProps) {
  return (
    <div className="toolbar">
      <label className="search-box">
        <Search size={20} aria-hidden="true" />
        <input
          ref={searchInputRef}
          type="search"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="ابحث في مهامك... (اضغط / للبحث)"
          aria-label="البحث في المهام"
        />
        {search && (
          <button type="button" onClick={() => onSearchChange('')} aria-label="مسح البحث">
            <X size={16} />
          </button>
        )}
      </label>

      <div className="priority-filter">
        <span className="filter-label">
          <SlidersHorizontal size={16} />
          الأولوية
        </span>
        <div className="filter-pills">
          {priorityItems.map((item) => (
            <button
              type="button"
              key={item.value}
              className={priority === item.value ? 'active' : ''}
              onClick={() => onPriorityChange(item.value)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <span className="result-count">{resultCount} {resultCount === 1 ? 'مهمة' : 'مهام'}</span>
    </div>
  );
}
