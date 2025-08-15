# 🔌 MT5/Broker Connection Guide

## Quick Setup Options

### Option 1: MetaTrader 5 Python Integration
```bash
pip install MetaTrader5
```

**Python connector script** (save as `mt5_connector.py`):
```python
import MetaTrader5 as mt5
import json
from datetime import datetime

def connect_mt5(login, password, server):
    if not mt5.initialize():
        return {"error": "MT5 initialization failed"}
    
    authorized = mt5.login(login, password=password, server=server)
    if not authorized:
        return {"error": "MT5 login failed"}
    
    return {"success": True, "account": mt5.account_info()._asdict()}

def get_account_data(login, password, server):
    connection = connect_mt5(login, password, server)
    if "error" in connection:
        return connection
    
    account_info = mt5.account_info()
    positions = mt5.positions_get()
    orders = mt5.orders_get()
    
    return {
        "account": account_info._asdict() if account_info else {},
        "positions": [pos._asdict() for pos in positions] if positions else [],
        "orders": [order._asdict() for order in orders] if orders else [],
        "timestamp": datetime.now().isoformat()
    }

# Your credentials
LOGIN = 94703980
PASSWORD = "4pTlZzV@"
SERVER = "MetaQuotes-Demo"

# Test connection
if __name__ == "__main__":
    data = get_account_data(LOGIN, PASSWORD, SERVER)
    print(json.dumps(data, indent=2, default=str))
```

### Option 2: MetaApi (Recommended for Web Apps)
```javascript
// Install: npm install metaapi.cloud-sdk
const MetaApi = require('metaapi.cloud-sdk').default;

const token = 'your-metaapi-token'; // Get from https://app.metaapi.cloud/
const api = new MetaApi(token);

async function connectMT5() {
  try {
    const account = await api.metatraderAccountApi.getAccount('your-account-id');
    await account.deploy();
    await account.waitConnected();
    
    const connection = account.getRPCConnection();
    await connection.connect();
    
    return connection;
  } catch (error) {
    console.error('MetaApi connection failed:', error);
  }
}
```

### Option 3: Simple CSV Upload (Immediate Solution)
Create this endpoint in your app:

```javascript
// In api/routes/mt5.js
router.post('/upload-statement', upload.single('statement'), async (req, res) => {
  try {
    const filePath = req.file.path;
    const results = [];
    
    fs.createReadStream(filePath)
      .pipe(csv())
      .on('data', (data) => results.push(data))
      .on('end', () => {
        // Process CSV data
        const trades = results.map(row => ({
          date: new Date(row.Date || row.Time),
          symbol: row.Symbol,
          type: row.Type,
          volume: parseFloat(row.Volume || 0),
          price: parseFloat(row.Price || 0),
          profit: parseFloat(row.Profit || 0),
          balance: parseFloat(row.Balance || 0)
        }));
        
        res.json({ trades, count: trades.length });
      });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
```

## Your Current MT5 Demo Account
- **Login**: 94703980
- **Password**: 4pTlZzV@
- **Server**: MetaQuotes-Demo
- **Investor Password**: Bz_0JgWf

## Implementation Priority
1. ✅ **CSV Upload** (immediate) - Export MT5 statement and upload
2. 🔄 **Python Connector** (this week) - Real-time connection
3. 🔄 **MetaApi** (production) - Cloud-based solution

## Next Steps
1. Test the Python script with your credentials
2. Add the CSV upload endpoint
3. Integrate with your PnL calendar component

## Free Alternatives
- **Alpaca API**: Free paper trading account
- **Binance API**: Crypto trading (if applicable)
- **Interactive Brokers**: Paper trading account
