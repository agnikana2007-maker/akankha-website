import Marketplace from "@/components/Marketplace";

export default function Crafts({ searchParams }: { searchParams: Record<string, string | undefined> }) {
  return (
    <Marketplace
      kind="CRAFT"
      title="Explore Indian Crafts"
      intro="Handicrafts and handloom from verified artisans and weaving communities, available for direct enquiry."
      notesHint="Which products, quantities, workshop visit dates"
      searchParams={searchParams}
    />
  );
}
