import React, { useState } from 'react';
import { 
  calculateLotSize, 
  calculateLeverage, 
  calculateRiskReward, 
  calculatePositionSize,
  calculatePotentialProfit,
  calculatePotentialLoss,
  formatCurrency,
  formatNumber
} from '../utils/calculators';
import { applyOrderToBroker } from '../services/brokers';

const Calculators: React.FC = () => {
  const [activeTab, setActiveTab] = useState('lot-size');

  // Lot Size Calculator
  const [lotSizeData, setLotSizeData] = useState({
    accountBalance: '',
    riskPercentage: '',
    stopLossPips: '',
    pipValue: '',
  });

  // Leverage Calculator
  const [leverageData, setLeverageData] = useState({
    positionSize: '',
    marginRequired: '',
  });

  // Risk/Reward Calculator
  const [riskRewardData, setRiskRewardData] = useState({
    entryPrice: '',
    stopLoss: '',
    takeProfit: '',
    positionType: 'long' as 'long' | 'short',
    positionSize: '',
  });

  // Position Size Calculator
  const [positionSizeData, setPositionSizeData] = useState({
    accountBalance: '',
    riskPercentage: '',
    entryPrice: '',
    stopLoss: '',
  });

  const calculateLotSizeResult = () => {
    if (!lotSizeData.accountBalance || !lotSizeData.riskPercentage || !lotSizeData.stopLossPips || !lotSizeData.pipValue) {
      return null;
    }

    try {
      const result = calculateLotSize(
        parseFloat(lotSizeData.accountBalance),
        parseFloat(lotSizeData.riskPercentage),
        parseFloat(lotSizeData.stopLossPips),
        parseFloat(lotSizeData.pipValue)
      );
      return result;
    } catch (error) {
      return null;
    }
  };

  const riskBadgeClass = () => {
    const rp = parseFloat(lotSizeData.riskPercentage || '0');
    if (rp <= 2) return 'bg-green-500/20 text-green-400';
    if (rp <= 3) return 'bg-yellow-500/20 text-yellow-400';
    return 'bg-red-500/20 text-red-400';
  };

  const calculateLeverageResult = () => {
    if (!leverageData.positionSize || !leverageData.marginRequired) {
      return null;
    }

    try {
      const result = calculateLeverage(
        parseFloat(leverageData.positionSize),
        parseFloat(leverageData.marginRequired)
      );
      return result;
    } catch (error) {
      return null;
    }
  };

  const calculateRiskRewardResult = () => {
    if (!riskRewardData.entryPrice || !riskRewardData.stopLoss || !riskRewardData.takeProfit) {
      return null;
    }

    try {
      const riskReward = calculateRiskReward(
        parseFloat(riskRewardData.entryPrice),
        parseFloat(riskRewardData.stopLoss),
        parseFloat(riskRewardData.takeProfit),
        riskRewardData.positionType
      );

      const potentialProfit = riskRewardData.positionSize ? 
        calculatePotentialProfit(
          parseFloat(riskRewardData.positionSize),
          parseFloat(riskRewardData.entryPrice),
          parseFloat(riskRewardData.takeProfit),
          riskRewardData.positionType
        ) : null;

      const potentialLoss = riskRewardData.positionSize ?
        calculatePotentialLoss(
          parseFloat(riskRewardData.positionSize),
          parseFloat(riskRewardData.entryPrice),
          parseFloat(riskRewardData.stopLoss),
          riskRewardData.positionType
        ) : null;

      return { riskReward, potentialProfit, potentialLoss };
    } catch (error) {
      return null;
    }
  };

  const calculatePositionSizeResult = () => {
    if (!positionSizeData.accountBalance || !positionSizeData.riskPercentage || !positionSizeData.entryPrice || !positionSizeData.stopLoss) {
      return null;
    }

    try {
      const result = calculatePositionSize(
        parseFloat(positionSizeData.accountBalance),
        parseFloat(positionSizeData.riskPercentage),
        parseFloat(positionSizeData.entryPrice),
        parseFloat(positionSizeData.stopLoss)
      );
      return result;
    } catch (error) {
      return null;
    }
  };

  const tabs = [
    { id: 'lot-size', name: 'Lot Size Calculator' },
    { id: 'leverage', name: 'Leverage Calculator' },
    { id: 'risk-reward', name: 'Risk/Reward Calculator' },
    { id: 'position-size', name: 'Position Size Calculator' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white">Trading Calculators</h1>
        <p className="text-gray-400">Essential tools for risk management and position sizing</p>
      </div>

      {/* Tabs */}
      <div className="bg-dark-800 rounded-lg p-1">
        <div className="flex space-x-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 px-4 py-2 text-sm font-medium rounded-md transition-colors ${
                activeTab === tab.id
                  ? 'bg-primary-600 text-white'
                  : 'text-gray-400 hover:text-white hover:bg-dark-700'
              }`}
            >
              {tab.name}
            </button>
          ))}
        </div>
      </div>

      {/* Calculator Content */}
      <div className="bg-dark-800 rounded-lg p-6">
        {/* Lot Size Calculator */}
        {activeTab === 'lot-size' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-lg font-semibold text-white mb-4">Lot Size Calculator</h2>
              <p className="text-gray-400 mb-6">
                Calculate the appropriate lot size based on your account balance, risk percentage, and stop loss.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">Account Balance ($)</label>
                  <input
                    type="number"
                    value={lotSizeData.accountBalance}
                    onChange={(e) => setLotSizeData({...lotSizeData, accountBalance: e.target.value})}
                    className="w-full px-3 py-2 bg-dark-700 border border-dark-600 rounded-md text-white"
                    placeholder="10000"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">Risk Percentage (%)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={lotSizeData.riskPercentage}
                    onChange={(e) => setLotSizeData({...lotSizeData, riskPercentage: e.target.value})}
                    className="w-full px-3 py-2 bg-dark-700 border border-dark-600 rounded-md text-white"
                    placeholder="2"
                  />
                    {lotSizeData.riskPercentage && (
                      <span className={`inline-block mt-2 text-xs px-2 py-1 rounded ${riskBadgeClass()}`}>
                        Risk Level: {parseFloat(lotSizeData.riskPercentage) <= 2 ? 'Low' : parseFloat(lotSizeData.riskPercentage) <= 3 ? 'Medium' : 'High'}
                      </span>
                    )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">Stop Loss (Pips)</label>
                  <input
                    type="number"
                    value={lotSizeData.stopLossPips}
                    onChange={(e) => setLotSizeData({...lotSizeData, stopLossPips: e.target.value})}
                    className="w-full px-3 py-2 bg-dark-700 border border-dark-600 rounded-md text-white"
                    placeholder="50"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">Pip Value ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={lotSizeData.pipValue}
                    onChange={(e) => setLotSizeData({...lotSizeData, pipValue: e.target.value})}
                    className="w-full px-3 py-2 bg-dark-700 border border-dark-600 rounded-md text-white"
                    placeholder="10"
                  />
                </div>
              </div>

              <div className="bg-dark-700 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-white mb-4">Results</h3>
                {calculateLotSizeResult() !== null ? (
                  <div className="space-y-3">
                    <div>
                      <div className="text-sm text-gray-400">Recommended Lot Size</div>
                      <div className="text-2xl font-bold text-primary-400">
                        {formatNumber(calculateLotSizeResult()!, 2)} lots
                      </div>
                    </div>
                    <div>
                      <div className="text-sm text-gray-400">Risk Amount</div>
                      <div className="text-lg text-white">
                        {formatCurrency(parseFloat(lotSizeData.accountBalance) * (parseFloat(lotSizeData.riskPercentage) / 100))}
                      </div>
                    </div>
                    <div>
                      <div className="text-sm text-gray-400">Risk per Pip</div>
                      <div className="text-lg text-white">
                        {formatCurrency(parseFloat(lotSizeData.pipValue))}
                      </div>
                    </div>
                    <div className="pt-2">
                      <button
                        onClick={async () => {
                          const units = calculateLotSizeResult() || 0;
                          const res = await applyOrderToBroker({
                            symbol: 'EURUSD',
                            positionSize: units,
                            side: 'buy',
                          });
                          alert(res.message);
                        }}
                        className="px-4 py-2 bg-primary-600 hover:bg-primary-700 rounded-lg text-white transition-colors text-sm"
                      >
                        Click to Apply (Broker)
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="text-gray-400">Enter all values to see results</div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Leverage Calculator */}
        {activeTab === 'leverage' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-lg font-semibold text-white mb-4">Leverage Calculator</h2>
              <p className="text-gray-400 mb-6">
                Calculate the leverage ratio based on your position size and margin requirement.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">Position Size ($)</label>
                  <input
                    type="number"
                    value={leverageData.positionSize}
                    onChange={(e) => setLeverageData({...leverageData, positionSize: e.target.value})}
                    className="w-full px-3 py-2 bg-dark-700 border border-dark-600 rounded-md text-white"
                    placeholder="100000"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">Margin Required ($)</label>
                  <input
                    type="number"
                    value={leverageData.marginRequired}
                    onChange={(e) => setLeverageData({...leverageData, marginRequired: e.target.value})}
                    className="w-full px-3 py-2 bg-dark-700 border border-dark-600 rounded-md text-white"
                    placeholder="1000"
                  />
                </div>
              </div>

              <div className="bg-dark-700 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-white mb-4">Results</h3>
                {calculateLeverageResult() !== null ? (
                  <div className="space-y-3">
                    <div>
                      <div className="text-sm text-gray-400">Leverage Ratio</div>
                      <div className="text-2xl font-bold text-primary-400">
                        {formatNumber(calculateLeverageResult()!, 1)}:1
                      </div>
                    </div>
                    <div>
                      <div className="text-sm text-gray-400">Position Size</div>
                      <div className="text-lg text-white">
                        {formatCurrency(parseFloat(leverageData.positionSize))}
                      </div>
                    </div>
                    <div>
                      <div className="text-sm text-gray-400">Margin Required</div>
                      <div className="text-lg text-white">
                        {formatCurrency(parseFloat(leverageData.marginRequired))}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-gray-400">Enter all values to see results</div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Risk/Reward Calculator */}
        {activeTab === 'risk-reward' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-lg font-semibold text-white mb-4">Risk/Reward Calculator</h2>
              <p className="text-gray-400 mb-6">
                Calculate the risk-to-reward ratio and potential profit/loss for your trade.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">Entry Price</label>
                  <input
                    type="number"
                    step="0.000001"
                    value={riskRewardData.entryPrice}
                    onChange={(e) => setRiskRewardData({...riskRewardData, entryPrice: e.target.value})}
                    className="w-full px-3 py-2 bg-dark-700 border border-dark-600 rounded-md text-white"
                    placeholder="1.2000"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">Stop Loss</label>
                  <input
                    type="number"
                    step="0.000001"
                    value={riskRewardData.stopLoss}
                    onChange={(e) => setRiskRewardData({...riskRewardData, stopLoss: e.target.value})}
                    className="w-full px-3 py-2 bg-dark-700 border border-dark-600 rounded-md text-white"
                    placeholder="1.1950"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">Take Profit</label>
                  <input
                    type="number"
                    step="0.000001"
                    value={riskRewardData.takeProfit}
                    onChange={(e) => setRiskRewardData({...riskRewardData, takeProfit: e.target.value})}
                    className="w-full px-3 py-2 bg-dark-700 border border-dark-600 rounded-md text-white"
                    placeholder="1.2100"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">Position Type</label>
                  <select
                    value={riskRewardData.positionType}
                    onChange={(e) => setRiskRewardData({...riskRewardData, positionType: e.target.value as 'long' | 'short'})}
                    className="w-full px-3 py-2 bg-dark-700 border border-dark-600 rounded-md text-white"
                  >
                    <option value="long">Long</option>
                    <option value="short">Short</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">Position Size (Optional)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={riskRewardData.positionSize}
                    onChange={(e) => setRiskRewardData({...riskRewardData, positionSize: e.target.value})}
                    className="w-full px-3 py-2 bg-dark-700 border border-dark-600 rounded-md text-white"
                    placeholder="10000"
                  />
                </div>
              </div>

              <div className="bg-dark-700 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-white mb-4">Results</h3>
                {calculateRiskRewardResult() !== null ? (
                  <div className="space-y-3">
                    <div>
                      <div className="text-sm text-gray-400">Risk/Reward Ratio</div>
                      <div className="text-2xl font-bold text-primary-400">
                        {formatNumber(calculateRiskRewardResult()!.riskReward, 2)}:1
                      </div>
                    </div>
                    {calculateRiskRewardResult()!.potentialProfit !== null && (
                      <div>
                        <div className="text-sm text-gray-400">Potential Profit</div>
                        <div className="text-lg text-green-400">
                          {formatCurrency(calculateRiskRewardResult()!.potentialProfit!)}
                        </div>
                      </div>
                    )}
                    {calculateRiskRewardResult()!.potentialLoss !== null && (
                      <div>
                        <div className="text-sm text-gray-400">Potential Loss</div>
                        <div className="text-lg text-red-400">
                          {formatCurrency(calculateRiskRewardResult()!.potentialLoss!)}
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-gray-400">Enter entry, stop loss, and take profit to see results</div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Position Size Calculator */}
        {activeTab === 'position-size' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-lg font-semibold text-white mb-4">Position Size Calculator</h2>
              <p className="text-gray-400 mb-6">
                Calculate the position size based on your account balance, risk percentage, and price levels.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">Account Balance ($)</label>
                  <input
                    type="number"
                    value={positionSizeData.accountBalance}
                    onChange={(e) => setPositionSizeData({...positionSizeData, accountBalance: e.target.value})}
                    className="w-full px-3 py-2 bg-dark-700 border border-dark-600 rounded-md text-white"
                    placeholder="10000"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">Risk Percentage (%)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={positionSizeData.riskPercentage}
                    onChange={(e) => setPositionSizeData({...positionSizeData, riskPercentage: e.target.value})}
                    className="w-full px-3 py-2 bg-dark-700 border border-dark-600 rounded-md text-white"
                    placeholder="2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">Entry Price</label>
                  <input
                    type="number"
                    step="0.000001"
                    value={positionSizeData.entryPrice}
                    onChange={(e) => setPositionSizeData({...positionSizeData, entryPrice: e.target.value})}
                    className="w-full px-3 py-2 bg-dark-700 border border-dark-600 rounded-md text-white"
                    placeholder="1.2000"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">Stop Loss</label>
                  <input
                    type="number"
                    step="0.000001"
                    value={positionSizeData.stopLoss}
                    onChange={(e) => setPositionSizeData({...positionSizeData, stopLoss: e.target.value})}
                    className="w-full px-3 py-2 bg-dark-700 border border-dark-600 rounded-md text-white"
                    placeholder="1.1950"
                  />
                </div>
              </div>

              <div className="bg-dark-700 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-white mb-4">Results</h3>
                {calculatePositionSizeResult() !== null ? (
                  <div className="space-y-3">
                    <div>
                      <div className="text-sm text-gray-400">Position Size</div>
                      <div className="text-2xl font-bold text-primary-400">
                        {formatNumber(calculatePositionSizeResult()!, 2)} units
                      </div>
                    </div>
                    <div>
                      <div className="text-sm text-gray-400">Risk Amount</div>
                      <div className="text-lg text-white">
                        {formatCurrency(parseFloat(positionSizeData.accountBalance) * (parseFloat(positionSizeData.riskPercentage) / 100))}
                      </div>
                    </div>
                    <div>
                      <div className="text-sm text-gray-400">Price Difference</div>
                      <div className="text-lg text-white">
                        {formatNumber(Math.abs(parseFloat(positionSizeData.entryPrice) - parseFloat(positionSizeData.stopLoss)), 5)}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-gray-400">Enter all values to see results</div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Calculators; 