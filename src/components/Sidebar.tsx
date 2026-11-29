import type { CSSProperties } from 'react';
import {
  CheckCircle2,
  CircleDot,
  Inbox,
  Layers,
  LogOut,
  Pencil,
  Plus,
  Sparkles,
  Tag,
} from 'lucide-react';
import { isMockMode } from '../services/taskApi';
import type { Category } from '../types/category';
import type { TaskCategoryFilter, TaskStatusFilter } from '../types/task';

interface SidebarProps {
  status: TaskStatusFilter;
  onStatusChange: (status: TaskStatusFilter) => void;
  categoryFilter: TaskCategoryFilter;
  onCategoryFilterChange: (categoryFilter: TaskCategoryFilter) => void;
  categories: Category[];
  categoryCounts: {
    all: number;
    uncategorized: number;
    byCategory: Record<string, number>;
  };
  onOpenAddCategory: () => void;
  onOpenEditCategory: (category: Category) => void;
  stats: {
    total: number;
    active: number;
    completed: number;
    progress: number;
  };
  hasError?: boolean;
  onLogout?: () => void;
}

const navItems = [
  { value: 'ALL' as const, label: 'كل المهام', icon: Inbox, count: 'total' as const },
  { value: 'ACTIVE' as const, label: 'قيد التنفيذ', icon: CircleDot, count: 'active' as const },
  { value: 'COMPLETED' as const, label: 'مكتملة', icon: CheckCircle2, count: 'completed' as const },
];

export function Sidebar({
  status,
  onStatusChange,
  categoryFilter,
  onCategoryFilterChange,
  categories,
  categoryCounts,
  onOpenAddCategory,
  onOpenEditCategory,
  stats,
  hasError,
  onLogout,
}: SidebarProps) {
  return (
    <aside className="sidebar">
      <div className="brand-row">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">
            <Sparkles size={23} strokeWidth={2.2} />
          </span>
          <div>
            <strong>نَجْمة</strong>
            <span>مساحتك اليومية</span>
          </div>
        </div>
        {onLogout && (
          <button
            type="button"
            className="logout-button mobile-only"
            onClick={onLogout}
            aria-label="تسجيل الخروج"
          >
            <LogOut size={16} aria-hidden="true" />
            <span>تسجيل الخروج</span>
          </button>
        )}
      </div>

      <div className="sidebar-scroll-area">
        <nav className="sidebar-nav" aria-label="تصفية المهام حسب الحالة">
          <p className="sidebar-label">المهام</p>
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                className={`nav-item ${status === item.value ? 'active' : ''}`}
                key={item.value}
                onClick={() => onStatusChange(item.value)}
                type="button"
              >
                <span>
                  <Icon size={19} />
                  {item.label}
                </span>
                <b>{stats[item.count]}</b>
              </button>
            );
          })}
        </nav>

        <section className="sidebar-categories" aria-label="التصنيفات">
          <div className="sidebar-section-header">
            <p className="sidebar-label">التصنيفات</p>
            <button
              type="button"
              className="icon-add-category-btn"
              onClick={onOpenAddCategory}
              title="إضافة تصنيف جديد"
              aria-label="إضافة تصنيف جديد"
            >
              <Plus size={14} />
            </button>
          </div>

          <div className="category-nav-list">
            <button
              className={`nav-item ${categoryFilter === 'ALL' ? 'active' : ''}`}
              type="button"
              onClick={() => onCategoryFilterChange('ALL')}
            >
              <span>
                <Layers size={17} />
                كل التصنيفات
              </span>
              <b>{categoryCounts.all}</b>
            </button>

            <button
              className={`nav-item ${categoryFilter === 'UNCATEGORIZED' ? 'active' : ''}`}
              type="button"
              onClick={() => onCategoryFilterChange('UNCATEGORIZED')}
            >
              <span>
                <Tag size={17} />
                بدون تصنيف
              </span>
              <b>{categoryCounts.uncategorized}</b>
            </button>

            {categories.length === 0 ? (
              <div className="sidebar-empty-categories">
                <p>لسه معندكش تصنيفات، أضف تصنيفًا لتنظيم مهامك.</p>
              </div>
            ) : (
              categories.map((category) => {
                const catName =
                  category.categoryName ||
                  category.name ||
                  category.CategoryName ||
                  'تصنيف بدون اسم';

                return (
                  <div
                    key={category.id}
                    className={`nav-item category-nav-item ${categoryFilter === category.id ? 'active' : ''}`}
                    onClick={() => onCategoryFilterChange(category.id)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onCategoryFilterChange(category.id);
                      }
                    }}
                  >
                    <span className="category-nav-label">
                      <Tag size={16} />
                      <span className="category-title">{catName}</span>
                    </span>
                    <div className="category-actions-group">
                      <button
                        type="button"
                        className="category-edit-btn"
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpenEditCategory(category);
                        }}
                        title={`تعديل ${catName}`}
                        aria-label={`تعديل ${catName}`}
                      >
                        <Pencil size={13} />
                      </button>
                      <b>{categoryCounts.byCategory[category.id] || 0}</b>
                    </div>
                  </div>
                );
              })
            )}

            <button
              type="button"
              className="add-category-nav-button"
              onClick={onOpenAddCategory}
            >
              <Plus size={15} />
              <span>إضافة تصنيف</span>
            </button>
          </div>
        </section>
      </div>

      <div className="focus-card">
        <div className="focus-card-top">
          <div>
            <span>إنجازك</span>
            <strong>{stats.progress}%</strong>
          </div>
          <div
            className="progress-ring"
            style={{ '--progress': `${stats.progress * 3.6}deg` } as CSSProperties}
            aria-label={`نسبة الإنجاز ${stats.progress}%`}
          >
            <Sparkles size={17} />
          </div>
        </div>
        <p>{stats.progress === 100 && stats.total > 0 ? 'ممتاز! أنجزت كل مهامك.' : 'كل خطوة صغيرة تقرّبك أكثر.'}</p>
        <div className="progress-track" aria-hidden="true">
          <span style={{ width: `${stats.progress}%` }} />
        </div>
      </div>

      <div className="sidebar-footer">
        <div className="sidebar-connection">
          <span className={`connection-dot ${isMockMode ? 'mock' : hasError ? 'error' : ''}`} />
          <span>{isMockMode ? 'وضع التجربة المحلي' : hasError ? 'تعذّر الاتصال بالخادم' : 'متصل بالخادم'}</span>
        </div>
        {onLogout && (
          <button
            type="button"
            className="logout-button desktop-only"
            onClick={onLogout}
            aria-label="تسجيل الخروج"
          >
            <LogOut size={15} aria-hidden="true" />
            <span>تسجيل الخروج</span>
          </button>
        )}
      </div>
    </aside>
  );
}
