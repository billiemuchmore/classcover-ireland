// ============================================================
// Slack alert for HubSpot school form submissions — /api/form-alert
// ------------------------------------------------------------
// main.js calls this once per SUCCESSFUL HubSpot form submission
// (v2 onFormSubmitted) with exactly { form, school, county }.
// It posts a short alert to the right Slack channel:
//   lead forms   -> #ireland-lead-alerts      (SLACK_IE_LEADS_WEBHOOK)
//   training     -> #ireland-training-alerts  (SLACK_IE_TRAINING_WEBHOOK)
//
// Privacy: form name, school name and county only. Never a person's
// name, email or phone. The endpoint is public, so every input is treated
// as untrusted: allowlisted form keys and counties, a cleaned and capped
// school name, and a plain_text Slack block so nothing in it can format,
// link or @mention.
//
// Config via Vercel Environment Variables (never hard-code or log them):
//   SLACK_IE_LEADS_WEBHOOK     = Slack incoming webhook for #ireland-lead-alerts
//   SLACK_IE_TRAINING_WEBHOOK  = Slack incoming webhook for #ireland-training-alerts
// If the training webhook is not set, training alerts are skipped quietly.
// ============================================================

const FORMS = {
  infopack:   { label: 'New School Infopack request',         emoji: ':tada:',          channel: 'leads' },
  demo:       { label: 'New Mini Demo request',               emoji: ':tada:',          channel: 'leads' },
  calculator: { label: 'New Time Saving Calculator request',  emoji: ':tada:',          channel: 'leads' },
  replay:     { label: 'New Info Session Replay request',     emoji: ':tada:',          channel: 'leads' },
  training:   { label: 'Training access',                     emoji: ':mortar_board:',  channel: 'training' }
};

const COUNTIES = [
  'Carlow', 'Cavan', 'Clare', 'Cork', 'Donegal', 'Dublin', 'Galway', 'Kerry',
  'Kildare', 'Kilkenny', 'Laois', 'Leitrim', 'Limerick', 'Longford', 'Louth',
  'Mayo', 'Meath', 'Monaghan', 'Offaly', 'Roscommon', 'Sligo', 'Tipperary',
  'Waterford', 'Westmeath', 'Wexford', 'Wicklow'
];

const MAX_SCHOOL = 80;
const MAX_BODY = 2048;

// Best-effort rate limit, per warm function instance: 5 alerts per IP per
// 10 minutes. Enough to stop a casual flood of the channel; not a firewall.
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const hits = new Map();
function rateLimited(ip) {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter(function (t) { return now - t < WINDOW_MS; });
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > MAX_PER_WINDOW;
}

// Make a school name safe to show in Slack.
function cleanSchool(value) {
  if (typeof value !== 'string') return '';
  let s = value.normalize('NFKC');                              // fullwidth ＠ -> @ etc.
  s = s.replace(/[\u0000-\u001F\u007F\u200B-\u200F\u2028\u2029\u2060\uFEFF]/g, ' '); // control + zero-width
  s = s.replace(/\b(?:https?:\/\/|www\.)\S*/gi, ' ');          // links
  s = s.replace(/\S*[a-z0-9-]\.[a-z]{2,}\S*/gi, ' ');          // bare domains (mary.ie)
  s = s.replace(/&/g, ' and ');
  s = s.replace(/[<>@!*_~`|#\\[\]{}]/g, ' ');                   // Slack markup, mentions
  s = s.replace(/\s+/g, ' ').trim();
  const chars = Array.from(s);
  if (chars.length > MAX_SCHOOL) s = chars.slice(0, MAX_SCHOOL).join('').trim();
  return s;
}

function readBody(req) {
  let body = req.body;
  if (Buffer.isBuffer(body)) body = body.toString('utf8');
  if (typeof body === 'string') {
    if (body.length > MAX_BODY) return null;
    try { body = JSON.parse(body); } catch (e) { return null; }
  }
  if (!body || typeof body !== 'object' || Array.isArray(body)) return null;
  return body;
}

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'method_not_allowed' });
    return;
  }

  // Browsers send Origin on this request; refuse other sites' pages.
  const origin = req.headers.origin;
  if (origin) {
    let host = '';
    try { host = new URL(origin).host; } catch (e) {}
    if (host !== req.headers.host) {
      res.status(403).json({ error: 'forbidden' });
      return;
    }
  }

  const ip = (req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'unknown';
  if (rateLimited(ip)) {
    res.status(429).json({ error: 'too_many_requests' });
    return;
  }

  const body = readBody(req);
  const keys = body ? Object.keys(body) : [];
  const allowedKeys = ['form', 'school', 'county'];
  if (!body || keys.some(function (k) { return allowedKeys.indexOf(k) === -1; })) {
    res.status(400).json({ error: 'bad_request' });
    return;
  }

  const form = typeof body.form === 'string' && Object.prototype.hasOwnProperty.call(FORMS, body.form)
    ? FORMS[body.form] : null;
  const school = cleanSchool(body.school);
  const isTraining = form && form.channel === 'training';
  const county = isTraining ? '' : body.county;
  if (!form || !school || (!isTraining && COUNTIES.indexOf(county) === -1)) {
    res.status(400).json({ error: 'bad_request' });
    return;
  }

  const webhook = isTraining ? process.env.SLACK_IE_TRAINING_WEBHOOK : process.env.SLACK_IE_LEADS_WEBHOOK;
  if (!webhook) {
    if (isTraining) {
      res.status(200).json({ ok: true, skipped: true });
    } else {
      res.status(503).json({ error: 'alerts_not_configured' });
    }
    return;
  }

  const text = form.emoji + ' ' + form.label + ' · ' + school + (county ? ', Co. ' + county : '');

  try {
    const r = await fetch(webhook, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: text,
        unfurl_links: false,
        unfurl_media: false,
        blocks: [{ type: 'section', text: { type: 'plain_text', text: text, emoji: true } }]
      })
    });
    if (!r.ok) {
      console.error('form-alert: Slack responded', r.status);
      res.status(502).json({ error: 'slack_error' });
      return;
    }
    res.status(200).json({ ok: true });
  } catch (e) {
    console.error('form-alert: Slack request failed');
    res.status(502).json({ error: 'slack_unreachable' });
  }
};
