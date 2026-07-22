import type { CreateExpressContextOptions } from "@trpc/server/adapters/express";
import type { User } from "../../drizzle/schema";
import { sdk } from "./sdk";

export type TrpcContext = {
  req: CreateExpressContextOptions["req"];
  res: CreateExpressContextOptions["res"];
  user: User | null;
  adminSession?: { username: string; userId?: number } | null;
};

export async function createContext(
  opts: CreateExpressContextOptions
): Promise<TrpcContext> {
  let user: User | null = null;
  let adminSession: { username: string; userId?: number } | null = null;

  try {
    user = await sdk.authenticateRequest(opts.req);
  } catch (error) {
    // Authentication is optional for public procedures.
    user = null;
  }

  // Check for admin session in headers (passed from frontend localStorage)
  const adminSessionHeader = opts.req.headers["x-admin-session"];
  if (adminSessionHeader && typeof adminSessionHeader === "string") {
    try {
      adminSession = JSON.parse(adminSessionHeader);
    } catch (error) {
      adminSession = null;
    }
  }

  return {
    req: opts.req,
    res: opts.res,
    user,
    adminSession,
  };
}
