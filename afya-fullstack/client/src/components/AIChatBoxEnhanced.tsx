import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Loader2, Send, User, Sparkles } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import {
  ExtendedChatMessage,
  BaseChatMessage,
  AppointmentSchedulingContext,
} from "@shared/chatMessageTypes";
import { ChatMessageRenderer } from "./ChatMessageRenderer";

export type EnhancedAIChatBoxProps = {
  /**
   * Extended messages array supporting appointment scheduling
   */
  messages: (ExtendedChatMessage | BaseChatMessage)[];

  /**
   * Callback when user sends a message
   */
  onSendMessage: (content: string) => void;

  /**
   * Callback when user interacts with appointment scheduling
   */
  onAppointmentAction?: (
    action: string,
    data?: any,
    context?: AppointmentSchedulingContext
  ) => void;

  /**
   * Whether the AI is currently generating a response
   */
  isLoading?: boolean;

  /**
   * Placeholder text for the input field
   */
  placeholder?: string;

  /**
   * Custom className for the container
   */
  className?: string;

  /**
   * Height of the chat box (default: 600px)
   */
  height?: string | number;

  /**
   * Empty state message
   */
  emptyStateMessage?: string;

  /**
   * Suggested prompts
   */
  suggestedPrompts?: string[];

  /**
   * Current appointment scheduling context
   */
  appointmentContext?: AppointmentSchedulingContext;
};

/**
 * Enhanced AI chat box with appointment scheduling support
 * Extends AIChatBox with rich message types and appointment booking flow
 */
export function AIChatBoxEnhanced({
  messages,
  onSendMessage,
  onAppointmentAction,
  isLoading = false,
  placeholder = "Type your message...",
  className,
  height = "600px",
  emptyStateMessage = "Start a conversation",
  suggestedPrompts = [],
  appointmentContext,
}: EnhancedAIChatBoxProps) {
  const [inputValue, setInputValue] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-scroll to latest message
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = Math.min(
        textareaRef.current.scrollHeight,
        120
      ) + "px";
    }
  }, [inputValue]);

  const handleSend = () => {
    if (inputValue.trim()) {
      onSendMessage(inputValue);
      setInputValue("");
    }
  };

  const handleSuggestedPrompt = (prompt: string) => {
    onSendMessage(prompt);
  };

  const handleAppointmentAction = (actionId: string, data?: any) => {
    onAppointmentAction?.(actionId, data, appointmentContext);
  };

  return (
    <div
      className={cn(
        "flex flex-col bg-white rounded-lg border border-gray-200 shadow-sm",
        className
      )}
      style={{ height }}
    >
      {/* Messages Area */}
      <ScrollArea className="flex-1 p-4">
        <div className="space-y-4">
          {messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full py-12 text-center">
              <Sparkles className="w-12 h-12 text-gray-300 mb-3" />
              <p className="text-gray-500 font-medium">{emptyStateMessage}</p>
              {suggestedPrompts.length > 0 && (
                <div className="mt-6 space-y-2 w-full max-w-xs">
                  <p className="text-xs text-gray-400 mb-3">Suggested prompts:</p>
                  {suggestedPrompts.map((prompt, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleSuggestedPrompt(prompt)}
                      className="w-full px-3 py-2 text-sm text-left text-gray-700 bg-gray-50 hover:bg-gray-100 rounded-lg border border-gray-200 transition-colors"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <>
              {messages.map((msg, idx) => {
                const isUser =
                  (msg as BaseChatMessage).role === "user" ||
                  (msg as BaseChatMessage).role === undefined;

                return (
                  <div
                    key={idx}
                    className={cn(
                      "flex gap-3",
                      isUser ? "justify-end" : "justify-start"
                    )}
                  >
                    {!isUser && (
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center flex-shrink-0 mt-1">
                        <Sparkles className="w-4 h-4 text-white" />
                      </div>
                    )}

                    <div
                      className={cn(
                        "max-w-xs lg:max-w-md xl:max-w-lg rounded-lg p-3",
                        isUser
                          ? "bg-blue-600 text-white"
                          : "bg-gray-100 text-gray-900"
                      )}
                    >
                      <ChatMessageRenderer
                        message={msg}
                        isUser={isUser}
                        onAction={handleAppointmentAction}
                      />
                    </div>

                    {isUser && (
                      <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center flex-shrink-0 mt-1">
                        <User className="w-4 h-4 text-white" />
                      </div>
                    )}
                  </div>
                );
              })}

              {isLoading && (
                <div className="flex gap-3 justify-start">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center flex-shrink-0">
                    <Loader2 className="w-4 h-4 text-white animate-spin" />
                  </div>
                  <div className="bg-gray-100 rounded-lg p-3">
                    <div className="flex gap-1">
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" />
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-100" />
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-200" />
                    </div>
                  </div>
                </div>
              )}

              <div ref={scrollRef} />
            </>
          )}
        </div>
      </ScrollArea>

      {/* Input Area */}
      <div className="border-t border-gray-200 p-4 space-y-3">
        <div className="flex gap-2">
          <Textarea
            ref={textareaRef}
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder={placeholder}
            className="resize-none min-h-10 max-h-32"
            disabled={isLoading}
          />
          <Button
            onClick={handleSend}
            disabled={!inputValue.trim() || isLoading}
            size="icon"
            className="bg-blue-600 hover:bg-blue-700"
          >
            <Send className="w-4 h-4" />
          </Button>
        </div>
        <p className="text-xs text-gray-500">
          Press Shift+Enter for new line, Enter to send
        </p>
      </div>
    </div>
  );
}
