import { randomBytes, randomInt } from "node:crypto";
import { gameConfig } from "./questions.js";

const CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const NICKNAME_ADJECTIVES = ["Meme", "Turbo", "Sleepy", "Waffle", "Cosmic", "Chaos", "Sneaky", "Pixel"];
const NICKNAME_NOUNS = ["Panda", "Potato", "Ninja", "Pickle", "Penguin", "Goblin", "Mango", "Wizard"];

export function makeToken(bytes = 24) {
  return randomBytes(bytes).toString("base64url");
}
export function makeRoomCode(existing) {
  for (let attempt = 0; attempt < 40; attempt += 1) {
    let code = "";
    for (let i = 0; i < 5; i += 1) code += CODE_CHARS[randomInt(CODE_CHARS.length)];
    if (!existing.has(code)) return code;
  }
  throw new Error("Could not allocate a unique room code");
}
export function makeFunnyName() {
  return NICKNAME_ADJECTIVES[randomInt(NICKNAME_ADJECTIVES.length)] + " " +
    NICKNAME_NOUNS[randomInt(NICKNAME_NOUNS.length)];
}
export function cleanNickname(input) {
  if (typeof input !== "string") return null;
  const cleaned = input.normalize("NFKC").replace(/[\u0000-\u001F\u007F]/g, "").trim().slice(0, 20);
  return cleaned || null;
}
export class RoomManager {
  constructor({ roomTtlMs = 30 * 60 * 1000, maxRoomAgeMs = 2 * 60 * 60 * 1000 } = {}) {
    this.rooms = new Map();
    this.roomTtlMs = roomTtlMs;
    this.maxRoomAgeMs = maxRoomAgeMs;
  }
  create({ hostSocketId, nickname, gameId }) {
    const config = gameConfig[gameId];
    if (!config) throw new Error("Unknown game");
    const code = makeRoomCode(this.rooms);
    const room = {
      code, hostPlayerId: null, hostToken: makeToken(), gameId, phase: "lobby",
      round: 0, createdAt: Date.now(), lastActivityAt: Date.now(),
      players: new Map(), currentRound: null, timer: null
    };
    const playerId = makeToken(12);
    room.hostPlayerId = playerId;
    room.players.set(playerId, {
      id: playerId, socketId: hostSocketId, nickname: cleanNickname(nickname) || makeFunnyName(),
      token: makeToken(), score: 0, roundWins: 0, connected: true, joinedAt: Date.now()
    });
    this.rooms.set(code, room);
    return { room, player: room.players.get(playerId) };
  }
  join({ code, socketId, nickname }) {
    const room = this.get(code);
    if (!room || room.phase !== "lobby") throw new Error("Room not found or game already started");
    const config = gameConfig[room.gameId];
    if (room.players.size >= config.maxPlayers) throw new Error("Room is full");
    const playerId = makeToken(12);
    const player = {
      id: playerId, socketId, nickname: cleanNickname(nickname) || makeFunnyName(),
      token: makeToken(), score: 0, roundWins: 0, connected: true, joinedAt: Date.now()
    };
    room.players.set(playerId, player);
    room.lastActivityAt = Date.now();
    return { room, player };
  }
  get(code) { return this.rooms.get(String(code || "").toUpperCase()); }
  findPlayer(socketId) {
    for (const room of this.rooms.values()) {
      for (const player of room.players.values()) {
        if (player.socketId === socketId) return { room, player };
      }
    }
    return null;
  }
  roster(room) {
    return [...room.players.values()].map(({ id, nickname, score, roundWins, connected }) => ({
      id, nickname, score, roundWins, connected
    })).sort((a, b) => b.score - a.score || b.roundWins - a.roundWins || a.nickname.localeCompare(b.nickname));
  }
  touch(room) { room.lastActivityAt = Date.now(); }
  removePlayer(room, playerId) {
    const player = room.players.get(playerId);
    if (!player) return;
    room.players.delete(playerId);
    if (room.hostPlayerId === playerId) {
      room.hostPlayerId = room.players.keys().next().value || null;
    }
    this.touch(room);
    if (room.players.size === 0) this.delete(room.code);
  }
  delete(code) {
    const room = this.rooms.get(code);
    if (room?.timer) clearTimeout(room.timer);
    this.rooms.delete(code);
  }
  cleanup(now = Date.now()) {
    for (const room of this.rooms.values()) {
      const empty = room.players.size === 0;
      const idle = now - room.lastActivityAt > this.roomTtlMs;
      const tooOld = now - room.createdAt > this.maxRoomAgeMs;
      if (empty || idle || tooOld) this.delete(room.code);
    }
  }
  publicRoom(room) {
    return {
      code: room.code, gameId: room.gameId, phase: room.phase, round: room.round,
      hostPlayerId: room.hostPlayerId, players: this.roster(room)
    };
  }
}