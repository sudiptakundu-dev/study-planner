export function Spinner({ size = 'md', label = 'Loading...' }) {
  const sizeClasses = {
    sm: 'h-4 w-4 border-2',
    md: 'h-6 w-6 border-2',
    lg: 'h-9 w-9 border-3',
  };

  return (
    <div className="flex flex-col items-center justify-center gap-2" role="status" aria-live="polite">
      <div
        className={`${sizeClasses[size] || sizeClasses.md} animate-spin rounded-full border-indigo-600 border-t-transparent`}
      />
      {label && <span className="text-sm text-slate-600">{label}</span>}
    </div>
  );
}
