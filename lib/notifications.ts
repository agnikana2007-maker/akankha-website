import { prisma } from "@/lib/prisma";

// In-app notifications. Email delivery needs an SMTP provider (EMAIL_SMTP_URL) and a mailer package; add it as a sender here later.
export async function notify(userId: string, type: string, title: string, body: string) {
  await prisma.notification.create({ data: { userId, type, title, body } });
}

export async function notifyAdmins(type: string, title: string, body: string) {
  const admins = await prisma.user.findMany({ where: { role: "ADMIN" }, select: { id: true } });
  if (admins.length === 0) return;
  await prisma.notification.createMany({ data: admins.map((a) => ({ userId: a.id, type, title, body })) });
}
