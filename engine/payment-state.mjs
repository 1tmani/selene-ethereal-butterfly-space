const allowed = {
  pending: new Set(["paid", "failed", "cancelled", "expired"]),
  failed: new Set(["paid"]),
  paid: new Set(["refunded", "disputed"]),
  disputed: new Set(["paid", "chargeback"]),
  refunded: new Set(),
  cancelled: new Set(),
  expired: new Set(),
  chargeback: new Set(),
};

/**
 * Apply a provider event only after the provider-specific signature has been
 * cryptographically verified by the webhook adapter. This module does not
 * verify signatures and must never be exposed as a public endpoint.
 */
export function applyVerifiedPaymentEvent(currentStatus, event, seenEventIds = []) {
  if (event?.verified !== true) throw new Error("Unverified provider event rejected");
  const eventId = String(event.providerEventId || "").trim();
  if (!eventId) throw new Error("Provider event ID is required");
  if (seenEventIds.includes(eventId)) {
    return { status: currentStatus, duplicate: true, changed: false };
  }

  const next = String(event.nextStatus || "");
  const transitions = allowed[currentStatus];
  if (!transitions) throw new Error("Unknown current payment status");
  if (!transitions.has(next)) {
    return { status: currentStatus, duplicate: false, changed: false, rejected: true };
  }
  return { status: next, duplicate: false, changed: true, providerEventId: eventId };
}
