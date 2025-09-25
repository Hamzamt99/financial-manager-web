export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white/80 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 px-6 py-4 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
        <p>&copy; {new Date().getFullYear()} Financial Manager. All rights reserved.</p>
        <p className="text-slate-400">Future backend endpoints will power these views.</p>
      </div>
    </footer>
  );
}
