import React, { useState, useEffect } from 'react';
import { Player, GamePhase, ActionType, GameState } from '../../types';
import { Eye, Timer, DollarSign, Bomb, Lock, UserRoundSearch, CheckCircle, RefreshCw, XCircle } from 'lucide-react';
import { gameService } from '../../services/mockBackend';
import { PlayerBadge } from '../PlayerBadge';

interface DeceptionBoardProps {
  state: GameState;
  myUserId: string;
}

export const DeceptionBoard: React.FC<DeceptionBoardProps> = ({ state, myUserId }) => {
  const [peeking, setPeeking] = useState(false);
  const [decisionSent, setDecisionSent] = useState(false);

  const me = state.players.find(p => p.id === myUserId);
  const main = state.players.find(p => p.id === state.mainPlayerId);
  const rival = state.players.find(p => p.id === state.rivalPlayerId);
  
  const isMain = myUserId === state.mainPlayerId;
  const isRival = myUserId === state.rivalPlayerId;
  const isSpectator = !isMain && !isRival;

  useEffect(() => {
    if (state.phase !== GamePhase.RIVAL_DECISION && state.phase !== GamePhase.NEGOTIATION) {
      setDecisionSent(false);
    }
  }, [state.phase]);

  const handlePeek = (start: boolean) => {
    if (!isMain || state.phase !== GamePhase.PEEK_PHASE) return;
    setPeeking(start);
    if (start) {
      gameService.submitAction({ type: ActionType.PEEK, actorId: myUserId });
    }
  };

  const handleDecision = (type: ActionType.SWAP | ActionType.STAY) => {
    if (decisionSent) return;
    setDecisionSent(true);
    gameService.submitAction({ type, actorId: myUserId });
  };

  const handleReady = () => {
    gameService.submitAction({ type: ActionType.SET_READY, actorId: myUserId });
  };

  const renderCase = (ownerId: string, label: string) => {
    const isOwner = myUserId === ownerId;
    const caseData = state.duelBriefcases[ownerId];
    const showContent = (isOwner && peeking) || state.phase === GamePhase.RESOLVING || state.phase === GamePhase.ROUND_END;
    const content = caseData?.content;

    // Lógica de color de fondo explícita
    let bgColor = 'bg-slate-800 border-slate-600';
    if (showContent && content) {
      bgColor = content === 'BOMB' 
        ? 'bg-red-900 border-red-500 shadow-[0_0_20px_rgba(239,68,68,0.4)]' 
        : 'bg-green-900 border-green-500 shadow-[0_0_20px_rgba(34,197,94,0.4)]';
    }

    return (
      <div className={`relative w-28 h-24 rounded-2xl border-2 flex flex-col items-center justify-center transition-all duration-300 ${bgColor}`}>
        <span className="absolute -top-2 left-1/2 -translate-x-1/2 bg-slate-700 px-2 py-0.5 rounded-full text-[8px] font-black uppercase tracking-widest border border-slate-500 whitespace-nowrap z-10">
          {label}
        </span>
        
        {showContent && content ? (
          <div className={`flex flex-col items-center ${content === 'BOMB' ? 'animate-bounce' : 'animate-bounce-small'}`}>
            {content === 'BOMB' ? (
              <>
                <Bomb className="w-8 h-8 text-red-500" />
                <span className="font-black text-[10px] mt-1 text-white bg-red-600 px-2 py-0.5 rounded uppercase tracking-tighter shadow-md">BOMBA</span>
              </>
            ) : (
              <>
                <DollarSign className="w-8 h-8 text-green-400" />
                <span className="font-black text-[10px] mt-1 text-white bg-green-600 px-2 py-0.5 rounded uppercase tracking-tighter shadow-md">DINERO</span>
              </>
            )}
          </div>
        ) : showContent && !content ? (
           <div className="flex flex-col items-center opacity-40">
              <RefreshCw className="w-6 h-6 text-slate-400 animate-spin" />
              <span className="text-[8px] font-black text-slate-500 mt-1 uppercase">REVELANDO...</span>
           </div>
        ) : (
          <>
            <Lock className="w-6 h-6 text-slate-500 opacity-20" />
            <span className="text-[8px] font-black text-slate-500 mt-1 uppercase tracking-widest">SELLADO</span>
          </>
        )}
      </div>
    );
  };

  return (
    <div className="flex-1 flex flex-col gap-4 p-4 max-w-lg mx-auto w-full select-none">
      {/* Timer Display */}
      <div className="flex justify-center">
        <div className={`flex items-center gap-2 px-6 py-2 rounded-full border-2 transition-all ${
          state.timer < 10 && state.timer > 0 ? 'bg-red-600 border-red-800 animate-pulse scale-105' : 'bg-slate-900 border-slate-700'
        }`}>
          <Timer className={`w-5 h-5 ${state.timer < 10 && state.timer > 0 ? 'text-white' : 'text-blue-400'}`} />
          <span className="text-2xl font-mono font-black text-white">{state.timer}s</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        {main && (
          <PlayerBadge 
            player={main} 
            isMe={isMain} 
            isCurrentTurn={state.phase === GamePhase.PEEK_PHASE || state.phase === GamePhase.NEGOTIATION} 
            canInteract={false}
          />
        )}
        {rival && (
          <PlayerBadge 
            player={rival} 
            isMe={isRival} 
            isCurrentTurn={state.phase === GamePhase.RIVAL_DECISION} 
            canInteract={false}
          />
        )}
      </div>

      <div className="flex-1 bg-slate-900/20 rounded-[2rem] border border-slate-800/60 p-4 flex flex-col items-center justify-center gap-6 relative overflow-hidden backdrop-blur-sm">
        
        {isSpectator && (
          <div className="absolute inset-0 bg-slate-950/80 flex flex-col items-center justify-center z-50 backdrop-blur-md p-6 text-center">
             <UserRoundSearch className="w-12 h-12 text-blue-500 mb-2 animate-pulse" />
             <h2 className="text-xl font-black text-white uppercase tracking-tighter">Vigilando Duelo</h2>
             <p className="text-slate-400 font-bold mt-1 text-xs">
               {main?.name} vs {rival?.name}
             </p>
          </div>
        )}

        {/* Briefcases Area */}
        <div className="flex flex-col gap-6 w-full items-center">
          {main && renderCase(main.id, "Main")}
          <div className="w-full flex items-center justify-center px-10 opacity-30">
             <div className="h-px bg-slate-700 w-full"></div>
             <span className="px-2 font-black text-[10px] text-slate-600 italic">VS</span>
             <div className="h-px bg-slate-700 w-full"></div>
          </div>
          {rival && renderCase(rival.id, "Rival")}
        </div>

        {/* Action Controls */}
        {isMain && state.phase === GamePhase.PEEK_PHASE && (
          <div className="w-full max-w-xs">
            <button
              onMouseDown={() => handlePeek(true)}
              onMouseUp={() => handlePeek(false)}
              onMouseLeave={() => handlePeek(false)}
              onTouchStart={(e) => { e.preventDefault(); handlePeek(true); }}
              onTouchEnd={(e) => { e.preventDefault(); handlePeek(false); }}
              className="w-full bg-blue-600 active:translate-y-1 text-white font-black py-4 rounded-2xl flex items-center justify-center gap-3 shadow-[0_4px_0_rgb(30,58,138)] transition-all select-none text-lg uppercase"
            >
              <Eye className="w-6 h-6" /> PULSAR PARA VER
            </button>
          </div>
        )}

        {(state.phase === GamePhase.RIVAL_DECISION || state.phase === GamePhase.NEGOTIATION) && (
          <div className="w-full max-w-xs">
            {decisionSent ? (
              <div className="bg-emerald-900/20 border-2 border-emerald-500/50 p-4 rounded-2xl text-center animate-scale-in">
                <CheckCircle className="w-8 h-8 text-emerald-400 mb-1 mx-auto" />
                <h3 className="text-sm font-black text-white uppercase">Decisión enviada</h3>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                <button
                  onClick={() => handleDecision(ActionType.STAY)}
                  disabled={!isRival}
                  className={`py-6 rounded-2xl font-black text-base uppercase transition-all flex items-center justify-center gap-2 ${
                    isRival 
                    ? 'bg-slate-800 text-white border-b-4 border-slate-950 active:translate-y-1 active:border-b-0' 
                    : 'bg-slate-900/50 text-slate-700 border border-slate-800 opacity-50 cursor-not-allowed'
                  }`}
                >
                  <XCircle className="w-5 h-5 text-red-500" /> QUEDARSE
                </button>
                <button
                  onClick={() => handleDecision(ActionType.SWAP)}
                  disabled={!isRival}
                  className={`py-6 rounded-2xl font-black text-base uppercase transition-all flex items-center justify-center gap-2 ${
                    isRival 
                    ? 'bg-orange-600 text-white border-b-4 border-orange-800 active:translate-y-1 active:border-b-0' 
                    : 'bg-slate-900/50 text-slate-700 border border-slate-800 opacity-50 cursor-not-allowed'
                  }`}
                >
                  <RefreshCw className="w-5 h-5" /> CAMBIAR
                </button>
              </div>
            )}
          </div>
        )}

        {(state.phase === GamePhase.RESOLVING || state.phase === GamePhase.ROUND_END || state.phase === GamePhase.SETUP_DUEL) && (
           <div className="w-full max-w-xs">
              {me?.isReady ? (
                <div className="text-center text-emerald-500 flex items-center justify-center gap-2 animate-pulse">
                   <CheckCircle className="w-6 h-6" />
                   <span className="font-black text-xs uppercase tracking-tighter">PREPARANDO SIGUIENTE FASE</span>
                </div>
              ) : (
                <button
                  onClick={handleReady}
                  className="w-full bg-emerald-600 text-white font-black py-4 rounded-2xl shadow-[0_4px_0_rgb(6,78,59)] active:translate-y-1 active:shadow-none transition-all text-xl uppercase tracking-tighter"
                >
                   ENTENDIDO
                </button>
              )}
           </div>
        )}

        {state.phase === GamePhase.NEGOTIATION && !decisionSent && (
          <div className="text-center">
            <h3 className="text-xl font-black text-white uppercase tracking-tighter italic animate-pulse">
              {isMain ? '¡INTENTA ENGAÑARLE!' : isRival ? '¿QUÉ ESTÁ TRAMANDO?' : 'NEGOCIANDO...'}
            </h3>
          </div>
        )}
      </div>
    </div>
  );
};