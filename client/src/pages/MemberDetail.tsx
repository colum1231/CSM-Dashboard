// APC CSM Dashboard — Member Detail
// Design: Warm Operations — full member profile with event timeline and sentiment

import { useState, useEffect } from "react";
import { useParams, Link } from "wouter";
import { ArrowLeft, Calendar, MessageSquare, BookOpen, Phone, FileText } from "lucide-react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { EngagementGauge } from "@/components/EngagementGauge";
import { TierBadge } from "@/components/TierBadge";
import { FlagChip } from "@/components/FlagChip";
import { db, type Member, type EngagementEvent } from "@/lib/supabase";
import { formatDistanceToNow, formatDate } from "@/lib/dateUtils";
import { Skeleton } from "@/components/ui/skeleton";

const EVENT_ICONS: Record<string, React.ReactNode> = {
  module_completed: <BookOpen className="w-3.5 h-3.5" />,
  milestone_completed: <BookOpen className="w-3.5 h-3.5 text-gauge-green" />,
  call_attended: <Phone className="w-3.5 h-3.5" />,
  chat_message: <MessageSquare className="w-3.5 h-3.5" />,
  typeform_submitted: <FileText className="w-3.5 h-3.5" />,
  csm_call_note: <Calendar className="w-3.5 h-3.5" />,
};

const EVENT_LABELS: Record<string, string> = {
  module_completed: "Completed module",
  milestone_completed: "Completed milestone",
  call_attended: "Attended call",
  chat_message: "Posted in chat",
  typeform_submitted: "Submitted monthly update",
  csm_call_note: "CSM call",
  membership_activated: "Joined",
};

export default function MemberDetail() {
  const { id } = useParams<{ id: string }>();
  const [member, setMember] = useState<Member | null>(null);
  const [events, setEvents] = useState<EngagementEvent[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    Promise.all([db.getMember(id), db.getMemberEvents(id, 30)])
      .then(([m, e]) => {
        setMember(m);
        setEvents(e);
      })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <DashboardLayout>
        <div className="px-8 py-6 space-y-4">
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      </DashboardLayout>
    );
  }

  if (!member) {
    return (
      <DashboardLayout title="Member Not Found">
        <div className="px-8 py-6">
          <Link href="/">
            <span className="text-sm text-primary hover:underline cursor-pointer">← Back to members</span>
          </Link>
        </div>
      </DashboardLayout>
    );
  }

  const displayName = member.name || member.username || member.email || "Unknown";
  const flags: Array<"churn" | "ascension" | "stall" | "onboarding_intro" | "onboarding_module" | "action_required"> = [];
  if (member.is_churn_risk) flags.push("churn");
  if (member.is_ascension_ready) flags.push("ascension");
  if (member.is_stalled) flags.push("stall");
  if (member.onboarding_group_intro_flagged) flags.push("onboarding_intro");
  if (member.onboarding_first_module_flagged) flags.push("onboarding_module");
  if (member.latest_csm_flags?.includes("action_required")) flags.push("action_required");

  return (
    <DashboardLayout>
      <div className="px-8 py-6 space-y-6 max-w-4xl">
        {/* Back */}
        <Link href="/">
          <span className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors cursor-pointer w-fit">
            <ArrowLeft className="w-3.5 h-3.5" />
            All Members
          </span>
        </Link>

        {/* Header card */}
        <div className="bg-card border border-border rounded-lg p-6">
          <div className="flex items-start gap-5">
            <EngagementGauge score={member.engagement_percentile} size={72} strokeWidth={6} />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2.5 flex-wrap">
                <h2 className="font-display font-semibold text-xl text-foreground">{displayName}</h2>
                <TierBadge tierId={member.tier_id} />
              </div>
              <p className="text-sm text-muted-foreground mt-0.5">{member.email}</p>
              <div className="flex flex-wrap gap-1.5 mt-3">
                {flags.map((f) => <FlagChip key={f} type={f} />)}
              </div>
            </div>
            <div className="text-right flex-shrink-0">
              <p className="font-mono-data font-semibold text-2xl text-foreground">{member.engagement_percentile}%</p>
              <p className="text-xs text-muted-foreground mt-0.5">engagement</p>
              {member.joined_at && (
                <p className="text-xs text-muted-foreground mt-2">Joined {formatDate(member.joined_at)}</p>
              )}
            </div>
          </div>
        </div>

        {/* Stats grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { label: "Modules", value: member.modules_completed },
            { label: "Milestones", value: member.milestones_completed },
            { label: "Calls Attended", value: member.calls_attended },
            { label: "Chat Posts", value: member.chat_messages_count },
          ].map(({ label, value }) => (
            <div key={label} className="bg-card border border-border rounded-lg p-4 text-center">
              <p className="font-mono-data font-semibold text-2xl text-foreground">{value}</p>
              <p className="text-xs text-muted-foreground mt-1 font-display">{label}</p>
            </div>
          ))}
        </div>

        {/* Latest CSM summary */}
        {member.latest_csm_summary && (
          <div className="bg-card border border-border rounded-lg p-5">
            <h3 className="font-display font-semibold text-sm text-foreground mb-2">Latest CSM Note</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">{member.latest_csm_summary}</p>
            {member.latest_sentiment_score && (
              <div className="mt-3 flex items-center gap-2">
                <span className="text-xs text-muted-foreground">Sentiment:</span>
                <span className={`font-mono-data font-semibold text-sm ${
                  member.latest_sentiment_score >= 7 ? "text-gauge-green" :
                  member.latest_sentiment_score >= 4 ? "text-gauge-amber" : "text-gauge-red"
                }`}>{member.latest_sentiment_score}/10</span>
              </div>
            )}
            {member.latest_csm_flags && member.latest_csm_flags.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {member.latest_csm_flags.map((f) => (
                  <span key={f} className="text-xs bg-muted text-muted-foreground px-2 py-0.5 rounded font-mono-data">{f}</span>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Ascension readiness */}
        {member.latest_ascension_readiness !== null && (
          <div className="bg-card border border-border rounded-lg p-5">
            <h3 className="font-display font-semibold text-sm text-foreground mb-2">Ascension Readiness</h3>
            <div className="flex items-center gap-3">
              <div className="flex-1 bg-muted rounded-full h-2">
                <div
                  className={`h-2 rounded-full transition-all duration-700 ${
                    (member.latest_ascension_readiness || 0) >= 7 ? "bg-gauge-green" :
                    (member.latest_ascension_readiness || 0) >= 4 ? "bg-gauge-amber" : "bg-gauge-red"
                  }`}
                  style={{ width: `${((member.latest_ascension_readiness || 0) / 10) * 100}%` }}
                />
              </div>
              <span className="font-mono-data font-semibold text-sm text-foreground">
                {member.latest_ascension_readiness}/10
              </span>
            </div>
          </div>
        )}

        {/* Event timeline */}
        <div className="bg-card border border-border rounded-lg p-5">
          <h3 className="font-display font-semibold text-sm text-foreground mb-4">Activity Timeline</h3>
          {events.length === 0 ? (
            <p className="text-sm text-muted-foreground">No activity recorded yet.</p>
          ) : (
            <div className="space-y-0">
              {events.map((event, i) => (
                <div key={event.id} className="flex items-start gap-3 py-2.5 border-b border-border last:border-0">
                  <div className="w-6 h-6 rounded-md bg-muted flex items-center justify-center flex-shrink-0 mt-0.5 text-muted-foreground">
                    {EVENT_ICONS[event.event_type] || <Calendar className="w-3.5 h-3.5" />}
                  </div>
                  <div className="flex-1 min-w-0">
                   <p className="text-sm text-foreground font-display">
                     {EVENT_LABELS[event.event_type] || event.event_type}
                      {event.metadata?.lesson_title ? (
                        <span className="text-muted-foreground"> — {String(event.metadata.lesson_title)}</span>
                      ) : null}
                      {event.metadata?.meeting_topic ? (
                        <span className="text-muted-foreground"> — {String(event.metadata.meeting_topic)}</span>
                      ) : null}
                   </p>
                    <p className="text-xs text-muted-foreground mt-0.5">{formatDistanceToNow(event.occurred_at)}</p>
                  </div>
                  <span className="text-[10px] font-mono-data text-muted-foreground flex-shrink-0 uppercase tracking-wide">
                    {event.source}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
