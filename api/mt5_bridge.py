"""
Real MT5 Integration using official MetaTrader5 Python package
Requires: pip install MetaTrader5
"""

import MetaTrader5 as mt5
import json
import sys
from datetime import datetime, timedelta
import pandas as pd

class MT5Bridge:
    def __init__(self):
        self.connected = False
        self.account_info = None
        
    def connect(self, login=None, password=None, server=None):
        """Connect to MT5 terminal"""
        try:
            # Initialize MT5 connection
            if not mt5.initialize():
                return {
                    "success": False,
                    "error": "MT5 initialize() failed",
                    "error_code": mt5.last_error()
                }
            
            # Login if credentials provided
            if login and password and server:
                if not mt5.login(login, password=password, server=server):
                    return {
                        "success": False,
                        "error": "MT5 login failed",
                        "error_code": mt5.last_error()
                    }
            
            # Get account info
            account_info = mt5.account_info()
            if account_info is None:
                return {
                    "success": False,
                    "error": "Failed to get account info",
                    "error_code": mt5.last_error()
                }
            
            self.connected = True
            self.account_info = {
                "login": account_info.login,
                "server": account_info.server,
                "name": account_info.name,
                "balance": float(account_info.balance),
                "equity": float(account_info.equity),
                "margin": float(account_info.margin),
                "freeMargin": float(account_info.margin_free),
                "leverage": account_info.leverage,
                "currency": account_info.currency
            }
            
            return {
                "success": True,
                "account": self.account_info,
                "message": "Connected to MT5 successfully"
            }
            
        except Exception as e:
            return {
                "success": False,
                "error": str(e)
            }
    
    def disconnect(self):
        """Disconnect from MT5"""
        mt5.shutdown()
        self.connected = False
        self.account_info = None
        return {"success": True, "message": "Disconnected from MT5"}
    
    def get_account_info(self):
        """Get current account information"""
        if not self.connected:
            return {"error": "Not connected to MT5"}
        
        account_info = mt5.account_info()
        if account_info is None:
            return {"error": "Failed to get account info"}
        
        return {
            "login": account_info.login,
            "server": account_info.server,
            "name": account_info.name,
            "balance": float(account_info.balance),
            "equity": float(account_info.equity),
            "margin": float(account_info.margin),
            "freeMargin": float(account_info.margin_free),
            "leverage": account_info.leverage,
            "currency": account_info.currency
        }
    
    def get_positions(self):
        """Get current open positions"""
        if not self.connected:
            return {"error": "Not connected to MT5"}
        
        positions = mt5.positions_get()
        if positions is None:
            return []
        
        result = []
        for pos in positions:
            result.append({
                "ticket": pos.ticket,
                "symbol": pos.symbol,
                "type": "BUY" if pos.type == 0 else "SELL",
                "volume": float(pos.volume),
                "openPrice": float(pos.price_open),
                "currentPrice": float(pos.price_current),
                "profit": float(pos.profit),
                "swap": float(pos.swap),
                "commission": float(pos.commission),
                "sl": float(pos.sl),
                "tp": float(pos.tp),
                "openTime": datetime.fromtimestamp(pos.time).isoformat()
            })
        
        return result
    
    def get_history_deals(self, date_from, date_to):
        """Get trade history"""
        if not self.connected:
            return {"error": "Not connected to MT5"}
        
        # Convert string dates to datetime
        from_date = datetime.fromisoformat(date_from.replace('Z', '+00:00'))
        to_date = datetime.fromisoformat(date_to.replace('Z', '+00:00'))
        
        deals = mt5.history_deals_get(from_date, to_date)
        if deals is None:
            return []
        
        result = []
        for deal in deals:
            result.append({
                "id": deal.ticket,
                "symbol": deal.symbol,
                "type": "BUY" if deal.type == 0 else "SELL",
                "volume": float(deal.volume),
                "price": float(deal.price),
                "time": datetime.fromtimestamp(deal.time).isoformat(),
                "profit": float(deal.profit),
                "swap": float(deal.swap),
                "commission": float(deal.commission),
                "comment": deal.comment
            })
        
        return result

def main():
    """Command line interface for MT5 bridge"""
    if len(sys.argv) < 2:
        print(json.dumps({"error": "No command specified"}))
        return
    
    command = sys.argv[1]
    bridge = MT5Bridge()
    
    if command == "connect":
        login = int(sys.argv[2]) if len(sys.argv) > 2 else None
        password = sys.argv[3] if len(sys.argv) > 3 else None
        server = sys.argv[4] if len(sys.argv) > 4 else None
        result = bridge.connect(login, password, server)
        print(json.dumps(result))
    
    elif command == "account":
        bridge.connect()  # Connect first
        result = bridge.get_account_info()
        print(json.dumps(result))
    
    elif command == "positions":
        bridge.connect()  # Connect first
        result = bridge.get_positions()
        print(json.dumps(result))
    
    elif command == "history":
        bridge.connect()  # Connect first
        date_from = sys.argv[2] if len(sys.argv) > 2 else (datetime.now() - timedelta(days=30)).isoformat()
        date_to = sys.argv[3] if len(sys.argv) > 3 else datetime.now().isoformat()
        result = bridge.get_history_deals(date_from, date_to)
        print(json.dumps(result))
    
    else:
        print(json.dumps({"error": f"Unknown command: {command}"}))

if __name__ == "__main__":
    main()
