const finite = (value, name) => {
  const n = Number(value);
  if (!Number.isFinite(n) || n < 0) throw new TypeError(`${name} must be a finite non-negative number`);
  return n;
};

/**
 * Pure, deterministic risk evaluator.
 * dailyReference is the greater of balance/equity captured at the UTC reset.
 * The caller must obtain it from trusted MT5 server data.
 * This module calculates decisions only; a broker Manager API must execute controls.
 */
export function evaluateAccountRisk(input) {
  const initialBalance = finite(input.initialBalance, "initialBalance");
  const equity = finite(input.equity, "equity");
  finite(input.balance, "balance");
  const dailyReference = finite(input.dailyReference, "dailyReference");
  const dailyLossPct = finite(input.dailyLossPct, "dailyLossPct");
  const maxLossPct = finite(input.maxLossPct, "maxLossPct");

  if (initialBalance <= 0) throw new RangeError("initialBalance must be greater than zero");
  if (dailyLossPct > 100 || maxLossPct > 100) throw new RangeError("Loss percentages cannot exceed 100");

  // Daily loss is a percentage of the captured reset reference, not starting balance.
  const dailyLossAmount = dailyReference * dailyLossPct / 100;
  const dailyFloor = dailyReference - dailyLossAmount;
  // Maximum loss is static against the original starting balance.
  const maxFloor = initialBalance * (1 - maxLossPct / 100);
  const dailyBreached = equity <= dailyFloor;
  const maxBreached = equity <= maxFloor;

  const reasons = [];
  if (dailyBreached) reasons.push("daily_loss_limit");
  if (maxBreached) reasons.push("maximum_loss_limit");

  let action = "none";
  if (dailyBreached || maxBreached) {
    action = "breach_account";
  } else if (input.funded === true) {
    const floatingPnl = Number(input.floatingPnl);
    if (!Number.isFinite(floatingPnl)) throw new TypeError("floatingPnl must be finite");
    const floatingLimitPct = finite(input.fundedFloatingLossPct, "fundedFloatingLossPct");
    const priorBreaches = Number(input.priorFloatingRiskBreaches ?? 0);
    if (!Number.isInteger(priorBreaches) || priorBreaches < 0) {
      throw new TypeError("priorFloatingRiskBreaches must be a non-negative integer");
    }
    const combinedFloatingLoss = Math.max(0, -floatingPnl);
    const floatingLossLimit = initialBalance * floatingLimitPct / 100;
    const floatingBreached = combinedFloatingLoss >= floatingLossLimit && floatingLimitPct > 0;

    if (floatingBreached) {
      reasons.push("funded_combined_floating_loss");
      if (priorBreaches >= 1) action = "breach_account";
      else if (input.model === "instant") action = "close_all_positions_reduce_split_to_30";
      else action = "reduce_profit_split_to_40";
    }
    return {
      dailyFloor, maxFloor, dailyBreached, maxBreached,
      combinedFloatingLoss, floatingLossLimit, floatingBreached,
      reasons, action, managerExecutionRequired: action !== "none",
    };
  }

  return {
    dailyFloor, maxFloor, dailyBreached, maxBreached,
    combinedFloatingLoss: null, floatingLossLimit: null, floatingBreached: false,
    reasons, action, managerExecutionRequired: action !== "none",
  };
}
