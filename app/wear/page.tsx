import Marketplace from "@/components/Marketplace";

export default function Wear({ searchParams }: { searchParams: Record<string, string | undefined> }) {
  return (
    <Marketplace
      kind="CLOTHING"
      title="Wear the Culture"
      intro="Traditional clothing from verified designers, weavers and tailors, ready-made or custom made."
      notesHint="Garment, occasion, fabric and embroidery preferences, measurements"
      searchParams={searchParams}
    />
  );
}
