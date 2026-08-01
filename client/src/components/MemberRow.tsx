// APC CSM Dashboard — Member Row
// Design: Warm Operations — dense data row, hover reveals detail

import { Link } from "wouter";
import { formatDistanceToNow } from "../lib/dateUtils";
import { EngagementGauge } from "./EngagementGauge";
import { TierBadge } from "./TierBadge";
import { FlagChip } from "./FlagChip";
import type { Member } from "../lib/supabase";

interface Props {
  member: Member;
}

export function MemberRow({ member }: Props) {
  const flags: Array<"churn" | "ascension" | "stall" | "onboarding_intro" | "onboarding_module"> = [];
  if (member.is_churn_risk) flags.push("churn");
  if (member.is_ascension_ready) flags.push("ascension");
  if (member.is_stalled && !member.is_churn_risk) flags.push("stall");
  if (member.onboarding_group_intro_flagged) flags.push("onboarding_intro");
  if (member.onboarding_first_module_flagged) flags.push("onboarding_module");

  const displayName = member.name || member.username || member.email || "Unknown";
  const lastActive = member.last_activity_at
    ? formatDistanceToNow(member.last_activity_at)
    : "Never";

  return (
    <Link href={`/member/${member.id}`}>
      <div className="group flex items-center gap-4 px-8 py-3.5 border-b border-border hover:bg-card/60 transition-colors duration-150 cursor-pointer relative">
        {/* Left accent bar on hover */}
        <div className="absolute left-0 top-0 bottom-0 w-0.5 bg-primary opacity-0 group-hover:opacity-100 transition-opacity duration-150" />

        {/* Gauge */}
        <EngagementGauge score={member.engagement_percentile} size={48} strokeWidth={4} />

        {/* Name + email */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-display font-medium text-sm text-foreground truncate">{displayName}</span>
            <TierBadge tierId={member.tier_id} size="sm" />
          </div>
          <p className="text-xs text-muted-foreground truncate mt-0.5">{member.email || "—"}</p>
        </div>

        {/* Stats */}
        <div className="hidden md:flex items-center gap-6 text-xs text-muted-foreground flex-shrink-0">
          <div className="text-center">
            <p className="font-mono-data font-medium text-foreground">{member.modules_completed}</p>
            <p>Modules</p>
          </div>
          <div className="text-center">
            <p className="font-mono-data font-medium text-foreground">{member.calls_attended}</p>
            <p>Calls</p>
          </div>
          <div className="text-center">
            <p className="font-mono-data font-medium text-foreground">{member.chat_messages_count}</p>
            <p>Posts</p>
          </div>
        </div>

        {/* Last active */}
        <div className="hidden lg:block text-xs text-muted-foreground flex-shrink-0 w-28 text-right">
          {lastActive}
        </div>

        {/* Flags */}
        <div className="flex items-center gap-1.5 flex-shrink-0 min-w-0">
          {flags.slice(0, 2).map((f) => (
            <FlagChip key={f} type={f} />
          ))}
          {flags.length > 2 && (
            <span className="text-xs text-muted-foreground">+{flags.length - 2}</span>
          )}
        </div>
      </div>
    </Link>
  );
}
