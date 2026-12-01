import test from "node:test";
import assert from "node:assert/strict";
import { applyVerifiedPaymentEvent } from "./payment-state.mjs";

test("unverified payment events are rejected", () => {
  assert.throws(() => applyVerifiedPaymentEvent("pending", {
    verified: false, providerEventId: "evt_1", nextStatus: "paid",
  }), /Unverified/);
});

test("verified success changes pending to paid", () => {
  const result = applyVerifiedPaymentEvent("pending", {
    verified: true, providerEventId: "evt_1", nextStatus: "paid",
  });
  assert.equal(result.status, "paid");
  assert.equal(result.changed, true);
});

test("duplicate provider event is idempotent", () => {
  const result = applyVerifiedPaymentEvent("pending", {
    verified: true, providerEventId: "evt_1", nextStatus: "paid",
  }, ["evt_1"]);
  assert.equal(result.status, "pending");
  assert.equal(result.duplicate, true);
  assert.equal(result.changed, false);
});

test("paid order cannot be silently changed back to pending", () => {
  const result = applyVerifiedPaymentEvent("paid", {
    verified: true, providerEventId: "evt_2", nextStatus: "pending",
  });
  assert.equal(result.status, "paid");
  assert.equal(result.rejected, true);
});

test("verified refund and dispute events are supported", () => {
  assert.equal(applyVerifiedPaymentEvent("paid", {
    verified: true, providerEventId: "evt_3", nextStatus: "refunded",
  }).status, "refunded");
  assert.equal(applyVerifiedPaymentEvent("paid", {
    verified: true, providerEventId: "evt_4", nextStatus: "disputed",
  }).status, "disputed");
});
