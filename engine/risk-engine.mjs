const finite = (value, name) => {
  const n = Number(value);
  if (!Number.isFinite(n) || n < 0) throw new TypeError(`${name} must be a finite non-negative number`);
  return n;
};

/**
 * Pure, deterministic risk evaluator.
 * dailyReference must be the greater of balance/equity captured at 00:00 UTC.
 * The caller is responsible for obtaining that reference from trusted MT5 data.
 * This module calculates decisions; a broker Manager API must execute trading controls.
 */
export function evaluateAccountRisk(input) {
  const initialBalance = finite(input.initialBalance, "initialBalance");
  const equity = finite(input.equity, "equity");
  const balance = finite(input.balance, "balance");
  const dailyReference = finite(input.dailyReference, "dailyReference");
  const dailyLossPct = finite(input.dailyLossPct, "dailyLossPct");
  const maxLossPct = finite(input.maxLossPct, "maxLossPct");

  if (initialBalance <= 0) throw new RangeError("initialBalance must be greater than zero");
  if (dailyLossPct > 100 || maxLossPct > 100) throw new RangeError("Loss percentages cannot exceed 100");

  const dailyLossAmount = initialBalance * dailyLossPct / 100;
  const dailyFloor = dailyReference - dailyLossAmount;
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
      if (priorBreaches >= 1) {
        action = "breach_account";
      } else if (input.model === "instant") {
        action = "close_all_positions_reduce_split_to_30";
      } else {
        action = "reduce_profit_split_to_40";
      }
    }
    return {
      dailyFloor,
      maxFloor,
      dailyBreached,
      maxBreached,
      combinedFloatingLoss,
      floatingLossLimit,
      floatingBreached,
      reasons,
      action,
      managerExecutionRequired: action !== "none",
    };
  }

  return {
    dailyFloor,
    maxFloor,
    dailyBreached,
    maxBreached,
    combinedFloatingLoss: null,
    floatingLossLimit: null,
    floatingBreached: false,
    reasons,
    action,
    managerExecutionRequired: action !== "none",
  };
}
