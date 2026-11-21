import type { CSSProperties } from 'react';
import { CheckCircle2, CircleDot, Inbox, Sparkles } from 'lucide-react';
import { isMockMode } from '../services/taskApi';
import type { TaskStatusFilter } from '../types/task';

interface SidebarProps {
  status: TaskStatusFilter;
  onStatusChange: (status: TaskStatusFilter) => void;
  stats: {
    total: number;
    active: number;
    completed: number;
    progress: number;
  };
}

const navItems = [
  { value: 'ALL' as const, label: 'كل المهام', icon: Inbox, count: 'total' as const },
  { value: 'ACTIVE' as const, label: 'قيد التنفيذ', icon: CircleDot, count: 'active' as const },
  { value: 'COMPLETED' as const, label: 'مكتملة', icon: CheckCircle2, count: 'completed' as const },
];

export function Sidebar({ status, onStatusChange, stats }: SidebarProps) {
  return (
    <aside className="sidebar">
      <div className="brand">
        <span className="brand-mark" aria-hidden="true">
          <Sparkles size={23} strokeWidth={2.2} />
        </span>
        <div>
          <strong>نَجْمة</strong>
          <span>مساحتك اليومية</span>
        </div>
      </div>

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
        <span className={`connection-dot ${isMockMode ? 'mock' : ''}`} />
        {isMockMode ? 'وضع التجربة المحلي' : 'متصل بالخادم'}
      </div>
    </aside>
  );
}
