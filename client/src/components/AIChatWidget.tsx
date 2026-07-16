import { useState, useRef, useEffect, useCallback } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { MessageCircle, X, Send, Loader2, Bot, User, Minimize2, Mic, MicOff, Volume2 } from "lucide-react";
import { useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { ChatboxBookingFlow } from "./ChatboxBookingFlow";

interface Message {
  role: "user" | "assistant";
  content: string;
}

// Web Speech API types (cross-browser)
type SpeechRecognitionCtor = new () => SpeechRecognitionInstance;
interface SpeechRecognitionInstance extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start(): void;
  stop(): void;
  onresult: ((event: SpeechRecognitionResultEvent) => void) | null;
  onerror: ((event: SpeechRecognitionErrEvent) => void) | null;
  onend: (() => void) | null;
}
interface SpeechRecognitionResultEvent extends Event {
  results: SpeechRecognitionResultListCustom;
}
interface SpeechRecognitionResultListCustom {
  readonly length: number;
  [index: number]: SpeechRecognitionResultCustom;
}
interface SpeechRecognitionResultCustom {
  readonly isFinal: boolean;
  [index: number]: SpeechRecognitionAlternativeCustom;
}
interface SpeechRecognitionAlternativeCustom {
  readonly transcript: string;
  readonly confidence: number;
}
interface SpeechRecognitionErrEvent extends Event {
  readonly error: string;
}

const WELCOME_MESSAGE: Message = {
  role: "assistant",
  content: "Hi! I'm **Aunt Maya** 👋\n\nI'm your personal health care assistant. I can help you:\n• **Find the right provider** — psychiatrists, therapists, nurses, clinical officers, CNAs, PTs & OTs\n• **Book a session** for just **KES 3,500** — available 24/7\n• **Navigate payments** — M-Pesa, card, bank transfer, or insurance\n• **Answer health questions** about conditions, treatments & services\n• **Complete your intake form** before your first session\n\nYou can **type or use the microphone** 🎤 to speak to me.\n\nHow can I help you today?",
};

const quickPrompts = [
  "Find me a therapist",
  "Book for KES 3,500",
  "What insurances do you accept?",
  "I need help with anxiety",
  "How does telehealth work?",
  "Complete my intake form",
];

export default function AIChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [messages, setMessages] = useState<Message[]>([WELCOME_MESSAGE]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [voiceSupported, setVoiceSupported] = useState(false);
  const [showBookingFlow, setShowBookingFlow] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const [location, navigate] = useLocation();

  // Check voice support on mount
  useEffect(() => {
    const SpeechRecognitionAPI = (window as unknown as { SpeechRecognition?: SpeechRecognitionCtor; webkitSpeechRecognition?: SpeechRecognitionCtor }).SpeechRecognition
      || (window as unknown as { webkitSpeechRecognition?: SpeechRecognitionCtor }).webkitSpeechRecognition;
    setVoiceSupported(!!SpeechRecognitionAPI);
  }, []);

  const chatMutation = trpc.ai.chat.useMutation({
    onSuccess: (data) => {
      const assistantMsg: Message = { role: "assistant", content: data.reply };
      setMessages((prev) => [...prev, assistantMsg]);
      setIsLoading(false);
      if (!isOpen || isMinimized) {
        setUnreadCount((c) => c + 1);
      }
      if (data.navigateTo) {
        setTimeout(() => navigate(data.navigateTo!), 800);
      }
    },
    onError: () => {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "Sorry, I'm having trouble responding right now. Please try again in a moment." },
      ]);
      setIsLoading(false);
    },
  });

  useEffect(() => {
    if (isOpen) {
      setUnreadCount(0);
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isOpen]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = useCallback((text?: string) => {
    const messageText = (text ?? input).trim();
    if (!messageText || isLoading) return;
    
    // Check if user wants to book
    if (messageText.toLowerCase().includes("book") || messageText.toLowerCase().includes("appointment")) {
      setShowBookingFlow(true);
      const userMsg: Message = { role: "user", content: messageText };
      const assistantMsg: Message = { role: "assistant", content: "Great! Let me help you book an appointment. Please select a provider below." };
      setMessages((prev) => [...prev, userMsg, assistantMsg]);
      setInput("");
      setTranscript("");
      return;
    }
    
    const userMsg: Message = { role: "user", content: messageText };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setTranscript("");
    setIsLoading(true);
    chatMutation.mutate({
      messages: [...messages, userMsg].map((m) => ({ role: m.role, content: m.content })),
      currentPage: location,
    });
  }, [input, isLoading, messages, location, chatMutation]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const startListening = useCallback(() => {
    const SpeechRecognitionAPI = (window as unknown as { SpeechRecognition?: SpeechRecognitionCtor; webkitSpeechRecognition?: SpeechRecognitionCtor }).SpeechRecognition
      || (window as unknown as { webkitSpeechRecognition?: SpeechRecognitionCtor }).webkitSpeechRecognition;
    if (!SpeechRecognitionAPI) {
      toast.error("Voice input is not supported in your browser. Try Chrome or Edge.");
      return;
    }

    const recognition = new SpeechRecognitionAPI();
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = "en-KE"; // Kenya English

    recognition.onresult = (event: SpeechRecognitionResultEvent) => {
      let interimTranscript = "";
      let finalTranscript = "";
      for (let i = 0; i < event.results.length; i++) {
        const result = event.results[i];
        if (result.isFinal) {
          finalTranscript += result[0].transcript;
        } else {
          interimTranscript += result[0].transcript;
        }
      }
      const combined = finalTranscript || interimTranscript;
      setTranscript(combined);
      setInput(combined);
      if (finalTranscript) {
        setIsListening(false);
        setTimeout(() => sendMessage(finalTranscript.trim()), 300);
      }
    };

    recognition.onerror = (event: SpeechRecognitionErrEvent) => {
      setIsListening(false);
      if (event.error === "not-allowed") {
        toast.error("Microphone access denied. Please allow microphone permissions.");
      } else if (event.error !== "no-speech") {
        toast.error("Voice recognition error. Please try again.");
      }
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;
    recognition.start();
    setIsListening(true);
    setTranscript("");
  }, [sendMessage]);

  const stopListening = useCallback(() => {
    recognitionRef.current?.stop();
    setIsListening(false);
  }, []);

  const toggleVoice = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3">
      {/* Chat window */}
      {isOpen && !isMinimized && (
        <div className="w-[380px] max-w-[calc(100vw-2rem)] bg-card border border-border rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-bottom-4 duration-200">
          {/* Header */}
          <div className="bg-primary px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
                <Bot className="w-4 h-4 text-white" />
              </div>
              <div>
                <p className="text-white font-semibold text-sm">AFYA AI</p>
                <div className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 bg-emerald-300 rounded-full animate-pulse" />
                  <p className="text-white/70 text-xs">Online 24/7 · Voice enabled</p>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setIsMinimized(true)}
                className="w-7 h-7 rounded-full hover:bg-white/10 flex items-center justify-center transition-colors"
              >
                <Minimize2 className="w-3.5 h-3.5 text-white" />
              </button>
              <button
                onClick={() => setIsOpen(false)}
                className="w-7 h-7 rounded-full hover:bg-white/10 flex items-center justify-center transition-colors"
              >
                <X className="w-3.5 h-3.5 text-white" />
              </button>
            </div>
          </div>

          {/* Voice listening indicator */}
          {isListening && (
            <div className="bg-red-50 border-b border-red-100 px-4 py-2 flex items-center gap-2">
              <div className="flex gap-0.5 items-center">
                {[0, 1, 2, 3, 4].map((i) => (
                  <span
                    key={i}
                    className="w-1 bg-red-500 rounded-full animate-pulse"
                    style={{
                      height: `${8 + Math.random() * 12}px`,
                      animationDelay: `${i * 100}ms`,
                    }}
                  />
                ))}
              </div>
              <span className="text-xs text-red-600 font-medium">Listening... speak now</span>
              {transcript && (
                <span className="text-xs text-muted-foreground italic ml-1 truncate flex-1">"{transcript}"</span>
              )}
            </div>
          )}

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 max-h-[360px] min-h-[200px]">
            {messages.map((msg, i) => (
              <div
                key={i}
                className={cn("flex gap-2 items-end", msg.role === "user" ? "flex-row-reverse" : "flex-row")}
              >
                {msg.role === "assistant" && (
                  <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <Bot className="w-3.5 h-3.5 text-primary" />
                  </div>
                )}
                {msg.role === "user" && (
                  <div className="w-6 h-6 rounded-full bg-muted flex items-center justify-center flex-shrink-0">
                    <User className="w-3.5 h-3.5 text-muted-foreground" />
                  </div>
                )}
                <div
                  className={cn(
                    "max-w-[82%] px-3 py-2 rounded-2xl text-sm leading-relaxed",
                    msg.role === "user"
                      ? "bg-primary text-white rounded-br-sm"
                      : "bg-muted text-foreground rounded-bl-sm"
                  )}
                >
                  {msg.content.split("\n").map((line, j) => (
                    <span key={j}>
                      {line.split(/(\*\*.*?\*\*)/).map((part, k) =>
                        part.startsWith("**") && part.endsWith("**") ? (
                          <strong key={k}>{part.slice(2, -2)}</strong>
                        ) : (
                          part
                        )
                      )}
                      {j < msg.content.split("\n").length - 1 && <br />}
                    </span>
                  ))}
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex gap-2 items-end">
                <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <Bot className="w-3.5 h-3.5 text-primary" />
                </div>
                <div className="bg-muted px-3 py-2 rounded-2xl rounded-bl-sm">
                  <div className="flex gap-1 items-center h-4">
                    <span className="w-1.5 h-1.5 bg-muted-foreground rounded-full animate-bounce [animation-delay:0ms]" />
                    <span className="w-1.5 h-1.5 bg-muted-foreground rounded-full animate-bounce [animation-delay:150ms]" />
                    <span className="w-1.5 h-1.5 bg-muted-foreground rounded-full animate-bounce [animation-delay:300ms]" />
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Booking Flow */}
          {showBookingFlow && (
            <div className="px-4 py-3 border-t border-border">
              <ChatboxBookingFlow
                onBookingComplete={() => {
                  setShowBookingFlow(false);
                  const confirmMsg: Message = { role: "assistant", content: "Your appointment has been booked! You'll receive a confirmation email shortly. You can join the video session from your dashboard." };
                  setMessages((prev) => [...prev, confirmMsg]);
                }}
                onCancel={() => setShowBookingFlow(false)}
              />
            </div>
          )}

          {/* Quick prompts (only when few messages) */}
          {messages.length <= 2 && !showBookingFlow && (
            <div className="px-4 pb-2 flex flex-wrap gap-1.5">
              {quickPrompts.map((prompt) => (
                <button
                  key={prompt}
                  onClick={() => sendMessage(prompt)}
                  className="text-xs bg-primary/10 text-primary px-2.5 py-1 rounded-full hover:bg-primary/20 transition-colors"
                >
                  {prompt}
                </button>
              ))}
            </div>
          )}

          {/* Input */}
          <div className="p-3 border-t border-border flex gap-2 items-center">
            {voiceSupported && (
              <button
                onClick={toggleVoice}
                className={cn(
                  "w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 transition-all",
                  isListening
                    ? "bg-red-500 text-white animate-pulse shadow-lg shadow-red-200"
                    : "bg-muted text-muted-foreground hover:bg-primary/10 hover:text-primary"
                )}
                title={isListening ? "Stop listening" : "Click to speak"}
              >
                {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              </button>
            )}
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={isListening ? "Listening..." : "Ask me anything or use 🎤"}
              className="flex-1 text-sm bg-muted rounded-xl px-3 py-2 outline-none focus:ring-2 focus:ring-primary/30 text-foreground placeholder:text-muted-foreground"
              disabled={isLoading || isListening}
            />
            <Button
              size="sm"
              onClick={() => sendMessage()}
              disabled={!input.trim() || isLoading}
              className="rounded-xl h-9 w-9 p-0 flex-shrink-0"
            >
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}
            </Button>
          </div>

          {/* Voice hint */}
          {voiceSupported && !isListening && messages.length <= 1 && (
            <p className="text-center text-xs text-muted-foreground pb-2 px-4">
              <Volume2 className="w-3 h-3 inline mr-1" />
              Tap the mic to speak — supports English (Kenya)
            </p>
          )}
        </div>
      )}

      {/* Minimized bar */}
      {isOpen && isMinimized && (
        <div
          className="bg-primary text-white px-4 py-2.5 rounded-2xl shadow-lg flex items-center gap-3 cursor-pointer hover:bg-primary/90 transition-colors animate-in slide-in-from-bottom-2"
          onClick={() => setIsMinimized(false)}
        >
          <Bot className="w-4 h-4" />
          <span className="text-sm font-medium">AFYA AI</span>
          {unreadCount > 0 && (
            <span className="bg-white text-primary text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center">
              {unreadCount}
            </span>
          )}
        </div>
      )}

      {/* FAB button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="w-14 h-14 bg-primary hover:bg-primary/90 text-white rounded-full shadow-lg flex items-center justify-center transition-all hover:scale-105 active:scale-95 relative group"
          aria-label="Open AI Chat"
        >
          <MessageCircle className="w-6 h-6" />
          {/* Voice pulse ring */}
          <span className="absolute inset-0 rounded-full border-2 border-primary/40 animate-ping opacity-75 group-hover:opacity-0" />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center">
              {unreadCount}
            </span>
          )}
        </button>
      )}
    </div>
  );
}
