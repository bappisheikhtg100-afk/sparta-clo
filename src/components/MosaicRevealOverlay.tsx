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
 * All blocks share uniform solid warm ivory (#F5F4EF) and glide outward in a coordinated
 * multi-directional editorial sequence (center parting -> mid planes -> perimeter & corners).
 */
const GRID_BLOCKS: GridBlockSpec[] = [
  // Beat 1: Center & upper inner spine parts cleanly first
  { id: 'b5', colStart: 4, colEnd: 6, rowStart: 2, rowEnd: 4, tx: '-105%', ty: '0%', delayMs: 60, durationMs: 1040 },
  { id: 'b2', colStart: 4, colEnd: 8, rowStart: 1, rowEnd: 2, tx: '0%', ty: '-105%', delayMs: 110, durationMs: 1000 },
  { id: 'b6', colStart: 6, colEnd: 10, rowStart: 2, rowEnd: 3, tx: '105%', ty: '0%', delayMs: 150, durationMs: 1040 },
  { id: 'b3', colStart: 8, colEnd: 10, rowStart: 1, rowEnd: 2, tx: '0%', ty: '-105%', delayMs: 200, durationMs: 980 },

  // Beat 2: Large anchor planes & vertical flanks glide along coordinated vectors with nuanced depth
  { id: 'b1', colStart: 1, colEnd: 4, rowStart: 1, rowEnd: 3, tx: '-105%', ty: '-105%', delayMs: 220, durationMs: 1180 },
  { id: 'b8', colStart: 6, colEnd: 10, rowStart: 3, rowEnd: 5, tx: '105%', ty: '0%', delayMs: 260, durationMs: 1120 },
  { id: 'b4', colStart: 10, colEnd: 13, rowStart: 1, rowEnd: 4, tx: '105%', ty: '-105%', delayMs: 300, durationMs: 1220 },
  { id: 'b9', colStart: 4, colEnd: 6, rowStart: 4, rowEnd: 6, tx: '0%', ty: '105%', delayMs: 330, durationMs: 1060 },
  { id: 'b7', colStart: 1, colEnd: 4, rowStart: 3, rowEnd: 6, tx: '-105%', ty: '0%', delayMs: 365, durationMs: 1180 },
  { id: 'b11', colStart: 6, colEnd: 10, rowStart: 5, rowEnd: 6, tx: '0%', ty: '105%', delayMs: 405, durationMs: 1040 },

  // Beat 3: Outer perimeter & bottom corners resolve outward smoothly
  { id: 'b10', colStart: 10, colEnd: 13, rowStart: 4, rowEnd: 6, tx: '105%', ty: '0%', delayMs: 440, durationMs: 1120 },
  { id: 'b12', colStart: 1, colEnd: 5, rowStart: 6, rowEnd: 7, tx: '-105%', ty: '105%', delayMs: 480, durationMs: 1140 },
  { id: 'b13', colStart: 5, colEnd: 9, rowStart: 6, rowEnd: 7, tx: '0%', ty: '105%', delayMs: 530, durationMs: 1080 },
  { id: 'b14', colStart: 9, colEnd: 13, rowStart: 6, rowEnd: 7, tx: '105%', ty: '105%', delayMs: 580, durationMs: 1160 },
];

export const MosaicRevealOverlay: React.FC = () => {
  const [isDone, setIsDone] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
    return false;
  });
  const [isArmed, setIsArmed] = useState(false);
  const [allowInteraction, setAllowInteraction] = useState(false);

  useEffect(() => {
    if (isDone) return;

    let raf1 = 0;
    let raf2 = 0;
    let unlockTimer = 0;
    let finishTimer = 0;

    // Wait for initial paint & compositor commit so first frames never stutter
    raf1 = window.requestAnimationFrame(() => {
      raf2 = window.requestAnimationFrame(() => {
        setIsArmed(true);

        unlockTimer = window.setTimeout(() => {
          setAllowInteraction(true);
        }, 580);

        finishTimer = window.setTimeout(() => {
          setIsDone(true);
        }, 1860);
      });
    });

    return () => {
      window.cancelAnimationFrame(raf1);
      window.cancelAnimationFrame(raf2);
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
          className="sparta-tile-cell relative w-full h-full overflow-hidden"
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
            className={`sparta-tile-panel w-full h-full border-r border-b border-black/[0.04] ${
              isArmed ? 'is-armed' : ''
            }`}
          />
        </div>
      ))}
    </div>
  );
};
