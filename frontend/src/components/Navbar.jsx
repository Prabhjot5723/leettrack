// Page header. Uses theme colours only, so it follows light / dark mode.
export default function Navbar({ title, subtitle }) {
  return (
    <header className="px-8 py-4 border-b border-base-border bg-base">
      <h1 className="text-lg font-semibold text-ink leading-tight">{title}</h1>
      {subtitle ? <p className="text-sm text-ink-muted mt-0.5">{subtitle}</p> : null}
    </header>
  )
}
