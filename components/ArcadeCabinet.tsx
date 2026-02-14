'use client';

import { ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

export default function ArcadeCabinet({ children }: Props) {
  return (
    <div className="relative mx-auto max-w-2xl w-full">
      {/* Outer cabinet bezel */}
      <div className="rounded-2xl border-2 border-purple-900/60 bg-gradient-to-b from-[#12102a] to-[#0a0a1a] p-3 sm:p-5 shadow-[0_0_60px_rgba(120,0,255,0.15)]">
        {/* Screen area with CRT curve */}
        <div className="relative overflow-hidden rounded-xl border border-cyan-900/30 bg-[#08081a] crt-screen">
          {/* Scanlines overlay */}
          <div className="pointer-events-none absolute inset-0 z-20 crt-scanlines" />

          {/* Content */}
          <div className="relative z-10">{children}</div>
        </div>

        {/* Bottom badge */}
        <div className="mt-3 flex items-center justify-center gap-2">
          <div className="h-px flex-1 bg-gradient-to-r from-transparent via-purple-800/40 to-transparent" />
          <span className="text-[8px] tracking-[0.3em] text-purple-600/60 uppercase">
            Insert Coin
          </span>
          <div className="h-px flex-1 bg-gradient-to-r from-transparent via-purple-800/40 to-transparent" />
        </div>
      </div>
    </div>
  );
}
