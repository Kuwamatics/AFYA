import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import { COOKIE_NAME } from "../shared/const";
import type { TrpcContext } from "./_core/context";

// ── Helpers ────────────────────────────────────────────────────────────────

type CookieCall = { name: string; options: Record<string, unknown> };

function makeCtx(role: "user" | "admin" | "psychiatrist" = "user"): {
  ctx: TrpcContext;
  clearedCookies: CookieCall[];
} {
  const clearedCookies: CookieCall[] = [];
  const ctx: TrpcContext = {
    user: {
      id: role === "admin" ? 1 : role === "psychiatrist" ? 2 : 3,
      openId: `${role}-open-id`,
      email: `${role}@afya.test`,
      name: `Test ${role.charAt(0).toUpperCase() + role.slice(1)}`,
      loginMethod: "manus",
      role,
      createdAt: new Date(),
      updatedAt: new Date(),
      lastSignedIn: new Date(),
    },
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: {
      clearCookie: (name: string, options: Record<string, unknown>) => {
        clearedCookies.push({ name, options });
      },
    } as TrpcContext["res"],
  };
  return { ctx, clearedCookies };
}

function makeGuestCtx(): { ctx: TrpcContext } {
  return {
    ctx: {
      user: null,
      req: { protocol: "https", headers: {} } as TrpcContext["req"],
      res: {} as TrpcContext["res"],
    },
  };
}

// ── Auth ───────────────────────────────────────────────────────────────────

describe("auth", () => {
  it("me returns null for unauthenticated users", async () => {
    const { ctx } = makeGuestCtx();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.auth.me();
    expect(result).toBeNull();
  });

  it("me returns user object for authenticated users", async () => {
    const { ctx } = makeCtx("user");
    const caller = appRouter.createCaller(ctx);
    const result = await caller.auth.me();
    expect(result).not.toBeNull();
    expect(result?.role).toBe("user");
    expect(result?.email).toBe("user@afya.test");
  });

  it("logout clears session cookie", async () => {
    const { ctx, clearedCookies } = makeCtx("user");
    const caller = appRouter.createCaller(ctx);
    const result = await caller.auth.logout();
    expect(result.success).toBe(true);
    expect(clearedCookies).toHaveLength(1);
    expect(clearedCookies[0]?.name).toBe(COOKIE_NAME);
    expect(clearedCookies[0]?.options).toMatchObject({ maxAge: -1, httpOnly: true });
  });
});

// ── Admin Access Control ────────────────────────────────────────────────────

describe("admin access control", () => {
  it("admin.stats throws FORBIDDEN for non-admin users", async () => {
    const { ctx } = makeCtx("user");
    const caller = appRouter.createCaller(ctx);
    await expect(caller.admin.stats()).rejects.toThrow("Admin access required");
  });

  it("admin.stats throws FORBIDDEN for psychiatrist role", async () => {
    const { ctx } = makeCtx("psychiatrist");
    const caller = appRouter.createCaller(ctx);
    await expect(caller.admin.stats()).rejects.toThrow("Admin access required");
  });

  it("admin.allUsers throws FORBIDDEN for regular users", async () => {
    const { ctx } = makeCtx("user");
    const caller = appRouter.createCaller(ctx);
    await expect(caller.admin.allUsers()).rejects.toThrow("Admin access required");
  });
});

// ── Psychiatrist Access Control ─────────────────────────────────────────────

describe("psychiatrist access control", () => {
  it("psychiatrist.myAppointments throws FORBIDDEN for regular users", async () => {
    const { ctx } = makeCtx("user");
    const caller = appRouter.createCaller(ctx);
    await expect(caller.psychiatrist.myAppointments()).rejects.toThrow();
  });

  it("psychiatrist.myProfile throws FORBIDDEN for regular users", async () => {
    const { ctx } = makeCtx("user");
    const caller = appRouter.createCaller(ctx);
    await expect(caller.psychiatrist.myProfile()).rejects.toThrow();
  });
});

// ── Protected Procedures ────────────────────────────────────────────────────

describe("protected procedures", () => {
  it("appointment.book throws UNAUTHORIZED for guests", async () => {
    const { ctx } = makeGuestCtx();
    const caller = appRouter.createCaller(ctx);
    await expect(
      caller.appointment.book({
        psychiatristId: 1,
        scheduledAt: new Date().toISOString(),
        type: "video",
      })
    ).rejects.toThrow();
  });

  it("payment.initiate throws UNAUTHORIZED for guests", async () => {
    const { ctx } = makeGuestCtx();
    const caller = appRouter.createCaller(ctx);
    await expect(
      caller.payment.initiate({
        appointmentId: 1,
        method: "mpesa",
        mpesaPhone: "0712345678",
      })
    ).rejects.toThrow();
  });

  it("review.submit throws UNAUTHORIZED for guests", async () => {
    const { ctx } = makeGuestCtx();
    const caller = appRouter.createCaller(ctx);
    await expect(
      caller.review.submit({
        appointmentId: 1,
        psychiatristId: 1,
        rating: 5,
        comment: "Great session!",
      })
    ).rejects.toThrow();
  });

  it("aiMatch.match throws UNAUTHORIZED for guests", async () => {
    const { ctx } = makeGuestCtx();
    const caller = appRouter.createCaller(ctx);
    await expect(
      caller.aiMatch.match({ symptoms: "I feel anxious and depressed all the time" })
    ).rejects.toThrow();
  });
});

// ── Public Procedures ────────────────────────────────────────────────────────

describe("public procedures", () => {
  it("specializations.list returns an array", async () => {
    const { ctx } = makeGuestCtx();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.specializations.list();
    expect(Array.isArray(result)).toBe(true);
  });

  it("psychiatrist.list returns an array", async () => {
    const { ctx } = makeGuestCtx();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.psychiatrist.list({});
    expect(Array.isArray(result)).toBe(true);
  });
});

// ── Input Validation ─────────────────────────────────────────────────────────

describe("input validation", () => {
  it("review.submit rejects rating below 1", async () => {
    const { ctx } = makeCtx("user");
    const caller = appRouter.createCaller(ctx);
    await expect(
      caller.review.submit({
        appointmentId: 1,
        psychiatristId: 1,
        rating: 0, // invalid
        comment: "Bad",
      })
    ).rejects.toThrow();
  });

  it("review.submit rejects rating above 5", async () => {
    const { ctx } = makeCtx("user");
    const caller = appRouter.createCaller(ctx);
    await expect(
      caller.review.submit({
        appointmentId: 1,
        psychiatristId: 1,
        rating: 6, // invalid
        comment: "Too good",
      })
    ).rejects.toThrow();
  });

  it("aiMatch.match rejects short symptoms", async () => {
    const { ctx } = makeCtx("user");
    const caller = appRouter.createCaller(ctx);
    await expect(
      caller.aiMatch.match({ symptoms: "sad" }) // too short (< 10 chars)
    ).rejects.toThrow();
  });

  it("appointment.cancel rejects missing id", async () => {
    const { ctx } = makeCtx("user");
    const caller = appRouter.createCaller(ctx);
    await expect(
      caller.appointment.cancel({ id: 0 })
    ).rejects.toThrow();
  });
});
