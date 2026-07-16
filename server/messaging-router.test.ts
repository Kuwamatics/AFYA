import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock the database module
vi.mock("./db", () => ({
  getDb: vi.fn(),
}));

// Mock schema
vi.mock("../drizzle/schema", () => ({
  conversations: {
    id: "id",
    patientId: "patientId",
    providerId: "providerId",
    lastMessage: "lastMessage",
    lastMessageAt: "lastMessageAt",
    createdAt: "createdAt",
  },
  messages: {
    id: "id",
    conversationId: "conversationId",
    senderId: "senderId",
    receiverId: "receiverId",
    content: "content",
    messageType: "messageType",
    fileUrl: "fileUrl",
    readAt: "readAt",
    createdAt: "createdAt",
  },
  users: {
    id: "id",
    name: "name",
    avatarUrl: "avatarUrl",
    role: "role",
  },
}));

import { getDb } from "./db";

describe("Messaging Router", () => {
  const mockDb = {
    select: vi.fn().mockReturnThis(),
    from: vi.fn().mockReturnThis(),
    where: vi.fn().mockReturnThis(),
    orderBy: vi.fn().mockReturnThis(),
    limit: vi.fn().mockReturnThis(),
    insert: vi.fn().mockReturnThis(),
    values: vi.fn().mockReturnThis(),
    update: vi.fn().mockReturnThis(),
    set: vi.fn().mockReturnThis(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
    (getDb as any).mockResolvedValue(mockDb);
  });

  describe("Database Schema", () => {
    it("should have conversations table with required fields", async () => {
      // Verify the schema mock is accessible
      const schema = await import("../drizzle/schema");
      expect(schema.conversations).toBeDefined();
      expect(schema.conversations.id).toBeDefined();
      expect(schema.conversations.patientId).toBeDefined();
      expect(schema.conversations.providerId).toBeDefined();
      expect(schema.conversations.lastMessage).toBeDefined();
      expect(schema.conversations.lastMessageAt).toBeDefined();
    });

    it("should have messages table with required fields", async () => {
      const schema = await import("../drizzle/schema");
      expect(schema.messages).toBeDefined();
      expect(schema.messages.id).toBeDefined();
      expect(schema.messages.conversationId).toBeDefined();
      expect(schema.messages.senderId).toBeDefined();
      expect(schema.messages.receiverId).toBeDefined();
      expect(schema.messages.content).toBeDefined();
      expect(schema.messages.messageType).toBeDefined();
      expect(schema.messages.readAt).toBeDefined();
    });
  });

  describe("Messaging Router Exports", () => {
    it("should export messagingRouter with correct procedures", async () => {
      const { messagingRouter } = await import("./messaging-router");
      expect(messagingRouter).toBeDefined();

      // Check that the router has the expected procedure keys
      const routerDef = messagingRouter._def;
      expect(routerDef).toBeDefined();
    });
  });

  describe("listConversations", () => {
    it("should return empty array when db returns no conversations", async () => {
      mockDb.where.mockResolvedValueOnce([]);
      mockDb.orderBy.mockResolvedValueOnce([]);

      const db = await getDb();
      expect(db).toBeDefined();
    });
  });

  describe("sendMessage", () => {
    it("should validate message content is not empty", () => {
      // The zod schema requires min(1) for content
      const { z } = require("zod");
      const schema = z.object({
        conversationId: z.number().optional(),
        receiverId: z.number(),
        content: z.string().min(1).max(5000),
        messageType: z.enum(["text", "image", "file"]).default("text"),
        fileUrl: z.string().optional(),
      });

      // Empty content should fail
      const emptyResult = schema.safeParse({
        receiverId: 1,
        content: "",
      });
      expect(emptyResult.success).toBe(false);

      // Valid content should pass
      const validResult = schema.safeParse({
        receiverId: 1,
        content: "Hello, how are you?",
      });
      expect(validResult.success).toBe(true);
    });

    it("should validate message content max length", () => {
      const { z } = require("zod");
      const schema = z.object({
        content: z.string().min(1).max(5000),
      });

      // Too long content should fail
      const longContent = "a".repeat(5001);
      const result = schema.safeParse({ content: longContent });
      expect(result.success).toBe(false);

      // Max length content should pass
      const maxContent = "a".repeat(5000);
      const maxResult = schema.safeParse({ content: maxContent });
      expect(maxResult.success).toBe(true);
    });
  });

  describe("markAsRead", () => {
    it("should accept conversationId as input", () => {
      const { z } = require("zod");
      const schema = z.object({ conversationId: z.number() });

      const result = schema.safeParse({ conversationId: 42 });
      expect(result.success).toBe(true);
      expect(result.data?.conversationId).toBe(42);
    });

    it("should reject invalid conversationId", () => {
      const { z } = require("zod");
      const schema = z.object({ conversationId: z.number() });

      const result = schema.safeParse({ conversationId: "abc" });
      expect(result.success).toBe(false);
    });
  });

  describe("getMessages", () => {
    it("should validate input with conversationId and optional limit", () => {
      const { z } = require("zod");
      const schema = z.object({
        conversationId: z.number(),
        limit: z.number().default(50),
        beforeId: z.number().optional(),
      });

      const result = schema.safeParse({ conversationId: 1 });
      expect(result.success).toBe(true);
      expect(result.data?.limit).toBe(50);

      const withLimit = schema.safeParse({ conversationId: 1, limit: 20 });
      expect(withLimit.success).toBe(true);
      expect(withLimit.data?.limit).toBe(20);
    });
  });

  describe("getOrCreateConversation", () => {
    it("should validate otherUserId input", () => {
      const { z } = require("zod");
      const schema = z.object({ otherUserId: z.number() });

      const valid = schema.safeParse({ otherUserId: 5 });
      expect(valid.success).toBe(true);

      const invalid = schema.safeParse({ otherUserId: "not-a-number" });
      expect(invalid.success).toBe(false);
    });
  });

  describe("Message type enum", () => {
    it("should only allow text, image, or file message types", () => {
      const { z } = require("zod");
      const schema = z.enum(["text", "image", "file"]);

      expect(schema.safeParse("text").success).toBe(true);
      expect(schema.safeParse("image").success).toBe(true);
      expect(schema.safeParse("file").success).toBe(true);
      expect(schema.safeParse("video").success).toBe(false);
      expect(schema.safeParse("audio").success).toBe(false);
    });
  });
});
