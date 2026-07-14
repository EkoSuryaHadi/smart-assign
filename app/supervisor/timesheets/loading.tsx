export default function TimesheetLoading() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="h-8 w-48 bg-slate-200 dark:bg-slate-800 rounded-xl" />
      <div className="h-4 w-64 bg-slate-200 dark:bg-slate-800 rounded-xl" />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200/60 dark:border-slate-800/60">
          <div className="h-4 w-32 bg-slate-200 dark:bg-slate-800 rounded-lg mb-3" />
          <div className="h-8 w-20 bg-slate-200 dark:bg-slate-800 rounded-lg" />
        </div>
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200/60 dark:border-slate-800/60">
          <div className="h-4 w-32 bg-slate-200 dark:bg-slate-800 rounded-lg mb-3" />
          <div className="h-8 w-20 bg-slate-200 dark:bg-slate-800 rounded-lg" />
        </div>
      </div>
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/60 dark:border-slate-800/60 overflow-hidden">
        <div className="p-4 border-b border-slate-200/60 dark:border-slate-800/60">
          <div className="flex gap-3">
            <div className="h-8 w-32 bg-slate-200 dark:bg-slate-800 rounded-lg" />
            <div className="h-8 w-32 bg-slate-200 dark:bg-slate-800 rounded-lg" />
          </div>
        </div>
        <div className="p-6 space-y-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-12 bg-slate-100 dark:bg-slate-800 rounded-xl" />
          ))}
        </div>
      </div>
    </div>
  );
}
