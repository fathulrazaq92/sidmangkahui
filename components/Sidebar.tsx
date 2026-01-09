
import React, { useState } from 'react';
import { OfficialClassification } from '../types';

interface SidebarProps {
  activeTab: 'dashboard' | 'residents' | 'settings';
  setActiveTab: (tab: 'dashboard' | 'residents' | 'settings') => void;
  onLogout: () => void;
  username: string;
  isOpen: boolean;
  onClose: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab, onLogout, username, isOpen, onClose }) => {
  const [isAparatOpen, setIsAparatOpen] = useState(false);

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: 'fa-chart-pie' },
    { id: 'residents', label: 'Data Penduduk', icon: 'fa-users' },
  ];

  const handleAparatClick = () => {
    setIsAparatOpen(!isAparatOpen);
    // Usually, clicking the parent might also go to the settings tab where they are managed
    setActiveTab('settings');
  };

  return (
    <aside className={`fixed inset-y-0 left-0 z-[50] w-64 bg-indigo-900 text-white transform transition-transform duration-300 ease-in-out lg:translate-x-0 ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
      <div className="flex flex-col h-full">
        <div className="p-6 flex items-center justify-between border-b border-indigo-800">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-indigo-500 rounded-lg flex items-center justify-center text-xl font-bold shadow-lg shadow-indigo-950/20">
              D
            </div>
            <div>
              <h1 className="font-bold text-lg leading-tight tracking-tight">SID Digital</h1>
              <p className="text-[10px] text-indigo-300 font-bold uppercase tracking-widest">Pemerintah Desa</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="lg:hidden w-8 h-8 flex items-center justify-center text-indigo-300 hover:text-white"
          >
            <i className="fas fa-times"></i>
          </button>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto no-scrollbar">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id as any)}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 group ${
                activeTab === item.id 
                ? 'bg-indigo-700 text-white shadow-lg shadow-indigo-950/50' 
                : 'text-indigo-200 hover:bg-indigo-800 hover:text-white'
              }`}
            >
              <i className={`fas ${item.icon} w-5 text-sm transition-transform duration-200 group-hover:scale-110`}></i>
              <span className="font-semibold text-sm">{item.label}</span>
            </button>
          ))}

          {/* Collapsible Aparat Desa Nav */}
          <div className="space-y-1">
            <button
              onClick={handleAparatClick}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all duration-200 group text-indigo-200 hover:bg-indigo-800 hover:text-white`}
            >
              <div className="flex items-center space-x-3">
                <i className="fas fa-user-tie w-5 text-sm transition-transform duration-200 group-hover:scale-110"></i>
                <span className="font-semibold text-sm">Aparat Desa</span>
              </div>
              <i className={`fas fa-chevron-down text-[10px] transition-transform duration-300 ${isAparatOpen ? 'rotate-180' : ''}`}></i>
            </button>
            
            {isAparatOpen && (
              <div className="pl-11 pr-2 space-y-1 animate-in slide-in-from-top-2 duration-200">
                {Object.values(OfficialClassification).map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setActiveTab('settings')}
                    className="w-full text-left py-2 px-3 text-[11px] font-bold text-indigo-300 hover:text-white hover:bg-indigo-800/50 rounded-lg transition-colors truncate"
                  >
                    {cat}
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            onClick={() => setActiveTab('settings')}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 group ${
              activeTab === 'settings' 
              ? 'bg-indigo-700 text-white shadow-lg shadow-indigo-950/50' 
              : 'text-indigo-200 hover:bg-indigo-800 hover:text-white'
            }`}
          >
            <i className="fas fa-cog w-5 text-sm transition-transform duration-200 group-hover:scale-110"></i>
            <span className="font-semibold text-sm">Pengaturan</span>
          </button>
        </nav>

        <div className="p-4 bg-indigo-950 border-t border-indigo-800">
          <div className="flex items-center space-x-3 mb-4 p-2 bg-indigo-900/50 rounded-xl">
            <div className="w-8 h-8 rounded-full bg-indigo-500 border border-indigo-400 flex items-center justify-center text-xs font-bold shadow-sm">
              {username[0].toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold truncate">{username}</p>
              <p className="text-[9px] text-indigo-400 font-bold uppercase tracking-tighter">Administrator</p>
            </div>
          </div>
          <button 
            onClick={onLogout}
            className="w-full flex items-center justify-center space-x-2 px-4 py-2.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl shadow-lg shadow-rose-950/20 transition-all active:scale-95"
          >
            <i className="fas fa-sign-out-alt"></i>
            <span>Keluar Sistem</span>
          </button>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
