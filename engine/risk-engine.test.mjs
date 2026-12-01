import test from "node:test";
import assert from "node:assert/strict";
import { evaluateAccountRisk } from "./risk-engine.mjs";

const base = {
  initialBalance: 10000, balance: 10000, equity: 10000, dailyReference: 10000,
  dailyLossPct: 5, maxLossPct: 12,
};

test("passes when equity is above both loss floors", () => {
  const result = evaluateAccountRisk({ ...base, equity: 9600 });
  assert.equal(result.action, "none");
  assert.equal(result.dailyFloor, 9500);
  assert.equal(result.maxFloor, 8800);
});

test("daily loss uses the UTC reset reference percentage", () => {
  const result = evaluateAccountRisk({ ...base, dailyReference: 10300, equity: 9990, dailyLossPct: 3 });
  assert.equal(result.dailyFloor, 9991);
  assert.equal(result.dailyBreached, true);
  assert.equal(result.action, "breach_account");
  assert.deepEqual(result.reasons, ["daily_loss_limit"]);
});

test("daily loss floor moves with reset reference, not original balance", () => {
  const result = evaluateAccountRisk({ ...base, dailyReference: 9000, equity: 8729, dailyLossPct: 3 });
  assert.equal(result.dailyFloor, 8730);
  assert.equal(result.dailyBreached, true);
});

test("static maximum loss breach is detected using initial balance", () => {
  const result = evaluateAccountRisk({ ...base, equity: 8799 });
  assert.equal(result.maxFloor, 8800);
  assert.equal(result.maxBreached, true);
  assert.equal(result.action, "breach_account");
});

test("first standard funded floating-risk breach reduces split to 40 percent", () => {
  const result = evaluateAccountRisk({ ...base, funded: true, model: "two_step", floatingPnl: -151, fundedFloatingLossPct: 1.5, priorFloatingRiskBreaches: 0 });
  assert.equal(result.floatingBreached, true);
  assert.equal(result.action, "reduce_profit_split_to_40");
});

test("second standard funded floating-risk breach breaches the account", () => {
  const result = evaluateAccountRisk({ ...base, funded: true, model: "one_step", floatingPnl: -200, fundedFloatingLossPct: 1.5, priorFloatingRiskBreaches: 1 });
  assert.equal(result.action, "breach_account");
});

test("first instant floating-risk breach closes positions and reduces split to 30 percent", () => {
  const result = evaluateAccountRisk({ ...base, funded: true, model: "instant", floatingPnl: -101, fundedFloatingLossPct: 1, priorFloatingRiskBreaches: 0 });
  assert.equal(result.action, "close_all_positions_reduce_split_to_30");
});

test("positive floating profit does not count as floating loss", () => {
  const result = evaluateAccountRisk({ ...base, funded: true, model: "instant", floatingPnl: 500, fundedFloatingLossPct: 1, priorFloatingRiskBreaches: 0 });
  assert.equal(result.floatingBreached, false);
  assert.equal(result.action, "none");
});

test("rejects invalid balances and percentages", () => {
  assert.throws(() => evaluateAccountRisk({ ...base, initialBalance: 0 }), /greater than zero/);
  assert.throws(() => evaluateAccountRisk({ ...base, dailyLossPct: 101 }), /cannot exceed 100/);
});
