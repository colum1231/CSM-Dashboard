// APC CSM Dashboard — Settings
// Design: Warm Operations — global threshold controls, Zoom account management

import { useState, useEffect } from "react";
import { Save, Plus, CheckCircle } from "lucide-react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { db, type GlobalSettings } from "@/lib/supabase";
import { Skeleton } from "@/components/ui/skeleton";

export default function Settings() {
  const [settings, setSettings] = useState<GlobalSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [stallDays, setStallDays] = useState<number>(5);
  const [churnThreshold, setChurnThreshold] = useState<number>(25);
  const [ascensionThreshold, setAscensionThreshold] = useState<number>(70);

  useEffect(() => {
    db.getSettings()
      .then((s) => {
        setSettings(s);
        setStallDays(s.stall_days_override ?? 5);
        setChurnThreshold(s.churn_warning_threshold);
        setAscensionThreshold(s.ascension_warning_threshold);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      await db.updateSettings({
        stall_days_override: stallDays,
        churn_warning_threshold: churnThreshold,
        ascension_warning_threshold: ascensionThreshold,
        updated_at: new Date().toISOString(),
        updated_by: "CSM",
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout title="Settings">
      <div className="px-8 py-6 space-y-6 max-w-2xl">
        {/* Engagement thresholds */}
        <div className="bg-card border border-border rounded-lg p-6 space-y-5">
          <div>
            <h3 className="font-display font-semibold text-sm text-foreground">Engagement Thresholds</h3>
            <p className="text-xs text-muted-foreground mt-1">
              These apply to all members and all tiers. Changes take effect immediately.
            </p>
          </div>

          {loading ? (
            <div className="space-y-4">
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-16 w-full" />
            </div>
          ) : (
            <div className="space-y-5">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-display text-foreground">Stall Definition (days without activity)</label>
                  <span className="font-mono-data text-sm font-semibold text-foreground">{stallDays}d</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={30}
                  value={stallDays}
                  onChange={(e) => setStallDays(Number(e.target.value))}
                  className="w-full accent-primary"
                />
                <div className="flex justify-between text-[10px] text-muted-foreground mt-1">
                  <span>1 day</span>
                  <span>30 days</span>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-display text-foreground">
                    <span className="text-gauge-red">Churn Warning</span> threshold
                  </label>
                  <span className="font-mono-data text-sm font-semibold text-gauge-red">{churnThreshold}%</span>
                </div>
                <input
                  type="range"
                  min={5}
                  max={50}
                  value={churnThreshold}
                  onChange={(e) => setChurnThreshold(Number(e.target.value))}
                  className="w-full accent-destructive"
                />
                <p className="text-[10px] text-muted-foreground mt-1">
                  Members below this engagement % will be flagged as churn risk
                </p>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-display text-foreground">
                    <span className="text-gauge-green">Ascension Ready</span> threshold
                  </label>
                  <span className="font-mono-data text-sm font-semibold text-gauge-green">{ascensionThreshold}%</span>
                </div>
                <input
                  type="range"
                  min={50}
                  max={95}
                  value={ascensionThreshold}
                  onChange={(e) => setAscensionThreshold(Number(e.target.value))}
                  className="w-full accent-primary"
                />
                <p className="text-[10px] text-muted-foreground mt-1">
                  Members above this engagement % will be flagged as ascension ready
                </p>
              </div>
            </div>
          )}

          <button
            onClick={handleSave}
            disabled={saving || loading}
            className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground text-sm font-display font-medium rounded-md hover:opacity-90 transition-opacity disabled:opacity-50"
          >
            {saved ? (
              <>
                <CheckCircle className="w-4 h-4" />
                Saved
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                {saving ? "Saving..." : "Save Changes"}
              </>
            )}
          </button>
        </div>

        {/* Zoom accounts */}
        <div className="bg-card border border-border rounded-lg p-6 space-y-4">
          <div>
            <h3 className="font-display font-semibold text-sm text-foreground">Zoom Accounts</h3>
            <p className="text-xs text-muted-foreground mt-1">
              Each Zoom host account needs a webhook pointing to n8n. Follow the steps below to add a new host.
            </p>
          </div>
          <div className="space-y-3 text-xs text-muted-foreground">
            {[
              "Go to marketplace.zoom.us → Develop → Build App → Server-to-Server OAuth",
              "Name it: APC CSM Tracker",
              "Enable event subscriptions: meeting.participant_joined and meeting.participant_left",
              "Set webhook URL to: https://columapc.app.n8n.cloud/webhook/zoom-meeting-event",
              "Copy Account ID, Client ID, Client Secret — store them in your password manager",
              "Activate the app — tracking begins immediately for all meetings on that account",
            ].map((step, i) => (
              <div key={i} className="flex items-start gap-3">
                <span className="font-mono-data font-semibold text-primary flex-shrink-0 w-4">{i + 1}.</span>
                <span>{step}</span>
              </div>
            ))}
          </div>
          <div className="mt-2 p-3 bg-muted rounded-md">
            <p className="text-xs font-mono-data text-muted-foreground break-all">
              Webhook URL: https://columapc.app.n8n.cloud/webhook/zoom-meeting-event
            </p>
          </div>
        </div>

        {/* Notetaker prompt */}
        <div className="bg-card border border-border rounded-lg p-6 space-y-4">
          <div>
            <h3 className="font-display font-semibold text-sm text-foreground">AI Notetaker Prompt</h3>
            <p className="text-xs text-muted-foreground mt-1">
              Paste this prompt into your notetaker's custom instructions (Granola, Fireflies, Fathom, etc.)
            </p>
          </div>
          <div className="p-4 bg-muted rounded-md border border-border">
            <p className="text-xs font-mono-data text-foreground leading-relaxed whitespace-pre-wrap">{`You are summarising a CSM (Customer Success Manager) call for a business coaching program. Focus on:

1. CLIENT SENTIMENT — How does the client feel? Motivated, frustrated, stuck, or confident?
2. PROGRESS — What have they done since the last call? What modules, milestones, or actions?
3. BLOCKERS — What is stopping them from moving forward?
4. WINS — Any specific results or breakthroughs to note?
5. READINESS — On a scale of 1–10, how ready do they seem to move to the next tier?
6. ACTION ITEMS — What does the CSM need to follow up on?

Keep the summary under 200 words. Be direct and specific. Avoid filler phrases.`}</p>
          </div>
          <p className="text-xs text-muted-foreground">
            After each call, send the summary to:{" "}
            <span className="font-mono-data text-foreground">https://columapc.app.n8n.cloud/webhook/csm-call-notes</span>
            {" "}with fields: <span className="font-mono-data">member_email</span>, <span className="font-mono-data">notes</span>, <span className="font-mono-data">meeting_title</span>
          </p>
        </div>

        {/* Webhook reference */}
        <div className="bg-card border border-border rounded-lg p-6 space-y-3">
          <h3 className="font-display font-semibold text-sm text-foreground">Webhook Reference</h3>
          <div className="space-y-2">
            {[
              { label: "Whop — Member Joined", url: "https://columapc.app.n8n.cloud/webhook/whop-membership-activated" },
              { label: "Whop — Module Completed", url: "https://columapc.app.n8n.cloud/webhook/whop-lesson-completed" },
              { label: "Whop — Chat Message", url: "https://columapc.app.n8n.cloud/webhook/whop-chat-message" },
              { label: "Zoom — Call Attendance", url: "https://columapc.app.n8n.cloud/webhook/zoom-meeting-event" },
              { label: "Typeform — Monthly Update", url: "https://columapc.app.n8n.cloud/webhook/typeform-monthly-update" },
              { label: "Notetaker — CSM Call Notes", url: "https://columapc.app.n8n.cloud/webhook/csm-call-notes" },
            ].map(({ label, url }) => (
              <div key={label} className="flex items-start gap-3">
                <span className="text-xs font-display text-muted-foreground w-44 flex-shrink-0">{label}</span>
                <span className="text-xs font-mono-data text-foreground break-all">{url}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

