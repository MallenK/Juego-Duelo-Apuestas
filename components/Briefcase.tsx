import React from 'react';
import { Briefcase as BriefcaseIcon, Lock, Bomb, DollarSign } from 'lucide-react';
import { Briefcase as BriefcaseType, ContentType } from '../types';

interface BriefcaseProps {
  data: BriefcaseType;
  isInteractable: boolean;
  onClick: () => void;
  highlight: boolean;
}

export const Briefcase: React.FC<BriefcaseProps> = ({ data, isInteractable, onClick, highlight }) => {
  const getCaseColor = () => {
    if (data.isOpen) {
      return data.content.type === ContentType.ELIMINATION 
        ? 'bg-red-900 border-red-500' 
        : 'bg-green-900 border-green-500';
    }
    return highlight 
      ? 'bg-game-panel border-game-accent shadow-[0_0_15px_rgba(59,130,246,0.5)]' 
      : 'bg-game-panel border-slate-700';
  };

  return (
    <div 
      className={`
        relative w-full aspect-[4/3] rounded-xl border-2 transition-all duration-300 transform
        ${getCaseColor()}
        ${isInteractable ? 'cursor-pointer hover:scale-105 hover:border-game-gold' : 'opacity-90'}
      `}
      onClick={isInteractable ? onClick : undefined}
    >
      <div className="absolute inset-0 flex flex-col items-center justify-center p-4">
        {data.isOpen ? (
          <div className="animate-bounce-small text-center">
             {data.content.type === ContentType.ELIMINATION ? (
               <>
                 <Bomb className="w-12 h-12 text-red-500 mb-2 mx-auto" />
                 <span className="text-xl font-bold text-red-500 tracking-wider">ELIMINATED</span>
               </>
             ) : (
               <>
                 <DollarSign className="w-12 h-12 text-green-400 mb-2 mx-auto" />
                 <span className="text-2xl font-bold text-green-400">${data.content.value.toLocaleString()}</span>
               </>
             )}
          </div>
        ) : (
          <>
            <BriefcaseIcon className={`w-12 h-12 mb-2 ${highlight ? 'text-game-accent' : 'text-slate-500'}`} />
            <div className="flex items-center gap-1 text-xs font-mono text-slate-400">
              <Lock className="w-3 h-3" />
              <span>SECURE</span>
            </div>
            {highlight && <div className="absolute top-2 right-2 w-2 h-2 bg-game-accent rounded-full animate-pulse" />}
          </>
        )}
      </div>
      
      {/* Metallic corner accents */}
      <div className="absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 border-slate-500 rounded-tl-md opacity-50" />
      <div className="absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 border-slate-500 rounded-tr-md opacity-50" />
      <div className="absolute bottom-0 left-0 w-3 h-3 border-b-2 border-l-2 border-slate-500 rounded-bl-md opacity-50" />
      <div className="absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 border-slate-500 rounded-br-md opacity-50" />
    </div>
  );
};