// APC CSM Dashboard — Tier Badge
// Design: Warm Operations — tier-specific colour pills

const TIER_COLORS: Record<string, { bg: string; text: string; label: string }> = {
  T0: { bg: "bg-[oklch(0.28_0.01_250)]", text: "text-[oklch(0.65_0.01_250)]", label: "T0" },
  T1: { bg: "bg-[oklch(0.28_0.12_265)]", text: "text-[oklch(0.75_0.15_265)]", label: "T1" },
  T2: { bg: "bg-[oklch(0.28_0.10_200)]", text: "text-[oklch(0.72_0.14_200)]", label: "T2" },
  T3: { bg: "bg-[oklch(0.28_0.10_145)]", text: "text-[oklch(0.70_0.16_145)]", label: "T3" },
  T4: { bg: "bg-[oklch(0.30_0.12_75)]", text: "text-[oklch(0.80_0.16_75)]", label: "T4" },
  T5: { bg: "bg-[oklch(0.30_0.12_25)]", text: "text-[oklch(0.80_0.16_25)]", label: "T5" },
};

interface Props {
  tierId: string | null;
  tierName?: string | null;
  size?: "sm" | "md";
}

export function TierBadge({ tierId, tierName, size = "md" }: Props) {
  const key = tierId || "T0";
  const config = TIER_COLORS[key] || TIER_COLORS.T0;
  const label = tierId || "—";
  const sizeClass = size === "sm" ? "text-[10px] px-1.5 py-0.5" : "text-xs px-2 py-0.5";

  return (
    <span
      className={`inline-flex items-center rounded font-display font-semibold tracking-wide ${sizeClass} ${config.bg} ${config.text}`}
      title={tierName || tierId || "Unknown tier"}
    >
      {label}
    </span>
  );
}
