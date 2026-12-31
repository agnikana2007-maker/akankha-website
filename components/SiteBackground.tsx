"use client";

import { CloudShader } from "@/components/ui/cloud-shader";

export default function SiteBackground() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10">
      <CloudShader
        className="h-full min-h-0 w-full"
        speed={0.6}
        skyTopColor="#6fa8dc"
        skyBottomColor="#cfe6f7"
      />
    </div>
  );
}
