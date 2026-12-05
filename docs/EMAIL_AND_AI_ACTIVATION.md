# Selene email and AI activation

The website intake forms already write to Supabase. The Edge Functions now also call the selene-notify dispatcher after saving a signup or enquiry. The dispatcher sends an owner notification to the connected Gmail inbox, with Reply-To set to the visitor, and a receipt or welcome email to the visitor.

The website guide widget is deployed and uses selene-site-guide. It has a curated fallback while the Gemini key is not configured.

## 1. Activate website email notifications

Create a Resend account: https://resend.com/signup

Resend currently lists a $0 Free plan with 3,000 emails per month and a 100-email daily limit. Keep pay-as-you-go / overages disabled and do not upgrade. See https://resend.com/pricing.

Add and verify the sending domain: https://resend.com/domains

Use the domain: seleneetherealbutterfly.space

Resend will show DNS records (SPF/DKIM and any additional records) for that domain. Add exactly the records Resend provides in Hostinger DNS. Do not replace existing MX records or unrelated DNS records.

Hostinger panel: https://hpanel.hostinger.com/

Create a Resend API key in the Resend dashboard, then open Supabase Edge Function secrets:
https://supabase.com/dashboard/project/twvizbytajcehvfeephj/settings/functions

Add these secrets:

| Secret | Value |
|---|---|
| RESEND_API_KEY | Your Resend API key |
| SELENE_OWNER_EMAIL | The connected Selene Gmail inbox |
| SELENE_FROM_EMAIL | Selene Prop <hello@seleneetherealbutterfly.space> |

Use the same verified sender address in SELENE_FROM_EMAIL. Do not paste API keys into GitHub, website source, email drafts or this chat.

After the secrets are saved, submit one test signup with an email address you control. Confirm both the owner notification and customer receipt arrive. The form will not claim an email was sent until the dispatcher confirms both sends.

## 2. Activate the on-site AI guide

Create a Gemini API key in Google AI Studio:
https://aistudio.google.com/app/apikey

Gemini 3.5 Flash-Lite has a published Free Tier. Use it only if your Google AI Studio project is eligible for free API access. Do not enable billing or paid usage for this setup; if Google denies free-tier access, leave the guide on its built-in FAQ fallback.

In the same Supabase Edge Function secrets page, add:

| Secret | Value |
|---|---|
| GEMINI_API_KEY | Your Google AI Studio API key |

The function defaults to gemini-3.5-flash-lite, Google's stable lower-cost Flash-Lite model with a published free tier. Do not enable billing; free-tier quotas and availability are controlled by Google. The key stays server-side in Supabase and is never placed in the public website.

Then open the live homepage and test the floating Ask Selene Guide assistant with questions about membership, rewards, payments and Business Studio services.

## 3. What is already live

- selene-site-guide Edge Function is deployed.
- selene-notify Edge Function is deployed.
- launch-waitlist, saas-lead-intake, partner-lead-intake and business-lead-intake now attempt email notification and customer acknowledgement after saving.
- When email secrets are absent, submissions are still saved, but the form explicitly says email confirmation is not connected.
- The daily Affiliate & Inbox Operator now checks new consented customer/partner leads and sends direct Gmail responses, then marks the exact lead as contacted only after a successful send.

## 4. Important boundaries

- The weekly quest credits remain a local preview, not redeemable rewards.
- Selene Prop programme checkout and funded-account provisioning remain disabled.
- The AI guide is informational. It does not access private customer records, trading accounts, wallets or provider dashboards.
- No paid billing, advertising or third-party subscription is required by the code itself. Any provider plan or quota terms must be checked before use.
