import React from 'react';
import { Player, Briefcase as BriefcaseType } from '../types';
import { Briefcase } from './Briefcase';
import { Skull, Crown, RefreshCw, X, DollarSign } from 'lucide-react';

interface PlayerBadgeProps {
  player: Player;
  briefcase?: BriefcaseType;
  isCurrentTurn: boolean;
  isMe: boolean;
  onBriefcaseClick?: () => void;
  canInteract: boolean;
  actionIntent?: 'steal';
}

export const PlayerBadge: React.FC<PlayerBadgeProps> = ({ 
  player, 
  briefcase, 
  isCurrentTurn, 
  isMe,
  onBriefcaseClick,
  canInteract,
  actionIntent
}) => {
  const isDead = !player.isAlive;

  return (
    <div className={`
      flex flex-col items-center p-2 rounded-xl transition-all duration-300 relative
      ${isCurrentTurn ? 'scale-105 z-10 bg-slate-800/20 shadow-[0_0_15px_rgba(234,179,8,0.2)]' : 'scale-100'}
      ${isDead ? 'opacity-40 grayscale' : ''}
    `}>
      
      {/* Active Indicator Label */}
      {isCurrentTurn && (
        <div className="absolute -top-4 bg-yellow-400 text-black font-black text-[8px] px-2 py-0.5 rounded-full animate-pulse shadow-lg border border-black z-20 uppercase tracking-widest">
          EN ACCIÓN
        </div>
      )}

      {/* Avatar Section */}
      <div className={`relative mb-1.5 ${isCurrentTurn ? 'ring-2 ring-yellow-400/50 rounded-full' : ''}`}>
        <img 
          src={player.avatarUrl} 
          alt={player.name}
          className={`w-14 h-14 rounded-full border-2 object-cover bg-slate-800 ${isCurrentTurn ? 'border-transparent' : 'border-slate-700'}`}
        />
        
        {isMe && (
          <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 bg-blue-600 text-white text-[8px] px-1.5 py-0.2 rounded-full font-bold border border-blue-400 shadow-md">
            TÚ
          </span>
        )}
        
        {isDead && (
          <div className="absolute inset-0 bg-black/70 rounded-full flex items-center justify-center border-2 border-red-900">
             <X className="text-red-500 w-8 h-8" />
          </div>
        )}
        
        {player.isHost && (
          <div className="absolute -top-1 -right-1 bg-yellow-500 text-black p-0.5 rounded-full border border-white">
            <Crown className="w-2 h-2" />
          </div>
        )}
      </div>

      <div className="text-center">
        <h3 className={`font-bold text-[10px] truncate w-20 leading-tight ${isCurrentTurn ? 'text-yellow-400' : 'text-slate-200'}`}>
          {player.name}
        </h3>
        {/* Cash Display below name */}
        <div className="flex items-center justify-center gap-0.5 text-[9px] font-mono text-emerald-400 font-bold">
          <DollarSign className="w-2 h-2" />
          <span>{player.cash.toLocaleString()}</span>
        </div>
      </div>

      {/* Briefcase Section (Royale Mode) */}
      {briefcase && (
        <div className="w-16 mt-1 relative">
          <Briefcase 
            data={briefcase} 
            isInteractable={canInteract} 
            onClick={() => onBriefcaseClick && onBriefcaseClick()}
            highlight={actionIntent === 'steal' && canInteract}
          />
        </div>
      )}
    </div>
  );
};
