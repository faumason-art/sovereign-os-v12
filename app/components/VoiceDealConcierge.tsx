'use client';

import { FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import { AudioLines, Check, ChevronLeft, ChevronRight, LoaderCircle, Mic, MicOff, Send, Sparkles, Volume2, VolumeX } from 'lucide-react';

type SpeechRecognitionResultLike = { transcript: string };
type SpeechRecognitionEventLike = { resultIndex: number; results: ArrayLike<ArrayLike<SpeechRecognitionResultLike>> };
type SpeechRecognitionLike = {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};
type SpeechRecognitionConstructor = new () => SpeechRecognitionLike;
type SpeechWindow = Window & { SpeechRecognition?: SpeechRecognitionConstructor; webkitSpeechRecognition?: SpeechRecognitionConstructor };
type Message = { role: 'user' | 'assistant'; text: string };

type WizardAnswers = { suburb: string; propertyType: string; priceCv: string; conditionRent: string; goal: string; timeline: string };

const wizardQuestions: { key: keyof WizardAnswers; title: string; prompt: string; placeholder: string; options?: string[] }[] = [
  { key: 'suburb', title: 'Suburb & property type', prompt: 'Where is the property, and what type of property is it?', placeholder: 'e.g. Lower Hutt, Wellington — light industrial' },
  { key: 'priceCv', title: 'Asking price / CV', prompt: 'What is the asking price or current CV (NZD)?', placeholder: 'e.g. Asking $1,250,000; CV $1,100,000' },
  { key: 'conditionRent', title: 'Condition or passing rent', prompt: 'What is its current condition or passing rent?', placeholder: 'e.g. Good condition; passing rent $82,000 pa' },
  { key: 'goal', title: 'Your goal', prompt: 'What is your intended outcome?', placeholder: 'Choose a goal', options: ['Quick Flip', 'Rapid Sale', 'Long-Term Hold', 'Wholesale Syndicate'] },
  { key: 'timeline', title: 'Target closing timeline', prompt: 'What is your target timeline to close?', placeholder: 'e.g. 45 days, subject to finance and due diligence' },
];

function getRecognitionConstructor(): SpeechRecognitionConstructor | undefined {
  if (typeof window === 'undefined') return undefined;
  const speechWindow = window as SpeechWindow;
  return speechWindow.SpeechRecognition ?? speechWindow.webkitSpeechRecognition;
}

export default function VoiceDealConcierge() {
  const [messages, setMessages] = useState<Message[]>([{ role: 'assistant', text: 'Kia ora. I can help you think through a New Zealand property deal, prepare negotiation questions, or explore a market scenario. What would you like to discuss?' }]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [autoSpeak, setAutoSpeak] = useState(false);
  const [listening, setListening] = useState(false);
  const [speechError, setSpeechError] = useState('');
  const [clientIntake, setClientIntake] = useState(false);
  const [wizardOpen, setWizardOpen] = useState(false);
  const [wizardStep, setWizardStep] = useState(0);
  const [wizardAnswers, setWizardAnswers] = useState<WizardAnswers>({ suburb: '', propertyType: '', priceCv: '', conditionRent: '', goal: '', timeline: '' });
  const [wizardBusy, setWizardBusy] = useState(false);
  const [wizardResult, setWizardResult] = useState('');
  const [wizardError, setWizardError] = useState('');
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const speechSupported = useMemo(() => Boolean(getRecognitionConstructor()), []);
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [messages, busy]);
  useEffect(() => () => {
    recognitionRef.current?.stop();
    if (typeof window !== 'undefined') window.speechSynthesis?.cancel();
  }, []);

  function speak(text: string) {
    if (typeof window === 'undefined' || !window.speechSynthesis || !autoSpeak) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-NZ';
    utterance.rate = 1;
    window.speechSynthesis.speak(utterance);
  }

  async function askConcierge(text: string, extraContext = '') {
    const nextMessages = [...messages, { role: 'user' as const, text }];
    setMessages(nextMessages);
    setInput('');
    setBusy(true);
    setSpeechError('');
    try {
      const response = await fetch('/api/chat', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: nextMessages.slice(-12).map((message) => ({ role: message.role, content: message.text })), context: `You are a helpful New Zealand property deal concierge. Keep responses clear and conversational, identify assumptions, avoid claiming current market facts without evidence, and do not provide formal financial, legal, tax or property advice. ${extraContext}` }),
      });
      const data = await response.json() as { reply?: string };
      if (!response.ok || !data.reply) throw new Error(data.reply || 'Concierge could not respond. Please try again.');
      setMessages((current) => [...current, { role: 'assistant', text: data.reply! }]);
      speak(data.reply);
    } catch (error) {
      setMessages((current) => [...current, { role: 'assistant', text: error instanceof Error ? error.message : 'Something went wrong. Please try again.' }]);
    } finally {
      setBusy(false);
    }
  }

  function toggleListening() {
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }
    const Recognition = getRecognitionConstructor();
    if (!Recognition) {
      setSpeechError('Speech recognition is not available in this browser. You can type in the message box instead.');
      return;
    }
    setSpeechError('');
    const recognition = new Recognition();
    recognition.lang = 'en-NZ';
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.onresult = (event) => {
      let transcript = '';
      for (let index = event.resultIndex; index < event.results.length; index += 1) transcript += event.results[index][0]?.transcript ?? '';
      if (transcript) setInput(transcript.trim());
    };
    recognition.onerror = (event) => {
      setListening(false);
      if (event.error !== 'no-speech' && event.error !== 'aborted') setSpeechError(`Microphone issue${event.error ? `: ${event.error}` : ''}. Check browser permissions, then try typing.`);
    };
    recognition.onend = () => {
      setListening(false);
      recognitionRef.current = null;
    };
    recognitionRef.current = recognition;
    try {
      recognition.start();
      setListening(true);
    } catch {
      setListening(false);
      setSpeechError('Could not start speech recognition. Check microphone permissions or type your message.');
    }
  }

  function submitMessage(event: FormEvent) {
    event.preventDefault();
    if (input.trim() && !busy) void askConcierge(input.trim());
  }

  async function generateWizardRoadmap() {
    if (wizardAnswers.suburb.trim().length === 0 || wizardAnswers.priceCv.trim().length === 0 || wizardAnswers.conditionRent.trim().length === 0 || wizardAnswers.goal.trim().length === 0 || wizardAnswers.timeline.trim().length === 0) {
      setWizardError('Complete each of the five answers before generating your roadmap.');
      return;
    }
    setWizardBusy(true);
    setWizardError('');
    setWizardResult('');
    const answers = wizardAnswers;
    const prompt = `Create a tailored end-to-end New Zealand property deal execution roadmap from the following five user-provided answers. Include a short executive summary, ordered actions from now through closing, key documents and specialist checks, negotiation considerations, risks/unknowns, and questions to resolve. Do not invent market data or imply that a sale/closing is guaranteed. Clearly identify assumptions and state that this is general information, not formal professional advice.\n1. Suburb and property type: ${answers.suburb}; ${answers.propertyType}\n2. Asking price / CV: ${answers.priceCv}\n3. Current condition or passing rent: ${answers.conditionRent}\n4. Goal: ${answers.goal}\n5. Target closing timeline: ${answers.timeline}`;
    try {
      const response = await fetch('/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages: [{ role: 'user', content: prompt }], context: 'Rapid Deal Builder wizard: treat these five answers as user-provided and unverified. Produce a practical New Zealand execution roadmap with due-diligence milestones and no unsupported market claims.' }) });
      const data = await response.json() as { reply?: string };
      if (!response.ok || !data.reply) throw new Error(data.reply || 'Could not generate the roadmap. Please try again.');
      setWizardResult(data.reply);
      speak(data.reply);
    } catch (error) {
      setWizardError(error instanceof Error ? error.message : 'Could not generate the roadmap. Please try again.');
    } finally {
      setWizardBusy(false);
    }
  }

  function updateAnswer(key: keyof WizardAnswers, value: string) {
    setWizardAnswers((current) => ({ ...current, [key]: value }));
    setWizardError('');
  }

  const question = wizardQuestions[wizardStep];
  const clientPrompt = 'I am using Client Intake Mode. Ask one clarifying question only if needed. Summarize my situation, stated property and goals, list the next information/documents needed, and suggest suitable NZ professional checks. Do not invent facts or provide formal advice.';

  return <div id="voice-ai-concierge" className="space-y-5">
    <header className="overflow-hidden rounded-2xl border border-cyan-300/20 bg-gradient-to-br from-cyan-950/60 via-slate-900 to-slate-950 p-5 sm:p-7"><div className="flex flex-wrap items-start justify-between gap-4"><div><div className="flex items-center gap-2 text-xs uppercase tracking-[.18em] text-cyan-200"><AudioLines size={16} /> Voice AI · Aotearoa property concierge</div><h1 className="mt-2 text-2xl font-semibold text-white sm:text-3xl">Voice AI Concierge</h1><p className="mt-2 max-w-3xl text-sm leading-6 text-slate-300">Talk through a deal, build a five-answer execution roadmap, or switch to a simplified client intake. Speech features depend on browser support and permissions.</p></div><label className="flex cursor-pointer items-center gap-2 rounded-lg border border-white/10 bg-slate-950/50 px-3 py-2 text-xs text-slate-200"><input type="checkbox" checked={clientIntake} onChange={(event) => setClientIntake(event.target.checked)} className="accent-cyan-300" />Client Intake Mode</label></div></header>

    {!clientIntake && <section className="rounded-2xl border border-white/10 bg-slate-900/70 p-5"><div className="mb-4 flex flex-wrap items-center justify-between gap-3"><div><h2 className="font-semibold text-white">Two-way voice deal concierge</h2><p className="text-xs text-slate-400">Speak a question and send the recognized text to the AI. Replies can be read aloud.</p></div><button type="button" onClick={() => { setAutoSpeak((current) => { if (current && typeof window !== 'undefined') window.speechSynthesis?.cancel(); return !current; }); }} aria-pressed={autoSpeak} className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs ${autoSpeak ? 'border-cyan-300/30 bg-cyan-300/10 text-cyan-100' : 'border-white/10 text-slate-400'}`}>{autoSpeak ? <Volume2 size={15} /> : <VolumeX size={15} />}{autoSpeak ? 'Auto-Speak Replies On' : 'Auto-Speak Replies Off'}</button></div>
      <div className={`relative mx-auto mb-4 grid h-36 w-full max-w-xl place-items-center overflow-hidden rounded-xl border ${listening ? 'border-cyan-300/40 bg-cyan-950/30' : 'border-white/5 bg-slate-950/50'}`} aria-live="polite"><div className={`flex h-16 items-center gap-1 ${listening ? 'animate-pulse' : ''}`} aria-hidden="true">{Array.from({ length: 31 }, (_, index) => <span key={index} className="w-1 rounded-full bg-cyan-300/70" style={{ height: `${12 + ((index * 17 + 11) % (listening ? 48 : 25))}px`, opacity: listening ? 0.45 + ((index % 5) * 0.1) : 0.45 }} />)}</div><div className="absolute bottom-3 text-[10px] uppercase tracking-[.18em] text-slate-500">{listening ? 'Listening · speak now' : 'Voice waveform · ready'}</div></div>
      <div className="flex flex-wrap justify-center gap-2"><button type="button" onClick={toggleListening} disabled={busy} className={`inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-semibold transition ${listening ? 'bg-rose-400 text-slate-950' : 'bg-cyan-300 text-slate-950 hover:bg-cyan-200'} disabled:opacity-50`}>{listening ? <MicOff size={17} /> : <Mic size={17} />}{listening ? 'Stop Listening' : 'Tap to Speak'}</button><span className="self-center text-xs text-slate-500">{speechSupported ? 'Browser speech recognition available' : 'Speech recognition may be unavailable'}</span></div>
      {speechError && <p role="status" className="mx-auto mt-3 max-w-xl text-center text-xs text-amber-200">{speechError}</p>}
    </section>}

    {!clientIntake && <section className="rounded-2xl border border-white/10 bg-slate-900/70 p-5"><div className="mb-4 flex flex-wrap items-center justify-between gap-3"><div><h2 className="font-semibold text-white">5-Question Rapid Deal Builder</h2><p className="text-xs text-slate-400">One question at a time; all five answers go to /api/chat for a tailored roadmap.</p></div><button type="button" onClick={() => { setWizardOpen((current) => !current); setWizardError(''); }} className="rounded-lg border border-white/10 px-3 py-2 text-xs text-slate-200 hover:bg-white/5">{wizardOpen ? 'Close builder' : 'Start rapid deal builder'}</button></div>
      {wizardOpen && <div className="rounded-xl border border-cyan-300/15 bg-slate-950/50 p-4"><div className="mb-3 flex items-center justify-between text-xs text-slate-400"><span>Question {wizardStep + 1} of 5</span><div className="flex gap-1">{wizardQuestions.map((item, index) => <span key={item.key} className={`h-1.5 w-7 rounded-full ${index <= wizardStep ? 'bg-cyan-300' : 'bg-slate-700'}`} />)}</div></div><label className="block"><span className="text-sm font-medium text-white">{question.prompt}</span>{question.options ? <select value={wizardAnswers[question.key]} onChange={(event) => updateAnswer(question.key, event.target.value)} className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-3 text-sm text-white"><option value="">Choose a goal</option>{question.options.map((option) => <option key={option}>{option}</option>)}</select> : <input autoFocus value={wizardAnswers[question.key]} onChange={(event) => updateAnswer(question.key, event.target.value)} placeholder={question.placeholder} className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-3 text-sm text-white outline-none focus:border-cyan-300/60" />}</label><div className="mt-4 flex justify-between"><button type="button" disabled={wizardStep === 0 || wizardBusy} onClick={() => setWizardStep((step) => Math.max(0, step - 1))} className="inline-flex items-center gap-1 rounded-lg px-3 py-2 text-xs text-slate-300 disabled:opacity-40"><ChevronLeft size={14} />Previous</button>{wizardStep < 4 ? <button type="button" disabled={!wizardAnswers[question.key].trim()} onClick={() => setWizardStep((step) => Math.min(4, step + 1))} className="inline-flex items-center gap-1 rounded-lg bg-cyan-300 px-3 py-2 text-xs font-semibold text-slate-950 disabled:opacity-40">Next<ChevronRight size={14} /></button> : <button type="button" disabled={wizardBusy} onClick={() => void generateWizardRoadmap()} className="inline-flex items-center gap-2 rounded-lg bg-cyan-300 px-3 py-2 text-xs font-semibold text-slate-950 disabled:opacity-50">{wizardBusy && <LoaderCircle size={14} className="animate-spin" />}{wizardBusy ? 'Building roadmap…' : 'Generate execution roadmap'}</button>}</div>{wizardError && <p role="alert" className="mt-3 text-xs text-rose-200">{wizardError}</p>}{wizardResult && <div className="mt-4 whitespace-pre-wrap rounded-lg border border-cyan-300/15 bg-slate-900 p-4 text-sm leading-6 text-slate-200">{wizardResult}</div>}</div>}
    </section>}

    <section className="rounded-2xl border border-white/10 bg-slate-900/70 p-5"><div className="mb-4 flex items-center justify-between"><div><h2 className="font-semibold text-white">{clientIntake ? 'Client / vendor self-intake' : 'Conversation'}</h2><p className="text-xs text-slate-400">{clientIntake ? 'Simple mode: share your details and get a concise next-step summary.' : 'For illustration and general information only; verify important decisions with qualified professionals.'}</p></div><span className="rounded-full border border-white/10 px-2.5 py-1 text-[10px] text-slate-500">{messages.length - 1} messages</span></div>
      <div className="mb-4 max-h-[420px] space-y-3 overflow-y-auto pr-1" aria-live="polite">{messages.map((message, index) => <div key={`${index}-${message.role}`} className={`max-w-[90%] whitespace-pre-wrap rounded-xl px-4 py-3 text-sm leading-6 ${message.role === 'user' ? 'ml-auto bg-cyan-300/10 text-cyan-50' : 'border border-white/5 bg-slate-950/60 text-slate-200'}`}><div className="mb-1 text-[9px] uppercase tracking-wider text-slate-500">{message.role === 'user' ? clientIntake ? 'Your intake' : 'You' : 'Concierge'}</div>{message.text}</div>)}{busy && <div className="flex items-center gap-2 text-xs text-slate-400"><LoaderCircle size={14} className="animate-spin" />Thinking…</div>}<div ref={messagesEndRef} /></div>
      <form onSubmit={submitMessage} className="flex items-end gap-2"><label className="min-w-0 flex-1"><span className="sr-only">{clientIntake ? 'Your property details' : 'Message the concierge'}</span><textarea rows={clientIntake ? 4 : 2} value={input} onChange={(event) => setInput(event.target.value)} placeholder={clientIntake ? 'Tell us your role, property location/type, key figures, goals, timeline and questions…' : 'Ask about a NZ property deal, negotiation or market question…'} className="w-full resize-y rounded-xl border border-slate-700 bg-slate-950 px-3 py-3 text-sm text-white outline-none focus:border-cyan-300/50" /></label><button type="submit" disabled={busy || !input.trim()} className="inline-flex h-11 shrink-0 items-center gap-2 rounded-xl bg-emerald-400 px-4 text-sm font-semibold text-slate-950 disabled:opacity-40"><Send size={15} />Send</button></form>
      {clientIntake && <button type="button" disabled={busy || !input.trim()} onClick={() => { const details = input.trim(); if (details) void askConcierge(`${clientPrompt}\n\nClient/vendor self-intake details:\n${details}`, 'Return a concise intake summary, highlight missing details, and propose practical next steps.'); }} className="mt-3 inline-flex items-center gap-2 rounded-lg border border-emerald-300/20 bg-emerald-400/5 px-3 py-2 text-xs font-medium text-emerald-200 disabled:opacity-40"><Sparkles size={14} />Generate intake summary brief</button>}
      {clientIntake && <p className="mt-3 text-[11px] leading-5 text-slate-500">Self-intake information is sent to the configured AI service when you submit it. Avoid entering sensitive personal or financial account information.</p>}
    </section>
    <p className="px-1 text-[11px] leading-5 text-slate-500">Speech recognition and voice playback are browser-dependent and may require microphone permission. Voice is processed into text before it is sent to the AI endpoint. The concierge provides general information, not financial, legal, tax, valuation or real-estate agency advice. No actions are taken on your behalf.</p>
  </div>;
}
