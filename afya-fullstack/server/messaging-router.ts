import { router, protectedProcedure } from "./_core/trpc";
import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { getDb } from "./db";
import { conversations, messages, users } from "../drizzle/schema";
import { eq, and, or, desc, isNull, sql } from "drizzle-orm";

export const messagingRouter = router({
  /**
   * List all conversations for the current user (as patient or provider)
   */
  listConversations: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) return [];

    const userId = ctx.user.id;

    // Get conversations where user is either patient or provider
    const convos = await db
      .select({
        id: conversations.id,
        patientId: conversations.patientId,
        providerId: conversations.providerId,
        lastMessage: conversations.lastMessage,
        lastMessageAt: conversations.lastMessageAt,
        createdAt: conversations.createdAt,
      })
      .from(conversations)
      .where(
        or(
          eq(conversations.patientId, userId),
          eq(conversations.providerId, userId)
        )
      )
      .orderBy(desc(conversations.lastMessageAt));

    // Enrich with user info and unread count
    const enriched = await Promise.all(
      convos.map(async (convo) => {
        const otherUserId = convo.patientId === userId ? convo.providerId : convo.patientId;

        const [otherUser] = await db
          .select({ id: users.id, name: users.name, avatarUrl: users.avatarUrl, role: users.role })
          .from(users)
          .where(eq(users.id, otherUserId));

        // Count unread messages
        const [unreadResult] = await db
          .select({ count: sql<number>`COUNT(*)` })
          .from(messages)
          .where(
            and(
              eq(messages.conversationId, convo.id),
              eq(messages.receiverId, userId),
              isNull(messages.readAt)
            )
          );

        return {
          ...convo,
          otherUser: otherUser || { id: otherUserId, name: "Unknown", avatarUrl: null, role: "user" },
          unreadCount: unreadResult?.count || 0,
        };
      })
    );

    return enriched;
  }),

  /**
   * Get messages for a specific conversation
   */
  getMessages: protectedProcedure
    .input(
      z.object({
        conversationId: z.number(),
        limit: z.number().default(50),
        beforeId: z.number().optional(),
      })
    )
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) return { messages: [], hasMore: false };

      const userId = ctx.user.id;

      // Verify user is part of this conversation
      const [convo] = await db
        .select()
        .from(conversations)
        .where(eq(conversations.id, input.conversationId));

      if (!convo) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Conversation not found" });
      }

      if (convo.patientId !== userId && convo.providerId !== userId) {
        throw new TRPCError({ code: "FORBIDDEN", message: "Not part of this conversation" });
      }

      // Get messages
      let query = db
        .select()
        .from(messages)
        .where(
          input.beforeId
            ? and(
                eq(messages.conversationId, input.conversationId),
                sql`${messages.id} < ${input.beforeId}`
              )
            : eq(messages.conversationId, input.conversationId)
        )
        .orderBy(desc(messages.createdAt))
        .limit(input.limit + 1);

      const msgs = await query;
      const hasMore = msgs.length > input.limit;
      const result = msgs.slice(0, input.limit).reverse();

      return { messages: result, hasMore };
    }),

  /**
   * Send a message in a conversation
   */
  sendMessage: protectedProcedure
    .input(
      z.object({
        conversationId: z.number().optional(),
        receiverId: z.number(),
        content: z.string().min(1).max(5000),
        messageType: z.enum(["text", "image", "file"]).default("text"),
        fileUrl: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });

      const userId = ctx.user.id;

      // Determine patient and provider IDs
      const [receiver] = await db
        .select({ id: users.id, role: users.role })
        .from(users)
        .where(eq(users.id, input.receiverId));

      if (!receiver) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Recipient not found" });
      }

      // Determine who is patient and who is provider
      let patientId: number;
      let providerId: number;

      if (ctx.user.role === "psychiatrist") {
        providerId = userId;
        patientId = input.receiverId;
      } else if (receiver.role === "psychiatrist") {
        providerId = input.receiverId;
        patientId = userId;
      } else {
        // Fallback: sender is patient, receiver is provider
        patientId = userId;
        providerId = input.receiverId;
      }

      let conversationId = input.conversationId;

      // Find or create conversation
      if (!conversationId) {
        const [existing] = await db
          .select()
          .from(conversations)
          .where(
            and(
              eq(conversations.patientId, patientId),
              eq(conversations.providerId, providerId)
            )
          );

        if (existing) {
          conversationId = existing.id;
        } else {
          const [inserted] = await db.insert(conversations).values({
            patientId,
            providerId,
            lastMessage: input.content.substring(0, 100),
            lastMessageAt: new Date(),
          });
          conversationId = inserted.insertId;
        }
      } else {
        // Verify user is part of this conversation
        const [convo] = await db
          .select()
          .from(conversations)
          .where(eq(conversations.id, conversationId));

        if (!convo) throw new TRPCError({ code: "NOT_FOUND", message: "Conversation not found" });
        if (convo.patientId !== userId && convo.providerId !== userId) {
          throw new TRPCError({ code: "FORBIDDEN", message: "Not part of this conversation" });
        }
      }

      // Insert message
      const [inserted] = await db.insert(messages).values({
        conversationId,
        senderId: userId,
        receiverId: input.receiverId,
        content: input.content,
        messageType: input.messageType,
        fileUrl: input.fileUrl,
      });

      // Update conversation last message
      await db
        .update(conversations)
        .set({
          lastMessage: input.content.substring(0, 100),
          lastMessageAt: new Date(),
        })
        .where(eq(conversations.id, conversationId));

      return {
        success: true,
        messageId: inserted.insertId,
        conversationId,
      };
    }),

  /**
   * Mark messages as read in a conversation
   */
  markAsRead: protectedProcedure
    .input(z.object({ conversationId: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) return { success: false };

      const userId = ctx.user.id;

      await db
        .update(messages)
        .set({ readAt: new Date() })
        .where(
          and(
            eq(messages.conversationId, input.conversationId),
            eq(messages.receiverId, userId),
            isNull(messages.readAt)
          )
        );

      return { success: true };
    }),

  /**
   * Get or create a conversation with a specific user
   */
  getOrCreateConversation: protectedProcedure
    .input(z.object({ otherUserId: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });

      const userId = ctx.user.id;

      const [otherUser] = await db
        .select({ id: users.id, role: users.role, name: users.name })
        .from(users)
        .where(eq(users.id, input.otherUserId));

      if (!otherUser) {
        throw new TRPCError({ code: "NOT_FOUND", message: "User not found" });
      }

      // Determine patient/provider
      let patientId: number;
      let providerId: number;

      if (ctx.user.role === "psychiatrist") {
        providerId = userId;
        patientId = input.otherUserId;
      } else if (otherUser.role === "psychiatrist") {
        providerId = input.otherUserId;
        patientId = userId;
      } else {
        patientId = userId;
        providerId = input.otherUserId;
      }

      // Find existing
      const [existing] = await db
        .select()
        .from(conversations)
        .where(
          and(
            eq(conversations.patientId, patientId),
            eq(conversations.providerId, providerId)
          )
        );

      if (existing) return { conversationId: existing.id, isNew: false };

      // Create new
      const [inserted] = await db.insert(conversations).values({
        patientId,
        providerId,
        lastMessageAt: new Date(),
      });

      return { conversationId: inserted.insertId, isNew: true };
    }),

  /**
   * Get total unread message count for the current user
   */
  unreadCount: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) return { count: 0 };

    const [result] = await db
      .select({ count: sql<number>`COUNT(*)` })
      .from(messages)
      .where(
        and(
          eq(messages.receiverId, ctx.user.id),
          isNull(messages.readAt)
        )
      );

    return { count: result?.count || 0 };
  }),
});
