import React, { useState } from 'react';
import { HelpCircle, Bot, Wifi, ShieldAlert, Coins, UserPlus, Crown, User, ChevronRight, Dices, Swords, ShieldCheck } from 'lucide-react';
import { GameMode, GameType, Difficulty, BettingPlaystyle } from '../types';
import { gameService } from '../services/mockBackend';

interface LobbyProps {
  onJoin: (name: string, mode: GameMode) => void;
  onStart: (role?: 'MAIN' | 'RIVAL', botCount?: number, playstyle?: BettingPlaystyle) => void;
  playerCount: number;
  isHost: boolean;
  hasJoined: boolean;
  currentMode: GameMode;
  onOpenRules: () => void;
}

export const Lobby: React.FC<LobbyProps> = ({ onJoin, onStart, playerCount, isHost, hasJoined, currentMode, onOpenRules }) => {
  const [name, setName] = useState('');
  const [gameMode, setGameMode] = useState<GameMode>(GameMode.ONLINE);
  const [difficulty, setDifficulty] = useState<Difficulty>(Difficulty.MEDIUM);
  const [gameType, setGameType] = useState<GameType>(GameType.DECEPTION);
  const [rounds, setRounds] = useState(5);
  
  const [aiRole, setAiRole] = useState<'MAIN' | 'RIVAL'>('MAIN');
  const [bettingPlaystyle, setBettingPlaystyle] = useState<BettingPlaystyle>(BettingPlaystyle.RANDOM);
  const [botCount, setBotCount] = useState(1);

  const handleSetGameType = (type: GameType) => {
    setGameType(type);
    gameService.setGameType(type); 
    if (type === GameType.BETTING) setRounds(5);
  };

  const handleSetMode = (mode: GameMode) => {
    setGameMode(mode);
    gameService.setGameMode(mode);
  };

  const handleSetRounds = (r: number) => {
    setRounds(r);
    gameService.setMaxRounds(r);
  };

  return (
    <div className="max-w-md mx-auto w-full p-4 relative pb-6">
      <button 
        onClick={onOpenRules}
        className="absolute top-0 right-0 p-2 text-slate-500 hover:text-white transition-colors"
      >
        <HelpCircle className="w-6 h-6" />
      </button>

      <div className="text-center mb-6">
        <h1 className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-b from-blue-400 to-indigo-600 mb-1 tracking-tighter leading-none uppercase italic">
          OPERACIÓN
          <br />
          MALETÍN
        </h1>
        <div className="h-0.5 w-12 bg-blue-500 mx-auto rounded-full" />
      </div>

      {!hasJoined ? (
        <div className="space-y-4 animate-fade-in">
          <div className="bg-slate-900 p-1 rounded-2xl flex gap-1 border border-slate-800 shadow-lg">
            {[
              { id: GameType.DECEPTION, label: 'DUELO', icon: ShieldAlert },
              { id: GameType.BETTING, label: 'APUESTAS', icon: Coins }
            ].map(type => (
              <button 
                key={type.id}
                onClick={() => handleSetGameType(type.id)}
                className={`flex-1 py-3 rounded-xl text-[10px] font-black flex flex-col items-center gap-1 transition-all ${
                  gameType === type.id ? 'bg-blue-600 text-white' : 'text-slate-500 hover:bg-slate-800'
                }`}
              >
                <type.icon className="w-4 h-4" />
                {type.label}
              </button>
            ))}
          </div>

          <div className="bg-slate-900 p-1 rounded-2xl flex gap-1 border border-slate-800 shadow-lg">
            {[
              { id: GameMode.ONLINE, label: 'ONLINE', icon: Wifi },
              { id: GameMode.LOCAL_AI, label: 'IA', icon: Bot }
            ].map(mode => (
              <button 
                key={mode.id}
                onClick={() => handleSetMode(mode.id)}
                className={`flex-1 py-3 rounded-xl text-[10px] font-black flex items-center justify-center gap-2 transition-all ${
                  gameMode === mode.id ? 'bg-indigo-600 text-white' : 'text-slate-500 hover:bg-slate-800'
                }`}
              >
                <mode.icon className="w-4 h-4" />
                {mode.label}
              </button>
            ))}
          </div>

          <div className="bg-slate-900/60 p-4 rounded-3xl border border-slate-700/30 space-y-3">
             <label className="text-[9px] font-black text-slate-500 uppercase block tracking-widest px-1">Número de Rondas</label>
             <div className="flex gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800">
                {[3, 5, 7, 10].map(r => (
                  <button 
                    key={r} 
                    onClick={() => handleSetRounds(r)}
                    className={`flex-1 py-2 rounded-lg font-black text-xs transition-all ${
                      rounds === r ? 'bg-slate-600 text-white' : 'text-slate-600 hover:text-slate-400'
                    }`}
                  >
                    {r}
                  </button>
                ))}
             </div>
          </div>

          {gameMode === GameMode.LOCAL_AI && (
            <div className="bg-slate-900/60 p-4 rounded-3xl border border-indigo-500/30 space-y-4 shadow-xl">
              {gameType === GameType.DECEPTION ? (
                <div>
                  <label className="text-[9px] font-black text-slate-500 uppercase block mb-2 tracking-widest px-1">Rol Preferido (Duelo)</label>
                  <div className="grid grid-cols-2 gap-2">
                    <button 
                      onClick={() => setAiRole('MAIN')}
                      className={`py-3 rounded-xl font-black text-[10px] border transition-all flex flex-col items-center gap-1 ${
                        aiRole === 'MAIN' ? 'bg-indigo-600 border-indigo-400 text-white shadow-md' : 'bg-slate-950 border-slate-800 text-slate-600'
                      }`}
                    >
                      <Crown className="w-4 h-4" />
                      SER EL MAIN
                    </button>
                    <button 
                      onClick={() => setAiRole('RIVAL')}
                      className={`py-3 rounded-xl font-black text-[10px] border transition-all flex flex-col items-center gap-1 ${
                        aiRole === 'RIVAL' ? 'bg-indigo-600 border-indigo-400 text-white shadow-md' : 'bg-slate-950 border-slate-800 text-slate-600'
                      }`}
                    >
                      <User className="w-4 h-4" />
                      SER EL RIVAL
                    </button>
                  </div>
                </div>
              ) : (
                <div>
                  <label className="text-[9px] font-black text-slate-500 uppercase block mb-2 tracking-widest px-1">🎭 Rol Preferido (Estrategia IA)</label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: BettingPlaystyle.RANDOM, label: '🔀 ALEATORIO', icon: Dices },
                      { id: BettingPlaystyle.AGGRESSIVE, label: '👑 AGRESIVO', icon: Swords },
                      { id: BettingPlaystyle.CONSERVATIVE, label: '🛡 CONSERVADOR', icon: ShieldCheck }
                    ].map(style => (
                      <button 
                        key={style.id}
                        onClick={() => setBettingPlaystyle(style.id)}
                        className={`py-3 rounded-xl font-black text-[8px] border transition-all flex flex-col items-center gap-1 text-center px-1 ${
                          bettingPlaystyle === style.id ? 'bg-indigo-600 border-indigo-400 text-white shadow-md' : 'bg-slate-950 border-slate-800 text-slate-600'
                        }`}
                      >
                        <style.icon className="w-4 h-4 mb-1" />
                        {style.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <label className="text-[9px] font-black text-slate-500 uppercase block mb-2 tracking-widest px-1">Oponentes IA</label>
                <div className="flex gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800">
                  {[1, 2, 3, 4, 5, 6].map(num => (
                    <button 
                      key={num}
                      onClick={() => setBotCount(num)}
                      className={`flex-1 py-2 rounded-lg font-black text-[10px] transition-all ${
                        botCount === num ? 'bg-indigo-500 text-white' : 'text-slate-600'
                      }`}
                    >
                      {num}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          <div className="bg-slate-900 p-4 rounded-3xl border border-slate-700 shadow-xl space-y-3">
            <div>
              <label className="block text-[9px] font-black text-slate-500 mb-2 uppercase tracking-widest px-1">Firma de Agente</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white font-black text-lg focus:border-blue-500 focus:outline-none"
                placeholder="NOMBRE"
                maxLength={10}
              />
            </div>
            <button
              onClick={() => name && onJoin(name, gameMode)}
              disabled={!name}
              className="w-full bg-blue-600 hover:bg-blue-500 disabled:opacity-30 text-white font-black py-4 rounded-xl shadow-[0_4px_0_rgb(30,58,138)] active:translate-y-1 active:shadow-none uppercase tracking-tighter text-xl"
            >
               REGISTRAR
            </button>
          </div>
        </div>
      ) : (
        <div className="bg-slate-900 p-6 rounded-[2rem] border border-slate-700 shadow-2xl text-center space-y-6 animate-scale-in">
          <div className="flex justify-center">
             <div className="bg-blue-500/10 p-6 rounded-full border border-blue-500/20 animate-pulse">
                {gameMode === GameMode.LOCAL_AI ? <Bot className="w-12 h-12 text-blue-500" /> : <UserPlus className="w-12 h-12 text-blue-500" />}
             </div>
          </div>
          <div>
            <h2 className="text-xl font-black text-white mb-1 uppercase tracking-tighter">Agente {name} Listo</h2>
            <p className="text-slate-500 text-[10px] uppercase tracking-widest font-black">
              {gameMode === GameMode.ONLINE ? `Esperando equipo (${playerCount}/7)` : `vs ${botCount} IAs`}
            </p>
            <p className="text-blue-400 text-[9px] font-black uppercase mt-1">MODO: {rounds} RONDAS</p>
          </div>

          {isHost ? (
            <button 
              onClick={() => onStart(aiRole, botCount, bettingPlaystyle)} 
              className="w-full bg-emerald-600 py-5 rounded-2xl font-black text-xl text-white shadow-[0_6px_0_rgb(6,78,59)] active:translate-y-1 active:shadow-none uppercase tracking-tighter flex items-center justify-center gap-3"
            >
              INICIAR <ChevronRight className="w-6 h-6" />
            </button>
          ) : (
            <div className="py-5 bg-slate-950 rounded-2xl text-slate-700 font-black animate-pulse uppercase text-xs tracking-widest border border-slate-800">
              ESPERANDO...
            </div>
          )}
        </div>
      )}
    </div>
  );
};