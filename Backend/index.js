import express from "express";
import { WebSocketServer } from "ws";

const app = express();

const wsServer = new WebSocketServer({ port: 8080 });

let userCount = 0; // how many user are connected
let allSockets = []

wsServer.on("connection", (socket) => {
  userCount = userCount + 1;
  allSockets.push(socket)
  console.log("User Connected #",userCount);

  socket.on('message',(message) => {
    allSockets.forEach(s => {
      setTimeout(() => {
        if (s === socket){
            return 
        }
        s.send("message from server:"+ message.toString())
      },1000)    
   });
    
  })
});

