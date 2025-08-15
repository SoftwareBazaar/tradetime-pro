// Broker integration stubs

export interface ApplyOrderParams {
  symbol: string;
  positionSize: number;
  side: 'buy' | 'sell';
  entry?: number;
  stopLoss?: number;
  takeProfit?: number;
}

export async function applyOrderToBroker(params: ApplyOrderParams): Promise<{ ok: boolean; message: string }> {
  // TODO: Implement via TradingView broker connect or Alpaca/Binance REST
  // For now, store intent locally and return success
  try {
    const existing = JSON.parse(localStorage.getItem('pending-broker-orders') || '[]');
    existing.unshift({ ...params, created_at: new Date().toISOString() });
    localStorage.setItem('pending-broker-orders', JSON.stringify(existing));
    return { ok: true, message: 'Order prepared. Connect a broker to send.' };
  } catch (e) {
    return { ok: false, message: 'Failed to prepare order.' };
  }
}


