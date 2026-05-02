import { FormEvent, useState } from 'react';
import { db } from '../lib/storage';
import { UserRole, UserProfile } from '../types';
import { ShieldCheck, User } from 'lucide-react';

interface LoginProps {
  onLogin: (user: UserProfile) => void;
}

export default function Login({ onLogin }: LoginProps) {
  const [role, setRole] = useState<UserRole>(UserRole.PATIENT);
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');

  const handleAuth = (e: FormEvent) => {
    e.preventDefault();
    if (!email) {
      setError('Email is required');
      return;
    }

    let user = db.login(email, role);
    if (!user) {
      // Auto-signup for demo simplicity if user doesn't exist
      user = db.signup(email, role);
    }
    
    db.setCurrentUser(user);
    onLogin(user);
  };

  return (
    <div className="flex flex-col gap-8 pt-12">
      <div className="text-center">
        <h2 className="text-3xl font-bold tracking-tight text-neutral-900 mb-2">Welcome Back</h2>
        <p className="text-neutral-500 font-medium">Please enter your details to continue</p>
      </div>

      <div className="flex p-1 bg-neutral-200 rounded-2xl">
        <button
          onClick={() => setRole(UserRole.PATIENT)}
          className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-semibold transition-all ${
            role === UserRole.PATIENT ? 'bg-white text-blue-600 shadow-sm' : 'text-neutral-500'
          }`}
        >
          <User size={18} />
          Patient
        </button>
        <button
          onClick={() => setRole(UserRole.DOCTOR)}
          className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-semibold transition-all ${
            role === UserRole.DOCTOR ? 'bg-white text-blue-600 shadow-sm' : 'text-neutral-500'
          }`}
        >
          <ShieldCheck size={18} />
          Doctor
        </button>
      </div>

      <form onSubmit={handleAuth} className="flex flex-col gap-6">
        <div className="flex flex-col gap-2">
          <label className="text-sm font-semibold text-neutral-600 px-1">Email Address</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@example.com"
            className="px-5 py-4 bg-white border border-neutral-200 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all placeholder:text-neutral-300 shadow-sm"
          />
        </div>

        {error && <p className="text-red-500 text-sm font-medium px-1">{error}</p>}

        <button
          type="submit"
          className="w-full py-5 bg-blue-600 text-white rounded-2xl font-bold text-lg shadow-lg shadow-blue-200 active:scale-[0.98] transition-all"
        >
          {role === UserRole.PATIENT ? 'Login as Patient' : 'Login as Doctor'}
        </button>
      </form>

      <p className="text-center text-sm text-neutral-400 mt-4 leading-relaxed">
        By continuing, you agree to MedVault's <br/> Terms of Service and Privacy Policy.
      </p>
    </div>
  );
}
