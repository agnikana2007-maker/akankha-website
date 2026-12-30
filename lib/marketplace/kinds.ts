export const VENDOR_TYPES = ["ARTISAN", "HANDLOOM", "DESIGNER", "GUIDE", "PHOTOGRAPHER", "EXPERIENCE", "TRANSPORT", "HOMESTAY"] as const;
export type VendorTypeName = (typeof VENDOR_TYPES)[number];

export const LISTING_KINDS = ["CRAFT", "CLOTHING", "GUIDE", "PHOTOGRAPHY", "EXPERIENCE", "TRANSPORT", "STAY"] as const;
export type ListingKindName = (typeof LISTING_KINDS)[number];

export const KIND_BY_VENDOR_TYPE: Record<VendorTypeName, ListingKindName> = {
  ARTISAN: "CRAFT",
  HANDLOOM: "CRAFT",
  DESIGNER: "CLOTHING",
  GUIDE: "GUIDE",
  PHOTOGRAPHER: "PHOTOGRAPHY",
  EXPERIENCE: "EXPERIENCE",
  TRANSPORT: "TRANSPORT",
  HOMESTAY: "STAY",
};

export const KIND_LABEL: Record<ListingKindName, string> = {
  CRAFT: "Crafts",
  CLOTHING: "Traditional clothing",
  GUIDE: "Tour guides",
  PHOTOGRAPHY: "Photography",
  EXPERIENCE: "Cultural experiences",
  TRANSPORT: "Local transport",
  STAY: "Homestays",
};

export const VENDOR_TYPE_LABEL: Record<VendorTypeName, string> = {
  ARTISAN: "Artisan",
  HANDLOOM: "Handloom manufacturer",
  DESIGNER: "Clothing designer or tailor",
  GUIDE: "Tour guide",
  PHOTOGRAPHER: "Photographer",
  EXPERIENCE: "Cultural experience organiser",
  TRANSPORT: "Local transport provider",
  HOMESTAY: "Homestay owner",
};

// Transparent commission: deducted from the vendor's sale price, never added on top for the customer.
export function commissionSplit(priceMinor: number, pct: number) {
  const commissionMinor = Math.round((priceMinor * pct) / 100);
  return { commissionMinor, vendorMinor: priceMinor - commissionMinor };
}
