export enum GameType {
  BRIEFCASE = 'BRIEFCASE',
  BETTING = 'BETTING',
  DECEPTION = 'DECEPTION'
}

export enum GamePhase {
  LOBBY = 'LOBBY',
  SETUP_DUEL = 'SETUP_DUEL',
  PEEK_PHASE = 'PEEK_PHASE',
  NEGOTIATION = 'NEGOTIATION',
  RIVAL_DECISION = 'RIVAL_DECISION',
  RESOLVING = 'RESOLVING',
  ROUND_END = 'ROUND_END',
  GAME_OVER = 'GAME_OVER',
  OPEN_FLOOR = 'OPEN_FLOOR'
}

export enum GameMode {
  ONLINE = 'ONLINE',
  LOCAL_AI = 'LOCAL_AI',
  TUTORIAL = 'TUTORIAL'
}

export enum BettingPlaystyle {
  RANDOM = 'RANDOM',
  AGGRESSIVE = 'AGGRESSIVE',
  CONSERVATIVE = 'CONSERVATIVE'
}

export enum Difficulty {
  EASY = 'EASY',
  MEDIUM = 'MEDIUM',
  HARD = 'HARD'
}

export enum ContentType {
  CASH = 'CASH',
  ELIMINATION = 'ELIMINATION'
}

export interface Briefcase {
  isOpen: boolean;
  content: {
    type: ContentType;
    value: number;
  };
}

export interface Player {
  id: string;
  name: string;
  isAlive: boolean;
  avatarUrl: string;
  isHost: boolean;
  isBot: boolean;
  difficulty?: Difficulty;
  cash: number;
  score: number;
  isReady?: boolean;
  betting?: {
    hasBet: boolean;
    lastBet: number | null;
    cash?: number;
  };
}

export interface GameState {
  type: GameType;
  mode: GameMode;
  difficulty: Difficulty;
  phase: GamePhase;
  round: number;
  maxRounds: number;
  players: Player[];
  mainPlayerId: string | null;
  rivalPlayerId: string | null;
  duelBriefcases: {
    [playerId: string]: { 
      content: 'CASH' | 'BOMB' | null;
      isSeen: boolean; 
    }
  };
  history: GameEvent[];
  winnerId: string | null;
  timer: number;
}

export interface GameEvent {
  id: string;
  timestamp: number;
  message: string;
  type: 'info' | 'danger' | 'success' | 'action';
}

export enum ActionType {
  PEEK = 'PEEK',
  SWAP = 'SWAP',
  STAY = 'STAY',
  EXTEND_TIME = 'EXTEND_TIME',
  START_NEGOTIATION = 'START_NEGOTIATION',
  PLACE_BET = 'PLACE_BET',
  OPEN_OWN = 'OPEN_OWN',
  STEAL_AND_OPEN = 'STEAL_AND_OPEN',
  SET_READY = 'SET_READY'
}

export interface GameAction {
  type: ActionType;
  actorId: string;
  betAmount?: number;
}