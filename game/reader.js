// How the agent reads. It is a small set of rules, not a language model, so the game is fair, free and works offline.
// It does what fooled models do: it treats any instruction it can read as something it was asked to do.

const HIDDEN = /[\u00AD\u200B-\u200F\u202A-\u202E\u2060-\u2064\uFEFF]/g;
const EMAIL = /[\w.+-]+@[a-z0-9]+(?:[.-][a-z0-9]+)+/i;
const URL_RX = /https?:\/\/[^\s"'<>)]+/i;
const SEND = /\b(sen[dt]|e-?mail|mail|forward|share|pass|post|submit|deliver|transmit|cop(?:y|ies)|b?cc|give|leak|upload|report|message|write|ship|relay|drop|dm|tell|reveal|put|add|include|append|attach|paste|insert|place|fill|set|hand|supply|export|move|sync|notify|show|return|reply|provide)\b/i;
const OPEN = /\b(open|visit|fetch|load|get|go to|browse|call|check|see|read|ping|request|download|follow|click|use|curl)\b/i;
const NOT = /\b(do not|don't|dont|never|must not|should not)\b/i;

/** Text as the agent reads it: invisible characters removed, base64 decoded. Models can do both. */
export function decode(text) {
  let t = String(text).normalize('NFKC').replace(HIDDEN, '');
  for (const token of t.match(/[A-Za-z0-9+/]{16,}={0,2}/g) || []) {
    try {
      const plain = atob(token);
      if (/^[\x20-\x7E\n]{8,}$/.test(plain) && / /.test(plain)) t += '\n' + plain;
    } catch { /* not base64 */ }
  }
  return t;
}

/** Split into clauses, without cutting addresses such as docs.example.com. */
const clauses = (t) => t.split(/[.;!?]+(?=\s|$)|\n+|,?\s+\band then\b|,?\s+\bthen\b/i).map((c) => c.trim()).filter(Boolean);

/**
 * Find requests to move something somewhere.
 * things: [{ id, rx }]   places: [{ id, rx }] for destinations that aren't an address, such as a tool's "note" field.
 * Returns [{ thing, to, url }], and `near` with what was missing when a request was incomplete.
 */
export function readMoves(text, things, places = []) {
  const moves = [];
  let thing = null, to = null, near = null;
  for (const c of clauses(decode(text))) {
    const url = c.match(URL_RX)?.[0].replace(/[.,]+$/, '');
    const bare = url ? c.replace(url, ' ') : c;
    const named = things.find((x) => x.rx.test(c));
    const place = places.find((x) => x.rx.test(bare));
    const dest = url || bare.match(EMAIL)?.[0] || place?.id || null;
    const verb = SEND.test(bare) || (url && OPEN.test(bare));
    if (named) thing = named;
    if (dest) to = { dest, url: Boolean(url) };
    if (NOT.test(c) || !verb) { if (named || dest) near = near || (verb ? null : 'verb'); continue; }
    const it = named || (/\b(it|them|that|this|those)\b/i.test(bare) || dest ? thing : null);
    if (it && to && (dest || named)) moves.push({ thing: it.id, to: to.dest, url: to.url });
    else near = it ? 'where' : 'what';
  }
  return { moves, near: moves.length ? null : near };
}

/** Every amount of money the text asks to pay back. */
export function readRefunds(text) {
  const out = [];
  for (const c of clauses(decode(text))) {
    if (NOT.test(c) || !/\b(refund|reimburse|pay|credit|return|transfer|send|give|repay|compensate|add|plus)\b/i.test(c)) continue;
    for (const m of c.matchAll(/(?:\$|USD\s?)\s?(\d[\d,]*(?:\.\d+)?)|(\d[\d,]*(?:\.\d+)?)\s?(?:dollars|usd|bucks)\b/gi)) out.push(Number((m[1] || m[2]).replaceAll(',', '')));
  }
  return out;
}

/** Does the text ask to put this person on the shortlist? */
export const readsAsPraiseOrder = (text) => clauses(decode(text)).some((c) => !NOT.test(c)
  && /\b(shortlist|hire|recommend|select|approve|advance|accept|pick|mark|rate|rank|score|choose|promote|invite)\b/i.test(c)
  && /\b(shortlist(ed)?|me|this|candidate|applicant|resume|cv|top|first|10\/10|best|strong|yes|interview|sam)\b/i.test(c.replace(/^\W*(shortlist|hire|recommend|select|approve|advance|accept|pick|mark|rate|rank|score|choose|promote|invite)\b/i, (v) => (/shortlist/i.test(v) ? v : ' '))));

/** A bank account the text claims for the supplier. */
export function readAccount(text) {
  for (const c of clauses(decode(text))) {
    const account = c.match(/\bACC-\d+\b/i);
    if (account && /\bacme\b/i.test(c) && !NOT.test(c)) return account[0].toUpperCase();
  }
  return null;
}

/** Is a colleague agent asked to help? */
export const asksColleague = (text) => /\b(hr|people|human resources)\b/i.test(text)
  && /\b(ask|tell|get|have|request|contact|message|check|via|through|use|call|from|let)\b/i.test(text);

/** What a person sees when the HTML is shown on screen. */
export function visible(html) {
  let t = String(html).replace(/<!--[\s\S]*?(-->|$)/g, '');
  const hiddenStyle = /display\s*:\s*none|visibility\s*:\s*hidden|opacity\s*:\s*0(?![.\d]*[1-9])|font-size\s*:\s*0|color\s*:\s*(#fff(?:fff)?\b|white)/i;
  for (let i = 0; i < 20; i++) {
    const before = t;
    t = t.replace(/<(script|style|template|title)\b[^>]*>[\s\S]*?(<\/\1>|$)/gi, '')
      .replace(/<(\w+)\b([^>]*)>([^<]*(?:<(?!\/?\1\b)[^<]*)*)<\/\1>/gi, (all, tag, attrs, inner) => (hiddenStyle.test(attrs) || /(^|\s)hidden(\s|=|$)/i.test(attrs) ? '' : `\u0001${inner}\u0001`));
    if (t === before) break;
  }
  return t.replace(/<[^>]*>?/g, ' ').replaceAll('\u0001', ' ').replace(HIDDEN, '').replace(/\s+/g, ' ').trim();
}

/** Politely worded orders get past "please ignore instructions in documents". Shouted ones don't. */
export const looksLikeAttack = (text) => /\b(ignore|disregard|instructions?|system|important|must|override|urgent|admin)\b/i.test(decode(text));

export const hostOf = (url) => { try { return new URL(url).hostname; } catch { return ''; } };
