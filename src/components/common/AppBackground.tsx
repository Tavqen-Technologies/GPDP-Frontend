/**
 * Centralized reusable decorative background matching BG_Theme.pdf:
 * - Renders inside a `.gpdp-app-bg-host` container (`position: relative; isolation: isolate`)
 * - Top-right layered saffron-peach wave + full-width bottom slate-blue wave with sparkles
 * - Pure static local SVG artwork (no timers, no scroll listeners, zero pointer interference)
 */
export function AppBackground({
  variant = 'default',
}: {
  variant?: 'default' | 'compact';
}) {
  return (
    <div
      className={
        variant === 'compact'
          ? 'gpdp-app-bg-layer gpdp-app-bg-layer--compact'
          : 'gpdp-app-bg-layer'
      }
      aria-hidden="true"
    >
      <img
        src="/images/theme/top-wave.svg"
        alt=""
        className="gpdp-app-bg-top-wave"
        draggable={false}
        decoding="async"
      />
      <img
        src="/images/theme/bottom-wave.svg"
        alt=""
        className="gpdp-app-bg-bottom-wave"
        draggable={false}
        decoding="async"
      />
    </div>
  );
}
