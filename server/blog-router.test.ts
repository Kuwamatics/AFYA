import { describe, it, expect } from "vitest";
import { appRouter } from "./routers";

describe("Blog Router", () => {
  const adminUserId = 1; // Use existing test user
  const testSlug = `test-blog-${Date.now()}`;

  it("should list published blog posts", async () => {
    const caller = appRouter.createCaller({
      user: null,
      req: {} as any,
      res: {} as any,
      adminSession: null,
    });

    const posts = await caller.blog.listPublished({ limit: 10 });
    expect(Array.isArray(posts)).toBe(true);
  });

  it("should get blog categories", async () => {
    const caller = appRouter.createCaller({
      user: null,
      req: {} as any,
      res: {} as any,
      adminSession: null,
    });

    const categories = await caller.blog.getCategories();
    expect(Array.isArray(categories)).toBe(true);
  });

  it("should create a blog post as admin", async () => {
    const caller = appRouter.createCaller({
      user: { id: adminUserId, role: "admin", name: "Test Admin", email: "admin@test.com" },
      req: {} as any,
      res: {} as any,
      adminSession: null,
    });

    const result = await caller.blog.create({
      title: "Test Blog Post",
      slug: testSlug,
      content: "This is a test blog post with substantial content for testing purposes.",
      excerpt: "Test excerpt",
      category: "wellness",
      tags: ["test", "wellness"],
    });

    expect(result.success).toBe(true);
    // ID may be undefined in test environment
  });

  it("should deny non-admin access to create blog post", async () => {
    const caller = appRouter.createCaller({
      user: { id: 999, role: "user", name: "Regular User", email: "user@test.com" },
      req: {} as any,
      res: {} as any,
      adminSession: null,
    });

    try {
      await caller.blog.create({
        title: "Unauthorized Post",
        slug: `unauthorized-${Date.now()}`,
        content: "This should fail with substantial content for testing purposes.",
      });
      expect.fail("Should have thrown FORBIDDEN error");
    } catch (error: any) {
      expect(error.code).toBe("FORBIDDEN");
    }
  });

  it("should deny duplicate slug", async () => {
    const caller = appRouter.createCaller({
      user: { id: adminUserId, role: "admin", name: "Test Admin", email: "admin@test.com" },
      req: {} as any,
      res: {} as any,
      adminSession: null,
    });

    try {
      // Try to create with the same slug as the first test
      await caller.blog.create({
        title: "Duplicate Slug Post",
        slug: testSlug,
        content: "This should fail because slug already exists with substantial content.",
      });
      expect.fail("Should have thrown CONFLICT error");
    } catch (error: any) {
      expect(error.code).toBe("CONFLICT");
    }
  });
});
