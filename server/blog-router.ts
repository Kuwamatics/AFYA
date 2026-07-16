import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { protectedProcedure, publicProcedure, router } from "./_core/trpc";
import { getDb } from "./db";
import { blogPosts, blogComments, users } from "../drizzle/schema";
import { eq, desc, like, and } from "drizzle-orm";

export const blogRouter = router({
  // Public: list published blog posts
  listPublished: publicProcedure
    .input(
      z.object({
        category: z.string().optional(),
        search: z.string().optional(),
        limit: z.number().default(10),
        offset: z.number().default(0),
      }).optional()
    )
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");
      const filters = [eq(blogPosts.published, true)];
      
      if (input?.category) {
        filters.push(eq(blogPosts.category, input.category));
      }
      
      if (input?.search) {
        filters.push(
          like(blogPosts.title, `%${input.search}%`)
        );
      }

      const posts = await db
        .select({
          id: blogPosts.id,
          title: blogPosts.title,
          slug: blogPosts.slug,
          excerpt: blogPosts.excerpt,
          category: blogPosts.category,
          viewCount: blogPosts.viewCount,
          featuredImageUrl: blogPosts.featuredImageUrl,
          publishedAt: blogPosts.publishedAt,
          author: {
            id: users.id,
            name: users.name,
            avatarUrl: users.avatarUrl,
          },
        })
        .from(blogPosts)
        .innerJoin(users, eq(blogPosts.authorId, users.id))
        .where(and(...filters))
        .orderBy(desc(blogPosts.publishedAt))
        .limit(input?.limit ?? 10)
        .offset(input?.offset ?? 0);

      return posts;
    }),

  // Public: get single blog post by slug
  getBySlug: publicProcedure
    .input(z.object({ slug: z.string() }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");
      const post = await db
        .select({
          id: blogPosts.id,
          title: blogPosts.title,
          slug: blogPosts.slug,
          content: blogPosts.content,
          excerpt: blogPosts.excerpt,
          category: blogPosts.category,
          tags: blogPosts.tags,
          viewCount: blogPosts.viewCount,
          featuredImageUrl: blogPosts.featuredImageUrl,
          publishedAt: blogPosts.publishedAt,
          author: {
            id: users.id,
            name: users.name,
            avatarUrl: users.avatarUrl,
            bio: users.bio,
          },
        })
        .from(blogPosts)
        .innerJoin(users, eq(blogPosts.authorId, users.id))
        .where(and(eq(blogPosts.slug, input.slug), eq(blogPosts.published, true)))
        .limit(1);

      if (!post.length) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Blog post not found" });
      }

      // Increment view count
      await db
        .update(blogPosts)
        .set({ viewCount: (post[0].viewCount ?? 0) + 1 })
        .where(eq(blogPosts.id, post[0].id));

      return post[0];
    }),

  // Admin: create blog post
  create: protectedProcedure
    .input(
      z.object({
        title: z.string().min(5),
        slug: z.string().min(3),
        content: z.string().min(50),
        excerpt: z.string().optional(),
        category: z.string().optional(),
        tags: z.array(z.string()).optional(),
        featuredImageUrl: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      if (ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN", message: "Admin access required" });
      }

      const db = await getDb();
      if (!db) throw new Error("Database not available");
      
      // Check if slug already exists
      const existing = await db
        .select()
        .from(blogPosts)
        .where(eq(blogPosts.slug, input.slug))
        .limit(1);

      if (existing.length > 0) {
        throw new TRPCError({ code: "CONFLICT", message: "Slug already exists" });
      }

      const result = await db.insert(blogPosts).values({
        title: input.title,
        slug: input.slug,
        content: input.content,
        excerpt: input.excerpt,
        category: input.category,
        tags: input.tags ? JSON.stringify(input.tags) : null,
        featuredImageUrl: input.featuredImageUrl,
        authorId: ctx.user.id,
        published: false,
      });

      return { id: result.insertId, success: true };
    }),

  // Admin: publish blog post
  publish: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      if (ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN", message: "Admin access required" });
      }

      const db = await getDb();
      if (!db) throw new Error("Database not available");
      await db
        .update(blogPosts)
        .set({ published: true, publishedAt: new Date() })
        .where(eq(blogPosts.id, input.id));

      return { success: true };
    }),

  // Admin: update blog post
  update: protectedProcedure
    .input(
      z.object({
        id: z.number(),
        title: z.string().optional(),
        slug: z.string().optional(),
        content: z.string().optional(),
        excerpt: z.string().optional(),
        category: z.string().optional(),
        tags: z.array(z.string()).optional(),
        featuredImageUrl: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      if (ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN", message: "Admin access required" });
      }

      const db = await getDb();
      if (!db) throw new Error("Database not available");
      const { id, ...updateData } = input;

      await db
        .update(blogPosts)
        .set({
          ...updateData,
          tags: updateData.tags ? JSON.stringify(updateData.tags) : undefined,
        })
        .where(eq(blogPosts.id, id));

      return { success: true };
    }),

  // Admin: delete blog post
  delete: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      if (ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN", message: "Admin access required" });
      }

      const db = await getDb();
      if (!db) throw new Error("Database not available");
      await db.delete(blogPosts).where(eq(blogPosts.id, input.id));
      await db.delete(blogComments).where(eq(blogComments.postId, input.id));

      return { success: true };
    }),

  // Public: get comments for a blog post
  getComments: publicProcedure
    .input(z.object({ postId: z.number() }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");
      const comments = await db
        .select({
          id: blogComments.id,
          content: blogComments.content,
          approved: blogComments.approved,
          createdAt: blogComments.createdAt,
          user: {
            id: users.id,
            name: users.name,
            avatarUrl: users.avatarUrl,
          },
        })
        .from(blogComments)
        .innerJoin(users, eq(blogComments.userId, users.id))
        .where(and(eq(blogComments.postId, input.postId), eq(blogComments.approved, true)))
        .orderBy(desc(blogComments.createdAt));

      return comments;
    }),

  // Protected: add comment to blog post
  addComment: protectedProcedure
    .input(
      z.object({
        postId: z.number(),
        content: z.string().min(1).max(1000),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");
      
      // Verify post exists
      const post = await db
        .select()
        .from(blogPosts)
        .where(eq(blogPosts.id, input.postId))
        .limit(1);

      if (!post.length) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Blog post not found" });
      }

      const result = await db.insert(blogComments).values({
        postId: input.postId,
        userId: ctx.user.id,
        content: input.content,
        approved: false, // Comments require moderation
      });

      return { id: result.insertId, success: true };
    }),

  // Admin: approve comment
  approveComment: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      if (ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN", message: "Admin access required" });
      }

      const db = await getDb();
      if (!db) throw new Error("Database not available");
      await db
        .update(blogComments)
        .set({ approved: true })
        .where(eq(blogComments.id, input.id));

      return { success: true };
    }),

  // Admin: delete comment
  deleteComment: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      if (ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN", message: "Admin access required" });
      }

      const db = await getDb();
      if (!db) throw new Error("Database not available");
      await db.delete(blogComments).where(eq(blogComments.id, input.id));

      return { success: true };
    }),

  // Public: get blog categories
  getCategories: publicProcedure.query(async () => {
    const db = await getDb();
    if (!db) throw new Error("Database not available");
    const categories = await db
      .selectDistinct({ category: blogPosts.category })
      .from(blogPosts)
      .where(eq(blogPosts.published, true));

    return categories
      .filter((c) => c.category !== null)
      .map((c) => c.category as string);
  }),
});
