import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Bot, Check, ChevronDown, ImagePlus, Send, Sparkles, User, X } from 'lucide-react';
import { Button } from '@/components/ui';
import { config } from '@/config';

const API_BASE = config.apiBaseUrl;
type Model = { id: string; name: string; reason: string; tier?: string };
type Message = { role: 'user' | 'assistant'; content: string; modelUsed?: string; latencyMs?: number };

export function ChatStudio() {
  const [searchParams] = useSearchParams();
  const role = localStorage.getItem('nexora-demo-role'); const token = localStorage.getItem('nexora-demo-token');
  const occupation = localStorage.getItem('nexora-demo-occupation') || role || 'your field'; const projectName = searchParams.get('project');
  const [models, setModels] = useState<Model[]>([]); const [selected, setSelected] = useState('auto'); const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState(''); const [image, setImage] = useState<string | null>(null); const [imageName, setImageName] = useState(''); const [imageReading, setImageReading] = useState(false); const [loading, setLoading] = useState(true); const [typing, setTyping] = useState(false); const [error, setError] = useState(''); const [pickerOpen, setPickerOpen] = useState(false); const sendingRef = useRef(false);
  const selectedModel = models.find((model) => model.id === selected);

  useEffect(() => {
    if (!role) { setError('Set your occupation to receive model recommendations.'); setLoading(false); return; }
    void fetch(`${API_BASE}/models/recommend?role=${role}`).then(async (response) => {
      const data = await response.json(); if (!response.ok) throw new Error(data.detail || 'Unable to load models.'); setModels(data); setSelected('auto');
    }).catch((requestError) => setError(requestError instanceof Error ? requestError.message : 'Unable to load models.')).finally(() => setLoading(false));
  }, [role]);

  const selectImage = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/') || file.size > 5 * 1024 * 1024) {
      setError('Choose an image smaller than 5 MB.');
      return;
    }
    setImageReading(true);
    const reader = new FileReader();
    reader.onload = () => {
      const encoded = String(reader.result ?? '').split(',', 2)[1];
      if (!encoded) { setImageReading(false); setError('Unable to read the selected image.'); return; }
      setImage(encoded);
      setImageName(file.name);
      setImageReading(false);
      setError('');
    };
    reader.onerror = () => { setImageReading(false); setError('Unable to read the selected image.'); };
    reader.readAsDataURL(file);
  };

  const send = async () => {
    const message = input.trim(); if (!message || !role || !token || !models.length || typing || imageReading || sendingRef.current) return;
    sendingRef.current = true;
    setMessages((items) => [...items, { role: 'user', content: message }]); setInput(''); setTyping(true); setError('');
    try {
      const response = await fetch(`${API_BASE}/chat`, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify({ model: selected, message, role, images: image ? [image] : [] }) });
      const data = await response.json().catch(() => ({})); if (!response.ok) throw new Error(data.detail || 'Unable to get a response.');
      if (!data.ok) { setError(`${data.code}: ${data.message}`); return; }
      setMessages((items) => [...items, { role: 'assistant', content: data.text, modelUsed: data.model_used, latencyMs: data.latency_ms }]);
      setImage(null); setImageName('');
    } catch (requestError) { setError(requestError instanceof Error ? requestError.message : 'Unable to get a response.'); } finally { sendingRef.current = false; setTyping(false); }
  };

  return <div className="min-h-full bg-bg-primary px-4 py-7 sm:px-6 lg:px-10"><main className="mx-auto max-w-6xl space-y-6">
    <header className="flex flex-col justify-between gap-5 border-b border-white/10 pb-6 md:flex-row md:items-end"><div><p className="text-[11px] uppercase tracking-[0.2em] text-text-muted">{projectName ? `Project · ${projectName}` : 'Personal workspace'}</p><h1 className="mt-2 text-3xl font-semibold tracking-tight text-text-primary sm:text-4xl">AI for {occupation}</h1><p className="mt-2 max-w-xl text-sm text-text-secondary">Live, verified models selected for your work. Choose Auto for intelligent routing, or lock a model yourself.</p></div><Link to="/app/onboarding" className="inline-flex items-center text-sm text-text-secondary transition hover:text-text-primary">Change occupation <ChevronDown className="ml-1 h-4 w-4" /></Link></header>

    <section className="rounded-2xl border border-white/10 bg-surface-1 p-4 shadow-card sm:p-5"><div className="flex flex-col justify-between gap-4 md:flex-row md:items-center"><div className="flex items-start gap-3"><div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-400/10 text-violet-200"><Sparkles className="h-4 w-4" /></div><div><p className="text-sm font-medium text-text-primary">Model selection</p><p className="mt-0.5 text-xs text-text-muted">{selected === 'auto' ? 'Auto picks the best locally installed model for your request.' : `Manual mode keeps every message on ${selectedModel?.name}.`}</p></div></div>{models.length > 0 && <div className="relative w-full md:w-80"><p className="mb-1 text-xs text-text-muted">Mode</p><button type="button" onClick={() => setPickerOpen((open) => !open)} aria-expanded={pickerOpen} className="flex h-11 w-full items-center justify-between rounded-xl border border-white/15 bg-black/20 px-3 text-left text-sm text-text-primary transition hover:border-white/30"><span>{selected === 'auto' ? 'Auto — recommend per message' : selectedModel?.name}</span><ChevronDown className={`h-4 w-4 text-text-muted transition-transform ${pickerOpen ? 'rotate-180' : ''}`} /></button>{pickerOpen && <div className="absolute right-0 z-20 mt-2 w-full overflow-hidden rounded-xl border border-white/15 bg-[#151518] p-1.5 shadow-[0_16px_40px_rgba(0,0,0,.55)]"><button type="button" onClick={() => { setSelected('auto'); setPickerOpen(false); }} className={`w-full rounded-lg px-3 py-2.5 text-left transition ${selected === 'auto' ? 'bg-violet-400/15 text-white' : 'text-text-secondary hover:bg-white/8 hover:text-white'}`}><span className="block text-sm">Auto — recommend per message</span><span className="mt-0.5 block text-[11px] text-text-muted">Routes each request to the best model for its complexity.</span></button></div>}</div>}</div></section>

    {models.length > 0 && <section><div className="mb-3 flex items-center justify-between"><h2 className="text-sm font-medium text-text-primary">Recommended for your workspace</h2><span className="text-xs text-text-muted">Top {models.length} for {occupation}</span></div><div className="grid gap-3 md:grid-cols-3">{models.slice(0, 3).map((model) => <article key={model.id} className={`rounded-2xl border p-5 transition ${selected === model.id ? 'border-violet-400/60 bg-violet-400/10 shadow-[0_0_0_1px_rgba(167,139,250,.18)]' : 'border-white/10 bg-surface-1 hover:border-white/25 hover:bg-surface-2'}`}><div className="flex items-center justify-between gap-3"><p className="font-medium text-text-primary">{model.name}</p>{selected === model.id && <Check className="h-4 w-4 text-violet-200" />}</div><p className="mt-2 min-h-10 text-xs leading-5 text-text-secondary">{model.reason}</p><div className="mt-4 flex items-center justify-between gap-3"><span className="inline-block rounded-full bg-white/5 px-2.5 py-1 text-[11px] text-text-muted">{model.tier || 'General'}</span><button type="button" onClick={() => setSelected(model.id)} aria-pressed={selected === model.id} className="rounded-lg border border-violet-400/30 px-3 py-1.5 text-xs font-medium text-violet-100 transition hover:bg-violet-400/10">{selected === model.id ? 'Selected' : 'Use model'}</button></div></article>)}</div></section>}

    <section className="overflow-hidden rounded-2xl border border-white/10 bg-surface-1 shadow-card"><div className="flex items-center justify-between border-b border-white/10 px-5 py-4"><div className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-emerald-400" /><span className="text-sm font-medium text-text-primary">Chat</span></div><span className="text-xs text-text-muted">Local Ollama inference</span></div><div className="min-h-[430px] space-y-5 p-5 sm:p-6">{messages.length === 0 && !typing && <div className="mx-auto mt-24 max-w-md text-center"><Bot className="mx-auto h-7 w-7 text-text-muted" /><p className="mt-4 text-sm font-medium text-text-primary">Ready when you are</p><p className="mt-1 text-sm text-text-muted">Ask a question about your work. Every answer comes from the selected live model.</p></div>}{messages.map((message, index) => <div key={index} className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}><article className={`max-w-[92%] rounded-2xl px-4 py-3 sm:max-w-[82%] ${message.role === 'user' ? 'border border-violet-400/30 bg-violet-400/15' : 'border border-white/10 bg-white/[0.045]'}`}><div className="mb-2 flex items-center gap-1.5 text-[11px] text-text-muted">{message.role === 'user' ? <User className="h-3 w-3" /> : <Bot className="h-3 w-3" />}{message.role === 'user' ? 'You' : message.modelUsed}</div><p className="whitespace-pre-wrap break-words text-sm leading-6 text-text-primary">{message.content}</p>{message.modelUsed && <p className="mt-3 text-[11px] text-text-muted">answered by {message.modelUsed} in {message.latencyMs} ms</p>}</article></div>)}{typing && <div className="flex justify-start"><div className="rounded-2xl border border-white/10 bg-white/[0.045] px-4 py-3 text-sm text-text-muted">Generating a complete response…</div></div>}{error && <p className="rounded-xl border border-red-400/20 bg-red-400/10 px-3 py-2 text-xs text-red-200">{error}</p>}</div><div className="border-t border-white/10 p-4">{imageName && <div className="mb-3 flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-xs text-text-secondary"><ImagePlus className="h-4 w-4" />{imageName}<button type="button" onClick={() => { setImage(null); setImageName(''); }} aria-label="Remove image" className="ml-auto text-text-muted hover:text-white"><X className="h-4 w-4" /></button></div>}<div className="flex items-end gap-3 rounded-xl border border-white/10 bg-black/15 p-2 focus-within:border-white/25"><label className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-lg text-text-muted hover:bg-white/5 hover:text-white" aria-label="Attach image"><ImagePlus className="h-4 w-4" /><input type="file" accept="image/*" onChange={selectImage} className="sr-only" /></label><textarea value={input} onChange={(event) => setInput(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); void send(); } }} placeholder={`Ask about ${occupation}…`} className="min-h-12 flex-1 resize-none bg-transparent px-2 py-2 text-sm leading-5 text-text-primary outline-none placeholder:text-text-muted" rows={2} disabled={!models.length || typing} /><Button onClick={() => void send()} disabled={!input.trim() || !models.length || typing || imageReading} className="h-10 w-10 shrink-0 rounded-lg p-0" aria-label="Send message"><Send className="h-4 w-4" /></Button></div><p className="mt-2 px-1 text-[11px] text-text-muted">Enter to send · Shift + Enter for a new line</p></div></section>
  </main></div>;
}
