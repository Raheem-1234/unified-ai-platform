import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, BriefcaseBusiness, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui';
import { config } from '@/config';

const API_BASE = config.apiBaseUrl;
const EXAMPLES = ['Software engineer', 'Doctor', 'Architect', 'Writer', 'Historian'];

export function OnboardingPage() {
  const [occupation, setOccupation] = useState(localStorage.getItem('nexora-demo-occupation') || '');
  const [loading, setLoading] = useState(false); const [error, setError] = useState(''); const navigate = useNavigate();
  const continueToChat = async () => {
    const token = localStorage.getItem('nexora-demo-token'); const value = occupation.trim();
    if (!token) { navigate('/auth/login'); return; }
    if (!value) { setError('Enter your occupation or area of work.'); return; }
    setLoading(true); setError('');
    try {
      const response = await fetch(`${API_BASE}/auth/role`, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify({ occupation: value }) });
      const data = await response.json().catch(() => ({})); if (!response.ok) throw new Error(data.detail || 'Unable to save your occupation.');
      localStorage.setItem('nexora-demo-role', data.role); localStorage.setItem('nexora-demo-occupation', data.occupation || value); navigate('/app/studio');
    } catch (requestError) { setError(requestError instanceof Error ? requestError.message : 'Unable to connect to the demo API.'); } finally { setLoading(false); }
  };
  return <div className="liquid-screen min-h-screen flex items-center justify-center px-5 py-10"><motion.main initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }} className="w-full max-w-xl">
    <div className="mb-8 flex items-center justify-center gap-2 text-sm font-semibold tracking-[0.08em] text-text-primary"><div className="w-7 h-7 rounded-lg bg-white flex items-center justify-center"><div className="w-3 h-3 rounded-sm bg-black" /></div>NEXORA AI</div>
    <section className="glass-surface p-7 sm:p-10 text-center"><div className="mx-auto mb-6 flex w-12 h-12 items-center justify-center rounded-2xl bg-white/10 border border-white/15"><Sparkles className="w-5 h-5 text-white" /></div><p className="text-[11px] uppercase tracking-[0.2em] text-text-muted mb-3">Personalized workspace</p><h1 className="text-3xl sm:text-4xl font-semibold text-text-primary">What is your field of work?</h1><p className="mt-3 text-sm text-text-secondary max-w-md mx-auto">Tell us your occupation and we will surface verified AI models and guidance tuned to your work.</p>
      <label className="block mt-8 text-left"><span className="text-xs font-medium text-text-secondary">Occupation or area of work</span><div className="relative mt-2"><BriefcaseBusiness className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" /><input value={occupation} onChange={(event) => setOccupation(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter') void continueToChat(); }} placeholder="e.g. Software engineer" autoFocus className="h-12 w-full rounded-xl border border-white/15 bg-black/20 pl-11 pr-4 text-sm text-text-primary placeholder:text-text-muted outline-none transition focus:border-white/35 focus:ring-2 focus:ring-violet-400/15" /></div></label>
      <div className="mt-4 flex flex-wrap gap-2 text-left">{EXAMPLES.map((example) => <button key={example} onClick={() => setOccupation(example)} className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-text-secondary transition hover:border-white/25 hover:text-text-primary">{example}</button>)}</div>
      {error && <p className="mt-4 text-xs text-red-300">{error}</p>}<Button size="lg" onClick={() => void continueToChat()} loading={loading} className="mt-8 w-full rounded-xl">Open my workspace <ArrowRight className="ml-2 w-4 h-4" /></Button>
    </section><p className="mt-5 text-center text-xs text-text-muted">You can change this later to update your recommendations.</p>
  </motion.main></div>;
}
