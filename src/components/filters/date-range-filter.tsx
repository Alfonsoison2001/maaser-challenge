'use client';

import { useMemo, useState, useRef, useCallback, useEffect } from 'react';
import { getAvailableMonths } from '@/data/mock-data';
import { formatMonth } from '@/lib/format';
import { Calendar } from 'lucide-react';

interface DateRangeFilterProps {
  startMonth?: string;
  endMonth?: string;
  onStartMonthChange: (month: string | undefined) => void;
  onEndMonthChange: (month: string | undefined) => void;
}

export function DateRangeFilter({
  startMonth,
  endMonth,
  onStartMonthChange,
  onEndMonthChange,
}: DateRangeFilterProps) {
  const availableMonths = useMemo(() => getAvailableMonths(), []);
  const trackRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState<'start' | 'end' | null>(null);

  // Use refs to avoid stale closures and infinite loops
  const callbacksRef = useRef({ onStartMonthChange, onEndMonthChange });
  callbacksRef.current = { onStartMonthChange, onEndMonthChange };

  const stateRef = useRef({ startMonth, endMonth });
  stateRef.current = { startMonth, endMonth };

  if (availableMonths.length === 0) {
    return null;
  }

  // Convert month to index (0 = first month, length-1 = last month)
  const startIndex = startMonth ? availableMonths.indexOf(startMonth) : 0;
  const endIndex = endMonth ? availableMonths.indexOf(endMonth) : availableMonths.length - 1;

  // Calculate percentage positions
  const startPercent = (startIndex / (availableMonths.length - 1)) * 100;
  const endPercent = (endIndex / (availableMonths.length - 1)) * 100;

  const getIndexFromPosition = useCallback((clientX: number) => {
    if (!trackRef.current) return 0;
    const rect = trackRef.current.getBoundingClientRect();
    const percent = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    return Math.round(percent * (availableMonths.length - 1));
  }, [availableMonths.length]);

  const handleMouseDown = useCallback((thumb: 'start' | 'end') => (e: React.MouseEvent) => {
    e.preventDefault();
    setIsDragging(thumb);
  }, []);

  const handleTouchStart = useCallback((thumb: 'start' | 'end') => (e: React.TouchEvent) => {
    setIsDragging(thumb);
  }, []);

  useEffect(() => {
    if (!isDragging) return;

    const handleMove = (clientX: number) => {
      const newIndex = getIndexFromPosition(clientX);
      const currentStartIndex = stateRef.current.startMonth
        ? availableMonths.indexOf(stateRef.current.startMonth)
        : 0;
      const currentEndIndex = stateRef.current.endMonth
        ? availableMonths.indexOf(stateRef.current.endMonth)
        : availableMonths.length - 1;

      if (isDragging === 'start') {
        // Start can't go past end
        const clampedIndex = Math.min(newIndex, currentEndIndex);
        const newMonth = clampedIndex === 0 ? undefined : availableMonths[clampedIndex];
        if (newMonth !== stateRef.current.startMonth) {
          callbacksRef.current.onStartMonthChange(newMonth);
        }
      } else {
        // End can't go before start
        const clampedIndex = Math.max(newIndex, currentStartIndex);
        const newMonth = clampedIndex === availableMonths.length - 1 ? undefined : availableMonths[clampedIndex];
        if (newMonth !== stateRef.current.endMonth) {
          callbacksRef.current.onEndMonthChange(newMonth);
        }
      }
    };

    const handleMouseMove = (e: MouseEvent) => handleMove(e.clientX);
    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        handleMove(e.touches[0].clientX);
      }
    };

    const handleEnd = () => setIsDragging(null);

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleEnd);
    document.addEventListener('touchmove', handleTouchMove);
    document.addEventListener('touchend', handleEnd);

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleEnd);
      document.removeEventListener('touchmove', handleTouchMove);
      document.removeEventListener('touchend', handleEnd);
    };
  }, [isDragging, availableMonths, getIndexFromPosition]);

  const startLabel = startMonth ? formatMonth(startMonth) : 'Inicio';
  const endLabel = endMonth ? formatMonth(endMonth) : 'Hoy';

  return (
    <div className="flex flex-col gap-4 w-full">
      {/* Header with labels */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Calendar className="w-4 h-4 text-emerald-500" />
          <span>Rango de fechas</span>
        </div>
        <div className="flex items-center gap-2 text-sm font-medium">
          <span className="px-2 py-1 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
            {startLabel}
          </span>
          <span className="text-muted-foreground">—</span>
          <span className="px-2 py-1 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
            {endLabel}
          </span>
        </div>
      </div>

      {/* Range Slider */}
      <div className="relative px-3 py-2">
        {/* Track background */}
        <div
          ref={trackRef}
          className="relative h-2 bg-gray-200 dark:bg-gray-700 rounded-full cursor-pointer"
        >
          {/* Active range highlight */}
          <div
            className="absolute h-full bg-gradient-to-r from-emerald-400 to-emerald-500 rounded-full transition-all duration-75"
            style={{
              left: `${startPercent}%`,
              width: `${endPercent - startPercent}%`,
            }}
          />

          {/* Start thumb */}
          <div
            className={`absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-5 h-5 bg-white border-[3px] border-emerald-500 rounded-full shadow-lg cursor-grab transition-transform hover:scale-110 ${
              isDragging === 'start' ? 'scale-125 cursor-grabbing ring-4 ring-emerald-500/20' : ''
            }`}
            style={{ left: `${startPercent}%` }}
            onMouseDown={handleMouseDown('start')}
            onTouchStart={handleTouchStart('start')}
          />

          {/* End thumb */}
          <div
            className={`absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-5 h-5 bg-white border-[3px] border-emerald-500 rounded-full shadow-lg cursor-grab transition-transform hover:scale-110 ${
              isDragging === 'end' ? 'scale-125 cursor-grabbing ring-4 ring-emerald-500/20' : ''
            }`}
            style={{ left: `${endPercent}%` }}
            onMouseDown={handleMouseDown('end')}
            onTouchStart={handleTouchStart('end')}
          />
        </div>

        {/* Month markers */}
        <div className="flex justify-between mt-2 text-xs text-muted-foreground">
          <span>{formatMonth(availableMonths[0])}</span>
          <span>{formatMonth(availableMonths[availableMonths.length - 1])}</span>
        </div>
      </div>
    </div>
  );
}
