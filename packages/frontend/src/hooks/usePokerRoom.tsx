import { useState, useEffect, useCallback } from 'react';
import { useSocket } from './useSocket';
import { SocketEvent } from '../constants/socketEvents';
import type { IUser } from '../interfaces/interfaces';

interface IRoundResult {
  roundNumber: number;
  taskName: string;
  votes: Record<number, string | null>;
  average: string;
  timestamp: Date;
}

interface IPokerRoomState {
  roomId: string | null;
  participants: Record<number, IUser>;
  votes: Record<number, boolean>; // před revealem: jen true/false
  revealedVotes: Record<number, string | null>; // po revealu: skutečné hodnoty
  isRevealed: boolean;
  roundNumber: number;
  currentTaskName: string;
  roundHistory: IRoundResult[];
  isConnected: boolean;
}

export const usePokerRoom = (user: IUser) => {
  const { emit, on } = useSocket();

  const [state, setState] = useState<IPokerRoomState>({
    roomId: null,
    participants: {},
    votes: {},
    revealedVotes: {},
    isRevealed: false,
    roundNumber: 1,
    currentTaskName: '',
    roundHistory: [],
    isConnected: false,
  });

  // Přijímání eventů ze serveru
  useEffect(() => {
    const cleanups: (() => void)[] = [];

    // Stav místnosti (po připojení)
    cleanups.push(
      on(SocketEvent.ROOM_STATE, (data: unknown) => {
        const room = data as {
          id: string;
          participants: Record<number, IUser>;
          votes: Record<number, boolean | string | null>;
          isRevealed: boolean;
          roundNumber: number;
          currentTaskName: string;
          roundHistory: IRoundResult[];
        };
        setState((prev) => ({
          ...prev,
          roomId: room.id,
          participants: room.participants,
          votes: Object.fromEntries(Object.entries(room.votes).map(([k, v]) => [k, v !== null && v !== false])),
          isRevealed: room.isRevealed,
          roundNumber: room.roundNumber,
          currentTaskName: room.currentTaskName,
          roundHistory: room.roundHistory,
          isConnected: true,
        }));
      }),
    );

    // Nový hráč se připojil
    cleanups.push(
      on(SocketEvent.USER_JOINED, (data: unknown) => {
        const { user: newUser } = data as { user: IUser };
        setState((prev) => ({
          ...prev,
          participants: { ...prev.participants, [newUser.id!]: newUser },
        }));
      }),
    );

    // Hráč odešel
    cleanups.push(
      on(SocketEvent.USER_LEFT, (data: unknown) => {
        const { userId } = data as { userId: number };
        setState((prev) => {
          const { [userId]: _, ...remainingParticipants } = prev.participants;
          const { [userId]: __, ...remainingVotes } = prev.votes;
          return {
            ...prev,
            participants: remainingParticipants,
            votes: remainingVotes,
          };
        });
      }),
    );

    // Někdo hlasoval
    cleanups.push(
      on(SocketEvent.VOTE_CAST, (data: unknown) => {
        const { userId, hasVoted } = data as { userId: number; hasVoted: boolean };
        setState((prev) => ({
          ...prev,
          votes: { ...prev.votes, [userId]: hasVoted },
        }));
      }),
    );

    // Karty odhaleny
    cleanups.push(
      on(SocketEvent.CARDS_REVEALED, (data: unknown) => {
        const { votes, roundResult } = data as {
          votes: Record<number, string | null>;
          average: string;
          roundResult: IRoundResult;
        };
        setState((prev) => ({
          ...prev,
          isRevealed: true,
          revealedVotes: votes,
          roundHistory: [...prev.roundHistory, roundResult],
        }));
      }),
    );

    // Nové kolo
    cleanups.push(
      on(SocketEvent.ROUND_STARTED, (data: unknown) => {
        const { roundNumber, taskName } = data as { roundNumber: number; taskName: string };
        setState((prev) => ({
          ...prev,
          roundNumber,
          currentTaskName: taskName,
          votes: {},
          revealedVotes: {},
          isRevealed: false,
        }));
      }),
    );

    return () => {
      cleanups.forEach((cleanup) => cleanup());
    };
  }, [on]);

  // Akce
  const joinRoom = useCallback(
    (roomId: string) => {
      emit(SocketEvent.JOIN_ROOM, { roomId, user });
      setState((prev) => ({ ...prev, roomId }));
    },
    [emit, user],
  );

  const leaveRoom = useCallback(() => {
    if (state.roomId) {
      emit(SocketEvent.LEAVE_ROOM, { roomId: state.roomId, userId: user.id });
      setState((prev) => ({
        ...prev,
        roomId: null,
        participants: {},
        votes: {},
        revealedVotes: {},
        isRevealed: false,
        isConnected: false,
      }));
    }
  }, [emit, state.roomId, user.id]);

  const castVote = useCallback(
    (card: string | null) => {
      if (state.roomId) {
        emit(SocketEvent.CAST_VOTE, {
          roomId: state.roomId,
          userId: user.id,
          card,
        });
      }
    },
    [emit, state.roomId, user.id],
  );

  const revealCards = useCallback(() => {
    if (state.roomId) {
      emit(SocketEvent.REVEAL_CARDS, { roomId: state.roomId });
    }
  }, [emit, state.roomId]);

  const newRound = useCallback(
    (taskName?: string) => {
      if (state.roomId) {
        emit(SocketEvent.NEW_ROUND, { roomId: state.roomId, taskName });
      }
    },
    [emit, state.roomId],
  );

  return {
    ...state,
    joinRoom,
    leaveRoom,
    castVote,
    revealCards,
    newRound,
  };
};
