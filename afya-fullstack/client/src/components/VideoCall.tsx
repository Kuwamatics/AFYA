import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Phone, PhoneOff, Mic, MicOff, Video, VideoOff } from "lucide-react";
import { useState } from "react";

interface VideoCallProps {
  appointmentId: string;
  userName: string;
  roomName?: string;
  onCallEnd?: () => void;
}

declare global {
  interface Window {
    JitsiMeetExternalAPI: any;
  }
}

export default function VideoCall({
  appointmentId,
  userName,
  roomName,
  onCallEnd,
}: VideoCallProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const jitsiRef = useRef<any>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [isCallActive, setIsCallActive] = useState(true);

  useEffect(() => {
    // Load Jitsi Meet script
    const script = document.createElement("script");
    script.src = "https://meet.jit.si/external_api.js";
    script.async = true;
    document.body.appendChild(script);

    script.onload = () => {
      if (!containerRef.current) return;

      const room = roomName || `afya-${appointmentId}`;

      const options = {
        roomName: room,
        width: "100%",
        height: "100%",
        parentNode: containerRef.current,
        userInfo: {
          displayName: userName,
        },
        configOverwrite: {
          startWithAudioMuted: false,
          startWithVideoMuted: false,
          disableModeratorIndicator: true,
          enableWelcomePage: false,
          enableClosePage: false,
        },
        interfaceConfigOverwrite: {
          DEFAULT_BACKGROUND: "#000",
          SHOW_JITSI_WATERMARK: false,
          TOOLBAR_BUTTONS: [
            "microphone",
            "camera",
            "closedcaptions",
            "desktop",
            "fullscreen",
            "fodeviceselection",
            "hangup",
            "chat",
            "settings",
            "raisehand",
            "videoquality",
            "filmstrip",
            "stats",
            "shortcuts",
            "tileview",
            "download",
            "help",
            "mute-everyone",
          ],
          MOBILE_APP_PROMO: false,
        },
      };

      try {
        jitsiRef.current = new window.JitsiMeetExternalAPI(
          "meet.jit.si",
          options
        );

        // Handle call end
        jitsiRef.current.addEventListener("readyToClose", () => {
          setIsCallActive(false);
          if (onCallEnd) {
            onCallEnd();
          }
        });

        // Handle audio mute
        jitsiRef.current.addEventListener("audioMuteStatusChanged", (data: any) => {
          setIsMuted(data.muted);
        });

        // Handle video off
        jitsiRef.current.addEventListener("videoMuteStatusChanged", (data: any) => {
          setIsVideoOff(data.muted);
        });
      } catch (error) {
        console.error("Error initializing Jitsi Meet:", error);
      }
    };

    return () => {
      if (jitsiRef.current) {
        jitsiRef.current.dispose();
        jitsiRef.current = null;
      }
      document.body.removeChild(script);
    };
  }, [appointmentId, userName, roomName, onCallEnd]);

  const toggleMute = () => {
    if (jitsiRef.current) {
      jitsiRef.current.executeCommand("toggleAudio");
    }
  };

  const toggleVideo = () => {
    if (jitsiRef.current) {
      jitsiRef.current.executeCommand("toggleVideo");
    }
  };

  const endCall = () => {
    if (jitsiRef.current) {
      jitsiRef.current.executeCommand("hangup");
    }
  };

  return (
    <div className="w-full h-full flex flex-col bg-black rounded-lg overflow-hidden">
      {/* Video Container */}
      <div
        ref={containerRef}
        className="flex-1 bg-black"
        style={{ minHeight: "500px" }}
      />

      {/* Controls */}
      {isCallActive && (
        <div className="bg-gray-900 border-t border-gray-800 p-4 flex items-center justify-center gap-4">
          <Button
            size="lg"
            variant={isMuted ? "destructive" : "secondary"}
            className="rounded-full w-14 h-14 p-0"
            onClick={toggleMute}
            title={isMuted ? "Unmute" : "Mute"}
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
          >
            <PhoneOff className="w-6 h-6" />
          </Button>
        </div>
      )}

      {!isCallActive && (
        <div className="bg-gray-900 border-t border-gray-800 p-4 text-center text-white">
          <p className="mb-4">Call ended</p>
          <Button onClick={onCallEnd} variant="outline">
            Close
          </Button>
        </div>
      )}
    </div>
  );
}
