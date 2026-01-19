import { 
  GameState, 
  GamePhase, 
  Player, 
  ActionType, 
  GameAction,
  GameEvent,
  GameMode,
  GameType,
  Difficulty,
  BettingPlaystyle
} from '../types';
import { AVATARS, MOCK_NAMES, DECEPTION_CONSTANTS, BETTING_CONSTANTS } from '../constants';

class MockGameEngine {
  private state: GameState;
  private listeners: ((state: GameState) => void)[] = [];
  private internalTimer: ReturnType<typeof setInterval> | null = null;
  private phaseTimeout: ReturnType<typeof setTimeout> | null = null;
  private privateContents: Record<string, 'CASH' | 'BOMB'> = {};
  private actualBets: Record<string, number> = {}; 
  private preferredRole: 'MAIN' | 'RIVAL' | null = null;
  private bettingPlaystyle: BettingPlaystyle = BettingPlaystyle.RANDOM;

  constructor() {
    this.state = this.getInitialState();
  }

  private getInitialState(): GameState {
    return {
      type: GameType.DECEPTION,
      mode: GameMode.ONLINE,
      difficulty: Difficulty.MEDIUM,
      phase: GamePhase.LOBBY,
      round: 0,
      maxRounds: 3,
      players: [],
      mainPlayerId: null,
      rivalPlayerId: null,
      duelBriefcases: {},
      history: [],
      winnerId: null,
      timer: 0
    };
  }

  public subscribe(callback: (state: GameState) => void) {
    this.listeners.push(callback);
    callback(this.getMaskedState());
    return () => {
      this.listeners = this.listeners.filter(l => l !== callback);
    };
  }

  private getMaskedState(): GameState {
    const isBettingPhase = this.state.phase === GamePhase.OPEN_FLOOR;
    const maskedPlayers = this.state.players.map(p => ({
      ...p,
      betting: p.betting ? {
        ...p.betting,
        lastBet: isBettingPhase ? null : p.betting.lastBet
      } : undefined
    }));

    return { ...this.state, players: maskedPlayers };
  }

  private notify() {
    const maskedState = this.getMaskedState();
    this.listeners.forEach(l => l(maskedState));
    this.aiTick();
  }

  private addLog(message: string, type: 'info' | 'danger' | 'success' | 'action' = 'info') {
    const event: GameEvent = {
      id: Math.random().toString(36).substr(2, 9),
      timestamp: Date.now(),
      message,
      type
    };
    this.state.history = [...this.state.history, event].slice(-30); 
    this.notify();
  }

  public async setGameType(type: GameType) {
    if (this.state.phase !== GamePhase.LOBBY) return;
    this.state.type = type;
    if (type === GameType.BETTING) {
      this.state.maxRounds = BETTING_CONSTANTS.MAX_ROUNDS;
    }
    this.notify();
  }

  public async setGameMode(mode: GameMode) {
    if (this.state.phase !== GamePhase.LOBBY) return;
    this.state.mode = mode;
    this.notify();
  }

  public async setDifficulty(diff: Difficulty) {
    if (this.state.phase !== GamePhase.LOBBY) return;
    this.state.difficulty = diff;
    this.notify();
  }

  public async setMaxRounds(r: number) {
    if (this.state.phase !== GamePhase.LOBBY) return;
    this.state.maxRounds = r;
    this.notify();
  }

  public async joinGame(name: string): Promise<{ userId: string }> {
    const userId = Math.random().toString(36).substr(2, 9);
    const initialCash = this.state.type === GameType.BETTING ? BETTING_CONSTANTS.INITIAL_CASH : DECEPTION_CONSTANTS.INITIAL_CASH;
    const newPlayer: Player = {
      id: userId,
      name,
      isAlive: true,
      avatarUrl: AVATARS[this.state.players.length % AVATARS.length],
      isHost: this.state.players.length === 0,
      isBot: false,
      cash: initialCash,
      score: 0,
      isReady: false,
      betting: { hasBet: false, lastBet: null }
    };

    this.state.players = [...this.state.players, newPlayer];
    this.addLog(`${name} se ha unido.`, 'success');
    return { userId };
  }

  public async startGame(userId: string, options?: { role?: 'MAIN' | 'RIVAL', botCount?: number, playstyle?: BettingPlaystyle }) {
    const player = this.state.players.find(p => p.id === userId);
    if (!player || !player.isHost) throw new Error("Acceso denegado.");

    if (this.state.mode === GameMode.LOCAL_AI) {
      this.preferredRole = options?.role || 'MAIN';
      this.bettingPlaystyle = options?.playstyle || BettingPlaystyle.RANDOM;
      const botCount = options?.botCount || 1;
      for (let i = 0; i < botCount; i++) {
        this.addBot();
      }
    }

    if (this.state.players.length < 2) throw new Error("Faltan agentes.");
    
    this.state.round = 1;
    this.state.phase = GamePhase.LOBBY;
    this.nextPhase();
  }

  private addBot() {
    const botId = 'bot-' + Math.random().toString(36).substr(2, 9);
    const initialCash = this.state.type === GameType.BETTING ? BETTING_CONSTANTS.INITIAL_CASH : DECEPTION_CONSTANTS.INITIAL_CASH;
    const bot: Player = {
      id: botId,
      name: MOCK_NAMES[Math.floor(Math.random() * MOCK_NAMES.length)] + " (IA)",
      isAlive: true,
      avatarUrl: AVATARS[Math.floor(Math.random() * AVATARS.length)],
      isHost: false,
      isBot: true,
      difficulty: this.state.difficulty,
      cash: initialCash,
      score: 0,
      isReady: true,
      betting: { hasBet: false, lastBet: null }
    };
    this.state.players = [...this.state.players, bot];
  }

  private nextPhase() {
    if (this.phaseTimeout) clearTimeout(this.phaseTimeout);
    this.state.players.forEach(p => p.isReady = p.isBot);

    if (this.state.type === GameType.BETTING) {
      this.handleBettingPhases();
    } else if (this.state.type === GameType.DECEPTION) {
      this.handleDeceptionPhases();
    }
  }

  private handleBettingPhases() {
    switch (this.state.phase) {
      case GamePhase.LOBBY:
      case GamePhase.ROUND_END:
        this.state.phase = GamePhase.OPEN_FLOOR;
        this.actualBets = {};
        this.state.players.forEach(p => {
          p.betting = { hasBet: false, lastBet: null };
          p.isReady = p.isBot;
        });
        this.addLog(`Ronda ${this.state.round}: Hagan sus apuestas.`, 'action');
        this.startTimer(BETTING_CONSTANTS.ROUND_TIME, () => {
          this.state.players.forEach(p => {
            if (!p.betting?.hasBet) this.processBet(p.id, 0);
          });
          this.nextPhase();
        });
        break;

      case GamePhase.OPEN_FLOOR:
        this.state.phase = GamePhase.RESOLVING;
        this.resolveBettingRound();
        this.notify();
        break;

      case GamePhase.RESOLVING:
        this.checkEndConditions();
        break;
    }
  }

  private resolveBettingRound() {
    const p1 = this.state.players[0];
    const p2 = this.state.players[1];
    const b1 = this.actualBets[p1.id] || 0;
    const b2 = this.actualBets[p2.id] || 0;
    p1.betting!.lastBet = b1;
    p2.betting!.lastBet = b2;
    if (b1 > b2) {
      p1.score++;
      this.addLog(`${p1.name} gana la ronda.`, 'success');
    } else if (b2 > b1) {
      p2.score++;
      this.addLog(`${p2.name} gana la ronda.`, 'danger');
    } else {
      this.addLog(`Empate: nadie suma puntos.`, 'info');
    }
  }

  private checkEndConditions() {
    const isOverMax = this.state.round >= this.state.maxRounds;
    if (!isOverMax) {
      this.state.phase = GamePhase.ROUND_END;
      this.state.round++;
      this.notify();
      return;
    }
    const p1 = this.state.players[0];
    const p2 = this.state.players[1];
    if (p1.score !== p2.score) {
      this.finishGame(p1.score > p2.score ? p1.id : p2.id);
    } else if (p1.cash !== p2.cash) {
      this.finishGame(p1.cash > p2.cash ? p1.id : p2.id);
    } else {
      this.addLog("¡EMPATE TOTAL! Muerte Súbita activada.", 'danger');
      this.state.phase = GamePhase.ROUND_END;
      this.state.round++;
      this.notify();
    }
  }

  private finishGame(winnerId: string) {
    this.state.phase = GamePhase.GAME_OVER;
    this.state.winnerId = winnerId;
    const winner = this.state.players.find(p => p.id === winnerId);
    this.addLog(`Operación finalizada. Vencedor: ${winner?.name}`, 'success');
    this.notify();
  }

  private processBet(actorId: string, amount: number) {
    const player = this.state.players.find(p => p.id === actorId);
    if (!player || player.betting?.hasBet) return;
    const finalAmount = Math.max(0, Math.min(amount, player.cash));
    this.actualBets[actorId] = finalAmount;
    player.cash -= finalAmount; 
    player.betting = { hasBet: true, lastBet: finalAmount };
  }

  public async submitAction(action: GameAction) {
    if (action.type === ActionType.PLACE_BET) {
      this.processBet(action.actorId, action.betAmount || 0);
      if (this.state.players.every(p => p.betting?.hasBet)) {
        if (this.internalTimer) clearInterval(this.internalTimer);
        this.nextPhase();
      } else {
        this.notify();
      }
      return;
    }

    if (action.type === ActionType.SET_READY) {
      const player = this.state.players.find(p => p.id === action.actorId);
      if (player) {
        player.isReady = true;
        if (this.state.players.every(p => p.isReady)) {
          this.nextPhase();
        } else {
          this.notify();
        }
      }
      return;
    }

    const player = this.state.players.find(p => p.id === action.actorId);
    if (!player) return;
    
    // LOGS DE ACCIÓN SOLO PARA DUELOS
    if (this.state.type === GameType.DECEPTION) {
      console.log(`[DUELO] Acción recibida: ${action.type} de ${player.name}`);
    }

    switch(action.type) {
      case ActionType.PEEK:
        if (this.state.phase === GamePhase.PEEK_PHASE && action.actorId === this.state.mainPlayerId) {
          this.state.duelBriefcases[action.actorId] = { content: this.privateContents[action.actorId], isSeen: true };
          this.addLog(`${player.name} inspeccionó maletín.`, 'info');
          this.notify();
        }
        break;
      case ActionType.STAY:
        if (this.state.phase === GamePhase.RIVAL_DECISION || this.state.phase === GamePhase.NEGOTIATION) this.resolveDeceptionDuel(false);
        break;
      case ActionType.SWAP:
        if (this.state.phase === GamePhase.RIVAL_DECISION || this.state.phase === GamePhase.NEGOTIATION) this.resolveDeceptionDuel(true);
        break;
    }
  }

  private startTimer(seconds: number, onEnd: () => void) {
    if (this.internalTimer) clearInterval(this.internalTimer);
    this.state.timer = seconds;
    this.notify();
    this.internalTimer = setInterval(() => {
      this.state.timer--;
      if (this.state.timer <= 0) {
        clearInterval(this.internalTimer!);
        onEnd();
      } else {
        this.notify();
      }
    }, 1000);
  }

  private handleDeceptionPhases() {
    console.log(`[DUELO] Transición a fase: ${this.state.phase}`);
    switch (this.state.phase) {
      case GamePhase.LOBBY:
      case GamePhase.ROUND_END:
        this.state.phase = GamePhase.SETUP_DUEL;
        this.setupDeceptionRound();
        this.phaseTimeout = setTimeout(() => this.nextPhase(), 2500);
        break;
      case GamePhase.SETUP_DUEL:
        this.state.phase = GamePhase.PEEK_PHASE;
        this.startTimer(DECEPTION_CONSTANTS.PEEK_TIME, () => this.nextPhase());
        break;
      case GamePhase.PEEK_PHASE:
        this.state.phase = GamePhase.NEGOTIATION;
        this.startTimer(DECEPTION_CONSTANTS.NEGOTIATION_TIME, () => this.nextPhase());
        break;
      case GamePhase.NEGOTIATION:
        this.state.phase = GamePhase.RIVAL_DECISION;
        this.startTimer(20, () => this.resolveDeceptionDuel(false));
        break;
      case GamePhase.RESOLVING:
        this.phaseTimeout = setTimeout(() => {
          if (this.state.round >= this.state.maxRounds) {
            this.state.phase = GamePhase.GAME_OVER;
            this.determineDeceptionWinner();
          } else {
            this.state.phase = GamePhase.ROUND_END;
            this.state.round++;
            this.notify();
          }
        }, 3000);
        break;
    }
    this.notify();
  }

  private setupDeceptionRound() {
    const shuffled = [...this.state.players].sort(() => 0.5 - Math.random());
    this.state.mainPlayerId = shuffled[0].id;
    this.state.rivalPlayerId = shuffled[1].id;
    
    const pair: ('BOMB' | 'CASH')[] = ['BOMB', 'CASH'];
    if (Math.random() > 0.5) pair.reverse();

    this.privateContents = {
      [shuffled[0].id]: pair[0],
      [shuffled[1].id]: pair[1]
    };

    // TELEMETRÍA DETALLADA DE DUELOS
    console.log(`%c[DUELO] --- CONFIGURACIÓN RONDA ${this.state.round} ---`, 'color: #3b82f6; font-weight: bold; font-size: 12px;');
    console.log(`[DUELO] Agente MAIN: ${shuffled[0].name}`);
    console.log(`[DUELO] Agente RIVAL: ${shuffled[1].name}`);
    console.log(`[DUELO] Maletín MAIN: %c${pair[0]}`, pair[0] === 'BOMB' ? 'color: #ef4444' : 'color: #22c55e');
    console.log(`[DUELO] Maletín RIVAL: %c${pair[1]}`, pair[1] === 'BOMB' ? 'color: #ef4444' : 'color: #22c55e');
    console.log(`[DUELO] ----------------------------------`);

    this.state.duelBriefcases = {
      [shuffled[0].id]: { content: null, isSeen: false },
      [shuffled[1].id]: { content: null, isSeen: false }
    };
  }

  private resolveDeceptionDuel(swapped: boolean) {
     const mainId = this.state.mainPlayerId!;
     const rivalId = this.state.rivalPlayerId!;
     
     // REVELAR CONTENIDOS PARA LA VISUALIZACIÓN UI
     if (this.state.duelBriefcases[mainId]) this.state.duelBriefcases[mainId].content = this.privateContents[mainId];
     if (this.state.duelBriefcases[rivalId]) this.state.duelBriefcases[rivalId].content = this.privateContents[rivalId];

     const finalRivalContent = swapped ? this.privateContents[mainId] : this.privateContents[rivalId];
     const winnerId = finalRivalContent === 'CASH' ? rivalId : mainId;
     const winner = this.state.players.find(p => p.id === winnerId)!;
     
     console.log(`[DUELO] Resolución: Cambiado=${swapped} | Contenido Final Rival=${finalRivalContent} | Ganador=${winner.name}`);

     winner.score++;
     winner.cash += DECEPTION_CONSTANTS.WIN_PRIZE;
     
     this.state.phase = GamePhase.RESOLVING;
     this.notify();
     this.nextPhase();
  }

  private determineDeceptionWinner() {
     const winner = [...this.state.players].sort((a,b) => b.score - a.score)[0];
     this.state.winnerId = winner.id;
     console.log(`[DUELO] Juego terminado. Vencedor global: ${winner.name}`);
     this.notify();
  }

  private aiTick() {
    if (this.state.mode !== GameMode.LOCAL_AI) return;
    
    if (this.state.phase === GamePhase.OPEN_FLOOR) {
      this.state.players.forEach(p => {
        if (p.isBot && !p.betting?.hasBet) {
          setTimeout(() => {
            let bet = 0;
            const cash = p.cash;
            if (this.state.type === GameType.BETTING) {
              if (this.bettingPlaystyle === BettingPlaystyle.AGGRESSIVE) {
                bet = Math.floor(cash * (0.15 + Math.random() * 0.15));
              } else if (this.bettingPlaystyle === BettingPlaystyle.CONSERVATIVE) {
                bet = Math.floor(cash * (0.02 + Math.random() * 0.05));
              } else {
                bet = Math.floor(Math.random() * (cash / 4));
              }
            } else {
              bet = Math.floor(Math.random() * (cash / 4));
            }
            this.submitAction({ type: ActionType.PLACE_BET, actorId: p.id, betAmount: bet });
          }, 1500 + Math.random() * 1500);
        }
      });
    }

    if ([GamePhase.ROUND_END, GamePhase.RESOLVING].includes(this.state.phase)) {
      this.state.players.forEach(p => {
        if (p.isBot && !p.isReady) {
          setTimeout(() => {
             this.submitAction({ type: ActionType.SET_READY, actorId: p.id });
          }, 1000 + Math.random() * 1000);
        }
      });
    }
  }
}

export const gameService = new MockGameEngine();