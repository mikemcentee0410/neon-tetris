'use client';

import { useRef, useCallback } from 'react';

interface Props {
  onLeft: () => void;
  onRight: () => void;
  onSoftDrop: () => void;
  onHardDrop: () => void;
  onRotate: () => void;
  onHold: () => void;
}

function Btn({
  label,
  onAction,
  className = '',
}: {
  label: string;
  onAction: () => void;
  className?: string;
}) {
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const stop = useCallback(() => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    if (intervalRef.current) clearInterval(intervalRef.current);
    timeoutRef.current = null;
    intervalRef.current = null;
  }, []);

  const start = useCallback(() => {
    onAction();
    timeoutRef.current = setTimeout(() => {
      intervalRef.current = setInterval(onAction, 65);
    }, 180);
  }, [onAction]);

  return (
    <button
      onTouchStart={(e) => {
        e.preventDefault();
        start();
      }}
      onTouchEnd={(e) => {
        e.preventDefault();
        stop();
      }}
      onTouchCancel={stop}
      onMouseDown={start}
      onMouseUp={stop}
      onMouseLeave={stop}
      className={
        'select-none touch-none active:scale-95 transition-transform ' +
        'flex items-center justify-center rounded-lg border border-cyan-500/40 ' +
        'bg-cyan-950/60 text-cyan-300 text-lg font-bold backdrop-blur-sm ' +
        'min-w-[52px] min-h-[52px] ' +
        className
      }
    >
      {label}
    </button>
  );
}

export default function TouchControls({
  onLeft,
  onRight,
  onSoftDrop,
  onHardDrop,
  onRotate,
  onHold,
}: Props) {
  return (
    <div className="flex w-full items-center justify-between gap-3 px-2 py-3 sm:hidden">
      {/* D-pad */}
      <div className="flex items-center gap-2">
        <Btn label="◀" onAction={onLeft} />
        <Btn label="▼" onAction={onSoftDrop} />
        <Btn label="▶" onAction={onRight} />
      </div>

      {/* Action buttons */}
      <div className="flex items-center gap-2">
        <Btn label="↻" onAction={onRotate} className="text-xl" />
        <Btn label="⤓" onAction={onHardDrop} className="text-xl" />
        <Btn label="⇄" onAction={onHold} className="text-base" />
      </div>
    </div>
  );
}
