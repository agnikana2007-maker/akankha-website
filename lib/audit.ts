import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export async function logAudit(actorId: string | undefined, action: string, target?: string, detail?: unknown) {
  await prisma.auditLog.create({
    data: { actorId: actorId ?? null, action, target: target ?? null, detail: (detail ?? undefined) as Prisma.InputJsonValue | undefined },
  });
}
