import express from "express";
import { WebSocketServer } from "ws";
import { randomUUID } from "crypto";

const app = express();

const wsServer = new WebSocketServer({ port: 8080 });

let allSockets = {};

wsServer.on("connection", (socket) => {
  const socketId = randomUUID();

  socket.on("message", (message) => {
    const parsedMessage = JSON.parse(message);
    console.log("Parsed Message: ", parsedMessage);

    if (parsedMessage.type === "join") {
      allSockets[socketId] = {
        socket,
        room: parsedMessage.payload.roomId,
      };
    }

    if (parsedMessage.type === "chat") {
      let currentUserRoom = null;

      for (const key in allSockets) {
        if (allSockets[key].socket === socket) {
          currentUserRoom = allSockets[key].room;
          console.log("Current User Room: ", currentUserRoom);
        }
      }

      for (const key in allSockets) {
        if (
          allSockets[key].room === currentUserRoom &&
          allSockets[key].socket !== socket
        ) {
          allSockets[key].socket.send(parsedMessage.payload.message);
        }
      }
    }
  });

  socket.on("close", () => {
    delete allSockets[socketId];
  });
});
