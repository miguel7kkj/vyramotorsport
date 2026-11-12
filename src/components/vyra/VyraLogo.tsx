export function VyraLogo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1.5 font-display text-xl font-black italic tracking-[-0.04em] ${className}`} aria-label="VYRA">
      <svg viewBox="0 0 24 24" className="size-6 text-primary" aria-hidden><path fill="currentColor" d="M2 4h5.2l4.8 10.6L16.8 4H22l-8.2 16h-3.6z" /></svg>
      VYRA
    </span>
  );
}
