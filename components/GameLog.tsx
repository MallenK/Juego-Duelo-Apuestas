import React, { useEffect, useRef } from 'react';
import { GameEvent } from '../types';

interface GameLogProps {
  events: GameEvent[];
}

export const GameLog: React.FC<GameLogProps> = ({ events }) => {
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [events]);

  return (
    <div className="bg-game-panel rounded-lg p-4 h-48 flex flex-col border border-slate-700">
      <h3 className="text-xs font-bold text-slate-400 uppercase mb-2 tracking-widest">Live Feed</h3>
      <div className="flex-1 overflow-y-auto space-y-2 scrollbar-hide">
        {events.length === 0 && <p className="text-slate-600 italic text-sm">Waiting for game start...</p>}
        {events.map((event) => (
          <div key={event.id} className="text-sm font-medium animate-fade-in">
            <span className="text-slate-500 text-xs mr-2">
              {new Date(event.timestamp).toLocaleTimeString([], { hour12: false, minute: '2-digit', second:'2-digit' })}
            </span>
            <span className={`
              ${event.type === 'danger' ? 'text-red-400' : ''}
              ${event.type === 'success' ? 'text-green-400' : ''}
              ${event.type === 'info' ? 'text-slate-300' : ''}
              ${event.type === 'action' ? 'text-game-accent' : ''}
            `}>
              {event.message}
            </span>
          </div>
        ))}
        <div ref={endRef} />
      </div>
    </div>
  );
};