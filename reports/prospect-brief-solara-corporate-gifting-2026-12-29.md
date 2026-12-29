# SOLARA — Public-Surface Conversion & Corporate Gifting Pilot Brief

**Research date:** 29 December 2026  
**Prospect status in connected pipeline:** Researched (fit score 88); no outreach draft; no outreach sent.  
**Confidence:** High on public company and page facts; medium on conversion-friction hypotheses; no access to analytics, CRM or checkout events.

## Executive summary

SOLARA is a credible *research-qualified* prospect for a small D2C and B2B enquiry-conversion pilot. The official investor release says the company raised $27 million (₹250 crore) in its first institutional round, reported FY26 revenue of ₹110.5 crore and 170% YoY growth, and said 35–40% of sales came through its website and app. It also described expansion into new categories, R&D-led manufacturing and nationwide retail distribution. These are strong growth signals, not proof that SOLARA has a conversion problem. Source: [Faering Capital, 15 Dec 2026](https://www.faeringcapital.com/solara-raises-27-million-funding-from-faering-capital).

The most concrete service entry point is the existing **corporate gifting / bulk orders funnel**. SOLARA advertises a 30-unit minimum for most corporate orders, recommends 50+ units for custom branding, supports multi-address delivery and publishes 7–10 business-day standard / 12–15 business-day custom turnaround. Yet the public enquiry form only asks for name, company, email, phone and free text. It does not explicitly capture quantity, required delivery date, budget band, delivery cities, product category, branding needs or number of delivery addresses. That is an observable qualification gap, not proof of lost sales.

## Company and buyer context

- Company: SOLARA / Win The Buy Box Private Limited, Hyderabad.
- Public growth signal: ₹250 crore institutional funding announced 15 Dec 2026; official investor release reports ₹110.5 crore FY26 revenue, 170% YoY growth, ₹2.8 crore profit and company-stated ARR above ₹350 crore.
- Channel mix: the company told the investor that 35–40% of sales came from its own website/app; this makes onsite merchandising and funnel clarity commercially relevant.
- Expansion signal: new categories, R&D-led manufacturing and expansion beyond its existing 1,000 South India retail outlets.
- Likely buyer roles: Head of Corporate Sales / B2B Sales, Head of Ecommerce or Growth, and Revenue Operations / CRM owner. No individual buyer intent has been verified.

## Evidence-backed observations

### 1. Corporate gifting enquiry form is under-qualified

The [corporate gifting page](https://www.solara.in/pages/corporate-gifting) advertises new-joiner kits, festive gifting, recognition and client/partner gifting. It states MOQ from 30 units, recommends 50 units for custom branding, supports multi-address deliveries and gives turnaround guidance. The linked [corporate-orders form](https://www.solara.in/pages/corporate-orders) currently captures only:
- Full name
- Company name
- Email
- Phone
- Free-text message

**Opportunity hypothesis:** sales may need manual back-and-forth to qualify basic order requirements. The public page does not prove current lead leakage or slow response, so those must be measured rather than asserted.

**Recommended form fields (conditional):**
- Quantity band: 30–49 / 50–99 / 100–249 / 250–999 / 1,000+
- Occasion and required delivery date
- Delivery cities and number of addresses
- Budget per recipient / total budget band
- Product interest: drinkware / cookware / appliances / mixed kit
- Custom branding: logo engraving / printing / branded packaging / none
- Sample required? GST invoice / PO required?
- Contact preference and consent

The form should keep the first screen short and reveal detailed fields only when relevant. Avoid collecting unnecessary personal data.

### 2. Campaign labels are inconsistent across public pages

The homepage currently shows a New Year Sale, while the corporate-gifting and product-page navigation snapshot shows “Black Friday SALE LIVE”. The homepage/product page also renders a sale countdown at 00:00:00. This may be stale campaign content or a client-side countdown fallback; verify the live browser state before changing it.

Evidence: [homepage](https://www.solara.in/), [corporate gifting](https://www.solara.in/pages/corporate-gifting), [23L air fryer page](https://www.solara.in/products/solara-air-fryer-oven-23l-extra-large).

### 3. Variant and stock-state messaging needs a consistency pass

The homepage deal banner advertises the Cast Iron Complete Kitchen Set at ₹4,499, while the category menu shows ₹5,499. The product page explains that these are different variants: Complete Set at ₹4,499 and Complete Kitchen Set Pro at ₹5,499. The pricing may be correct, but the banner does not identify the variant, creating an avoidable expectation mismatch.

The 23L air-fryer page also displays “Sold out” in one product state alongside “Pre-order now / Ships from 3 Jan”, and uses both “Launching soon” and “It's Finally Here” copy. These may reflect variant-specific stock and a staged launch, but the state labels should be reconciled so buyers know exactly what can be pre-ordered.

Evidence: [cast-iron set](https://www.solara.in/products/cast-iron-ultimate-savings-combo-copy-1), [23L air fryer](https://www.solara.in/products/solara-air-fryer-oven-23l-extra-large).

## Paid pilot offer

**Proposed offer:** “Corporate Gifting Quote-Readiness + D2C Merchandising QA”  
**Suggested pilot price:** ₹49,000 fixed fee for five working days (proposal only; price has not been market-validated).

### Deliverables
1. Audit of the corporate gifting journey from landing page to enquiry submission.
2. Mobile-first qualified-enquiry form prototype with conditional fields and consent-aware data capture.
3. Quote-ready lead schema and routing map for the existing CRM / sales workflow.
4. Product variant, price, stock and campaign-state consistency matrix for 10–20 priority SKUs.
5. Test cases for mobile, desktop, pre-order, sold-out variants, bank offers and campaign expiry.
6. Event specification: `gifting_cta_click`, `form_start`, `form_error`, `form_submit`, `lead_qualified`, `quote_sent`, `quote_accepted`, `order_paid`.
7. Two-week experiment plan and baseline measurement template.

### Success measures

- 100% of valid form submissions reach the agreed CRM destination.
- 100% of sampled SKU/variant prices match the displayed selected variant.
- Qualified-enquiry rate, form completion rate and form error rate are measurable.
- First-response time and quote turnaround are measured by segment.
- Quote-to-order rate and revenue per qualified enquiry are reported after enough volume.

No conversion uplift is promised. A lift can only be claimed after an agreed baseline and controlled test.

## Contact-route verification and outreach boundary

- The live [corporate-orders page](https://www.solara.in/pages/corporate-orders) publishes a corporate enquiry form and phone number **+91 90595 33385**.
- The general [contact page](https://www.solara.in/pages/contact-us) publishes customer-support email `support@solara.in`; it is not assumed to be the B2B buyer route.
- The connected prospect record contains a named B2B email route, but a public web search did not independently confirm that address on the live site. Do not use it until verified.
- No email, form submission, phone call or other outreach has been sent. Pipeline record remains unchanged.

## Why this is the best current sample

SOLARA already has a public corporate gifting proposition, published order thresholds, multi-address delivery and an enquiry form. That makes the proposed pilot concrete and bounded. The company also has a recent, official growth signal. The work can be evaluated through form and quote metrics rather than vague “AI transformation” claims.

## Evidence links

1. [Faering Capital — SOLARA $27m round, 15 Dec 2026](https://www.faeringcapital.com/solara-raises-27-million-funding-from-faering-capital)
2. [SOLARA homepage](https://www.solara.in/)
3. [Corporate gifting](https://www.solara.in/pages/corporate-gifting)
4. [Corporate orders form](https://www.solara.in/pages/corporate-orders)
5. [Contact page](https://www.solara.in/pages/contact-us)
6. [Cast Iron Complete Kitchen Set](https://www.solara.in/products/cast-iron-ultimate-savings-combo-copy-1)
7. [23L Air Fryer Oven](https://www.solara.in/products/solara-air-fryer-oven-23l-extra-large)
