
import React, { useState, useEffect } from 'react';
import { User, Resident, VillageConfig, NewsItem, Official } from './types';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import Sidebar from './components/Sidebar';
import ResidentList from './components/ResidentList';
import Settings from './components/Settings';
import LandingPage from './components/LandingPage';
import { apiService } from './services/apiService';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'residents' | 'settings'>('dashboard');
  const [residents, setResidents] = useState<Resident[]>([]);
  const [news, setNews] = useState<NewsItem[]>([]);
  const [officials, setOfficials] = useState<Official[]>([]);
  const [adminPassword, setAdminPassword] = useState<string>('admin');
  const [config, setConfig] = useState<VillageConfig>({
    regency: 'Majalengka',
    district: 'Jatiwangi',
    village: 'Sutawangi',
    address: 'Jl. Raya Jatiwangi No. 123',
    zipCode: '45454',
    headName: 'H. AHMAD FULAN, S.Pd',
    heroTitle: 'Membangun Desa Digital Lebih Terintegrasi',
    heroSubtitle: 'Optimalkan pendataan penduduk dan layanan publik desa dengan platform digital yang aman, efisien, dan transparan.',
    aboutTitle: 'Tentang Desa Kami',
    aboutContent: 'Desa kami berkomitmen untuk memberikan pelayanan publik terbaik berbasis teknologi digital.',
    navItems: [
      { id: '1', label: 'Beranda', target: '#beranda' },
      { id: '2', label: 'Statistik', target: '#statistik' },
      { id: '3', label: 'Berita', target: '#berita' },
      { id: '4', label: 'Aparat Desa', target: '#aparat' },
      { id: '5', label: 'Tentang', target: '#tentang' },
    ]
  });
  
  const [isLoading, setIsLoading] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [view, setView] = useState<'landing' | 'login' | 'app'>('landing');

  // Initial Data Fetching from "Database"
  useEffect(() => {
    const initData = async () => {
      try {
        const [fetchedResidents, fetchedConfig, fetchedNews, fetchedOfficials, fetchedPassword] = await Promise.all([
          apiService.getResidents(),
          apiService.getConfig(),
          apiService.getNews(),
          apiService.getOfficials(),
          apiService.getAdminPassword()
        ]);

        if (fetchedResidents) setResidents(fetchedResidents);
        if (fetchedConfig) setConfig(fetchedConfig);
        if (fetchedNews) setNews(fetchedNews);
        if (fetchedOfficials) setOfficials(fetchedOfficials);
        if (fetchedPassword) setAdminPassword(fetchedPassword);
      } catch (error) {
        console.error("Failed to fetch data:", error);
      } finally {
        setIsLoading(false);
      }
    };

    initData();
  }, []);

  // Update effect handlers to use apiService instead of direct localStorage
  useEffect(() => {
    if (!isLoading) apiService.saveResidents(residents);
  }, [residents, isLoading]);

  useEffect(() => {
    if (!isLoading) apiService.saveConfig(config);
  }, [config, isLoading]);

  useEffect(() => {
    if (!isLoading) apiService.saveNews(news);
  }, [news, isLoading]);

  useEffect(() => {
    if (!isLoading) apiService.saveOfficials(officials);
  }, [officials, isLoading]);

  useEffect(() => {
    if (!isLoading) apiService.saveAdminPassword(adminPassword);
  }, [adminPassword, isLoading]);

  const handleLogin = (u: User) => {
    setUser(u);
    setView('app');
  };

  const handleLogout = () => {
    setUser(null);
    setView('landing');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center flex-col gap-6">
         <div className="w-16 h-16 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
         <p className="text-indigo-400 font-black uppercase tracking-[0.3em] text-xs animate-pulse">Menghubungkan ke Database...</p>
      </div>
    );
  }

  if (view === 'landing') {
    return (
      <LandingPage 
        onGoToLogin={() => setView('login')} 
        config={config} 
        residents={residents} 
        news={news} 
        officials={officials}
      />
    );
  }

  if (view === 'login') {
    return <Login onLogin={handleLogin} onBack={() => setView('landing')} adminPassword={adminPassword} />;
  }

  return (
    <div className="flex min-h-screen bg-slate-50 relative overflow-x-hidden">
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/50 z-[40] lg:hidden backdrop-blur-sm"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={(tab) => {
          setActiveTab(tab);
          setIsSidebarOpen(false);
        }} 
        onLogout={handleLogout} 
        username={user?.username || 'Admin'}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />
      
      <main className={`flex-1 transition-all duration-300 ${isSidebarOpen ? 'lg:ml-64 opacity-50 lg:opacity-100' : 'lg:ml-64'}`}>
        <header className="lg:hidden bg-white border-b border-slate-100 px-4 py-3 flex items-center justify-between sticky top-0 z-[30]">
          <button 
            onClick={() => setIsSidebarOpen(true)}
            className="w-10 h-10 flex items-center justify-center text-slate-600 hover:bg-slate-50 rounded-xl"
          >
            <i className="fas fa-bars"></i>
          </button>
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white text-xs font-bold">D</div>
            <span className="font-bold text-slate-800 text-sm">SID Digital</span>
          </div>
          <div className="w-10"></div>
        </header>

        <div className="p-4 md:p-8">
          {activeTab === 'dashboard' && (
            <Dashboard residents={residents} />
          )}
          {activeTab === 'residents' && (
            <ResidentList residents={residents} setResidents={setResidents} />
          )}
          {activeTab === 'settings' && (
            <Settings 
              config={config} 
              setConfig={setConfig} 
              news={news} 
              setNews={setNews} 
              officials={officials}
              setOfficials={setOfficials}
              adminPassword={adminPassword}
              setAdminPassword={setAdminPassword}
            />
          )}
        </div>
      </main>
    </div>
  );
};

export default App;
