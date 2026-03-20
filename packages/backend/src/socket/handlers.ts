import { Server, Socket } from 'socket.io';
import { SocketEvent, type IRoom, type IRoundResult, type IUser } from '../types.js';

// In-memory storage (later → Redis/DB)
const rooms = new Map<string, IRoom>();

export const registerSocketHandlers = (io: Server, socket: Socket) => {
  // Připojení do místnosti
  socket.on(SocketEvent.JOIN_ROOM, (data: { roomId: string; user: IUser }) => {
    const { roomId, user } = data;

    let room = rooms.get(roomId);
    if (!room) {
      room = {
        id: roomId,
        name: `Room ${roomId}`,
        scrumMasterId: user.id,
        currentTaskName: 'New Task',
        roundNumber: 1,
        participants: new Map(),
        votes: new Map(),
        isRevealed: false,
        roundHistory: [],
      };
      rooms.set(roomId, room);
      console.log(`📦 Room created: ${roomId}`);
    }

    room.participants.set(user.id, { ...user, socketId: socket.id });
    socket.join(roomId);

    console.log(`👤 ${user.name} joined room ${roomId}`);

    // Pošli stav místnosti novému účastníkovi
    socket.emit(SocketEvent.ROOM_STATE, serializeRoom(room));

    // Informuj ostatní
    socket.to(roomId).emit(SocketEvent.USER_JOINED, { user });
  });

  // Hlasování
  socket.on(SocketEvent.CAST_VOTE, (data: { roomId: string; userId: number; card: string | null }) => {
    const { roomId, userId, card } = data;
    const room = rooms.get(roomId);
    if (!room || room.isRevealed) return;

    room.votes.set(userId, card);
    console.log(`🗳️ User ${userId} voted ${card} in room ${roomId}`);

    // Pošli všem — jen info že hlasoval, ne hodnotu karty
    io.to(roomId).emit(SocketEvent.VOTE_CAST, {
      userId,
      hasVoted: card !== null,
    });
  });

  // Reveal karet (SM only)
  socket.on(SocketEvent.REVEAL_CARDS, (data: { roomId: string }) => {
    const { roomId } = data;
    const room = rooms.get(roomId);
    if (!room) return;

    room.isRevealed = true;

    const votes = Object.fromEntries(room.votes);
    const numericVotes = Object.values(votes)
      .filter((v): v is string => v !== null && !isNaN(Number(v)))
      .map(Number);
    const average =
      numericVotes.length > 0 ? (numericVotes.reduce((a, b) => a + b, 0) / numericVotes.length).toFixed(1) : '-';

    const roundResult: IRoundResult = {
      roundNumber: room.roundNumber,
      taskName: room.currentTaskName,
      votes,
      average,
      timestamp: new Date(),
    };
    room.roundHistory.push(roundResult);

    console.log(`👁️ Cards revealed in room ${roomId}, average: ${average}`);

    io.to(roomId).emit(SocketEvent.CARDS_REVEALED, {
      votes,
      average,
      roundResult,
    });
  });

  // Nové kolo (SM only)
  socket.on(SocketEvent.NEW_ROUND, (data: { roomId: string; taskName?: string }) => {
    const { roomId, taskName } = data;
    const room = rooms.get(roomId);
    if (!room) return;

    room.roundNumber += 1;
    room.currentTaskName = taskName || `Task ${room.roundNumber}`;
    room.votes = new Map();
    room.isRevealed = false;

    console.log(`🔄 New round ${room.roundNumber} in room ${roomId}`);

    io.to(roomId).emit(SocketEvent.ROUND_STARTED, {
      roundNumber: room.roundNumber,
      taskName: room.currentTaskName,
    });
  });

  // Odpojení
  socket.on('disconnect', () => {
    console.log(`❌ User disconnected: ${socket.id}`);

    rooms.forEach((room, roomId) => {
      room.participants.forEach((participant, userId) => {
        if (participant.socketId === socket.id) {
          room.participants.delete(userId);
          room.votes.delete(userId);
          io.to(roomId).emit(SocketEvent.USER_LEFT, { userId, userName: participant.name });
          console.log(`👤 ${participant.name} left room ${roomId}`);

          if (room.participants.size === 0) {
            rooms.delete(roomId);
            console.log(`🗑️ Room ${roomId} deleted (empty)`);
          }
        }
      });
    });
  });

  // Opuštění místnosti
  socket.on(SocketEvent.LEAVE_ROOM, (data: { roomId: string; userId: number }) => {
    const { roomId, userId } = data;
    const room = rooms.get(roomId);
    if (!room) return;

    const participant = room.participants.get(userId);
    room.participants.delete(userId);
    room.votes.delete(userId);
    socket.leave(roomId);

    io.to(roomId).emit(SocketEvent.USER_LEFT, { userId, userName: participant?.name });

    if (room.participants.size === 0) {
      rooms.delete(roomId);
    }
  });
};

// Helper: Map → Object pro Socket.io
const serializeRoom = (room: IRoom) => ({
  id: room.id,
  name: room.name,
  scrumMasterId: room.scrumMasterId,
  currentTaskName: room.currentTaskName,
  roundNumber: room.roundNumber,
  participants: Object.fromEntries(room.participants),
  votes: Object.fromEntries(
    Array.from(room.votes.entries()).map(([k, v]) => [k, room.isRevealed ? v : v !== null ? true : null]),
  ),
  isRevealed: room.isRevealed,
  roundHistory: room.roundHistory,
});
