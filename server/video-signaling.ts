import { WebSocketServer, WebSocket } from "ws";
import { Server } from "http";

interface VideoClient {
  ws: WebSocket;
  appointmentId: string;
  userName: string;
  roomId: string;
}

const clients = new Map<WebSocket, VideoClient>();
const rooms = new Map<string, Set<WebSocket>>();

export function initializeVideoSignaling(server: Server) {
  const wss = new WebSocketServer({ server, path: "/api/video-signal" });

  wss.on("connection", (ws: WebSocket) => {
    console.log("[Video Signaling] New WebSocket connection");

    ws.on("message", (data: string) => {
      try {
        const message = JSON.parse(data);

        if (message.type === "join") {
          const { appointmentId, userName, roomId } = message;
          const client: VideoClient = { ws, appointmentId, userName, roomId };

          clients.set(ws, client);

          if (!rooms.has(roomId)) {
            rooms.set(roomId, new Set());
          }

          const room = rooms.get(roomId)!;
          const otherPeers = Array.from(room);

          // Notify existing peers that a new peer joined
          otherPeers.forEach((peer) => {
            if (peer.readyState === WebSocket.OPEN) {
              peer.send(
                JSON.stringify({
                  type: "peer-joined",
                  userName,
                  appointmentId,
                })
              );
            }
          });

          room.add(ws);
          console.log(
            `[Video Signaling] User ${userName} joined room ${roomId} (total: ${room.size})`
          );
        } else if (message.type === "offer") {
          // Forward offer to all peers in the room
          const client = clients.get(ws);
          if (client) {
            const room = rooms.get(client.roomId);
            if (room) {
              room.forEach((peer) => {
                if (peer !== ws && peer.readyState === WebSocket.OPEN) {
                  peer.send(
                    JSON.stringify({
                      type: "offer",
                      offer: message.offer,
                      from: client.userName,
                    })
                  );
                }
              });
            }
          }
        } else if (message.type === "answer") {
          // Forward answer to all peers in the room
          const client = clients.get(ws);
          if (client) {
            const room = rooms.get(client.roomId);
            if (room) {
              room.forEach((peer) => {
                if (peer !== ws && peer.readyState === WebSocket.OPEN) {
                  peer.send(
                    JSON.stringify({
                      type: "answer",
                      answer: message.answer,
                      from: client.userName,
                    })
                  );
                }
              });
            }
          }
        } else if (message.type === "ice-candidate") {
          // Forward ICE candidate to all peers in the room
          const client = clients.get(ws);
          if (client) {
            const room = rooms.get(client.roomId);
            if (room) {
              room.forEach((peer) => {
                if (peer !== ws && peer.readyState === WebSocket.OPEN) {
                  peer.send(
                    JSON.stringify({
                      type: "ice-candidate",
                      candidate: message.candidate,
                      from: client.userName,
                    })
                  );
                }
              });
            }
          }
        }
      } catch (error) {
        console.error("[Video Signaling] Error processing message:", error);
      }
    });

    ws.on("close", () => {
      const client = clients.get(ws);
      if (client) {
        const room = rooms.get(client.roomId);
        if (room) {
          room.delete(ws);

          // Notify other peers that this peer left
          room.forEach((peer) => {
            if (peer.readyState === WebSocket.OPEN) {
              peer.send(
                JSON.stringify({
                  type: "peer-left",
                  userName: client.userName,
                })
              );
            }
          });

          if (room.size === 0) {
            rooms.delete(client.roomId);
          }
        }

        clients.delete(ws);
        console.log(
          `[Video Signaling] User ${client.userName} left room ${client.roomId}`
        );
      }
    });

    ws.on("error", (error: Error) => {
      console.error("[Video Signaling] WebSocket error:", error);
    });
  });

  console.log("[Video Signaling] WebSocket server initialized");
}
