// APC CSM Dashboard — Home / Member List
// Design: Warm Operations — daily triage view, flag strip at top, filterable member list

import { useState, useEffect, useCallback } from "react";
import { useLocation } from "wouter";
import { RefreshCw, Search } from "lucide-react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { MemberRow } from "@/components/MemberRow";
import { FlagChip } from "@/components/FlagChip";
import { TierBadge } from "@/components/TierBadge";
import { db, type Member, type Tier } from "@/lib/supabase";
import { Skeleton } from "@/components/ui/skeleton";

export default function Home() {
  const [location] = useLocation();
  const [members, setMembers] = useState<Member[]>([]);
  const [tiers, setTiers] = useState<Tier[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [selectedTier, setSelectedTier] = useState<string>("all");
  const [lastRefresh, setLastRefresh] = useState<Date>(new Date());

  const urlFilter = new URLSearchParams(location.split("?")[1] || "").get("filter");

  const loadData = useCallback(async () => {
    try {
      setError(null);
      const [membersData, tiersData] = await Promise.all([
        db.getMembers({ status: "active" }),
        db.getTiers(),
      ]);
      setMembers(membersData);
      setTiers(tiersData);
      setLastRefresh(new Date());
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load data");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 60000);
    return () => clearInterval(interval);
  }, [loadData]);

  // Filter members
  const filtered = members.filter((m) => {
    const matchSearch =
      !search ||
      (m.name || "").toLowerCase().includes(search.toLowerCase()) ||
      (m.email || "").toLowerCase().includes(search.toLowerCase()) ||
      (m.username || "").toLowerCase().includes(search.toLowerCase());

    const matchTier = selectedTier === "all" || m.tier_id === selectedTier;

    const matchUrlFilter =
      !urlFilter ||
      (urlFilter === "flagged" && (m.is_churn_risk || m.is_ascension_ready || m.is_stalled || m.onboarding_group_intro_flagged || m.onboarding_first_module_flagged)) ||
      (urlFilter === "churn" && m.is_churn_risk) ||
      (urlFilter === "ascension" && m.is_ascension_ready);

    return matchSearch && matchTier && matchUrlFilter;
  });

  // Summary counts
  const churnCount = members.filter((m) => m.is_churn_risk).length;
  const ascensionCount = members.filter((m) => m.is_ascension_ready).length;
  const stalledCount = members.filter((m) => m.is_stalled && !m.is_churn_risk).length;
  const onboardingCount = members.filter(
    (m) => m.onboarding_group_intro_flagged || m.onboarding_first_module_flagged
  ).length;

  const pageTitle =
    urlFilter === "flagged"
      ? "Needs Attention"
      : urlFilter === "churn"
      ? "Churn Risk"
      : urlFilter === "ascension"
      ? "Ascension Ready"
      : "All Members";

  return (
    <DashboardLayout title={pageTitle}>
      <div className="px-8 py-5 space-y-5">
        {/* Flag strip */}
        {!urlFilter && (churnCount + ascensionCount + stalledCount + onboardingCount > 0) && (
          <div className="flex flex-wrap items-center gap-2 p-4 rounded-lg bg-card border border-border">
            <span className="text-xs font-display text-muted-foreground mr-1">Today:</span>
            {churnCount > 0 && <FlagChip type="churn" count={churnCount} />}
            {ascensionCount > 0 && <FlagChip type="ascension" count={ascensionCount} />}
            {stalledCount > 0 && <FlagChip type="stall" count={stalledCount} />}
            {onboardingCount > 0 && <FlagChip type="onboarding_intro" count={onboardingCount} />}
          </div>
        )}

        {/* Controls */}
        <div className="flex items-center gap-3">
          {/* Search */}
          <div className="relative flex-1 max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search members..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-8 pr-3 py-2 text-sm bg-card border border-border rounded-md text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring"
            />
          </div>

          {/* Tier filter */}
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setSelectedTier("all")}
              className={`px-3 py-1.5 text-xs font-display rounded-md transition-colors ${
                selectedTier === "all"
                  ? "bg-primary text-primary-foreground"
                  : "bg-card text-muted-foreground hover:text-foreground border border-border"
              }`}
            >
              All
            </button>
            {tiers.map((t) => (
              <button
                key={t.id}
                onClick={() => setSelectedTier(t.id)}
                className={`px-2 py-1.5 text-xs font-display rounded-md transition-colors ${
                  selectedTier === t.id
                    ? "bg-primary text-primary-foreground"
                    : "bg-card text-muted-foreground hover:text-foreground border border-border"
                }`}
              >
                {t.id}
              </button>
            ))}
          </div>

          {/* Refresh */}
          <button
            onClick={loadData}
            className="ml-auto flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">
              {lastRefresh.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}
            </span>
          </button>
        </div>

        {/* Count */}
        <div className="flex items-center justify-between">
          <p className="text-xs text-muted-foreground font-display">
            {loading ? "Loading..." : `${filtered.length} member${filtered.length !== 1 ? "s" : ""}`}
          </p>
          {error && <p className="text-xs text-destructive">{error}</p>}
        </div>
      </div>

      {/* Member list */}
      <div className="border-t border-border">
        {/* Header row */}
        <div className="flex items-center gap-4 px-8 py-2.5 bg-card/30 border-b border-border">
          <div className="w-12 text-[10px] font-display text-muted-foreground uppercase tracking-wider">Score</div>
          <div className="flex-1 text-[10px] font-display text-muted-foreground uppercase tracking-wider">Member</div>
          <div className="hidden md:flex gap-6 text-[10px] font-display text-muted-foreground uppercase tracking-wider">
            <span className="w-12 text-center">Modules</span>
            <span className="w-12 text-center">Calls</span>
            <span className="w-12 text-center">Posts</span>
          </div>
          <div className="hidden lg:block w-28 text-right text-[10px] font-display text-muted-foreground uppercase tracking-wider">Last Active</div>
          <div className="text-[10px] font-display text-muted-foreground uppercase tracking-wider">Flags</div>
        </div>

        {loading ? (
          <div className="space-y-0">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="flex items-center gap-4 px-8 py-3.5 border-b border-border">
                <Skeleton className="w-12 h-12 rounded-full" />
                <div className="flex-1 space-y-1.5">
                  <Skeleton className="h-3.5 w-40" />
                  <Skeleton className="h-3 w-56" />
                </div>
                <Skeleton className="h-3 w-20" />
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <p className="font-display text-sm text-muted-foreground">No members found</p>
            {search && (
              <button
                onClick={() => setSearch("")}
                className="mt-2 text-xs text-primary hover:underline"
              >
                Clear search
              </button>
            )}
          </div>
        ) : (
          filtered.map((m) => <MemberRow key={m.id} member={m} />)
        )}
      </div>
    </DashboardLayout>
  );
}
