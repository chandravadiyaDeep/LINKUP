import express from "express";
import cors from "cors";
import { createServer } from "node:http";
import { Server } from "socket.io";
import { RoomManager, cleanNickname, makeFunnyName } from "./rooms.js";
import { startMatch, beginRound, submitAnswer, resolveRound, matchFinished, revealPayload } from "./games.js";
import { gameConfig } from "./questions.js";

const PORT = Number(process.env.PORT || 4000);
const ALLOWED_ORIGINS = (process.env.ALLOWED_ORIGINS || "*").split(",").map((origin) => origin.trim());
const app = express();
app.use(cors({ origin: ALLOWED_ORIGINS.includes("*") ? true : ALLOWED_ORIGINS }));
app.get("/health", (_request, response) => response.json({ ok: true, service: "linkup-realtime", persistence: "memory-only" }));
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: { origin: ALLOWED_ORIGINS.includes("*") ? true : ALLOWED_ORIGINS },
  maxHttpBufferSize: 10_000,
  pingInterval: 25000,
  pingTimeout: 20000
});
const rooms = new RoomManager();
const playerSessions = new Map();

function emitRoom(room, event, payload) { io.to(room.code).emit(event, payload); }
function getSession(socket) {
  const session = playerSessions.get(socket.id);
  if (!session) throw new Error("Join a room first");
  const room = rooms.get(session.roomCode);
  const player = room?.players.get(session.playerId);
  if (!room || !player) throw new Error("Room session expired");
  return { room, player, session };
}
function clearRoundTimer(room) {
  if (room.timer) clearTimeout(room.timer);
  room.timer = null;
}
function sendRoster(room) { emitRoom(room, "room:state", rooms.publicRoom(room)); }
function scheduleRound(room, payload) {
  emitRoom(room, "game:round", payload);
  clearRoundTimer(room);
  const delay = Math.max(0, payload.deadline - Date.now());
  room.timer = setTimeout(() => finishRound(room), delay);
}
function finishRound(room) {
  if (!room || room.phase !== "answering" || !room.currentRound || room.currentRound.revealed) return;
  clearRoundTimer(room);
  const resolved = resolveRound(room);
  room.phase = matchFinished(room) ? "results" : "reveal";
  const payload = revealPayload(room, resolved);
  emitRoom(room, "game:reveal", payload);
  if (payload.final) emitRoom(room, "game:finished", payload);
  sendRoster(room);
}
function fail(socket, error) {
  socket.emit("server:error", { message: error instanceof Error ? error.message : "Something went wrong" });
}

io.on("connection", (socket) => {
  socket.emit("session:ready", { nickname: makeFunnyName() });

  socket.on("room:create", (payload = {}) => {
    try {
      if (playerSessions.has(socket.id)) throw new Error("Leave your current room first");
      const gameId = String(payload.gameId || "");
      const nickname = cleanNickname(payload.nickname) || makeFunnyName();
      const { room, player } = rooms.create({ hostSocketId: socket.id, nickname, gameId });
      playerSessions.set(socket.id, { roomCode: room.code, playerId: player.id });
      socket.join(room.code);
      socket.emit("room:created", { room: rooms.publicRoom(room), playerId: player.id, playerToken: player.token, hostToken: room.hostToken });
      sendRoster(room);
    } catch (error) { fail(socket, error); }
  });

  socket.on("room:join", (payload = {}) => {
    try {
      if (playerSessions.has(socket.id)) throw new Error("Leave your current room first");
      const nickname = cleanNickname(payload.nickname) || makeFunnyName();
      const { room, player } = rooms.join({ code: payload.code, socketId: socket.id, nickname });
      playerSessions.set(socket.id, { roomCode: room.code, playerId: player.id });
      socket.join(room.code);
      socket.emit("room:joined", { room: rooms.publicRoom(room), playerId: player.id, playerToken: player.token });
      sendRoster(room);
    } catch (error) { fail(socket, error); }
  });

  socket.on("game:start", () => {
    try {
      const { room, player } = getSession(socket);
      if (room.hostPlayerId !== player.id) throw new Error("Only the host can start the game");
      const payload = startMatch(room);
      scheduleRound(room, payload);
      sendRoster(room);
    } catch (error) { fail(socket, error); }
  });

  socket.on("game:answer", (payload = {}) => {
    try {
      const { room, player } = getSession(socket);
      const allSubmitted = submitAnswer(room, player.id, payload);
      socket.emit("game:answer:received", { round: room.round });
      if (allSubmitted) finishRound(room);
    } catch (error) { fail(socket, error); }
  });

  socket.on("game:next", () => {
    try {
      const { room, player } = getSession(socket);
      if (room.hostPlayerId !== player.id) throw new Error("Only the host can continue");
      if (room.phase !== "reveal") throw new Error("The round is not ready to continue");
      room.round += 1;
      room.phase = "answering";
      scheduleRound(room, beginRound(room));
      sendRoster(room);
    } catch (error) { fail(socket, error); }
  });

  socket.on("room:leave", () => leaveSocket(socket));
  socket.on("disconnect", () => leaveSocket(socket));
});

function leaveSocket(socket) {
  const session = playerSessions.get(socket.id);
  if (!session) return;
  playerSessions.delete(socket.id);
  const room = rooms.get(session.roomCode);
  if (!room) return;
  rooms.removePlayer(room, session.playerId);
  socket.leave(session.roomCode);
  if (rooms.get(session.roomCode)) sendRoster(room);
}

const cleanupTimer = setInterval(() => rooms.cleanup(), 60_000);
cleanupTimer.unref();
httpServer.listen(PORT, () => {
  console.log(`LINKUP realtime listening on port ${PORT} (volatile memory only)`);
});
process.on("SIGTERM", () => { clearInterval(cleanupTimer); httpServer.close(() => process.exit(0)); });