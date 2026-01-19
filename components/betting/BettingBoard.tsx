import React, { useState, useEffect } from 'react';
import { Player, GamePhase, ActionType } from '../../types';
import { gameService } from '../../services/mockBackend';
import { Wallet, Trophy, Hash, Eraser, Send, ShieldCheck, AlertCircle, ChevronRight, CheckCircle } from 'lucide-react';

interface BettingBoardProps {
  me: Player;
  opponent: Player;
  phase: GamePhase;
  round: number;
  timeLeft: number;
}

export const BettingBoard: React.FC<BettingBoardProps> = ({ me, opponent, phase, round, timeLeft }) => {
  const [betValue, setBetValue] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  const isResolving = phase === GamePhase.RESOLVING || phase === GamePhase.ROUND_END;
  const hasBet = me.betting?.hasBet;
  const myCash = me.cash;

  useEffect(() => {
    if (phase === GamePhase.OPEN_FLOOR && !hasBet) {
      setBetValue('');
      setError(null);
    }
  }, [phase, hasBet]);

  const addDigit = (digit: string) => {
    if (hasBet) return;
    const newValue = betValue + digit;
    if (parseInt(newValue) > myCash) {
      setError("FONDOS INSUFICIENTES");
      setTimeout(() => setError(null), 1000);
      return;
    }
    setBetValue(newValue);
  };

  const clearBet = () => setBetValue('');

  const submitBet = () => {
    const amount = parseInt(betValue) || 0;
    gameService.submitAction({
      type: ActionType.PLACE_BET,
      actorId: me.id,
      betAmount: amount
    });
  };

  const handleNextRound = () => {
    gameService.submitAction({
      type: ActionType.SET_READY,
      actorId: me.id
    });
  };

  const formatMoney = (val: number) => val.toLocaleString('de-DE') + ' €';

  if (isResolving) {
    const myBet = me.betting?.lastBet || 0;
    const oppBet = opponent.betting?.lastBet || 0;
    
    return (
      <div className="flex-1 flex flex-col gap-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div className="grid grid-cols-2 gap-4 h-full max-h-[200px]">
          <div className={`rounded-3xl p-6 border-4 flex flex-col items-center justify-center transition-all ${myBet >= oppBet ? 'bg-emerald-900/40 border-emerald-500' : 'bg-slate-900 border-slate-800 opacity-50'}`}>
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">TÚ</span>
            <span className="text-4xl font-black text-white">{formatMoney(myBet)}</span>
            {myBet > oppBet && <span className="mt-4 bg-emerald-500 text-black text-[10px] px-3 py-1 rounded-full font-black">GANAS PUNTO</span>}
          </div>

          <div className={`rounded-3xl p-6 border-4 flex flex-col items-center justify-center transition-all ${oppBet >= myBet ? 'bg-red-900/40 border-red-500' : 'bg-slate-900 border-slate-800 opacity-50'}`}>
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">RIVAL</span>
            <span className="text-4xl font-black text-white">{formatMoney(oppBet)}</span>
            {oppBet > myBet && <span className="mt-4 bg-red-500 text-white text-[10px] px-3 py-1 rounded-full font-black">RIVAL GANA</span>}
          </div>
        </div>
        
        <div className="bg-slate-900 rounded-2xl p-4 border border-slate-800 text-center flex-1 flex flex-col items-center justify-center gap-4">
          <div>
            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">ESTADO DE RONDA</p>
            <p className="text-xl font-black text-game-gold uppercase italic tracking-tighter">
              {myBet === oppBet ? 'EMPATE: SIN PUNTOS' : myBet > oppBet ? 'OBJETIVO LOGRADO' : 'MISIÓN FALLIDA'}
            </p>
          </div>

          {me.isReady ? (
            <div className="flex items-center gap-2 text-emerald-500 animate-pulse">
              <CheckCircle className="w-6 h-6" />
              <span className="font-black uppercase tracking-tighter">ESPERANDO AL RIVAL...</span>
            </div>
          ) : (
            <button 
              onClick={handleNextRound}
              className="bg-emerald-600 hover:bg-emerald-500 text-white font-black px-8 py-4 rounded-2xl uppercase shadow-[0_4px_0_rgb(6,78,59)] active:translate-y-1 active:shadow-none flex items-center gap-2 text-lg"
            >
              CONTINUAR <ChevronRight className="w-6 h-6" />
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-2">
        <div className="bg-slate-900 p-3 rounded-2xl border border-slate-800 flex items-center justify-between">
          <Trophy className="w-4 h-4 text-game-gold" />
          <div className="text-right">
            <p className="text-[8px] font-black text-slate-500 uppercase">Puntos</p>
            <p className="text-lg font-black">{me.score}</p>
          </div>
        </div>
        <div className="bg-slate-900 p-3 rounded-2xl border border-slate-800 flex items-center justify-between">
          <Wallet className="w-4 h-4 text-emerald-400" />
          <div className="text-right">
            <p className="text-[8px] font-black text-slate-500 uppercase">Efectivo</p>
            <p className="text-lg font-black text-emerald-400">{formatMoney(myCash)}</p>
          </div>
        </div>
      </div>

      <div className={`flex-1 rounded-3xl border-2 flex flex-col items-center justify-center transition-all ${hasBet ? 'bg-indigo-900/20 border-indigo-500/50' : 'bg-slate-900 border-slate-800'}`}>
        {!hasBet ? (
          <div className="w-full max-w-[260px] flex flex-col items-center">
            <div className="text-slate-500 text-[10px] font-black uppercase tracking-widest mb-2">APUESTA SECRETA</div>
            
            <div className={`text-5xl font-black text-white mb-6 font-mono tracking-tighter ${error ? 'text-red-500 animate-shake' : ''}`}>
              {betValue ? formatMoney(parseInt(betValue)) : '0 €'}
            </div>

            <div className="grid grid-cols-3 gap-2 w-full mb-4">
              {['1','2','3','4','5','6','7','8','9','00','0'].map(d => (
                <button 
                  key={d} 
                  onClick={() => addDigit(d)}
                  className="bg-slate-800 h-12 rounded-xl font-black text-xl active:bg-blue-600 transition-colors border-b-4 border-slate-950"
                >
                  {d}
                </button>
              ))}
              <button 
                onClick={clearBet}
                className="bg-red-900/30 text-red-500 h-12 rounded-xl flex items-center justify-center border-b-4 border-red-950"
              >
                <Eraser className="w-6 h-6" />
              </button>
            </div>

            <button 
              onClick={submitBet}
              className="w-full bg-blue-600 text-white font-black py-4 rounded-2xl uppercase shadow-[0_4px_0_rgb(30,58,138)] active:translate-y-1 active:shadow-none flex items-center justify-center gap-3 text-lg"
            >
              <Send className="w-5 h-5" /> CONFIRMAR
            </button>
            
            {error && <p className="text-red-500 text-[10px] font-black mt-3 uppercase animate-pulse">{error}</p>}
          </div>
        ) : (
          <div className="text-center">
            <ShieldCheck className="w-16 h-16 text-indigo-400 mb-4 mx-auto animate-pulse" />
            <h2 className="text-xl font-black text-white uppercase tracking-tighter">APUESTA REGISTRADA</h2>
            <p className="text-slate-500 font-bold text-xs mt-1 uppercase">Esperando rival... ({timeLeft}s)</p>
          </div>
        )}
      </div>

      <div className="bg-slate-900/50 p-3 rounded-2xl border border-slate-800 flex items-center justify-between">
         <div className="flex items-center gap-3">
            <img src={opponent.avatarUrl} className="w-8 h-8 rounded-full border border-slate-700 grayscale" />
            <span className="text-xs font-bold text-slate-400 uppercase">{opponent.name}</span>
         </div>
         <div className="flex items-center gap-4">
            <div className="text-right">
              <span className="text-[7px] font-black text-slate-500 uppercase block">RIVAL FONDOS</span>
              <span className="text-xs font-mono text-slate-400">{formatMoney(opponent.cash)}</span>
            </div>
            <div className="text-right border-l border-slate-800 pl-4">
              <span className="text-[7px] font-black text-slate-500 uppercase block">RIVAL PUNTOS</span>
              <span className="text-sm font-black text-game-gold">{opponent.score}</span>
            </div>
         </div>
      </div>
    </div>
  );
};