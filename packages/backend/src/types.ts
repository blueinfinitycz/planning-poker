export interface IUser {
  id: number;
  name: string;
  role: string;
  socketId?: string;
  avatarUrl?: string;
}

export interface IRoom {
  id: string;
  name: string;
  scrumMasterId: number;
  currentTaskName: string;
  roundNumber: number;
  participants: Map<number, IUser>;
  votes: Map<number, string | null>;
  isRevealed: boolean;
  roundHistory: IRoundResult[];
}

export interface IRoundResult {
  roundNumber: number;
  taskName: string;
  votes: Record<number, string | null>;
  average: string;
  timestamp: Date;
}

export enum SocketEvent {
  // Client → Server
  JOIN_ROOM = 'room:join',
  LEAVE_ROOM = 'room:leave',
  CAST_VOTE = 'vote:cast',
  REVEAL_CARDS = 'round:reveal',
  NEW_ROUND = 'round:new',

  // Server → Client
  ROOM_STATE = 'room:state',
  USER_JOINED = 'room:user-joined',
  USER_LEFT = 'room:user-left',
  VOTE_CAST = 'vote:updated',
  CARDS_REVEALED = 'round:revealed',
  ROUND_STARTED = 'round:started',
  ERROR = 'error',
}
