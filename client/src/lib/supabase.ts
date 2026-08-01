// APC CSM Dashboard — Supabase client
// Column names match actual deployed schema

const SUPABASE_URL = "https://qveuyayslqjsxbujkwal.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InF2ZXV5YXlzbHFqc3hidWprd2FsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODU1Nzc2NTEsImV4cCI6MjEwMTE1MzY1MX0.oponmvHtGAjDLkbUS33P8IjLzoMQ95kLlqHU3n5eT8c";

async function supabaseFetch(path: string, options?: RequestInit) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1${path}`, {
    ...options,
    headers: {
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
      "Content-Type": "application/json",
      Prefer: "return=representation",
      ...(options?.headers || {}),
    },
  });
  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Supabase error ${res.status}: ${err}`);
  }
  // 204 No Content
  if (res.status === 204) return null;
  return res.json();
}

// Raw DB row — matches actual schema columns
export interface MemberRow {
  id: string;
  whop_membership_id: string | null;
  name: string | null;
  email: string | null;
  username: string | null;
  tier_id: string | null;
  whop_product_id: string | null;
  status: string;
  joined_at: string | null;
  last_activity_at: string | null;
  last_module_completed_at: string | null;
  last_call_attended_at: string | null;
  last_chat_message_at: string | null;
  last_typeform_submitted_at: string | null;
  last_csm_call_at: string | null;
  modules_completed: number;
  milestones_completed: number;
  total_lessons_in_tier: number;
  calls_attended: number;
  calls_expected: number;
  raw_activity_score: number;
  engagement_pct: number;
  last_sentiment_score: number | null;
  last_sentiment_summary: string | null;
  last_sentiment_flags: string[] | null;
  last_typeform_ascension_readiness: number | null;
  last_typeform_summary: string | null;
  is_stalled: boolean;
  is_churn_risk: boolean;
  is_ascension_ready: boolean;
  onboarding_group_intro_completed: boolean;
  onboarding_first_module_completed: boolean;
  onboarding_group_intro_flagged: boolean;
  onboarding_first_module_flagged: boolean;
  assigned_csm: string | null;
  csm_notes: string | null;
  chat_messages_count?: number;
  focus_group_id?: string | null;
  created_at: string;
  updated_at: string;
}

// Normalised Member used throughout the UI
export interface Member {
  id: string;
  name: string | null;
  email: string | null;
  username: string | null;
  whop_membership_id: string | null;
  tier_id: string | null;
  status: string;
  engagement_score: number;       // raw_activity_score
  engagement_percentile: number;  // engagement_pct
  joined_at: string | null;
  last_activity_at: string | null;
  modules_completed: number;
  milestones_completed: number;
  calls_attended: number;
  chat_messages_count: number;
  days_since_last_activity: number | null;
  onboarding_group_intro_completed: boolean;
  onboarding_first_module_completed: boolean;
  onboarding_group_intro_flagged: boolean;
  onboarding_first_module_flagged: boolean;
  latest_sentiment_score: number | null;
  latest_ascension_readiness: number | null;
  latest_csm_summary: string | null;
  latest_csm_flags: string[] | null;
  is_churn_risk: boolean;
  is_ascension_ready: boolean;
  is_stalled: boolean;
  focus_group_id: string | null;
}

function normaliseMember(row: MemberRow): Member {
  const lastActivity = row.last_activity_at ? new Date(row.last_activity_at) : null;
  const daysSince = lastActivity
    ? Math.floor((Date.now() - lastActivity.getTime()) / 86400000)
    : null;

  return {
    id: row.id,
    name: row.name,
    email: row.email,
    username: row.username,
    whop_membership_id: row.whop_membership_id,
    tier_id: row.tier_id,
    status: row.status,
    engagement_score: row.raw_activity_score ?? 0,
    engagement_percentile: row.engagement_pct ?? 0,
    joined_at: row.joined_at,
    last_activity_at: row.last_activity_at,
    modules_completed: row.modules_completed ?? 0,
    milestones_completed: row.milestones_completed ?? 0,
    calls_attended: row.calls_attended ?? 0,
    chat_messages_count: row.chat_messages_count ?? 0,
    days_since_last_activity: daysSince,
    onboarding_group_intro_completed: row.onboarding_group_intro_completed ?? false,
    onboarding_first_module_completed: row.onboarding_first_module_completed ?? false,
    onboarding_group_intro_flagged: row.onboarding_group_intro_flagged ?? false,
    onboarding_first_module_flagged: row.onboarding_first_module_flagged ?? false,
    latest_sentiment_score: row.last_sentiment_score,
    latest_ascension_readiness: row.last_typeform_ascension_readiness,
    latest_csm_summary: row.last_sentiment_summary,
    latest_csm_flags: row.last_sentiment_flags,
    is_churn_risk: row.is_churn_risk ?? false,
    is_ascension_ready: row.is_ascension_ready ?? false,
    is_stalled: row.is_stalled ?? false,
    focus_group_id: row.focus_group_id ?? null,
  };
}

export interface Tier {
  id: string;
  name: string;
  stall_days: number;
  ascension_target_tier: string | null;
  call_frequency_description: string | null;
}

export interface GlobalSettings {
  id: number;
  stall_days_override: number | null;
  churn_warning_threshold: number;
  ascension_warning_threshold: number;
  updated_at: string;
  updated_by: string | null;
}

export interface EngagementEvent {
  id: string;
  member_id: string;
  event_type: string;
  source: string;
  occurred_at: string;
  metadata: Record<string, unknown>;
}

export const db = {
  async getMembers(filters?: { tier_id?: string; status?: string }): Promise<Member[]> {
    let query = "/members?select=*&order=engagement_pct.desc";
    if (filters?.tier_id) query += `&tier_id=eq.${filters.tier_id}`;
    if (filters?.status) query += `&status=eq.${filters.status}`;
    const rows: MemberRow[] = await supabaseFetch(query);
    return (rows || []).map(normaliseMember);
  },

  async getMember(id: string): Promise<Member | null> {
    const rows: MemberRow[] = await supabaseFetch(`/members?id=eq.${id}&select=*&limit=1`);
    return rows?.[0] ? normaliseMember(rows[0]) : null;
  },

  async getTiers(): Promise<Tier[]> {
    return supabaseFetch("/tiers?select=*&order=id.asc");
  },

  async getSettings(): Promise<GlobalSettings> {
    const rows = await supabaseFetch("/global_settings?id=eq.1&select=*&limit=1");
    return rows?.[0];
  },

  async updateSettings(patch: Partial<GlobalSettings>): Promise<void> {
    await supabaseFetch("/global_settings?id=eq.1", {
      method: "PATCH",
      body: JSON.stringify(patch),
    });
  },

  async getMemberEvents(member_id: string, limit = 20): Promise<EngagementEvent[]> {
    const rows = await supabaseFetch(
      `/events?member_id=eq.${member_id}&select=*&order=occurred_at.desc&limit=${limit}`
    );
    return rows || [];
  },

  async getFlaggedMembers(): Promise<Member[]> {
    const rows: MemberRow[] = await supabaseFetch(
      "/members?select=*&or=(is_churn_risk.eq.true,is_ascension_ready.eq.true,is_stalled.eq.true,onboarding_group_intro_flagged.eq.true,onboarding_first_module_flagged.eq.true)&order=engagement_pct.asc"
    );
    return (rows || []).map(normaliseMember);
  },
};
