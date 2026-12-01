// Selene Prop MT5 Telemetry EA
// Attach to any chart on the mapped MT5 account.
// Configure WebRequest allow-list for https://twvizbytajcehvfeephj.supabase.co
#property strict
#property version "1.00"

input string BridgeURL = "https://twvizbytajcehvfeephj.supabase.co/functions/v1/mt5-bridge";
input string BridgeSecret = "";
input int SyncEverySeconds = 15;

string JsonEscape(const string value) {
   string out = value;
   StringReplace(out, "\\", "\\\\");
   StringReplace(out, "\"", "\\\"");
   return out;
}

int OnInit() {
   if(StringLen(BridgeSecret) < 32) {
      Print("Selene bridge: set a long bridge secret in EA inputs.");
      return INIT_PARAMETERS_INCORRECT;
   }
   EventSetTimer(MathMax(5, SyncEverySeconds));
   SendTelemetry();
   return INIT_SUCCEEDED;
}
void OnDeinit(const int reason) { EventKillTimer(); }
void OnTimer() { SendTelemetry(); }

void SendTelemetry() {
   const long login = AccountInfoInteger(ACCOUNT_LOGIN);
   const string server = AccountInfoString(ACCOUNT_SERVER);
   const double balance = AccountInfoDouble(ACCOUNT_BALANCE);
   const double equity = AccountInfoDouble(ACCOUNT_EQUITY);
   const double floating = equity - balance;

   string payload = StringFormat(
      "{\"login\":\"%I64d\",\"server\":\"%s\",\"balance\":%.2f,\"equity\":%.2f,\"floating_pnl\":%.2f}",
      login, JsonEscape(server), balance, equity, floating
   );
   char data[];
   StringToCharArray(payload, data, 0, WHOLE_ARRAY, CP_UTF8);
   if(ArraySize(data) > 0) ArrayResize(data, ArraySize(data) - 1);

   char result[];
   string resultHeaders;
   string headers = "Content-Type: application/json\r\nX-Selene-Bridge-Key: " + BridgeSecret + "\r\n";
   ResetLastError();
   int status = WebRequest("POST", BridgeURL, headers, 10000, data, result, resultHeaders);
   if(status == -1) {
      Print("Selene bridge WebRequest failed: ", GetLastError(),
            ". Add the Supabase function host to MT5 Tools > Options > Expert Advisors > WebRequest allow-list.");
      return;
   }
   string response = CharArrayToString(result, 0, WHOLE_ARRAY, CP_UTF8);
   if(status != 200) Print("Selene bridge HTTP ", status, ": ", response);
   else Print("Selene bridge synced account ", login, " @ ", server);
}
