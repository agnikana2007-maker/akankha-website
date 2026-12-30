"use server";
import { redirect } from "next/navigation";
import { z } from "zod";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { notify } from "@/lib/notifications";

const schema = z.object({
  listingId: z.string().min(1),
  notes: z.string().trim().max(1000).optional(),
  consent: z.literal("on"),
});

// Records an enquiry only. No payment is taken. The customer's name and email are shared with the vendor only because they ticked the consent box.
export async function enquireListing(fd: FormData) {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  const p = schema.safeParse(Object.fromEntries(fd));
  if (!p.success) return;

  const listing = await prisma.listing.findFirst({
    where: { id: p.data.listingId, active: true, reviewStatus: "APPROVED", vendor: { status: "APPROVED" } },
    include: { vendor: true },
  });
  if (!listing) return;

  await prisma.booking.create({
    data: {
      userId: session.user.id,
      kind: listing.kind,
      provider: "VENDOR",
      status: "ENQUIRY",
      amountMinor: listing.priceMinor,
      currency: listing.currency,
      listingId: listing.id,
      notes: p.data.notes || null,
      sharedWithVendorAt: new Date(),
    },
  });
  await notify(listing.vendor.userId, "ENQUIRY", "New customer enquiry", `A customer enquired about "${listing.title}".`);
  redirect("/bookings");
}
