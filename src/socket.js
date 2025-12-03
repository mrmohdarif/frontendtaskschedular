import { io } from "socket.io-client";
import { SERVER_URL } from "./config";

let socket = null;

export function connectSocket(userId) {
  if (socket) return socket;
  socket = io(SERVER_URL, { query: { userId } });
  return socket;
}
export function getSocket() { return socket; }
export function disconnectSocket() {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
}
