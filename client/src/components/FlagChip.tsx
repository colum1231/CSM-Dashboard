// APC CSM Dashboard — Flag Chip
// Design: Warm Operations — status chips for churn, ascension, stall, onboarding

type FlagType = "churn" | "ascension" | "stall" | "onboarding_intro" | "onboarding_module" | "action_required";

const FLAG_CONFIG: Record<FlagType, { label: string; bg: string; text: string; dot: string }> = {
  churn: {
    label: "Churn Risk",
    bg: "bg-[oklch(0.58_0.22_25/0.15)]",
    text: "text-[oklch(0.78_0.18_25)]",
    dot: "bg-[oklch(0.58_0.22_25)]",
  },
  ascension: {
    label: "Ascension Ready",
    bg: "bg-[oklch(0.62_0.18_145/0.15)]",
    text: "text-[oklch(0.72_0.18_145)]",
    dot: "bg-[oklch(0.62_0.18_145)]",
  },
  stall: {
    label: "Stalled",
    bg: "bg-[oklch(0.72_0.16_75/0.15)]",
    text: "text-[oklch(0.80_0.14_75)]",
    dot: "bg-[oklch(0.72_0.16_75)]",
  },
  onboarding_intro: {
    label: "No Group Intro",
    bg: "bg-[oklch(0.55_0.15_300/0.15)]",
    text: "text-[oklch(0.75_0.15_300)]",
    dot: "bg-[oklch(0.55_0.15_300)]",
  },
  onboarding_module: {
    label: "No First Module",
    bg: "bg-[oklch(0.55_0.15_300/0.15)]",
    text: "text-[oklch(0.75_0.15_300)]",
    dot: "bg-[oklch(0.55_0.15_300)]",
  },
  action_required: {
    label: "Action Required",
    bg: "bg-[oklch(0.58_0.22_25/0.15)]",
    text: "text-[oklch(0.78_0.18_25)]",
    dot: "bg-[oklch(0.58_0.22_25)]",
  },
};

interface Props {
  type: FlagType;
  count?: number;
}

export function FlagChip({ type, count }: Props) {
  const config = FLAG_CONFIG[type];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-display font-medium ${config.bg} ${config.text}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${config.dot}`} />
      {config.label}
      {count !== undefined && count > 0 && (
        <span className="ml-0.5 font-mono-data font-semibold">{count}</span>
      )}
    </span>
  );
}
