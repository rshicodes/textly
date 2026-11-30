import { WebSocketServer, WebSocket } from "ws";

const wss = new WebSocketServer({ port: 8080 });
const MAX_USERS_PER_ROOM = 2;

interface User {
  socket: WebSocket;
  room: string;
  name: string;
}

let allSockets: User[] = [];

function generateRoomCode(): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let code = "";
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

function getRoomUsers(room: string): User[] {
  return allSockets.filter((u) => u.room === room);
}

function broadcastUserCount(room: string) {
  const users = getRoomUsers(room);
  users.forEach((u) =>
    u.socket.send(
      JSON.stringify({
        type: "usercount",
        payload: { count: users.length, max: MAX_USERS_PER_ROOM },
      })
    )
  );
}

function removeSocket(socket: WebSocket) {
  const user = allSockets.find((u) => u.socket === socket);
  if (!user) return;

  const room = user.room;
  allSockets = allSockets.filter((u) => u.socket !== socket);

  const remaining = getRoomUsers(room);
  if (remaining.length === 0) {
    console.log(`room ${room} is empty, expiring`);
  } else {
    broadcastUserCount(room);
    remaining.forEach((u) =>
      u.socket.send(
        JSON.stringify({
          type: "system",
          payload: { message: `${user.name} left the room` },
        })
      )
    );
  }
}

wss.on("connection", (socket) => {
  socket.on("message", (message) => {
    let parsedMessage;
    try {
      parsedMessage = JSON.parse(message.toString());
    } catch {
      return;
    }

    if (parsedMessage.type === "create") {
      const { name } = parsedMessage.payload;
      const roomId = generateRoomCode();
      allSockets.push({ socket, room: roomId, name });

      socket.send(
        JSON.stringify({
          type: "joined",
          payload: { roomId, count: 1, max: MAX_USERS_PER_ROOM },
        })
      );
      return;
    }

    if (parsedMessage.type === "join") {
      const { name, roomId } = parsedMessage.payload;
      const roomExists = allSockets.some((u) => u.room === roomId);

      if (!roomExists) {
        socket.send(
          JSON.stringify({ type: "error", payload: { message: "Room not found" } })
        );
        return;
      }

      if (getRoomUsers(roomId).length >= MAX_USERS_PER_ROOM) {
        socket.send(
          JSON.stringify({ type: "error", payload: { message: "Room is full" } })
        );
        return;
      }

      allSockets.push({ socket, room: roomId, name });
      const count = getRoomUsers(roomId).length;

      socket.send(
        JSON.stringify({
          type: "joined",
          payload: { roomId, count, max: MAX_USERS_PER_ROOM },
        })
      );
      broadcastUserCount(roomId);
      return;
    }

    if (parsedMessage.type === "chat") {
      const sender = allSockets.find((u) => u.socket === socket);
      if (!sender) return;

      getRoomUsers(sender.room).forEach((u) => {
        u.socket.send(
          JSON.stringify({
            type: "chat",
            payload: { message: parsedMessage.payload.message, sender: sender.name },
          })
        );
      });
      return;
    }
  });

  socket.on("close", () => removeSocket(socket));
});