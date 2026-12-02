'use client';

import { useEffect, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Download, Pause, Play } from 'lucide-react';
import type { FiledDiscovery } from '@/lib/content/astronomy-data';
import {
  MONTAGE_STAMP_BOXES,
  formatObsUtc,
  mapFrameToObsIndex,
} from '@/lib/astronomy';
import { withBasePath } from '@/lib/site-paths';

interface BlinkComparatorProps {
  discovery: FiledDiscovery;
  onActiveObsChange?: (obsIdx: number | null) => void;
}

const SPEEDS = [
  { label: '0.5×', ms: 840 },
  { label: '1×', ms: 420 },
  { label: '2×', ms: 210 },
] as const;

export default function BlinkComparator({
  discovery,
  onActiveObsChange,
}: BlinkComparatorProps) {
  const reduceMotion = useReducedMotion();
  const frameCount = Math.min(discovery.blink.frameCount, MONTAGE_STAMP_BOXES.length);
  const [frameIdx, setFrameIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [speedIdx, setSpeedIdx] = useState(1);

  useEffect(() => {
    if (reduceMotion) setIsPlaying(false);
  }, [reduceMotion]);

  useEffect(() => {
    setFrameIdx(0);
  }, [discovery.id]);

  useEffect(() => {
    if (!isPlaying || frameCount <= 1) return;
    const interval = window.setInterval(() => {
      setFrameIdx((prev) => (prev + 1) % frameCount);
    }, SPEEDS[speedIdx].ms);
    return () => window.clearInterval(interval);
  }, [isPlaying, speedIdx, frameCount]);

  const safeFrameIdx = frameIdx % Math.max(frameCount, 1);
  const box = MONTAGE_STAMP_BOXES[safeFrameIdx] || MONTAGE_STAMP_BOXES[0];
  const obsIdx = mapFrameToObsIndex(
    safeFrameIdx,
    frameCount,
    discovery.observations.length
  );
  const currentObs = discovery.observations[obsIdx];
  const montageSrc = withBasePath(discovery.montage.src);

  const stepFrame = (delta: number) => {
    setIsPlaying(false);
    setFrameIdx((prev) => {
      const next = (prev + delta + frameCount) % frameCount;
      onActiveObsChange?.(
        mapFrameToObsIndex(next, frameCount, discovery.observations.length)
      );
      return next;
    });
  };

  const selectFrame = (idx: number) => {
    setIsPlaying(false);
    setFrameIdx(idx);
    onActiveObsChange?.(
      mapFrameToObsIndex(idx, frameCount, discovery.observations.length)
    );
  };

  return (
    <div className="flex flex-col gap-3">
      {/* Crisp Blink Viewport */}
      <div className="relative w-full max-w-[300px] mx-auto aspect-square overflow-hidden border border-[#242424] bg-black">
        <svg
          viewBox={`${box.x} ${box.y} ${box.w} ${box.h}`}
          className="w-full h-full block"
          role="img"
          aria-label={`${discovery.id} blink comparator frame ${safeFrameIdx + 1} of ${frameCount}`}
        >
          <image
            href={montageSrc}
            x={0}
            y={0}
            width={discovery.montage.width}
            height={discovery.montage.height}
          />
        </svg>

        <div className="absolute top-2 left-2 px-1.5 py-0.5 bg-black/80 font-aerospace-display text-[10px] text-[#c9a962] tabular-nums">
          {String(safeFrameIdx + 1).padStart(2, '0')}/{String(frameCount).padStart(2, '0')}
        </div>
        {currentObs && (
          <div className="absolute top-2 right-2 px-1.5 py-0.5 bg-black/80 font-aerospace-display text-[10px] text-[#d4d4d4] tabular-nums">
            N{currentObs.night} · {currentObs.filter}
          </div>
        )}
      </div>

      {/* Live Epoch Strip */}
      {currentObs && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-y border-[#222] py-2 font-aerospace-display text-[11px] tabular-nums">
          <span className="text-[#e5e5e5]">{formatObsUtc(currentObs.obsTime)} UTC</span>
          <span className="text-[#8a8a8a]">
            {currentObs.mag.toFixed(2)} mag · {currentObs.snr.toFixed(1)}σ
          </span>
        </div>
      )}

      {/* Playback Controls */}
      <div className="flex items-center justify-between gap-2">
        <div className="inline-flex items-center gap-1">
          <button
            type="button"
            onClick={() => stepFrame(-1)}
            className="p-1.5 border border-[#262626] text-[#a3a3a3] hover:border-[#c9a962] hover:text-white transition-colors"
            aria-label="Previous exposure frame"
            title="Previous frame"
          >
            <ChevronLeft size={14} />
          </button>
          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#c9a962] text-[#c9a962] hover:bg-[#c9a962] hover:text-[#0a0a0a] transition-colors font-aerospace-display text-[11px] uppercase tracking-wider"
            aria-label={isPlaying ? 'Pause blink comparator' : 'Play blink comparator'}
          >
            {isPlaying ? <Pause size={12} /> : <Play size={12} />}
            {isPlaying ? 'Pause' : 'Play'}
          </button>
          <button
            type="button"
            onClick={() => stepFrame(1)}
            className="p-1.5 border border-[#262626] text-[#a3a3a3] hover:border-[#c9a962] hover:text-white transition-colors"
            aria-label="Next exposure frame"
            title="Next frame"
          >
            <ChevronRight size={14} />
          </button>
        </div>

        <div
          className="inline-flex border border-[#262626] p-0.5"
          role="group"
          aria-label="Blink speed"
        >
          {SPEEDS.map((s, idx) => (
            <button
              key={s.label}
              type="button"
              onClick={() => setSpeedIdx(idx)}
              className={`px-2 py-0.5 font-aerospace-display text-[10px] transition-colors ${
                speedIdx === idx
                  ? 'bg-[#c9a962] text-[#0a0a0a] font-bold'
                  : 'text-[#8a8a8a] hover:text-white'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {/* Frame Scrubber */}
      <div
        className="grid gap-1"
        style={{ gridTemplateColumns: `repeat(${frameCount}, minmax(0, 1fr))` }}
        role="group"
        aria-label="Jump to exposure frame"
      >
        {Array.from({ length: frameCount }, (_, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => selectFrame(idx)}
            className={`h-1.5 transition-colors ${
              idx === safeFrameIdx
                ? 'bg-[#c9a962]'
                : 'bg-[#222] hover:bg-[#444]'
            }`}
            aria-label={`Jump to frame ${idx + 1}`}
            title={`Frame ${idx + 1} of ${frameCount}`}
          />
        ))}
      </div>

      {/* Download Standalone Animated WebP */}
      <a
        href={withBasePath(discovery.blink.src)}
        download={`${discovery.id}-timelapse.webp`}
        className="inline-flex items-center justify-center gap-2 py-2 border border-[#262626] text-[11px] font-aerospace-display uppercase tracking-wider text-[#a3a3a3] hover:border-[#c9a962] hover:text-[#c9a962] transition-colors"
      >
        <Download size={12} />
        Download Blink WebP
      </a>
    </div>
  );
}
