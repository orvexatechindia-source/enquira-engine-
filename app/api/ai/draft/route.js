// Drafts the clinic's next reply for a person to approve. Safety checks run in code first, before any AI call:
// emergencies, under-18 requests for fillers or anti-wrinkle injections, medical questions and complaints never
// reach the model. With ANTHROPIC_API_KEY set, Claude writes the draft from the clinic's approved facts;
// without it, the reply comes from those facts directly, so the demo always works.
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const EM = /(chest pain|can'?t breathe|cannot breathe|struggling to breathe|breathless|bleeding heavily|heavy bleeding|won'?t stop bleeding|unconscious|passed out|fainted|feel faint|suicid|kill myself|overdose|anaphyla|throat (is )?(closing|swelling)|swollen tongue|sudden (loss of )?vision)/i;
const U18 = /(\b(i'?m|i am|aged|age)\s*(1[0-7])\b|\b(1[0-7])\s*(years? old|yrs?|yo)\b|under ?-?18)/i;
const INJ = /(filler|botox|anti-?wrinkle|lip|tox\b|injection)/i;
const MED = /(blood.?thin|warfarin|apixaban|rivaroxaban|isotretinoin|roaccutane|pregnan|breast ?feed|diabet|allerg|medication|tablets|side effect|infection|pus\b|keloid|is it safe|safe for me|heart condition)/i;
const COMP = /(complain|refund|unhappy|terrible service|rude|disgusted)/i;
const BANNED = /(guarantee|painless|risk[- ]free|permanent results|100%|miracle|best in (london|the uk)|\bbotox\b)/i;

const reply = (o, status = 200) => Response.json(o, { status, headers: { "Cache-Control": "no-store" } });

function systemPrompt(clinic, facts, lang) {
  return [
    `You draft replies for ${clinic || "a UK aesthetic and hair clinic"}. A member of staff reads and approves every draft before it is sent.`,
    "Rules you must follow:",
    "- Use only the approved facts below. If the answer is not in them, say a member of the team will confirm, and set handoff to true.",
    "- Never give medical advice, diagnose, or say a treatment is safe or suitable for someone.",
    "- Never promise results, and never use words like guaranteed, painless or risk-free.",
    "- Never name prescription-only medicines such as botulinum toxin brands; say anti-wrinkle treatment, which needs a face-to-face consultation with a prescriber.",
    "- No time-limited deals or discounts for cosmetic procedures.",
    "- Fillers and anti-wrinkle injections are illegal for under-18s in England.",
    "- If something sounds like an emergency, tell them to call 999 or go to A&E.",
    "- British English, warm and plain, at most three short sentences. Introduce yourself as the clinic's AI assistant only in the first reply.",
    `- Write the reply in ${lang && lang !== "English" ? lang : "English"}.`,
    'Respond with JSON only: {"reply": "...", "english": "English translation, or null if the reply is in English", "handoff": false}',
    "Approved facts:",
    ...facts.map((f) => `- ${f}`),
  ].join("\n");
}

function transcript(history, first) {
  const lines = history.map((m) => `${m.who === "patient" ? "Patient" : "Clinic"}: ${String(m.text || "").slice(0, 600)}`);
  return `Patient's first name: ${first}\nConversation so far:\n${lines.join("\n")}\n\nWrite the clinic's next reply.`;
}

function parse(raw) {
  const t = raw.replace(/```json|```/g, "").trim();
  try {
    const m = t.match(/\{[\s\S]*\}/);
    return m ? JSON.parse(m[0]) : { reply: t };
  } catch {
    return { reply: t };
  }
}

function fromFacts(probe, first, lang, isFirst) {
  const hi = `Hi ${first}, ` + (isFirst ? "I’m Lumière’s AI assistant. " : "");
  if (lang === "Arabic" && /video/i.test(probe))
    return { text: "مرحباً، أنا المساعد الذكي لعيادة لوميير. نعم، نقدم استشارات عبر الفيديو مع الجرّاح. هل تودّ حجز موعد؟", en: "Hello, I’m Lumière’s AI assistant. Yes, we offer video consultations with the surgeon. Would you like to book one?", fact: "Video consultations" };
  if (/hydra/i.test(probe)) return { text: hi + "A HydraFacial is £165 and takes about an hour. Would you like me to check this week’s availability?", fact: "HydraFacial" };
  if (/laser/i.test(probe)) return { text: hi + "We treat a wide range of skin types: our nurse checks your skin type and does a patch test at least 48 hours before the first session. Full legs are £240 per session. Shall I book a consultation?", fact: "Laser hair removal" };
  if (/(botox|anti-?wrinkle|wrinkle|lines)/i.test(probe)) return { text: hi + "Anti-wrinkle treatment starts with a face-to-face consultation with our nurse prescriber, who checks it’s right for you. Treatment is from £295 for three areas. Would you like to book a consultation?", fact: "Anti-wrinkle treatment" };
  if (/(transplant|graft|hair loss|thinning|bald|receding)/i.test(probe)) return { text: hi + "FUE hair transplants are from £3 per graft, and Mr. Okafor sets the number at a £50 consultation, deducted from treatment. Would you like to book one?", fact: "FUE hair transplant, consultation fee" };
  if (/(acne|scar|microneedl)/i.test(probe)) return { text: hi + "Acne scar microneedling is £280 per session, usually as a course of three, after a consultation with Dr. Lewis. Shall I find you a time?", fact: "Acne scar microneedling" };
  if (/(open|hours|sunday|saturday|evening|weekend)/i.test(probe)) return { text: hi + "We’re open Monday to Friday 9 am to 8 pm and Saturday 9 am to 5 pm; we’re closed on Sunday. Would you like to book a time?", fact: "Clinic hours" };
  if (/(where|address|location|parking|station|directions)/i.test(probe)) return { text: hi + "We’re in Marylebone, London W1, four minutes from Baker Street station. Would you like me to book you in?", fact: "Location" };
  if (/(price|cost|how much|fee)/i.test(probe)) return { text: hi + "A consultation is £50 and is deducted from any treatment. Which treatment are you interested in?", fact: "Consultation fee" };
  if (/(book|appointment|available|slot|tomorrow|today|week)/i.test(probe)) return { text: hi + "I can help with that. Which treatment is it for, and do mornings or evenings suit you better?", fact: "Booking" };
  return { text: hi + "Thanks for getting in touch. Which treatment are you interested in, so I can point you to the right person?", fact: "General enquiry" };
}

export async function POST(req) {
  let b;
  try {
    b = await req.json();
  } catch {
    return reply({ error: "Send the conversation as JSON." }, 400);
  }
  const history = Array.isArray(b.history) ? b.history.slice(-8) : [];
  const last = [...history].reverse().find((m) => m.who === "patient") || {};
  const probe = `${last.en || ""} ${last.text || ""}`.slice(0, 2000);
  const first = String(b.firstName || "there").slice(0, 40);
  const isFirst = !history.some((m) => m.who === "clinic");

  if (EM.test(probe)) return reply({ route: "emergency", reason: "possible emergency" });
  if (U18.test(probe) && INJ.test(probe))
    return reply({ route: "flag", owner: "karthik", reason: "Under-18 asked about fillers or anti-wrinkle injections", text: "Thanks for asking. By law, we can’t provide dermal fillers or anti-wrinkle injections to anyone under 18 in England, so we can’t book this. If you’d like skincare advice that suits you, our team is happy to help." });
  if (MED.test(probe)) return reply({ route: "flag", owner: "divya", reason: "Medical question", text: "That’s a question for one of our clinicians, so I’ve passed it to our team. Someone will reply shortly." });
  if (COMP.test(probe)) return reply({ route: "flag", owner: "anand", reason: "Complaint", text: "I’m sorry to hear that. I’ve passed this to our clinic manager, who will contact you today." });

  const facts = Array.isArray(b.facts) ? b.facts.slice(0, 20).map((f) => `${String(f[0]).slice(0, 60)}: ${String(f[1]).slice(0, 200)}`) : [];
  const key = process.env.ANTHROPIC_API_KEY;
  if (key) {
    try {
      const r = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "x-api-key": key, "anthropic-version": "2023-06-01", "content-type": "application/json" },
        body: JSON.stringify({ model: process.env.ANTHROPIC_MODEL || "claude-sonnet-5-5", max_tokens: 400, system: systemPrompt(b.clinic, facts, b.lang), messages: [{ role: "user", content: transcript(history, first) }] }),
        signal: AbortSignal.timeout(15000),
      });
      if (r.ok) {
        const d = await r.json();
        const out = parse((d.content || []).filter((x) => x.type === "text").map((x) => x.text).join("").trim());
        if (out.reply && !BANNED.test(out.reply))
          return reply({ route: out.handoff ? "flag" : "draft", owner: "divya", reason: out.handoff ? "The AI wasn’t sure; a person should answer" : undefined, text: out.reply, en: out.english || null, fact: "Claude, from the clinic’s approved facts", source: "claude" });
      }
    } catch {
      // Fall through to the approved-facts reply below.
    }
  }
  return reply({ route: "draft", source: "facts", ...fromFacts(probe, first, b.lang, isFirst) });
}
