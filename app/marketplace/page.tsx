import Marketplace from "@/components/Marketplace";

export default function MarketplacePage({ searchParams }: { searchParams: Record<string, string | undefined> }) {
  return (
    <Marketplace
      title="Local Culture Marketplace"
      intro="Verified guides, photographers, cultural experiences, local transport and homestays."
      searchParams={searchParams}
    />
  );
}
