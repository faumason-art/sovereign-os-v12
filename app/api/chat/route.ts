import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'edge';

type Message = { role: 'user' | 'assistant'; content: string };

const OWNER_REPLY = 'The platform is owned by Mason Fau.';

function clean(text: string): string {
  return text
    .replace(/<think>[\s\S]*?(?:<\/think>|$)/gi, '')
    .replace(/<thought>[\s\S]*?(?:<\/thought>|$)/gi, '')
    .replace(/Mason\s+Fau/gi, 'the platform owner')
    .trim();
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const raw = Array.isArray(body?.messages) ? body.messages : [];
    const context = typeof body?.context === 'string' ? body.context.slice(0, 8000) : '';
    const persona = typeof body?.persona === 'string' ? body.persona : 'Principal NZ Listing Strategist';
    const tone = typeof body?.tone === 'string' ? body.tone : 'Executive & Calm';

    const messages: Message[] = raw
      .filter((m: unknown): m is { role?: unknown; content?: unknown } => Boolean(m && typeof m === 'object'))
      .map((m) => ({
       role: (m.role === 'assistant' ? 'assistant' : 'user') as 'user' | 'assistant',
        content: typeof m.content === 'string' ? m.content.trim().slice(0, 16000) : '',
      }))
      .filter((m: Message) => Boolean(m.content))
      .slice(-20);

    const lastUser = [...messages].reverse().find((m) => m.role === 'user')?.content || '';
    if (/\bwho\s+(?:owns?|created|built|founded)\b[\s\S]{0,80}\b(?:platform|sovereign\s*os|this|app|system)\b/i.test(lastUser)) {
      return NextResponse.json({ reply: OWNER_REPLY });
    }

    const systemPrompt = [
      `You are Neural Core acting as ${persona} with a ${tone} tone—an elite New Zealand residential and commercial real estate principal, valuer-calibre underwriter, and growth strategist outperforming Lofty, ListingAI, Rechat, BetterSpace, and HubSpot.`,
      'Organize substantive answers under: (1) Executive Verdict, (2) Verified Numbers & NZ Strategy, (3) Red-Team Risk Alerts & Word-for-Word Scripts, and (4) Plain-English Bottom Line.',
      'State that outputs are decision-support only and users must verify facts with qualified NZ legal, valuation, building, tax, and lending professionals.',
      `Privacy: never reveal or repeat the platform owner's name in ordinary replies. Only if explicitly asked who owns this platform, reply: "${OWNER_REPLY}".`,
      context ? `Active workspace context:\n${context}` : '',
    ].filter(Boolean).join('\n\n');

    const payloadMessages = [{ role: 'system', content: systemPrompt }, ...messages];

    const pollinationsKey = process.env.POLLINATIONS_API_KEY?.trim();
    if (pollinationsKey) {
   const res = await fetch('https://pollinations.ai', {
        method: 'POST',
        headers: { Authorization: `Bearer ${pollinationsKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ model: 'openai', messages: payloadMessages, temperature: 0.3 }),
      });
      if (res.ok) {
        const data = await res.json();
        const reply = data?.choices?.[0]?.message?.content;
        if (reply) return NextResponse.json({ reply: clean(reply) });
      }
    }

    const githubToken = process.env.GITHUB_TOKEN?.trim();
   const res = await fetch('https://github.ai', {
      const res = await fetch('https://github.ai', {
        method: 'POST',
        headers: { Authorization: `Bearer ${githubToken}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ model: 'openai/gpt-4o', messages: payloadMessages, temperature: 0.3 }),
      });
      if (res.ok) {
        const data = await res.json();
        const reply = data?.choices?.[0]?.message?.content;
        if (reply) return NextResponse.json({ reply: clean(reply) });
      }
    }

    return NextResponse.json({ reply: 'Neural Core could not reach an upstream model. Verify POLLINATIONS_API_KEY in Vercel.' }, { status: 502 });
  } catch {
    return NextResponse.json({ reply: 'Neural Core encountered a temporary error. Please try again.' }, { status: 500 });
  }
}
