export function TaskSkeleton() {
  return (
    <div className="skeleton-list" aria-label="جارٍ تحميل المهام" aria-busy="true">
      {[1, 2, 3].map((item) => (
        <div className="task-skeleton" key={item}>
          <span className="skeleton-check" />
          <div>
            <span className="skeleton-line wide" />
            <span className="skeleton-line medium" />
            <span className="skeleton-line small" />
          </div>
        </div>
      ))}
    </div>
  );
}
