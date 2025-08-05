// Calculator utility functions for trading calculations

export const calculateLotSize = (
  accountBalance: number,
  riskPercentage: number,
  stopLossPips: number,
  pipValue: number
): number => {
  const riskAmount = accountBalance * (riskPercentage / 100);
  const pipRisk = stopLossPips * pipValue;
  return riskAmount / pipRisk;
};

export const calculateLeverage = (
  positionSize: number,
  marginRequired: number
): number => {
  return positionSize / marginRequired;
};

export const calculateRiskReward = (
  entryPrice: number,
  stopLoss: number,
  takeProfit: number,
  positionType: 'long' | 'short'
): number => {
  if (positionType === 'long') {
    const risk = entryPrice - stopLoss;
    const reward = takeProfit - entryPrice;
    return reward / risk;
  } else {
    const risk = stopLoss - entryPrice;
    const reward = entryPrice - takeProfit;
    return reward / risk;
  }
};

export const calculateMargin = (
  positionSize: number,
  leverage: number
): number => {
  return positionSize / leverage;
};

export const calculatePipValue = (
  lotSize: number,
  pipSize: number = 0.0001
): number => {
  return lotSize * pipSize * 100000;
};

export const calculatePositionSize = (
  accountBalance: number,
  riskPercentage: number,
  entryPrice: number,
  stopLoss: number
): number => {
  const riskAmount = accountBalance * (riskPercentage / 100);
  const priceDifference = Math.abs(entryPrice - stopLoss);
  return riskAmount / priceDifference;
};

export const calculatePotentialProfit = (
  positionSize: number,
  entryPrice: number,
  targetPrice: number,
  positionType: 'long' | 'short'
): number => {
  if (positionType === 'long') {
    return positionSize * (targetPrice - entryPrice);
  } else {
    return positionSize * (entryPrice - targetPrice);
  }
};

export const calculatePotentialLoss = (
  positionSize: number,
  entryPrice: number,
  stopLoss: number,
  positionType: 'long' | 'short'
): number => {
  if (positionType === 'long') {
    return positionSize * (entryPrice - stopLoss);
  } else {
    return positionSize * (stopLoss - entryPrice);
  }
};

export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(amount);
};

export const formatNumber = (num: number, decimals: number = 2): string => {
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  }).format(num);
}; 