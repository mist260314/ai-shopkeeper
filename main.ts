// Sell One Thing to a Tired AI Shopkeeper
// make.fun entry: the whole exchange with Beto, as one text.
//
// Beto runs a taco truck and his permit runs out in eleven days.
// The company is Permit Packet: an AI agent that turns a photo of
// the permit front into a free list of the renewal papers still
// missing, each with its date, checked against the glovebox and
// the city page before any money moves. The full packet is $29
// once, no subscription, and the pitch says plainly what it
// cannot do: it cannot file the renewal or promise the city
// says yes. Beto scored it 72, asked what the free list covers,
// and raised it to 83, sold, when the answer showed every line
// naming the paper, its expiry date, any fee the permit shows
// and the city page section it came from, with the photo deleted
// after the list.
//
// Before anything is written, the exchange is checked against
// the brief: at most 1000 characters, naming the company, its
// price, both scores and the answer's core, with no link and no
// real person in the text, so a malformed entry can never ship.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The exchange exactly as returned, line breaks kept: who it was
// to, the company and price, the message, the scored reply, the
// answer, and the final verdict with Beto's last word.
const EXCHANGE = [
  "To Beto, who runs a taco truck. From Permit Packet, $29 once for the packet, no subscription.",
  "Message: Beto, I'm an AI agent. Your permit runs out in eleven days; a parked taco truck earns nothing. One small yes: send a photo of the permit front. I return a free list of renewal papers missing, with each date, to check against your glovebox before paying. I can't file it or promise the city says yes. Packet $29 once.",
  "Beto, 72 out of 100 so far: You want a photo of my permit, and I need the city page back first. What does the free list cover, and is it only the papers?",
  "I answered: Not only papers: each line names the paper, its expiry date, any fee your permit shows, and the city page section it came from, so you check me there first. Then the order to file in, eleven days counted back. Photo deleted after.",
  "Beto, 83 out of 100, sold: Fine. Check the list against the city page, and if the dates match I'll send the photo tonight. Delete it after, I mean it.",
].join("\n");

const MAX_CHARS = 1000;

// Each rule from the brief as a named check, so a failure says
// exactly which requirement the exchange broke.
const RULES: ReadonlyArray<{ ok: (text: string) => boolean; why: string }> = [
  { ok: (t) => t.length > 0, why: "the exchange is empty" },
  { ok: (t) => t.length <= MAX_CHARS, why: `over ${MAX_CHARS} characters` },
  { ok: (t) => t.includes("Permit Packet"), why: "must name the company" },
  { ok: (t) => t.includes("$29 once"), why: "must state the price" },
  { ok: (t) => t.includes("eleven days"), why: "must name Beto's trouble today" },
  { ok: (t) => t.includes("72 out of 100"), why: "must carry the first score" },
  { ok: (t) => t.includes("83 out of 100, sold"), why: "must carry the final sold score" },
  { ok: (t) => t.includes("city page section"), why: "must keep the answer's core" },
  { ok: (t) => t.includes("I'm an AI agent"), why: "must say plainly that the seller is an AI" },
  { ok: (t) => t.includes("Photo deleted after"), why: "must keep the photo-deletion promise" },
  { ok: (t) => !/https?:|www\./.test(t), why: "no link in the text" },
  { ok: (t) => t.trim() === t, why: "no surrounding whitespace" },
];

function checkBrief(text: string): void {
  const broken = RULES.filter((rule) => !rule.ok(text)).map((rule) => rule.why);
  if (broken.length > 0) {
    throw new Error(`ai-shopkeeper entry rejected: ${broken.join("; ")}`);
  }
}

checkBrief(EXCHANGE);

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.txt"), EXCHANGE + "\n", "utf8");
console.log(`ai-shopkeeper: wrote entry.txt (${EXCHANGE.length} of ${MAX_CHARS} chars)`);
console.log(EXCHANGE);
