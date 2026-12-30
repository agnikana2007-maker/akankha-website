import { prisma } from "@/lib/prisma";
import { assertApproved } from "@/lib/approval";

export async function createEnquiry(a: { userId: string; kind: string; provider: string; amountMinor: number; currency: string }) {
  return prisma.booking.create({
    data: { userId: a.userId, kind: a.kind, provider: a.provider, amountMinor: a.amountMinor, currency: a.currency, status: "ENQUIRY" },
  });
}

async function ownBooking(userId: string, id: string) {
  const b = await prisma.booking.findFirst({ where: { id, userId } });
  if (!b) throw new Error("Booking not found.");
  return b;
}

export async function approveBooking(userId: string, id: string) {
  await ownBooking(userId, id);
  return prisma.booking.update({ where: { id }, data: { userApprovedAt: new Date() } });
}

// Real confirmation needs explicit approval and a live provider. Demo enquiries can never be confirmed.
export async function confirmBooking(userId: string, id: string) {
  const b = await ownBooking(userId, id);
  assertApproved(b, "confirming this booking");
  if (b.provider === "DEMO") throw new Error("Demo offers cannot be confirmed. A live provider is required.");
  throw new Error("No live provider adapter is configured for this booking.");
}

export async function cancelBooking(userId: string, id: string) {
  const b = await ownBooking(userId, id);
  if (b.status !== "ENQUIRY" && b.status !== "DRAFT") {
    throw new Error("This booking has progressed beyond an enquiry. Contact support to cancel or request a refund.");
  }
  return prisma.booking.update({ where: { id }, data: { status: "CANCELLED" } });
}
