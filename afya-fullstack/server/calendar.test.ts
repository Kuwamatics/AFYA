import { describe, it, expect } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createPsychiatristContext(): TrpcContext {
  const user: AuthenticatedUser = {
    id: 2,
    openId: "psychiatrist-user",
    email: "psychiatrist@example.com",
    name: "Dr. Test Provider",
    loginMethod: "email",
    role: "psychiatrist",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  const ctx: TrpcContext = {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
      setHeader: () => {},
      cookie: () => {},
    } as any,
  };

  return ctx;
}

// Inline formatProviderName for testing
function formatProviderName(fullName: string | null | undefined): string {
  if (!fullName) return "Provider";
  
  const parts = fullName.trim().split(/\s+/);
  if (parts.length === 0) return "Provider";
  
  const firstName = parts[0];
  const lastNameInitial = parts.length > 1 ? parts[parts.length - 1][0].toUpperCase() : "";
  
  return lastNameInitial ? `${firstName} ${lastNameInitial}.` : firstName;
}

describe("Calendar Booking Features", () => {
  it("should get availability slots for a provider", async () => {
    const caller = appRouter.createCaller({ user: null, req: {} as any, res: {} as any });
    
    // Get availability for a provider (this should return empty or existing slots)
    const slots = await caller.psychiatrist.getAvailability({ psychiatristId: 1 });
    
    expect(Array.isArray(slots)).toBe(true);
  });

  it("should format provider names correctly", () => {
    expect(formatProviderName("John Smith")).toBe("John S.");
    expect(formatProviderName("Jane Doe")).toBe("Jane D.");
    expect(formatProviderName("Alice")).toBe("Alice");
    expect(formatProviderName(null)).toBe("Provider");
    expect(formatProviderName(undefined)).toBe("Provider");
    expect(formatProviderName("")).toBe("Provider");
  });

  it("should handle single name correctly", () => {
    expect(formatProviderName("Madonna")).toBe("Madonna");
    expect(formatProviderName("Prince")).toBe("Prince");
  });

  it("should handle names with multiple parts", () => {
    expect(formatProviderName("Juan Carlos Rodriguez")).toBe("Juan R.");
    expect(formatProviderName("Mary Jane Watson Parker")).toBe("Mary P.");
  });

  it("should handle whitespace correctly", () => {
    expect(formatProviderName("  John   Smith  ")).toBe("John S.");
    expect(formatProviderName("   Alice   ")).toBe("Alice");
  });

  it("should handle names with special characters", () => {
    expect(formatProviderName("Dr. John Smith")).toBe("Dr. S.");
    expect(formatProviderName("Jean-Paul Martin")).toBe("Jean-Paul M.");
  });
});
