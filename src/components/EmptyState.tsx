import { SearchX, Sparkles } from 'lucide-react';

interface EmptyStateProps {
  filtered: boolean;
  onAdd: () => void;
  onReset: () => void;
}

export function EmptyState({ filtered, onAdd, onReset }: EmptyStateProps) {
  return (
    <div className="empty-state">
      <div className="empty-illustration">
        {filtered ? <SearchX size={40} /> : <Sparkles size={40} />}
      </div>
      <h2>{filtered ? 'لا توجد نتائج مطابقة' : 'مساحتك جاهزة لأول مهمة'}</h2>
      <p>{filtered ? 'جرّب تغيير البحث أو عوامل التصفية.' : 'ابدأ بخطوة صغيرة، وأضف ما تريد إنجازه اليوم.'}</p>
      <button type="button" onClick={filtered ? onReset : onAdd}>
        {filtered ? 'إعادة ضبط التصفية' : 'أضف أول مهمة'}
      </button>
    </div>
  );
}
