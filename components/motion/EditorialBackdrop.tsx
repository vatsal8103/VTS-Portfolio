'use client';

/**
 * Tactile architectural hairline grid & subtle analog grain overlay
 * inspired by codeofsagar.in & danilodemarco.com.
 */
export function EditorialBackdrop() {
  return (
    <div className="fixed inset-0 pointer-events-none z-[30] overflow-hidden no-print" aria-hidden="true">
      {/* 4-column subtle architectural hairline rails */}
      <div className="container-portfolio h-full grid grid-cols-2 lg:grid-cols-4 gap-0 opacity-60">
        <div className="border-l h-full" style={{ borderColor: 'rgba(255, 90, 54, 0.06)' }} />
        <div className="border-l h-full" style={{ borderColor: 'rgba(255, 90, 54, 0.045)' }} />
        <div className="hidden lg:block border-l h-full" style={{ borderColor: 'rgba(255, 90, 54, 0.045)' }} />
        <div className="hidden lg:block border-x h-full" style={{ borderColor: 'rgba(255, 90, 54, 0.06)' }} />
      </div>

      {/* Subtle analog SVG turbulence film texture */}
      <svg className="absolute inset-0 w-full h-full opacity-[0.032]" xmlns="http://www.w3.org/2000/svg">
        <filter id="vts-grain-filter">
          <feTurbulence type="fractalNoise" baseFrequency="0.78" numOctaves="3" stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#vts-grain-filter)" />
      </svg>
    </div>
  );
}
