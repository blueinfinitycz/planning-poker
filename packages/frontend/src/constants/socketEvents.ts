export const SocketEvent = {
  // Client → Server
  JOIN_ROOM: 'room:join',
  LEAVE_ROOM: 'room:leave',
  CAST_VOTE: 'vote:cast',
  REVEAL_CARDS: 'round:reveal',
  NEW_ROUND: 'round:new',

  // Server → Client
  ROOM_STATE: 'room:state',
  USER_JOINED: 'room:user-joined',
  USER_LEFT: 'room:user-left',
  VOTE_CAST: 'vote:updated',
  CARDS_REVEALED: 'round:revealed',
  ROUND_STARTED: 'round:started',
  ERROR: 'error',
} as const;

export type SocketEventValue = typeof SocketEvent[keyof typeof SocketEvent];
