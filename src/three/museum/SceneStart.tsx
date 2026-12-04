/**
 * Écran de démarrage de la visite 3D : HTML et CSS seulement, pour s'afficher dès le premier rendu,
 * avant que le code 3D soit chargé. Sans `progress`, la barre pulse (on ne sait pas encore).
 * Sous « réduire les animations », elle reste fixe.
 */
export function SceneStart({ progress }: { progress?: number }) {
  const known = progress !== undefined;
  const value = known ? Math.round(progress) : null;
  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none absolute inset-0 z-30 flex flex-col items-center justify-center gap-4 bg-bg"
    >
      <p className="font-display text-lg text-muted">Chargement du musée…</p>
      <div
        role="progressbar"
        aria-label="Chargement du musée"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={value ?? undefined}
        className="h-1 w-56 overflow-hidden rounded-full bg-surface"
      >
        {known ? (
          <div className="h-full bg-accent transition-[width] duration-300" style={{ width: `${value}%` }} />
        ) : (
          <div className="h-full w-full bg-accent/60 animate-pulse motion-reduce:animate-none" />
        )}
      </div>
      {known && (
        <p aria-hidden="true" className="font-display text-sm text-muted tabular-nums">
          {value} %
        </p>
      )}
    </div>
  );
}
