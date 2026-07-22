import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Phone, PhoneOff, Mic, MicOff, Video, VideoOff } from "lucide-react";
import { toast } from "sonner";

interface WebRTCVideoCallProps {
  appointmentId: string;
  userName: string;
  roomId?: string;
  onCallEnd?: () => void;
}

export default function WebRTCVideoCall({
  appointmentId,
  userName,
  roomId,
  onCallEnd,
}: WebRTCVideoCallProps) {
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);
  const peerConnectionRef = useRef<RTCPeerConnection | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const wsRef = useRef<WebSocket | null>(null);

  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [isCallActive, setIsCallActive] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);

  // Initialize WebRTC
  useEffect(() => {
    const initializeWebRTC = async () => {
      try {
        setIsConnecting(true);

        // Get local media
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { width: { ideal: 1280 }, height: { ideal: 720 } },
          audio: true,
        });

        localStreamRef.current = stream;
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = stream;
        }

        // Create peer connection
        const peerConnection = new RTCPeerConnection({
          iceServers: [
            { urls: ["stun:stun.l.google.com:19302"] },
            { urls: ["stun:stun1.l.google.com:19302"] },
          ],
        });

        peerConnectionRef.current = peerConnection;

        // Add local stream tracks
        stream.getTracks().forEach((track) => {
          peerConnection.addTrack(track, stream);
        });

        // Handle remote stream
        peerConnection.ontrack = (event) => {
          if (remoteVideoRef.current && event.streams[0]) {
            remoteVideoRef.current.srcObject = event.streams[0];
          }
        };

        // Handle ICE candidates
        peerConnection.onicecandidate = (event) => {
          if (event.candidate && wsRef.current?.readyState === WebSocket.OPEN) {
            wsRef.current.send(
              JSON.stringify({
                type: "ice-candidate",
                candidate: event.candidate,
                appointmentId,
              })
            );
          }
        };

        // Handle connection state changes
        peerConnection.onconnectionstatechange = () => {
          if (peerConnection.connectionState === "connected") {
            setIsCallActive(true);
            toast.success("Connected to peer");
          } else if (
            peerConnection.connectionState === "disconnected" ||
            peerConnection.connectionState === "failed" ||
            peerConnection.connectionState === "closed"
          ) {
            endCall();
          }
        };

        // Connect to signaling server
        const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
        const wsUrl = `${protocol}//${window.location.host}/api/video-signal`;
        const ws = new WebSocket(wsUrl);

        ws.onopen = () => {
          ws.send(
            JSON.stringify({
              type: "join",
              appointmentId,
              userName,
              roomId: roomId || `room-${appointmentId}`,
            })
          );
        };

        ws.onmessage = async (event) => {
          const message = JSON.parse(event.data);

          if (message.type === "offer") {
            await peerConnection.setRemoteDescription(
              new RTCSessionDescription(message.offer)
            );
            const answer = await peerConnection.createAnswer();
            await peerConnection.setLocalDescription(answer);
            ws.send(
              JSON.stringify({
                type: "answer",
                answer,
                appointmentId,
              })
            );
          } else if (message.type === "answer") {
            await peerConnection.setRemoteDescription(
              new RTCSessionDescription(message.answer)
            );
          } else if (message.type === "ice-candidate") {
            try {
              await peerConnection.addIceCandidate(
                new RTCIceCandidate(message.candidate)
              );
            } catch (e) {
              console.error("Error adding ICE candidate:", e);
            }
          } else if (message.type === "peer-joined") {
            // Create and send offer to new peer
            const offer = await peerConnection.createOffer();
            await peerConnection.setLocalDescription(offer);
            ws.send(
              JSON.stringify({
                type: "offer",
                offer,
                appointmentId,
              })
            );
          }
        };

        ws.onerror = (error) => {
          console.error("WebSocket error:", error);
          toast.error("Connection error. Please try again.");
        };

        ws.onclose = () => {
          endCall();
        };

        wsRef.current = ws;
        setIsConnecting(false);
      } catch (error) {
        console.error("Error initializing WebRTC:", error);
        toast.error(
          `Failed to access camera/microphone: ${error instanceof Error ? error.message : "Unknown error"}`
        );
        setIsConnecting(false);
      }
    };

    initializeWebRTC();

    return () => {
      // Cleanup
      if (localStreamRef.current) {
        localStreamRef.current.getTracks().forEach((track) => track.stop());
      }
      if (peerConnectionRef.current) {
        peerConnectionRef.current.close();
      }
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, [appointmentId, userName, roomId]);

  const toggleMute = () => {
    if (localStreamRef.current) {
      localStreamRef.current.getAudioTracks().forEach((track) => {
        track.enabled = !track.enabled;
      });
      setIsMuted(!isMuted);
    }
  };

  const toggleVideo = () => {
    if (localStreamRef.current) {
      localStreamRef.current.getVideoTracks().forEach((track) => {
        track.enabled = !track.enabled;
      });
      setIsVideoOff(!isVideoOff);
    }
  };

  const endCall = () => {
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((track) => track.stop());
    }
    if (peerConnectionRef.current) {
      peerConnectionRef.current.close();
    }
    if (wsRef.current) {
      wsRef.current.close();
    }
    setIsCallActive(false);
    if (onCallEnd) {
      onCallEnd();
    }
  };

  return (
    <div className="w-full h-full flex flex-col bg-black rounded-lg overflow-hidden">
      {/* Video Container */}
      <div className="flex-1 relative bg-black">
        {/* Remote Video */}
        <video
          ref={remoteVideoRef}
          autoPlay
          playsInline
          className="w-full h-full object-cover"
        />

        {/* Local Video (Picture-in-Picture) */}
        <div className="absolute bottom-4 right-4 w-32 h-32 rounded-lg overflow-hidden border-2 border-gray-700 shadow-lg">
          <video
            ref={localVideoRef}
            autoPlay
            playsInline
            muted
            className="w-full h-full object-cover"
          />
        </div>

        {/* Connection Status */}
        {isConnecting && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/50">
            <div className="text-center">
              <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
              <p className="text-white">Connecting...</p>
            </div>
          </div>
        )}
      </div>

      {/* Controls */}
      {(isCallActive || isConnecting) && (
        <div className="bg-gray-900 border-t border-gray-800 p-4 flex items-center justify-center gap-4">
          <Button
            size="lg"
            variant={isMuted ? "destructive" : "secondary"}
            className="rounded-full w-14 h-14 p-0"
            onClick={toggleMute}
            title={isMuted ? "Unmute" : "Mute"}
            disabled={isConnecting}
          >
            {isMuted ? (
              <MicOff className="w-6 h-6" />
            ) : (
              <Mic className="w-6 h-6" />
            )}
          </Button>

          <Button
            size="lg"
            variant={isVideoOff ? "destructive" : "secondary"}
            className="rounded-full w-14 h-14 p-0"
            onClick={toggleVideo}
            title={isVideoOff ? "Turn on camera" : "Turn off camera"}
            disabled={isConnecting}
          >
            {isVideoOff ? (
              <VideoOff className="w-6 h-6" />
            ) : (
              <Video className="w-6 h-6" />
            )}
          </Button>

          <Button
            size="lg"
            variant="destructive"
            className="rounded-full w-14 h-14 p-0"
            onClick={endCall}
            title="End call"
            disabled={isConnecting}
          >
            <PhoneOff className="w-6 h-6" />
          </Button>
        </div>
      )}

      {!isCallActive && !isConnecting && (
        <div className="bg-gray-900 border-t border-gray-800 p-4 text-center text-white">
          <p className="mb-4">Call ended</p>
          <Button onClick={endCall} variant="outline">
            Close
          </Button>
        </div>
      )}
    </div>
  );
}
