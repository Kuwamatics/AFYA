import { useEffect, useRef } from "react";
import { toast } from "sonner";

interface JitsiVideoCallProps {
  appointmentId: string;
  userName: string;
  roomId?: string;
  onCallEnd?: () => void;
}

declare global {
  interface Window {
    JitsiMeetExternalAPI: any;
  }
}

export default function JitsiVideoCall({
  appointmentId,
  userName,
  roomId,
  onCallEnd,
}: JitsiVideoCallProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const jitsiApiRef = useRef<any>(null);

  useEffect(() => {
    // Load Jitsi Meet API script
    const script = document.createElement("script");
    script.src = "https://meet.jit.si/external_api.js";
    script.async = true;
    script.onload = () => {
      initializeJitsi();
    };
    script.onerror = () => {
      toast.error("Failed to load Jitsi Meet. Please try again.");
    };
    document.body.appendChild(script);

    return () => {
      // Cleanup
      if (jitsiApiRef.current) {
        jitsiApiRef.current.dispose();
      }
      if (script.parentNode) {
        script.parentNode.removeChild(script);
      }
    };
  }, []);

  const initializeJitsi = () => {
    if (!containerRef.current || !window.JitsiMeetExternalAPI) {
      return;
    }

    try {
      const roomName = roomId || `afya-${appointmentId}`;

      const options = {
        roomName: roomName,
        width: "100%",
        height: "100%",
        parentNode: containerRef.current,
        userInfo: {
          displayName: userName,
        },
        configOverwrite: {
          startAudioOnly: false,
          startWithAudioMuted: false,
          startWithVideoMuted: false,
          enableWelcomePage: false,
          enableClosePage: false,
          disableDeepLinking: true,
          prejoinPageEnabled: false,
          toolbarButtons: [
            "microphone",
            "camera",
            "closedcaptions",
            "desktop",
            "fullscreen",
            "fodeviceselection",
            "hangup",
            "profile",
            "chat",
            "recording",
            "livestream",
            "etherpad",
            "sharedvideo",
            "settings",
            "raisehand",
            "videoquality",
            "filmstrip",
            "invite",
            "feedback",
            "stats",
            "shortcuts",
            "tileview",
            "videobackgroundblur",
            "download",
            "help",
            "mute-everyone",
            "security",
          ],
        },
        interfaceConfigOverwrite: {
          MOBILE_APP_PROMO: false,
          SHOW_JITSI_WATERMARK: false,
          SHOW_WATERMARK_FOR_GUESTS: false,
          BRAND_WATERMARK_LINK: "https://afya.com",
          DISPLAY_WELCOME_PAGE_CONTENT: false,
          HIDE_INVITE_MORE_HEADER: false,
          INITIAL_TOOLBAR_TIMEOUT: 20000,
          TOOLBAR_TIMEOUT: 8000,
          TOOLBAR_ALWAYS_VISIBLE: false,
          DEFAULT_BACKGROUND: "#000000",
          SHOW_CHROME_EXTENSION_BANNER: false,
        },
      };

      const api = new window.JitsiMeetExternalAPI("meet.jit.si", options);
      jitsiApiRef.current = api;

      // Handle call end
      api.addEventListener("readyToClose", () => {
        if (onCallEnd) {
          onCallEnd();
        }
      });

      api.addEventListener("videoConferenceLeft", () => {
        if (onCallEnd) {
          onCallEnd();
        }
      });

      api.addEventListener("participantJoined", (participant: any) => {
        toast.info(`${participant.displayName || "User"} joined the session`);
      });

      api.addEventListener("participantLeft", (participant: any) => {
        toast.info(`${participant.displayName || "User"} left the session`);
      });

      toast.success("Video session started");
    } catch (error) {
      console.error("Error initializing Jitsi:", error);
      toast.error("Failed to start video session. Please try again.");
    }
  };

  return (
    <div
      ref={containerRef}
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
      }}
    />
  );
}
