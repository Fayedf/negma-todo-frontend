import { SearchX, Sparkles } from 'lucide-react';

interface EmptyStateProps {
  filtered: boolean;
  isCategoryFilter?: boolean;
  onAdd: () => void;
  onReset: () => void;
}

export function EmptyState({ filtered, isCategoryFilter, onAdd, onReset }: EmptyStateProps) {
  return (
    <div className="empty-state">
      <div className="empty-illustration">
        {filtered ? <SearchX size={40} /> : <Sparkles size={40} />}
      </div>
      <h2>
        {isCategoryFilter
          ? 'لا توجد مهام في هذا التصنيف.'
          : filtered
            ? 'لا توجد نتائج مطابقة'
            : 'مساحتك جاهزة لأول مهمة'}
      </h2>
      <p>
        {isCategoryFilter
          ? 'أضف مهمة جديدة إلى هذا التصنيف أو تصفح باقي المهام.'
          : filtered
            ? 'جرّب تغيير البحث أو عوامل التصفية.'
            : 'ابدأ بخطوة صغيرة، وأضف ما تريد إنجازه اليوم.'}
      </p>
      <button type="button" onClick={isCategoryFilter || filtered ? onReset : onAdd}>
        {isCategoryFilter ? 'عرض كل المهام' : filtered ? 'إعادة ضبط التصفية' : 'أضف أول مهمة'}
      </button>
    </div>
  );
}
