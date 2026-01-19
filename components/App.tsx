import React, { useEffect, useState } from 'react';
import { gameService } from './services/mockBackend';
import { GameState, GamePhase, GameMode, GameType } from './types';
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
        e.returnValue = '¿Estás seguro de que quieres salir?';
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

  const handleStart = async () => {
    if (!myUserId) return;
    try {
      await gameService.startGame(myUserId);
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
        <span className="text-8xl mb-6">🏆</span>
        <h1 className="text-5xl font-black text-white mb-2 uppercase">¡MISIÓN FINALIZADA!</h1>
        <p className="text-2xl text-emerald-400 font-bold mb-12 uppercase tracking-tighter">EL AGENTE {winner?.name} GANA</p>
        <button onClick={() => window.location.reload()} className="bg-blue-600 px-12 py-6 rounded-2xl font-black text-2xl uppercase shadow-xl hover:bg-blue-500 transition-colors">VOLVER AL LOBBY</button>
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
      <div className="bg-slate-900 border-b border-slate-700 px-6 py-4 flex justify-between items-center shadow-lg z-20">
        <div className="flex items-center gap-4">
          <div className="bg-red-600 p-2 rounded-lg cursor-pointer hover:bg-red-500 shadow-lg active:scale-95 transition-all" onClick={confirmQuit}>
            <LogOut className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-[10px] font-black uppercase tracking-tighter text-slate-500">RONDA</h1>
            <p className="text-xl font-black leading-none">{gameState.round}/{gameState.maxRounds}</p>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="bg-slate-800 p-2 rounded-lg cursor-pointer hover:bg-slate-700 active:scale-95 transition-all" onClick={() => setShowGameTutorial(true)}>
            <HelpCircle className="w-5 h-5 text-blue-400" />
          </div>
          <div className="text-right">
             <h1 className="text-[10px] font-black uppercase tracking-tighter text-slate-500">FONDOS</h1>
             <p className="text-xl font-black text-emerald-400 leading-none">${gameState.players.find(p=>p.id===myUserId)?.cash.toLocaleString() || 0}</p>
          </div>
        </div>
      </div>

      <main className="flex-1 flex flex-col pb-6">
        {gameState.type === GameType.DECEPTION ? (
          <DeceptionBoard state={gameState} myUserId={myUserId!} />
        ) : gameState.type === GameType.BETTING ? (
          <div className="p-4 flex-1">
             <BettingBoard 
               me={gameState.players.find(p=>p.id===myUserId)!} 
               opponent={gameState.players.find(p=>p.id!==myUserId) || gameState.players[0]} 
               phase={gameState.phase} 
               round={gameState.round} 
               timeLeft={gameState.timer} 
             />
          </div>
        ) : (
          <div className="p-10 text-center mt-20 flex flex-col items-center gap-4">
            <span className="text-6xl grayscale opacity-30">💣</span>
            <div className="font-black text-slate-500 uppercase tracking-widest text-lg">Modo Supervivencia</div>
            <p className="text-slate-600 font-bold text-xs uppercase tracking-tight">Próximamente en Operación Maletín.</p>
          </div>
        )}

        <div className="px-4 mt-auto">
          <GameLog events={gameState.history} />
        </div>
      </main>
    </div>
  );
};

export default App;