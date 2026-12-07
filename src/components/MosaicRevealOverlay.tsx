import React, { useEffect, useState } from 'react';

interface GridBlockSpec {
  id: string;
  colStart: number;
  colEnd: number;
  rowStart: number;
  rowEnd: number;
  tx: string;
  ty: string;
  delayMs: number;
  durationMs: number;
}

/**
 * Exact 12-column x 6-row architectural partition (72 cells, zero overlap, zero gaps).
 * All blocks share uniform solid warm ivory (#F5F4EF) and clear outward in a coordinated
 * multi-directional editorial sequence (center parting -> perimeter & corner sweeps).
 */
const GRID_BLOCKS: GridBlockSpec[] = [
  // Beat 1: Center & upper inner spine parts cleanly first
  { id: 'b5', colStart: 4, colEnd: 6, rowStart: 2, rowEnd: 4, tx: '-104%', ty: '0%', delayMs: 110, durationMs: 880 },
  { id: 'b2', colStart: 4, colEnd: 8, rowStart: 1, rowEnd: 2, tx: '0%', ty: '-104%', delayMs: 140, durationMs: 860 },
  { id: 'b6', colStart: 6, colEnd: 10, rowStart: 2, rowEnd: 3, tx: '104%', ty: '0%', delayMs: 165, durationMs: 880 },
  { id: 'b3', colStart: 8, colEnd: 10, rowStart: 1, rowEnd: 2, tx: '0%', ty: '-104%', delayMs: 210, durationMs: 840 },

  // Beat 2: Large anchor planes & vertical flanks glide along coordinated vectors with nuanced depth
  { id: 'b1', colStart: 1, colEnd: 4, rowStart: 1, rowEnd: 3, tx: '-104%', ty: '-104%', delayMs: 225, durationMs: 1040 },
  { id: 'b8', colStart: 6, colEnd: 10, rowStart: 3, rowEnd: 5, tx: '104%', ty: '0%', delayMs: 255, durationMs: 980 },
  { id: 'b4', colStart: 10, colEnd: 13, rowStart: 1, rowEnd: 4, tx: '104%', ty: '-104%', delayMs: 295, durationMs: 1080 },
  { id: 'b9', colStart: 4, colEnd: 6, rowStart: 4, rowEnd: 6, tx: '0%', ty: '104%', delayMs: 320, durationMs: 880 },
  { id: 'b7', colStart: 1, colEnd: 4, rowStart: 3, rowEnd: 6, tx: '-104%', ty: '0%', delayMs: 350, durationMs: 1060 },
  { id: 'b11', colStart: 6, colEnd: 10, rowStart: 5, rowEnd: 6, tx: '0%', ty: '104%', delayMs: 390, durationMs: 860 },

  // Beat 3: Outer perimeter & bottom corners resolve outward smoothly
  { id: 'b10', colStart: 10, colEnd: 13, rowStart: 4, rowEnd: 6, tx: '104%', ty: '0%', delayMs: 430, durationMs: 950 },
  { id: 'b12', colStart: 1, colEnd: 5, rowStart: 6, rowEnd: 7, tx: '-104%', ty: '104%', delayMs: 470, durationMs: 940 },
  { id: 'b13', colStart: 5, colEnd: 9, rowStart: 6, rowEnd: 7, tx: '0%', ty: '104%', delayMs: 530, durationMs: 900 },
  { id: 'b14', colStart: 9, colEnd: 13, rowStart: 6, rowEnd: 7, tx: '104%', ty: '104%', delayMs: 590, durationMs: 980 },
];

export const MosaicRevealOverlay: React.FC = () => {
  const [isDone, setIsDone] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
    return false;
  });
  const [allowInteraction, setAllowInteraction] = useState(false);

  useEffect(() => {
    if (isDone) return;

    const unlockTimer = window.setTimeout(() => {
      setAllowInteraction(true);
    }, 520);

    const finishTimer = window.setTimeout(() => {
      setIsDone(true);
    }, 1680);

    return () => {
      window.clearTimeout(unlockTimer);
      window.clearTimeout(finishTimer);
    };
  }, [isDone]);

  if (isDone) return null;

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 z-[100] grid grid-cols-12 grid-rows-6 overflow-hidden select-none ${
        allowInteraction ? 'pointer-events-none' : 'pointer-events-auto'
      }`}
    >
      {GRID_BLOCKS.map((block) => (
        <div
          key={block.id}
          style={{
            gridColumn: `${block.colStart} / ${block.colEnd}`,
            gridRow: `${block.rowStart} / ${block.rowEnd}`,
          }}
          className="relative w-full h-full overflow-hidden"
        >
          <div
            style={
              {
                backgroundColor: '#F5F4EF',
                animationDelay: `${block.delayMs}ms`,
                animationDuration: `${block.durationMs}ms`,
                '--tx': block.tx,
                '--ty': block.ty,
              } as React.CSSProperties
            }
            className="sparta-tile-panel w-full h-full border-r border-b border-black/[0.055]"
          />
        </div>
      ))}
    </div>
  );
};
