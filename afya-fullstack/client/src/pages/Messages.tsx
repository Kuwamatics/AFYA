import { useState, useEffect, useRef } from "react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import Navbar from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { toast } from "sonner";
import {
  Send,
  MessageSquare,
  ArrowLeft,
  Check,
  CheckCheck,
  Loader2,
  Search,
} from "lucide-react";
import { useSearch } from "wouter";

export default function Messages() {
  const { isAuthenticated, user } = useAuth();
  const utils = trpc.useUtils();
  const [selectedConvoId, setSelectedConvoId] = useState<number | null>(null);
  const [messageText, setMessageText] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [isMobileConvoOpen, setIsMobileConvoOpen] = useState(false);
  const searchStr = useSearch();
  const startWithParam = new URLSearchParams(searchStr).get("startWith");
  const [startWithHandled, setStartWithHandled] = useState(false);

  // Auto-start conversation from query param (e.g., from provider profile)
  const getOrCreateConvo = trpc.messaging.getOrCreateConversation.useMutation({
    onSuccess: (data) => {
      setSelectedConvoId(data.conversationId);
      setIsMobileConvoOpen(true);
      utils.messaging.listConversations.invalidate();
    },
  });

  useEffect(() => {
    if (startWithParam && isAuthenticated && !startWithHandled) {
      setStartWithHandled(true);
      getOrCreateConvo.mutate({ otherUserId: parseInt(startWithParam) });
    }
  }, [startWithParam, isAuthenticated, startWithHandled]);

  // Queries
  const { data: conversations, isLoading: convosLoading } =
    trpc.messaging.listConversations.useQuery(undefined, {
      enabled: isAuthenticated,
      refetchInterval: 10000, // Poll every 10s
    });

  const { data: messagesData, isLoading: msgsLoading } =
    trpc.messaging.getMessages.useQuery(
      { conversationId: selectedConvoId!, limit: 50 },
      { enabled: !!selectedConvoId, refetchInterval: 5000 }
    );

  // Mutations
  const sendMessageMutation = trpc.messaging.sendMessage.useMutation({
    onSuccess: () => {
      setMessageText("");
      utils.messaging.getMessages.invalidate({ conversationId: selectedConvoId! });
      utils.messaging.listConversations.invalidate();
    },
    onError: (e) => toast.error(e.message),
  });

  const markAsReadMutation = trpc.messaging.markAsRead.useMutation({
    onSuccess: () => {
      utils.messaging.listConversations.invalidate();
      utils.messaging.unreadCount.invalidate();
    },
  });

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messagesData?.messages]);

  // Mark as read when opening a conversation
  useEffect(() => {
    if (selectedConvoId) {
      markAsReadMutation.mutate({ conversationId: selectedConvoId });
    }
  }, [selectedConvoId]);

  const handleSend = () => {
    if (!messageText.trim() || !selectedConvoId) return;

    const convo = conversations?.find((c) => c.id === selectedConvoId);
    if (!convo) return;

    const receiverId = convo.otherUser.id;

    sendMessageMutation.mutate({
      conversationId: selectedConvoId,
      receiverId,
      content: messageText.trim(),
    });
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const selectConversation = (convoId: number) => {
    setSelectedConvoId(convoId);
    setIsMobileConvoOpen(true);
  };

  const filteredConversations = conversations?.filter((c) =>
    searchQuery
      ? c.otherUser.name?.toLowerCase().includes(searchQuery.toLowerCase())
      : true
  );

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container py-20 text-center">
          <h2 className="text-2xl font-bold mb-4">Sign In Required</h2>
          <p className="text-muted-foreground mb-4">Please sign in to access messages.</p>
          <Button asChild>
            <a href="/custom-login">Sign In</a>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="container py-4 md:py-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-9 h-9 rounded-xl gradient-hero flex items-center justify-center">
            <MessageSquare className="w-4 h-4 text-white" />
          </div>
          <h1 className="text-xl md:text-2xl font-bold text-foreground">Messages</h1>
        </div>

        <Card className="overflow-hidden border border-border shadow-sm" style={{ height: "calc(100vh - 180px)" }}>
          <div className="flex h-full">
            {/* Conversation List */}
            <div
              className={`w-full md:w-80 lg:w-96 border-r border-border flex flex-col ${
                isMobileConvoOpen ? "hidden md:flex" : "flex"
              }`}
            >
              {/* Search */}
              <div className="p-3 border-b border-border">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder="Search conversations..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-9 h-9"
                  />
                </div>
              </div>

              {/* Conversation Items */}
              <div className="flex-1 overflow-y-auto">
                {convosLoading ? (
                  <div className="flex items-center justify-center py-12">
                    <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
                  </div>
                ) : !filteredConversations?.length ? (
                  <div className="py-12 text-center px-4">
                    <MessageSquare className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
                    <p className="text-sm text-muted-foreground">No conversations yet</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Messages from your providers will appear here
                    </p>
                  </div>
                ) : (
                  filteredConversations.map((convo) => (
                    <div
                      key={convo.id}
                      onClick={() => selectConversation(convo.id)}
                      className={`flex items-center gap-3 p-3 cursor-pointer transition-colors border-b border-border/50 hover:bg-muted/50 ${
                        selectedConvoId === convo.id ? "bg-primary/5 border-l-2 border-l-primary" : ""
                      }`}
                    >
                      {/* Avatar */}
                      <div className="w-10 h-10 rounded-full gradient-hero flex items-center justify-center flex-shrink-0">
                        <span className="text-sm font-semibold text-white">
                          {convo.otherUser.name?.charAt(0)?.toUpperCase() || "?"}
                        </span>
                      </div>

                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <p className="text-sm font-medium text-foreground truncate">
                            {convo.otherUser.name || "Unknown"}
                          </p>
                          {convo.lastMessageAt && (
                            <span className="text-[10px] text-muted-foreground flex-shrink-0">
                              {formatTime(convo.lastMessageAt)}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center justify-between mt-0.5">
                          <p className="text-xs text-muted-foreground truncate">
                            {convo.lastMessage || "No messages yet"}
                          </p>
                          {convo.unreadCount > 0 && (
                            <span className="ml-2 bg-primary text-white text-[10px] font-bold rounded-full w-5 h-5 flex items-center justify-center flex-shrink-0">
                              {convo.unreadCount > 9 ? "9+" : convo.unreadCount}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Message Thread */}
            <div
              className={`flex-1 flex flex-col ${
                !isMobileConvoOpen ? "hidden md:flex" : "flex"
              }`}
            >
              {selectedConvoId ? (
                <>
                  {/* Chat Header */}
                  <div className="p-3 border-b border-border flex items-center gap-3 bg-background">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="md:hidden h-8 w-8"
                      onClick={() => setIsMobileConvoOpen(false)}
                    >
                      <ArrowLeft className="w-4 h-4" />
                    </Button>
                    <div className="w-8 h-8 rounded-full gradient-hero flex items-center justify-center">
                      <span className="text-xs font-semibold text-white">
                        {conversations
                          ?.find((c) => c.id === selectedConvoId)
                          ?.otherUser.name?.charAt(0)
                          ?.toUpperCase() || "?"}
                      </span>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-foreground">
                        {conversations?.find((c) => c.id === selectedConvoId)?.otherUser.name || "Unknown"}
                      </p>
                      <p className="text-[10px] text-muted-foreground capitalize">
                        {conversations?.find((c) => c.id === selectedConvoId)?.otherUser.role === "psychiatrist"
                          ? "Provider"
                          : "Patient"}
                      </p>
                    </div>
                  </div>

                  {/* Messages */}
                  <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-muted/20">
                    {msgsLoading ? (
                      <div className="flex items-center justify-center py-12">
                        <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
                      </div>
                    ) : !messagesData?.messages.length ? (
                      <div className="py-12 text-center">
                        <MessageSquare className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
                        <p className="text-sm text-muted-foreground">No messages yet</p>
                        <p className="text-xs text-muted-foreground mt-1">Send a message to start the conversation</p>
                      </div>
                    ) : (
                      messagesData.messages.map((msg) => {
                        const isMine = msg.senderId === user?.id;
                        return (
                          <div
                            key={msg.id}
                            className={`flex ${isMine ? "justify-end" : "justify-start"}`}
                          >
                            <div
                              className={`max-w-[75%] rounded-2xl px-4 py-2.5 ${
                                isMine
                                  ? "bg-primary text-primary-foreground rounded-br-md"
                                  : "bg-background border border-border text-foreground rounded-bl-md"
                              }`}
                            >
                              <p className="text-sm whitespace-pre-wrap break-words">{msg.content}</p>
                              <div className={`flex items-center gap-1 mt-1 ${isMine ? "justify-end" : "justify-start"}`}>
                                <span className={`text-[10px] ${isMine ? "text-primary-foreground/70" : "text-muted-foreground"}`}>
                                  {formatMessageTime(msg.createdAt)}
                                </span>
                                {isMine && (
                                  msg.readAt ? (
                                    <CheckCheck className="w-3 h-3 text-primary-foreground/70" />
                                  ) : (
                                    <Check className="w-3 h-3 text-primary-foreground/70" />
                                  )
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })
                    )}
                    <div ref={messagesEndRef} />
                  </div>

                  {/* Message Input */}
                  <div className="p-3 border-t border-border bg-background">
                    <div className="flex items-center gap-2">
                      <Input
                        placeholder="Type a message..."
                        value={messageText}
                        onChange={(e) => setMessageText(e.target.value)}
                        onKeyDown={handleKeyDown}
                        className="flex-1"
                        disabled={sendMessageMutation.isPending}
                      />
                      <Button
                        size="icon"
                        onClick={handleSend}
                        disabled={!messageText.trim() || sendMessageMutation.isPending}
                        className="h-9 w-9"
                      >
                        {sendMessageMutation.isPending ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Send className="w-4 h-4" />
                        )}
                      </Button>
                    </div>
                  </div>
                </>
              ) : (
                <div className="flex-1 flex items-center justify-center">
                  <div className="text-center">
                    <MessageSquare className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-foreground mb-1">Select a conversation</h3>
                    <p className="text-sm text-muted-foreground">
                      Choose a conversation from the list to start messaging
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}

// ─── Helpers ──────────────────────────────────────────────────────────────────
function formatTime(date: Date | string | null): string {
  if (!date) return "";
  const d = new Date(date);
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays === 0) {
    return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  } else if (diffDays === 1) {
    return "Yesterday";
  } else if (diffDays < 7) {
    return d.toLocaleDateString([], { weekday: "short" });
  } else {
    return d.toLocaleDateString([], { month: "short", day: "numeric" });
  }
}

function formatMessageTime(date: Date | string | null): string {
  if (!date) return "";
  const d = new Date(date);
  return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}
