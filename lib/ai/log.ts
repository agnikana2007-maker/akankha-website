import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export async function logAction(a: {
  userId?: string;
  agent: string;
  action: string;
  input?: unknown;
  output?: unknown;
  error?: string;
}) {
  try {
    await prisma.aiActionLog.create({
      data: {
        userId: a.userId,
        agent: a.agent,
        action: a.action,
        input: (a.input ?? undefined) as Prisma.InputJsonValue | undefined,
        output: (a.output ?? undefined) as Prisma.InputJsonValue | undefined,
        error: a.error,
      },
    });
  } catch (e) {
    console.error("AI action log failed", e);
  }
}
