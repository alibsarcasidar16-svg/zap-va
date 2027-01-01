export function Footer() {
  return (
    <footer className="bg-canvas py-10">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-6 lg:px-8">
        <div className="flex items-center gap-2.5">
          <img
            src="/logo.svg"
            alt="Zap! VA logo"
            className="h-6 w-6 rounded-md object-contain"
          />
          <span className="text-sm font-semibold text-ink">Zap!</span>
          <span className="rounded border border-hairline bg-surface px-1.5 py-0.5 font-mono text-[10px] font-semibold text-muted">
            VA
          </span>
          <span className="text-xs text-muted">
            Instant text expansion for Virtual Assistants
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-xs text-muted">
          <a href="#live-demo" className="hover:text-ink">
            Live Demo
          </a>
          <a href="#features" className="hover:text-ink">
            Features
          </a>
          <a href="#pricing" className="hover:text-ink">
            Pricing
          </a>
          <a href="#install-guide" className="hover:text-ink">
            Install Guide
          </a>
          <span className="tabular-nums">&copy; {new Date().getFullYear()} Zap! VA</span>
        </div>
      </div>
    </footer>
  );
}
