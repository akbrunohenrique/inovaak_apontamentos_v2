import React, { useState, useEffect } from 'react';
import { CortePauseRecord } from '../../../types';

interface TimerDisplayProps {
  startTime: number;
  pauses?: CortePauseRecord[];
  isPaused?: boolean;
  frozenTime?: number | null;
}

export const TimerDisplay: React.FC<TimerDisplayProps> = ({ 
  startTime, 
  pauses = [], 
  isPaused = false, 
  frozenTime = null 
}) => {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    if (!startTime) return;

    const tick = () => {
      const now = frozenTime || Date.now();
      const safePauses = Array.isArray(pauses) ? pauses : [];
      
      let totalPauseDuration = 0;
      safePauses.forEach(p => {
        const end = p.endTime ? p.endTime : (isPaused && !p.endTime ? now : 0);
        if (end > 0) {
          totalPauseDuration += (end - p.startTime);
        }
      });

      const net = Math.max(0, now - startTime - totalPauseDuration);
      setElapsed(Math.floor(net / 1000));
    };

    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [startTime, pauses, isPaused, frozenTime]);

  const h = Math.floor(elapsed / 3600);
  const m = Math.floor((elapsed % 3600) / 60);
  const s = elapsed % 60;

  return (
    <span className={`font-montserrat text-[6rem] leading-none md:text-[10rem] font-black tracking-tighter transition-colors tabular-nums drop-shadow-sm select-none ${frozenTime ? 'text-slate-400' : 'text-slate-800 dark:text-white'}`}>
      {h > 0 && `${h.toString().padStart(2, '0')}:`}
      {m.toString().padStart(2, '0')}:{s.toString().padStart(2, '0')}
    </span>
  );
};
