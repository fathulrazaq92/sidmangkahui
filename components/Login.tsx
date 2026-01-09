
import React, { useState } from 'react';
import { User } from '../types';

interface LoginProps {
  onLogin: (user: User) => void;
  onBack: () => void;
  adminPassword?: string;
}

const Login: React.FC<LoginProps> = ({ onLogin, onBack, adminPassword = 'admin' }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    // Simulated login delay
    setTimeout(() => {
      // Allow 'admin' as fallback or the actual dynamic password
      if (username === 'admin' && password === adminPassword) {
        onLogin({ username: 'Administrator', role: 'admin' });
      } else {
        setError('Username atau password salah.');
      }
      setIsLoading(false);
    }, 1000);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-indigo-950 via-indigo-900 to-slate-950">
      <div className="w-full max-w-md relative animate-in fade-in slide-in-from-bottom-4 duration-500">
        <button 
          onClick={onBack}
          className="absolute -top-16 left-0 text-white/60 hover:text-white flex items-center space-x-2 text-sm font-bold transition-colors group"
        >
          <i className="fas fa-arrow-left transition-transform group-hover:-translate-x-1"></i>
          <span>Kembali ke Beranda</span>
        </button>

        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-white/10 backdrop-blur-md shadow-2xl mb-4 border border-white/20">
            <i className="fas fa-lock text-white text-2xl"></i>
          </div>
          <h1 className="text-3xl font-black text-white tracking-tight">Masuk Panel Admin</h1>
          <p className="text-indigo-300/80 mt-1 font-bold text-xs uppercase tracking-widest">Sistem Informasi Desa Digital</p>
        </div>

        <div className="bg-white rounded-[2.5rem] shadow-[0_40px_80px_-15px_rgba(0,0,0,0.5)] p-8 md:p-10 border border-white/10 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-indigo-500 via-purple-500 to-indigo-500"></div>
          
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Username</label>
              <div className="relative">
                <i className="fas fa-user absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-sm"></i>
                <input 
                  type="text" 
                  className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 focus:bg-white transition-all outline-none font-medium text-slate-800"
                  placeholder="admin"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Password</label>
              <div className="relative">
                <i className="fas fa-shield-halved absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-sm"></i>
                <input 
                  type="password" 
                  className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 focus:bg-white transition-all outline-none font-medium text-slate-800"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
            </div>

            {error && (
              <div className="flex items-center space-x-3 text-rose-600 text-xs font-bold bg-rose-50 p-4 rounded-2xl border border-rose-100 animate-in shake-in duration-300">
                <i className="fas fa-circle-exclamation text-lg"></i>
                <span>{error}</span>
              </div>
            )}

            <button 
              type="submit" 
              disabled={isLoading}
              className="w-full py-4 bg-slate-900 hover:bg-black text-white rounded-2xl font-black text-lg shadow-2xl shadow-slate-400/20 transition-all active:scale-[0.98] disabled:opacity-70 flex items-center justify-center space-x-3 group"
            >
              {isLoading ? (
                <>
                  <i className="fas fa-spinner fa-spin"></i>
                  <span>Memverifikasi...</span>
                </>
              ) : (
                <>
                  <span>Masuk Sekarang</span>
                  <i className="fas fa-chevron-right text-xs transition-transform group-hover:translate-x-1"></i>
                </>
              )}
            </button>
          </form>

          <div className="mt-8 pt-8 border-t border-slate-100 text-center">
            <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest leading-loose">
              Lupa password? Silakan hubungi<br/>
              <span className="text-indigo-600">Administrator Utama Desa</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
