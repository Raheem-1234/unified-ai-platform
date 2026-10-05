import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { NAV_ITEMS } from '@/lib/constants';

function Brand() {
  return <Link to="/" className="flex items-center gap-2.5 shrink-0"><span className="relative w-[18px] h-[18px] flex items-center justify-center"><span className="absolute inset-0 rounded-full border-[1.5px] border-white" /><span className="w-[5px] h-[5px] rounded-full bg-white" /></span><span className="text-[13px] font-medium tracking-[0.16em] uppercase text-white">NEXORA AI</span></Link>;
}

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return <header className="fixed top-4 left-0 right-0 z-50 pointer-events-none"><nav className="page-shell pointer-events-auto">
    <div className="hidden md:flex items-center justify-between gap-4">
      <div className="glass-surface h-[58px] px-5 flex items-center rounded-[22px]">
        <Brand />
        <div className="hidden lg:flex items-center gap-1 ml-8">{NAV_ITEMS.map((item) => <a key={item.label} href={item.href} className="px-3 py-2 text-sm text-text-secondary hover:text-white">{item.label}</a>)}</div>
      </div>
      <div className="glass-surface h-[58px] px-5 flex items-center gap-3 shrink-0"><Link to="/auth/login" className="text-sm text-text-secondary hover:text-white">Log in</Link><Link to="/auth/signup" className="glass-button px-5 py-2 text-sm text-black">Sign up</Link></div>
    </div>
    <div className="md:hidden glass-surface h-[58px] px-5 flex items-center rounded-[22px]"><Brand /><button className="ml-auto p-2 text-white" onClick={() => setMobileOpen(!mobileOpen)} aria-label="Open menu">{mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}</button></div>
    {mobileOpen && <div className="glass-surface mt-2 p-3 rounded-[22px] md:hidden">{NAV_ITEMS.map((item) => <a key={item.label} href={item.href} className="block px-3 py-2 text-sm text-text-secondary">{item.label}</a>)}<Link to="/auth/login" className="block px-3 py-2 text-sm text-white">Log in</Link></div>}
  </nav></header>;
}
