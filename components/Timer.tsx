import React, { useEffect, useState } from 'react';
import { PauseEvent } from '../types';

interface TimerProps {
  startTime: number;
  isPaused: boolean;
  pauses: PauseEvent[];
  frozenTime?: number | null; // Nova prop para congelar visualmente
}

/**
 * Componente Timer (Cronômetro)
 * Responsável por exibir o tempo líquido de produção.
 */
export const Timer: React.FC<TimerProps> = ({ startTime, isPaused, pauses, frozenTime }) => {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const calculateTime = () => {
      // Se tiver frozenTime (modal aberto), usa ele como "agora". Senão, usa Date.now()
      const now = frozenTime || Date.now();
      
      // Soma a duração de todas as pausas FINALIZADAS
      const completedPausesDuration = pauses.reduce((acc, p) => {
        if (p.endTime) {
          return acc + (p.endTime - p.startTime);
        }
        return acc;
      }, 0);

      // Se o sistema está pausado OFICIALMENTE (isPaused = true), calcula o tempo dessa pausa
      // Se não está isPaused mas tem frozenTime, significa que estamos no "limbo" (modal aberto),
      // então não descontamos nada extra ainda, apenas travamos o 'now' acima.
      // O backend ajustará o startTime da pausa para o frozenTime quando confirmar.
      const currentPauseDuration = isPaused && pauses.length > 0 
        ? (now - pauses[pauses.length - 1].startTime)
        : 0;

      const totalElapsed = now - startTime;
      const netElapsed = totalElapsed - completedPausesDuration - currentPauseDuration;
      
      setElapsed(Math.max(0, netElapsed));
    };

    calculateTime();
    const interval = setInterval(calculateTime, 100);

    return () => clearInterval(interval);
  }, [startTime, isPaused, pauses, frozenTime]);

  const formatTime = (ms: number) => {
    const totalSeconds = Math.floor(ms / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    
    if (hours > 0) {
        return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  return (
    <div className={`flex flex-col items-center transition-colors ${isPaused || frozenTime ? 'text-amber-500' : 'text-gray-900 dark:text-white'}`}>
      <div className="font-montserrat text-[22vw] md:text-[13rem] leading-none font-black tracking-tighter tabular-nums drop-shadow-sm select-none">
        {formatTime(elapsed)}
      </div>
      {(isPaused || frozenTime) && (
        <span className="font-montserrat text-xl md:text-4xl font-black uppercase tracking-widest mt-4 animate-pulse bg-amber-100 text-amber-600 px-6 py-2 rounded-xl border-2 border-amber-200">
          {isPaused ? 'Em Pausa' : 'Pausando...'}
        </span>
      )}
    </div>
  );
};