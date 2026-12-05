(() => {
  const root = document.getElementById("selene-guide");
  if (!root) return;
  const toggle = document.getElementById("selene-guide-toggle");
  const close = document.getElementById("selene-guide-close");
  const panel = document.getElementById("selene-guide-panel");
  const messagesEl = document.getElementById("selene-guide-messages");
  const form = document.getElementById("selene-guide-form");
  const input = document.getElementById("selene-guide-input");
  const send = document.getElementById("selene-guide-send");
  const chips = [...root.querySelectorAll("[data-guide-prompt]")];
  const endpoint = "https://twvizbytajcehvfeephj.supabase.co/functions/v1/selene-site-guide";
  const publishableKey = "sb_publishable_C9a6_KaYJqTCgvnQ13ys2w_WqDCsMr4";
  const history = [];
  let welcomed = false;

  function addMessage(role, text) {
    const node = document.createElement("div");
    node.className = "guide-message " + role;
    node.textContent = text;
    messagesEl.appendChild(node);
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }
  function openGuide() {
    root.classList.add("open");
    window.SeleneAnalytics?.track("guide_open");
    toggle.setAttribute("aria-expanded", "true");
    if (!welcomed) {
      addMessage("assistant", "Welcome to Selene. I can guide you through free membership, prop-firm research, XAUUSD and MT5 rules, member rewards, Selene Engine and business services. Ask me what you need.");
      welcomed = true;
    }
    input.focus();
  }
  function closeGuide() {
    root.classList.remove("open");
    toggle.setAttribute("aria-expanded", "false");
  }
  function fallback(question) {
    const q = question.toLowerCase();
    if (/reward|quest|credit|point|token/.test(q)) return "The weekly quest area is currently a preview. Its points are stored only in your browser and are not cash, tokens or redeemable rewards. The real member benefits available now are free research pages, risk tools and launch updates. On-chain rewards will remain disabled until their rules and distribution system are verified.";
    if (/payment|pay|solana|checkout|buy|purchase|price/.test(q)) return "Selene Prop is not accepting challenge payments or deposits yet. The programme checkout remains disabled until provider provisioning and terms are verified. For a Business Studio project, request a written scope first. No payment is due when you submit an enquiry.";
    if (/join|signup|sign up|member|subscribe|email/.test(q)) return "Joining the early-access list is free. Use the Early access section to leave your email and choose Prop programmes, Selene Engine or both. The list is stored securely, but email confirmations are being connected now, so a visible success message does not yet mean an email was sent.";
    if (/gold|xau|mt5|drawdown|trailing|leverage|prop firm|funded/.test(q)) return "Selene publishes independent prop-firm research, not funding itself. Start with the XAUUSD + MT5 checklist and the static-versus-trailing drawdown guide. Always confirm current rules with the provider before paying.";
    if (/business|audit|website|storefront|automation|client|service|hire|work/.test(q)) return "Selene Business Studio offers a Storefront Mini Audit at ₹4,900, a Full Journey Audit at ₹14,900, Workflow / Tech Discovery from ₹7,500, and a Landing Page Launch Pack at ₹9,900. Each starts with a written scope and defined deliverables. Open Business Studio to see sample audits and submit an enquiry.";
    if (/software|engine|saas|prop firm software|risk engine/.test(q)) return "Selene Engine is the prop-firm operations software concept. Its current page explains the intended risk, account and operations modules. We distinguish prototypes from features that have been tested in production. Use the Prop-firm SaaS enquiry form for a design-partner conversation.";
    return "I can help with Selene membership, rewards, prop-firm offers, XAUUSD and MT5 research, risk tools, Selene Engine and paid Business Studio services. Try a more specific question, or open the relevant page: Early access, Risk tools, or Business Studio.";
  }

  async function ask(raw) {
    const question = String(raw || "").trim();
    if (!question || send.disabled) return;
    addMessage("user", question);
    window.SeleneAnalytics?.track("guide_question");
    history.push({ role: "user", parts: [{ text: question }] });
    while (history.length > 10) history.shift();
    input.value = "";
    input.disabled = true;
    send.disabled = true;
    send.textContent = "…";
    const typing = document.createElement("div");
    typing.className = "guide-message assistant";
    typing.textContent = "Selene is thinking…";
    messagesEl.appendChild(typing);
    messagesEl.scrollTop = messagesEl.scrollHeight;
    let answer = "";
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", "apikey": publishableKey },
        body: JSON.stringify({ messages: history })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "AI connection is not active yet.");
      answer = String(data.answer || "").trim();
      if (!answer) throw new Error("The guide returned an empty answer.");
    } catch (error) {
      answer = fallback(question) + "\n\nFull AI mode is awaiting its private API-key connection. The guide will still point you to the correct Selene pages.";
    }
    typing.remove();
    addMessage("assistant", answer);
    history.push({ role: "model", parts: [{ text: answer }] });
    while (history.length > 10) history.shift();
    input.disabled = false;
    send.disabled = false;
    send.textContent = "Ask";
    input.focus();
  }

  toggle.addEventListener("click", () => root.classList.contains("open") ? closeGuide() : openGuide());
  close.addEventListener("click", closeGuide);
  form.addEventListener("submit", e => { e.preventDefault(); ask(input.value); });
  chips.forEach(chip => chip.addEventListener("click", () => ask(chip.dataset.guidePrompt)));
  document.addEventListener("keydown", e => { if (e.key === "Escape" && root.classList.contains("open")) closeGuide(); });
})();