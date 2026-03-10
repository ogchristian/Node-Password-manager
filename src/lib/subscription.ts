/** Returns true if the user has an active subscription (subscription_end in the future). */
export function hasActiveSubscription(subscriptionEnd: Date | null | undefined): boolean {
  if (!subscriptionEnd) return false;
  const end = subscriptionEnd instanceof Date ? subscriptionEnd : new Date(subscriptionEnd);
  return end.getTime() > Date.now();
}
