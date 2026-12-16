//+------------------------------------------------------------------+
//| Selene Gold Hunter - XM demo safety-first EA scaffold            |
//| Status: NOT production-ready. Entry signal engine is intentionally|
//| disabled until strategy rules are implemented and tested.        |
//+------------------------------------------------------------------+
#property strict
#property version   "0.1.0"
#property description "Selene Gold Hunter XM demo scaffold"

#include <Trade/Trade.mqh>
CTrade trade;

input string InpSymbol                 = "XAUUSD";
input bool   InpDemoOnly               = true;
input bool   InpEnableAutoTrading      = false; // Must be explicitly enabled by user
input double InpRiskPerTradeUSD        = 5.00;
input double InpDailyLossLimitUSD      = 40.00;
input int    InpMaxPositions           = 1;
input int    InpMaxSpreadPoints        = 80;     // Recalibrate from observed XM demo spread
input ulong  InpMagic                  = 17122026;
input int    InpDeviationPoints        = 30;

datetime g_last_tick_time = 0;
double   g_day_start_equity = 0.0;
int      g_day_key = -1;
bool     g_daily_lock = false;
string   g_gv_name = "";

int DayKey(datetime when)
{
   MqlDateTime d; TimeToStruct(when,d);
   return d.year*10000+d.mon*100+d.day;
}

bool IsDemoAccount()
{
   return (AccountInfoInteger(ACCOUNT_TRADE_MODE)==ACCOUNT_TRADE_MODE_DEMO);
}

void LoadDailyBaseline()
{
   int key=DayKey(TimeTradeServer());
   g_day_key=key;
   g_gv_name=StringFormat("SGH_%I64d_%d",AccountInfoInteger(ACCOUNT_LOGIN),key);
   if(GlobalVariableCheck(g_gv_name))
      g_day_start_equity=GlobalVariableGet(g_gv_name);
   else
   {
      g_day_start_equity=AccountInfoDouble(ACCOUNT_EQUITY);
      GlobalVariableSet(g_gv_name,g_day_start_equity);
   }
}

void RefreshDailyState()
{
   int key=DayKey(TimeTradeServer());
   if(key!=g_day_key) LoadDailyBaseline();
   double loss=g_day_start_equity-AccountInfoDouble(ACCOUNT_EQUITY);
   if(loss>=InpDailyLossLimitUSD) g_daily_lock=true;
}

int CountSymbolPositions()
{
   int count=0;
   for(int i=PositionsTotal()-1;i>=0;i--)
   {
      ulong ticket=PositionGetTicket(i);
      if(ticket>0 && PositionGetString(POSITION_SYMBOL)==InpSymbol)
         count++;
   }
   return count;
}

bool HasOppositeOrManualPosition()
{
   // Any existing position on XAUUSD blocks a new entry. This prevents
   // hedging, stacking, and interference with manually opened positions.
   return CountSymbolPositions()>0;
}

bool SafetyChecksPass()
{
   if(InpDemoOnly && !IsDemoAccount())
   {
      Print("BLOCKED: account is not an MT5 demo account.");
      return false;
   }
   if(!TerminalInfoInteger(TERMINAL_CONNECTED))
   {
      Print("BLOCKED: terminal is disconnected.");
      return false;
   }
   if(!MQLInfoInteger(MQL_TRADE_ALLOWED) || !TerminalInfoInteger(TERMINAL_TRADE_ALLOWED))
   {
      Print("BLOCKED: algorithmic trading is not permitted by terminal settings.");
      return false;
   }
   if(g_daily_lock)
   {
      Print("BLOCKED: daily loss lock is active.");
      return false;
   }
   if(HasOppositeOrManualPosition())
   {
      Print("BLOCKED: an XAUUSD position already exists. Hedging/stacking disabled.");
      return false;
   }
   MqlTick tick;
   if(!SymbolInfoTick(InpSymbol,tick) || tick.bid<=0 || tick.ask<=0)
   {
      Print("BLOCKED: no valid live tick.");
      return false;
   }
   double point=SymbolInfoDouble(InpSymbol,SYMBOL_POINT);
   if(point<=0 || (tick.ask-tick.bid)/point>InpMaxSpreadPoints)
   {
      Print("BLOCKED: spread exceeds configured limit or symbol data invalid.");
      return false;
   }
   return true;
}

bool StrategySignalReady()
{
   // INTENTIONALLY DISABLED.
   // H1 bias + M15 structure + M5 closed-candle entry rules must be
   // implemented and independently validated before this returns true.
   return false;
}

int OnInit()
{
   if(_Symbol!=InpSymbol)
      Print("Attach this EA to ",InpSymbol,". Current chart: ",_Symbol);
   if(!SymbolSelect(InpSymbol,true))
   {
      Print("INIT FAILED: XM terminal does not expose symbol ",InpSymbol);
      return INIT_FAILED;
   }
   if(InpRiskPerTradeUSD<=0 || InpDailyLossLimitUSD<=0 || InpMaxPositions!=1)
      return INIT_PARAMETERS_INCORRECT;

   trade.SetExpertMagicNumber(InpMagic);
   trade.SetDeviationInPoints(InpDeviationPoints);
   trade.SetTypeFillingBySymbol(InpSymbol);
   LoadDailyBaseline();

   Print("Selene Gold Hunter initialized. DEMO ONLY=",InpDemoOnly,
         " AUTO TRADING=",InpEnableAutoTrading,
         ". Entry engine remains disabled; no orders will be sent.");
   return INIT_SUCCEEDED;
}

void OnTick()
{
   if(_Symbol!=InpSymbol) return;
   MqlTick tick;
   if(!SymbolInfoTick(InpSymbol,tick)) return;

   ulong local_msc=GetTickCount64();
   g_last_tick_time=(datetime)tick.time;

   RefreshDailyState();

   // Log the broker tick timestamp and local monotonic receipt clock.
   // These are diagnostics, not proof of exchange-to-terminal latency.
   static ulong last_log=0;
   if(local_msc-last_log>=1000)
   {
      PrintFormat("SGH_TICK symbol=%s bid=%.*f ask=%.*f broker_time_msc=%I64d local_uptime_msc=%I64u equity=%.2f day_start=%.2f daily_lock=%s",
         InpSymbol,(int)SymbolInfoInteger(InpSymbol,SYMBOL_DIGITS),tick.bid,
         (int)SymbolInfoInteger(InpSymbol,SYMBOL_DIGITS),tick.ask,
         tick.time_msc,local_msc,AccountInfoDouble(ACCOUNT_EQUITY),
         g_day_start_equity,g_daily_lock?"true":"false");
      last_log=local_msc;
   }

   if(!InpEnableAutoTrading) return;
   if(!SafetyChecksPass()) return;
   if(!StrategySignalReady()) return;

   // No order-send path is enabled in this scaffold. Implement only after
   // strategy tests, risk sizing tests, and XM symbol-spec verification.
}
