import { ReactNode } from 'react';
import { UserProfile, UserRole } from '../types';
import { LogOut, LayoutDashboard, Upload, FileText, UserCircle, Search, ShieldCheck } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'motion/react';

interface NavbarProps {
  user: UserProfile | null;
  onLogout: () => void;
}

export default function Navbar({ user, onLogout }: NavbarProps) {
  const location = useLocation();

  if (!user) {
    return (
      <header className="px-6 py-8 bg-neutral-50 flex justify-center">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-blue-200">
            <ShieldCheck size={24} />
          </div>
          <h1 className="text-2xl font-black tracking-tighter text-neutral-900">medvault</h1>
        </div>
      </header>
    );
  }

  const isPatient = user.role === UserRole.PATIENT;

  return (
    <>
      <header className="px-6 py-6 bg-white flex justify-between items-center sticky top-0 z-30 backdrop-blur-md bg-white/80">
        <Link to="/" className="flex items-center gap-2 group">
          <div className="w-9 h-9 bg-blue-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-blue-100 group-hover:rotate-6 transition-transform">
            <ShieldCheck size={20} />
          </div>
          <span className="text-xl font-black tracking-tighter text-neutral-900 lowercase">medvault</span>
        </Link>
        <div className="flex items-center gap-2">
          <div className="hidden md:flex items-center gap-1 px-3 py-1.5 bg-neutral-50 rounded-full border border-neutral-100 mr-2">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span className="text-[10px] font-black uppercase tracking-widest text-neutral-500">Live Sync</span>
          </div>
          <button 
            onClick={onLogout}
            className="w-10 h-10 flex items-center justify-center text-neutral-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
            title="Logout"
          >
            <LogOut size={20} />
          </button>
        </div>
      </header>

      {isPatient && (
        <nav className="fixed bottom-6 left-1/2 -translate-x-1/2 w-[calc(100%-48px)] max-w-sm bg-neutral-900 text-white p-2 rounded-[2rem] flex justify-between items-center z-40 shadow-2xl lg:hidden ring-1 ring-white/10">
          <BottomNavLink to="/patient/dashboard" icon={<LayoutDashboard size={22} />} active={location.pathname === '/patient/dashboard'} />
          <BottomNavLink to="/patient/upload" icon={<Upload size={22} />} active={location.pathname === '/patient/upload'} />
          <BottomNavLink to="/patient/timeline" icon={<FileText size={22} />} active={location.pathname === '/patient/timeline'} />
        </nav>
      )}
    </>
  );
}

function BottomNavLink({ to, icon, active }: { to: string; icon: ReactNode; active: boolean }) {
  return (
    <Link 
      to={to} 
      className={`relative flex flex-col items-center justify-center w-14 h-14 rounded-2xl transition-all ${active ? 'bg-white text-neutral-900 shadow-lg' : 'text-neutral-400 hover:text-white'}`}
    >
      {icon}
      {active && (
        <motion.div 
          layoutId="activeTab"
          className="absolute -bottom-1 w-1 h-1 bg-neutral-900 rounded-full"
        />
      )}
    </Link>
  );
}
