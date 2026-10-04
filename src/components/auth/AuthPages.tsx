import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Button, Input } from '@/components/ui';
import { config } from '@/config';

const API_BASE = config.apiBaseUrl;

async function request(path: string, body: Record<string, string>) {
  const response = await fetch(`${API_BASE}${path}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.detail || 'Something went wrong. Please try again.');
  return data as { token: string; name: string; role?: string | null; occupation?: string | null };
}

function saveSession(session: { token: string; name: string; role?: string | null; occupation?: string | null }, email: string) {
  localStorage.setItem('nexora-demo-token', session.token);
  localStorage.setItem('nexora-demo-name', session.name);
  localStorage.setItem('nexora-demo-email', email);
  if (session.role) localStorage.setItem('nexora-demo-role', session.role);
  else localStorage.removeItem('nexora-demo-role');
  if (session.occupation) localStorage.setItem('nexora-demo-occupation', session.occupation);
  else localStorage.removeItem('nexora-demo-occupation');
}

function AuthPage({ signup }: { signup: boolean }) {
  const [name, setName] = useState(''); const [email, setEmail] = useState(''); const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false); const [error, setError] = useState(''); const navigate = useNavigate();
  const submit = async (event: React.FormEvent) => {
    event.preventDefault(); setLoading(true); setError('');
    try {
      const session = await request(signup ? '/auth/signup' : '/auth/login', signup ? { name, email, password } : { email, password });
      saveSession(session, email); navigate(session.role ? '/app/studio' : '/app/onboarding');
    } catch (requestError) { setError(requestError instanceof Error ? requestError.message : 'Unable to connect to the demo API.'); } finally { setLoading(false); }
  };
  return <div className="liquid-screen min-h-screen flex items-center justify-center px-6"><motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }} className="glass-surface w-full max-w-sm p-8">
    <Link to="/" className="flex items-center gap-2 mb-8 justify-center"><div className="w-7 h-7 rounded-lg bg-white flex items-center justify-center"><div className="w-3 h-3 rounded-sm bg-black" /></div><span className="text-base font-semibold tracking-[0.08em] text-text-primary">NEXORA AI</span></Link>
    <h1 className="text-2xl font-semibold text-text-primary mb-1 text-center">{signup ? 'Create your account' : 'Welcome back'}</h1><p className="text-sm text-text-muted text-center mb-8">{signup ? 'Start your AI demo' : 'Sign in to your account'}</p>
    <form onSubmit={submit} className="space-y-4">{signup && <Input id="name" label="Name" placeholder="Your name" value={name} onChange={(event) => setName(event.target.value)} required />}<Input id="email" label="Email" type="email" placeholder="developer@example.com" value={email} onChange={(event) => setEmail(event.target.value)} required /><Input id="password" label="Password" type="password" placeholder="••••••••" value={password} onChange={(event) => setPassword(event.target.value)} required minLength={8} />{error && <p className="text-xs text-red-300">{error}</p>}<Button type="submit" loading={loading} className="w-full rounded-full">{signup ? 'Create account' : 'Sign in'}</Button></form>
    <p className="text-xs text-text-muted text-center mt-6">{signup ? 'Already have an account?' : "Don't have an account?"} <Link to={signup ? '/auth/login' : '/auth/signup'} className="text-text-primary hover:underline">{signup ? 'Sign in' : 'Sign up'}</Link></p>
  </motion.div></div>;
}

export function LoginPage() { return <AuthPage signup={false} />; }
export function SignupPage() { return <AuthPage signup />; }
