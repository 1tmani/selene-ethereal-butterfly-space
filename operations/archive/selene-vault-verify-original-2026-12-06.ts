import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const ALLOWED = new Set(["https://www.seleneetherealbutterfly.space","https://seleneetherealbutterfly.space"]);
const RECIPIENT = "4BtyE1Ezaf9WEM8rXEYMpLtgQswfpZ4ogyAkRfMN22gM";
const rpcUrls = () => [Deno.env.get("SOLANA_RPC_URL"),"https://api.mainnet-beta.solana.com","https://solana-rpc.publicnode.com"].filter((x,i,a):x is string=>!!x && a.indexOf(x)===i);
function reply(body:Record<string,unknown>,status=200,origin="https://www.seleneetherealbutterfly.space") {
 return new Response(JSON.stringify(body),{status,headers:{"Access-Control-Allow-Origin":origin,"Access-Control-Allow-Headers":"apikey, content-type","Access-Control-Allow-Methods":"POST, OPTIONS","Vary":"Origin","Content-Type":"application/json","Cache-Control":"no-store"}});
}
async function hashToken(token:string) {
 const digest=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(token));
 return [...new Uint8Array(digest)].map(x=>x.toString(16).padStart(2,"0")).join("");
}
async function rpc(method:string,params:unknown[]) {
 let lastError:unknown=null;
 for (const endpoint of rpcUrls()) {
  try {
   const response=await fetch(endpoint,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({jsonrpc:"2.0",id:1,method,params}),signal:AbortSignal.timeout(9000)});
   if (!response.ok) throw new Error("RPC HTTP "+response.status);
   const payload=await response.json();
   if (payload.error) throw new Error("RPC error");
   return payload.result;
  } catch (error) { lastError=error; }
 }
 throw lastError || new Error("Solana RPC unavailable");
}
Deno.serve(async(req:Request)=>{
 const origin=req.headers.get("origin")||"";
 if(origin && !ALLOWED.has(origin)) return new Response("Forbidden",{status:403});
 const responseOrigin=ALLOWED.has(origin)?origin:"https://www.seleneetherealbutterfly.space";
 if(req.method==="OPTIONS") return new Response("ok",{headers:{"Access-Control-Allow-Origin":responseOrigin,"Access-Control-Allow-Headers":"apikey, content-type","Access-Control-Allow-Methods":"POST, OPTIONS","Vary":"Origin"}});
 if(req.method!=="POST") return reply({error:"POST required"},405,responseOrigin);
 if(Number(req.headers.get("content-length")||0)>4000) return reply({error:"Request too large"},413,responseOrigin);
 const body=await req.json().catch(()=>null);
 const intentId=String(body?.intent_id||"");
 const accessToken=String(body?.access_token||"");
 const signature=String(body?.signature||"").trim();
 if(!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(intentId) ||
    !/^[A-Za-z0-9_-]{40,50}$/.test(accessToken) ||
    !/^[1-9A-HJ-NP-Za-km-z]{80,100}$/.test(signature)) return reply({error:"Check the payment reference and transaction signature."},400,responseOrigin);
 const url=Deno.env.get("SUPABASE_URL"),service=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
 if(!url||!service) return reply({error:"Payment verification is not configured."},503,responseOrigin);
 const db=createClient(url,service,{auth:{persistSession:false,autoRefreshToken:false}});
 const {data:intent,error:intentError}=await db.from("selene_vault_payment_intents")
  .select("id,order_id,recipient_wallet,reference,expected_lamports,access_token_hash,status,expires_at,created_at")
  .eq("id",intentId).maybeSingle();
 if(intentError) return reply({error:"Unable to load payment request."},500,responseOrigin);
 if(!intent) return reply({error:"Payment request not found."},404,responseOrigin);
 const suppliedHash=await hashToken(accessToken);
 if(suppliedHash!==intent.access_token_hash) return reply({error:"Payment access token is invalid."},403,responseOrigin);
 const {data:order,error:orderError}=await db.from("selene_vault_orders").select("id,status,report_data,customer_email").eq("id",intent.order_id).maybeSingle();
 if(orderError||!order) return reply({error:"Order record unavailable."},500,responseOrigin);
 if(intent.status==="confirmed" && order.status==="paid") return reply({confirmed:true,report_data:order.report_data,product:"Prop Payout Passport"},200,responseOrigin);
 if(intent.status!=="pending"||new Date(intent.expires_at).getTime()<=Date.now()) {
  await db.from("selene_vault_payment_intents").update({status:"expired"}).eq("id",intent.id).eq("status","pending");
  await db.from("selene_vault_orders").update({status:"expired"}).eq("id",order.id).eq("status","pending");
  return reply({confirmed:false,status:"expired",error:"This payment request expired. Create a new one."},410,responseOrigin);
 }
 try {
  const tx=await rpc("getTransaction",[signature,{encoding:"jsonParsed",commitment:"finalized",maxSupportedTransactionVersion:0}]);
  if(!tx) return reply({confirmed:false,status:"pending",message:"Transaction is not finalized yet. Wait briefly and check again."},202,responseOrigin);
  if(tx.meta?.err) return reply({error:"This transaction failed on Solana."},400,responseOrigin);
  const txSignatures=tx.transaction?.signatures||[];
  if(!txSignatures.includes(signature)) return reply({error:"The supplied signature does not match the transaction."},400,responseOrigin);
  const blockTime=Number(tx.blockTime||0);
  if(blockTime && blockTime < Math.floor(new Date(intent.created_at).getTime()/1000)-10) return reply({error:"This transaction predates the payment request."},400,responseOrigin);
  const keys=(tx.transaction?.message?.accountKeys||[]).map((k:any)=>typeof k==="string"?k:k.pubkey);
  if(!keys.includes(intent.reference)) return reply({error:"This transaction does not contain the unique payment reference."},400,responseOrigin);
  const instructions=[...(tx.transaction?.message?.instructions||[]),...((tx.meta?.innerInstructions||[]).flatMap((g:any)=>g.instructions||[]))];
  let received=0n,payer="";
  for(const ix of instructions) {
   if(ix.program==="system"&&ix.parsed?.type==="transfer") {
    const info=ix.parsed.info;
    if(info?.destination===intent.recipient_wallet&&info?.lamports!==undefined) {
     received+=BigInt(String(info.lamports));
     if(!payer) payer=String(info.source||"");
    }
   }
  }
  if(received<BigInt(String(intent.expected_lamports))) return reply({error:"The finalized transfer is below the quoted amount."},402,responseOrigin);
  const {data:confirmation,error:confirmError}=await db.rpc("selene_confirm_vault_payment",{
   p_intent_id:intent.id,p_signature:signature,p_payer_wallet:payer,p_slot:tx.slot
  });
  if(confirmError||!confirmation?.confirmed) return reply({error:"Payment was detected but the order could not be confirmed. Keep the signature and contact support."},500,responseOrigin);
  const {data:paidOrder,error:paidError}=await db.from("selene_vault_orders").select("id,status,report_data").eq("id",order.id).maybeSingle();
  if(paidError||paidOrder?.status!=="paid") return reply({error:"Payment confirmed; report retrieval is temporarily delayed. Retry this same verification."},503,responseOrigin);
  return reply({confirmed:true,product:"Prop Payout Passport",report_data:paidOrder.report_data,signature,slot:tx.slot},200,responseOrigin);
 } catch(_) {
  return reply({error:"Solana verification services are temporarily unavailable. Your payment request is preserved; retry verification."},503,responseOrigin);
 }
});
