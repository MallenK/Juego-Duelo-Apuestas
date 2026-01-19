import React, { useEffect, useState } from 'react';
import { gameService } from './services/mockBackend';
import { GameState, GamePhase, GameMode, GameType, BettingPlaystyle } from './types';
import { Lobby } from './components/Lobby';
import { GameLog } from './components/GameLog';
import { TutorialOverlay } from './components/TutorialOverlay';
import { BettingBoard } from './components/betting/BettingBoard';
import { DeceptionBoard } from './components/deception/DeceptionBoard';
import { LogOut, HelpCircle } from 'lucide-react';
import { GLOBAL_TUTORIAL, GAME_TUTORIALS } from './constants';

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [myUserId, setMyUserId] = useState<string | null>(null);
  const [showGlobalTutorial, setShowGlobalTutorial] = useState(false);
  const [showGameTutorial, setShowGameTutorial] = useState(false);

  useEffect(() => {
    const hasSeenGlobal = localStorage.getItem('hasSeenGlobalTutorial');
    if (!hasSeenGlobal) {
      setShowGlobalTutorial(true);
    }

    const unsubscribe = gameService.subscribe((state) => {
      setGameState(state);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (gameState && gameState.phase !== GamePhase.LOBBY && gameState.phase !== GamePhase.GAME_OVER) {
        e.preventDefault();
        e.returnValue = '¿Abandonar misión?';
        return e.returnValue;
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [gameState]);

  const handleJoin = async (name: string, mode: GameMode) => {
    try {
      const { userId } = await gameService.joinGame(name);
      setMyUserId(userId);
      setShowGameTutorial(true);
    } catch (e) {
      alert(e);
    }
  };

  const handleStart = async (role?: 'MAIN' | 'RIVAL', botCount?: number, playstyle?: BettingPlaystyle) => {
    if (!myUserId) return;
    try {
      await gameService.startGame(myUserId, { role, botCount, playstyle });
    } catch (e) {
      alert(e);
    }
  };

  const confirmQuit = () => {
    if (window.confirm("¿Seguro que quieres abandonar la partida?")) {
      window.location.reload();
    }
  };

  const handleGlobalComplete = () => {
    localStorage.setItem('hasSeenGlobalTutorial', 'true');
    setShowGlobalTutorial(false);
  };

  if (!gameState) return null;

  if (gameState.phase === GamePhase.LOBBY) {
    return (
      <div className="min-h-screen bg-game-dark flex flex-col items-center justify-center p-4">
        {showGlobalTutorial && <TutorialOverlay steps={GLOBAL_TUTORIAL} onComplete={handleGlobalComplete} />}
        <Lobby 
          onJoin={handleJoin} 
          onStart={handleStart}
          playerCount={gameState.players.length}
          isHost={gameState.players.find(p=>p.id===myUserId)?.isHost || false}
          hasJoined={!!myUserId}
          currentMode={gameState.mode}
          onOpenRules={() => setShowGlobalTutorial(true)}
        />
      </div>
    );
  }

  if (gameState.phase === GamePhase.GAME_OVER) {
    const winner = gameState.players.find(p => p.id === gameState.winnerId);
    return (
      <div className="min-h-screen bg-game-dark flex flex-col items-center justify-center p-6 text-center">
        <span className="text-7xl mb-6 drop-shadow-lg animate-bounce">🏆</span>
        <h1 className="text-3xl font-black text-white mb-2 uppercase tracking-tighter italic">FIN DE MISIÓN</h1>
        <div className="bg-slate-900 border-2 border-yellow-500/20 px-6 py-4 rounded-2xl mb-8 shadow-2xl">
          <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest mb-1">VENCEDOR</p>
          <p className="text-2xl text-yellow-500 font-black uppercase tracking-tighter">{winner?.name || '---'}</p>
        </div>

        <button 
          onClick={() => window.location.reload()} 
          className="bg-blue-600 text-white px-12 py-6 rounded-2xl font-black text-2xl uppercase shadow-[0_6px_0_rgb(30,58,138)] active:translate-y-1 active:shadow-none transition-all"
        >
          VOLVER AL LOBBY
        </button>
      </div>
    );
  }

  const gameTutorialSteps = gameState.type === GameType.DECEPTION ? GAME_TUTORIALS.DECEPTION : 
                           gameState.type === GameType.BETTING ? GAME_TUTORIALS.BETTING : 
                           GAME_TUTORIALS.BRIEFCASE;

  return (
    <div className="min-h-screen bg-game-dark text-white flex flex-col font-sans overflow-x-hidden relative">
      {showGameTutorial && (
        <TutorialOverlay 
          steps={gameTutorialSteps} 
          onComplete={() => setShowGameTutorial(false)} 
        />
      )}

      {/* Header Info */}
      <div className="bg-slate-900 border-b border-slate-700 px-4 py-3 flex justify-between items-center shadow-xl z-20">
        <div className="flex items-center gap-3">
          <button 
            className="bg-red-600/10 text-red-500 p-2 rounded-xl border border-red-600/20 active:scale-90" 
            onClick={confirmQuit}
          >
            <LogOut className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-[8px] font-black uppercase tracking-widest text-slate-500">RONDA</h1>
            <p className="text-lg font-black leading-none">{gameState.round}/{gameState.maxRounds}</p>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          <button 
            className="bg-blue-600/10 text-blue-400 p-2 rounded-xl border border-blue-600/20 active:scale-90" 
            onClick={() => setShowGameTutorial(true)}
          >
            <HelpCircle className="w-5 h-5" />
          </button>
          <div className="text-right">
             <h1 className="text-[8px] font-black uppercase tracking-widest text-slate-500">FONDOS</h1>
             <p className="text-lg font-black text-emerald-400 leading-none">${(gameState.players.find(p=>p.id===myUserId)?.cash || 0).toLocaleString()}</p>
          </div>
        </div>
      </div>

      <main className="flex-1 flex flex-col pb-4">
        {gameState.type === GameType.DECEPTION ? (
          <DeceptionBoard state={gameState} myUserId={myUserId!} />
        ) : gameState.type === GameType.BETTING ? (
          <div className="p-2 flex-1">
             <BettingBoard 
               me={gameState.players.find(p=>p.id===myUserId)!} 
               opponent={gameState.players.find(p=>p.id!==myUserId) || gameState.players[0]} 
               phase={gameState.phase} 
               round={gameState.round} 
               timeLeft={gameState.timer} 
             />
          </div>
        ) : (
          <div className="p-6 text-center mt-10 opacity-20">
            <span className="text-6xl mb-4">🛡️</span>
            <p className="text-xs font-black uppercase">Bloqueado</p>
          </div>
        )}

        <div className="px-4 mt-2">
          <GameLog events={gameState.history} />
        </div>
      </main>
    </div>
  );
};

export default App;