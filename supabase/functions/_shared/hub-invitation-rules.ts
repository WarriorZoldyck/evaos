export interface HubSubscription {
  status?: string | null;
  trial_ends_at?: string | null;
  current_period_end?: string | null;
  plan?: { max_hub_members?: number | null } | null;
}

export function hubMemberLimit(subscription: HubSubscription | null | undefined, now = Date.now()): number {
  if (!subscription) return 0;

  const inTrial = subscription.status === "trialing"
    && !!subscription.trial_ends_at
    && new Date(subscription.trial_ends_at).getTime() > now;
  if (inTrial) return 3;

  const periodEnd = subscription.current_period_end
    ? new Date(subscription.current_period_end).getTime()
    : null;
  const isActive = subscription.status === "active" && (periodEnd === null || periodEnd > now);
  if (!isActive) return 0;

  return Math.max(0, Number(subscription.plan?.max_hub_members ?? 0) || 0);
}

export function hasConfirmedEmail(user: {
  email_confirmed_at?: string | null;
  confirmed_at?: string | null;
} | null | undefined): boolean {
  return Boolean(user?.email_confirmed_at || user?.confirmed_at);
}
