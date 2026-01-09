
import React, { useState, useEffect, useRef } from 'react';
import { VillageConfig, Resident, NewsItem, Gender, Official, OfficialClassification } from '../types';

interface LandingPageProps {
  onGoToLogin: () => void;
  config: VillageConfig;
  residents: Resident[];
  news: NewsItem[];
  officials: Official[];
}

const LandingPage: React.FC<LandingPageProps> = ({ onGoToLogin, config, residents, news, officials }) => {
  const [selectedOfficial, setSelectedOfficial] = useState<Official | null>(null);
  const [selectedNews, setSelectedNews] = useState<NewsItem | null>(null);
  const [isAparatDropdownOpen, setIsAparatDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const totalPop = residents.length;
  const maleCount = residents.filter(r => r.gender === Gender.MALE).length;
  const femaleCount = residents.filter(r => r.gender === Gender.FEMALE).length;

  const malePercent = totalPop > 0 ? Math.round((maleCount / totalPop) * 100) : 0;
  const femalePercent = totalPop > 0 ? Math.round((femaleCount / totalPop) * 100) : 0;

  // Group officials by classification
  const groupedOfficials = Object.values(OfficialClassification).reduce((acc, curr) => {
    acc[curr] = officials.filter(o => o.classification === curr).sort((a, b) => a.order - b.order);
    return acc;
  }, {} as Record<string, Official[]>);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsAparatDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const getSectionId = (cat: string) => `aparat-${cat.toLowerCase().replace(/[^a-z0-9]/g, '-')}`;

  return (
    <div className="min-h-screen bg-white font-sans selection:bg-indigo-100 selection:text-indigo-700 overflow-x-hidden">
      {/* Navigation */}
      <nav className="sticky top-0 z-[100] bg-white/80 backdrop-blur-md border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            <div className="flex items-center space-x-3">
              {config.logoUrl ? (
                <img src={config.logoUrl} alt="Logo" className="w-12 h-12 object-contain" />
              ) : (
                <div className="w-12 h-12 bg-indigo-600 rounded-xl flex items-center justify-center text-white text-xl font-black shadow-lg shadow-indigo-200">
                  D
                </div>
              )}
              <div>
                <span className="text-xl font-black text-slate-900 tracking-tight block leading-none">SID Digital</span>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">Desa {config.village}</span>
              </div>
            </div>
            
            <div className="hidden md:flex items-center space-x-8">
              {config.navItems.map((item) => {
                if (item.label.toLowerCase().includes('aparat')) {
                  return (
                    <div key={item.id} className="relative" ref={dropdownRef}>
                      <button 
                        onClick={() => setIsAparatDropdownOpen(!isAparatDropdownOpen)}
                        className={`text-sm font-bold flex items-center gap-2 transition-colors ${isAparatDropdownOpen ? 'text-indigo-600' : 'text-slate-600 hover:text-indigo-600'}`}
                      >
                        {item.label}
                        <i className={`fas fa-chevron-down text-[10px] transition-transform ${isAparatDropdownOpen ? 'rotate-180' : ''}`}></i>
                      </button>
                      
                      {isAparatDropdownOpen && (
                        <div className="absolute top-full left-0 mt-3 w-56 bg-white rounded-2xl shadow-2xl border border-slate-100 py-3 animate-in fade-in slide-in-from-top-2 duration-200">
                          {Object.values(OfficialClassification).map((cat) => (
                            <a 
                              key={cat}
                              href={`#${getSectionId(cat)}`}
                              onClick={() => setIsAparatDropdownOpen(false)}
                              className="block px-6 py-2.5 text-xs font-bold text-slate-600 hover:bg-indigo-50 hover:text-indigo-600 transition-all"
                            >
                              {cat}
                            </a>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                }
                return (
                  <a key={item.id} href={item.target} className="text-sm font-bold text-slate-600 hover:text-indigo-600 transition-colors">
                    {item.label}
                  </a>
                );
              })}
              <button 
                onClick={onGoToLogin}
                className="px-6 py-2.5 bg-indigo-600 text-white text-sm font-bold rounded-full shadow-xl shadow-indigo-100 hover:bg-indigo-700 hover:shadow-indigo-200 transition-all active:scale-95"
              >
                Login Admin
              </button>
            </div>

            <button 
              onClick={onGoToLogin}
              className="md:hidden px-5 py-2 bg-indigo-600 text-white text-xs font-bold rounded-full shadow-lg"
            >
              Login
            </button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section id="beranda" className="relative pt-16 pb-32 overflow-hidden flex items-center min-h-[80vh]">
        {config.heroBackgroundUrl ? (
          <div className="absolute inset-0 -z-10">
            <img src={config.heroBackgroundUrl} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-white/70 backdrop-blur-[2px]"></div>
          </div>
        ) : (
          <div className="absolute top-0 right-0 w-1/3 h-1/3 bg-indigo-50 rounded-full blur-3xl -z-10 -translate-y-1/2 translate-x-1/2 opacity-60"></div>
        )}
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center md:text-left">
          <div className="flex flex-col md:flex-row items-center gap-16">
            <div className="flex-1 space-y-8">
              <div className="inline-flex items-center space-x-2 px-4 py-2 bg-indigo-50 border border-indigo-100 rounded-full">
                <span className="text-xs font-black text-indigo-600 uppercase tracking-widest">Sistem Administrasi Modern</span>
              </div>
              <h1 className="text-5xl md:text-7xl font-black text-slate-900 leading-[1.1] tracking-tight">
                {config.heroTitle || 'Membangun Desa Digital Lebih Terintegrasi.'}
              </h1>
              <p className="text-lg text-slate-600 leading-relaxed max-w-2xl font-medium">
                {config.heroSubtitle || `Optimalkan pendataan penduduk dan layanan publik desa ${config.village}.`}
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <button 
                  onClick={onGoToLogin}
                  className="px-10 py-4 bg-slate-900 text-white font-bold rounded-2xl shadow-2xl hover:bg-slate-800 transition-all flex items-center justify-center gap-3"
                >
                  Masuk Layanan <i className="fas fa-chevron-right text-xs"></i>
                </button>
                <a 
                  href="#statistik"
                  className="px-10 py-4 bg-white text-slate-900 font-bold rounded-2xl shadow-xl border border-slate-100 hover:bg-slate-50 transition-all text-center"
                >
                  Lihat Statistik
                </a>
              </div>
            </div>
            <div className="flex-1 hidden lg:block">
               <div className="bg-indigo-600 h-96 w-full rounded-[3rem] shadow-2xl flex items-center justify-center p-12 text-white relative overflow-hidden">
                  <div className="absolute inset-0 bg-black/10"></div>
                  <div className="text-center relative z-10">
                    {config.logoUrl ? (
                      <img src={config.logoUrl} alt="Logo" className="w-32 h-32 object-contain mx-auto mb-6 bg-white rounded-3xl p-4 shadow-2xl" />
                    ) : (
                      <i className="fas fa-landmark text-8xl mb-6 opacity-30"></i>
                    )}
                    <h2 className="text-3xl font-black">Kantor Desa {config.village}</h2>
                    <p className="mt-4 font-medium opacity-80">{config.address}</p>
                  </div>
               </div>
            </div>
          </div>
        </div>
      </section>

      {/* Improved Statistics Section */}
      <section id="statistik" className="py-24 bg-slate-950 text-white relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-indigo-500 to-transparent opacity-20"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center mb-20 space-y-4">
            <span className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.5em]">Kependudukan Desa</span>
            <h2 className="text-3xl md:text-5xl font-black tracking-tight uppercase">Data Statistik Terkini</h2>
            <p className="text-slate-400 font-medium max-w-xl mx-auto text-sm">Transparansi data kependudukan Desa {config.village} yang diperbarui secara berkala.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Total Population */}
            <div className="group relative">
              <div className="absolute inset-0 bg-indigo-600 blur-[80px] opacity-10 group-hover:opacity-20 transition-opacity"></div>
              <div className="relative bg-white/5 border border-white/10 p-12 rounded-[4rem] text-center backdrop-blur-sm hover:border-white/20 transition-all">
                <div className="w-20 h-20 bg-indigo-500/20 rounded-3xl flex items-center justify-center mx-auto mb-8">
                  <i className="fas fa-users text-4xl text-indigo-400"></i>
                </div>
                <p className="text-7xl font-black mb-2 tracking-tighter">{totalPop}</p>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-[0.3em]">Total Penduduk</p>
                <div className="mt-8 flex items-center justify-center gap-2">
                   <div className="w-2 h-2 bg-indigo-500 rounded-full animate-pulse"></div>
                   <span className="text-[9px] font-black text-indigo-300 uppercase">Aktif Terdata</span>
                </div>
              </div>
            </div>

            {/* Male Count */}
            <div className="group relative">
              <div className="absolute inset-0 bg-blue-600 blur-[80px] opacity-10 group-hover:opacity-20 transition-opacity"></div>
              <div className="relative bg-white/5 border border-white/10 p-12 rounded-[4rem] text-center backdrop-blur-sm hover:border-white/20 transition-all">
                <div className="w-20 h-20 bg-blue-500/20 rounded-3xl flex items-center justify-center mx-auto mb-8">
                  <i className="fas fa-mars text-4xl text-blue-400"></i>
                </div>
                <div className="flex items-baseline justify-center gap-3">
                  <p className="text-7xl font-black mb-2 tracking-tighter">{maleCount}</p>
                  <span className="text-xl font-bold text-blue-400/60">{malePercent}%</span>
                </div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-[0.3em]">Laki-laki</p>
                <div className="mt-8 w-full bg-white/5 h-2 rounded-full overflow-hidden">
                  <div className="h-full bg-blue-500 rounded-full transition-all duration-1000" style={{ width: `${malePercent}%` }}></div>
                </div>
              </div>
            </div>

            {/* Female Count */}
            <div className="group relative">
              <div className="absolute inset-0 bg-pink-600 blur-[80px] opacity-10 group-hover:opacity-20 transition-opacity"></div>
              <div className="relative bg-white/5 border border-white/10 p-12 rounded-[4rem] text-center backdrop-blur-sm hover:border-white/20 transition-all">
                <div className="w-20 h-20 bg-pink-500/20 rounded-3xl flex items-center justify-center mx-auto mb-8">
                  <i className="fas fa-venus text-4xl text-pink-400"></i>
                </div>
                <div className="flex items-baseline justify-center gap-3">
                  <p className="text-7xl font-black mb-2 tracking-tighter">{femaleCount}</p>
                  <span className="text-xl font-bold text-pink-400/60">{femalePercent}%</span>
                </div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-[0.3em]">Perempuan</p>
                <div className="mt-8 w-full bg-white/5 h-2 rounded-full overflow-hidden">
                  <div className="h-full bg-pink-500 rounded-full transition-all duration-1000" style={{ width: `${femalePercent}%` }}></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Aparat Desa Section */}
      <section id="aparat" className="py-32 bg-slate-50 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16 space-y-4">
             <span className="text-[10px] font-black text-indigo-600 uppercase tracking-[0.4em]">Pelayan Masyarakat</span>
             <h2 className="text-4xl font-black text-slate-900 tracking-tight uppercase">Aparat & Lembaga Desa</h2>
             <p className="text-slate-500 font-medium text-sm">Jajaran pengurus yang siap melayani kebutuhan warga</p>
          </div>

          <div className="space-y-24">
            {Object.entries(groupedOfficials).map(([category, members]) => (
              members.length > 0 && (
                <div key={category} id={getSectionId(category)} className="space-y-8 scroll-mt-24">
                  <div className="flex items-center space-x-6">
                    <h3 className="text-xl font-black text-indigo-600 uppercase tracking-widest whitespace-nowrap">{category}</h3>
                    <div className="flex-1 h-px bg-slate-200"></div>
                  </div>
                  
                  <div className="relative group">
                    <div className="flex overflow-x-auto pb-10 pt-4 gap-8 no-scrollbar snap-x snap-mandatory">
                      {members.map(member => (
                        <div 
                          key={member.id} 
                          onClick={() => setSelectedOfficial(member)}
                          className="flex-shrink-0 w-72 snap-start bg-white rounded-[3rem] overflow-hidden border border-slate-100 hover:shadow-2xl hover:-translate-y-2 transition-all cursor-pointer group/card"
                        >
                          <div className="aspect-[4/5] bg-slate-100 relative overflow-hidden">
                            {member.photoUrl ? (
                              <img src={member.photoUrl} alt={member.name} className="w-full h-full object-cover transition-transform duration-700 group-hover/card:scale-110" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-slate-300">
                                 <i className="fas fa-user-circle text-8xl opacity-20"></i>
                              </div>
                            )}
                            <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 via-transparent to-transparent opacity-0 group-hover/card:opacity-100 transition-opacity flex items-end p-8">
                               <span className="text-white text-[10px] font-black uppercase tracking-widest">Detail Profil</span>
                            </div>
                          </div>
                          <div className="p-8 text-center">
                            <h4 className="font-black text-slate-900 text-lg mb-1 truncate">{member.name}</h4>
                            <p className="text-[10px] font-bold text-indigo-600 uppercase tracking-[0.2em]">{member.position}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )
            ))}
          </div>
        </div>
      </section>

      {/* News Section */}
      <section id="berita" className="py-32 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
            <div>
              <h2 className="text-4xl font-black text-slate-900 tracking-tight uppercase">Berita & Informasi</h2>
              <p className="text-slate-500 font-medium mt-2">Kabar terbaru seputar kegiatan dan program desa</p>
            </div>
            <a href="#" className="text-indigo-600 font-black text-xs uppercase tracking-widest flex items-center gap-3">Lihat Semua Berita <i className="fas fa-arrow-right"></i></a>
          </div>
          {news.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
              {news.slice(0, 3).map((item) => (
                <div 
                  key={item.id} 
                  onClick={() => setSelectedNews(item)}
                  className="bg-slate-50 rounded-[3rem] overflow-hidden border border-slate-100 flex flex-col h-full group hover:shadow-2xl transition-all cursor-pointer"
                >
                  <div className="aspect-[16/10] bg-slate-200 overflow-hidden relative">
                    {item.imageUrl && <img src={item.imageUrl} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />}
                    <div className="absolute top-6 left-6 px-4 py-1.5 bg-indigo-600 text-white text-[10px] font-black rounded-full uppercase tracking-widest shadow-lg">
                      {item.date}
                    </div>
                  </div>
                  <div className="p-10 flex flex-col flex-1">
                    <h3 className="text-2xl font-black text-slate-900 mb-4 leading-tight group-hover:text-indigo-600 transition-colors">{item.title}</h3>
                    <p className="text-slate-500 text-sm mb-8 line-clamp-3 leading-relaxed font-medium">{item.summary}</p>
                    <div className="mt-auto pt-6 border-t border-slate-100 flex items-center justify-between">
                      <span className="text-[10px] font-black text-indigo-600 uppercase tracking-widest">Baca Selengkapnya</span>
                      <i className="fas fa-arrow-right text-xs text-indigo-600 group-hover:translate-x-2 transition-transform"></i>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-slate-50 rounded-[3rem] p-24 text-center">
               <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center mx-auto shadow-sm mb-6">
                 <i className="fas fa-newspaper text-3xl text-slate-200"></i>
               </div>
               <p className="text-xs font-black text-slate-300 uppercase tracking-widest">Belum ada berita terbit.</p>
            </div>
          )}
        </div>
      </section>

      {/* News Detail Modal */}
      {selectedNews && (
        <div className="fixed inset-0 z-[160] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xl animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-4xl max-h-[90vh] rounded-[4rem] shadow-2xl overflow-hidden flex flex-col animate-in slide-in-from-bottom-10 duration-500">
             <div className="relative h-[40vh] flex-shrink-0">
                {selectedNews.imageUrl ? (
                  <img src={selectedNews.imageUrl} alt={selectedNews.title} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full bg-indigo-600 flex items-center justify-center text-white/20">
                    <i className="fas fa-image text-9xl"></i>
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-white via-white/20 to-transparent"></div>
                <button 
                  onClick={() => setSelectedNews(null)}
                  className="absolute top-10 right-10 w-12 h-12 bg-white/20 hover:bg-white/40 backdrop-blur-md text-white rounded-full flex items-center justify-center transition-all border border-white/20"
                >
                  <i className="fas fa-times"></i>
                </button>
             </div>
             <div className="px-12 pb-16 pt-6 overflow-y-auto no-scrollbar flex-1">
                <div className="max-w-2xl mx-auto space-y-8">
                  <div className="text-center space-y-4">
                    <div className="inline-flex items-center px-4 py-1.5 bg-indigo-50 text-indigo-600 rounded-full text-[10px] font-black uppercase tracking-widest">
                       Berita Desa • {selectedNews.date}
                    </div>
                    <h2 className="text-4xl font-black text-slate-900 leading-tight tracking-tight">{selectedNews.title}</h2>
                    <p className="text-lg text-slate-500 font-bold italic border-l-4 border-indigo-500 pl-6 text-left">
                       {selectedNews.summary}
                    </p>
                  </div>
                  <div className="h-px bg-slate-100"></div>
                  <div 
                    className="news-content-html text-slate-600 leading-[1.8] font-medium"
                    dangerouslySetInnerHTML={{ __html: selectedNews.content }}
                  />
                </div>
             </div>
          </div>
        </div>
      )}

      {/* Official Detail Modal */}
      {selectedOfficial && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-lg rounded-[3rem] shadow-2xl overflow-hidden animate-in zoom-in duration-300">
            <div className="relative h-64 bg-indigo-600">
               {selectedOfficial.photoUrl ? (
                 <img src={selectedOfficial.photoUrl} alt={selectedOfficial.name} className="w-full h-full object-cover opacity-80" />
               ) : (
                 <div className="w-full h-full flex items-center justify-center text-indigo-400">
                    <i className="fas fa-user-circle text-9xl"></i>
                 </div>
               )}
               <button 
                onClick={() => setSelectedOfficial(null)}
                className="absolute top-6 right-6 w-10 h-10 bg-white/20 hover:bg-white/40 backdrop-blur text-white rounded-full flex items-center justify-center transition-all"
               >
                 <i className="fas fa-times"></i>
               </button>
            </div>
            <div className="p-10 text-center relative">
               <div className="absolute -top-12 left-1/2 -translate-x-1/2">
                 <div className="w-24 h-24 rounded-3xl border-4 border-white overflow-hidden bg-white shadow-xl">
                    {selectedOfficial.photoUrl ? (
                      <img src={selectedOfficial.photoUrl} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full bg-slate-100 flex items-center justify-center text-slate-300">
                        <i className="fas fa-user"></i>
                      </div>
                    )}
                 </div>
               </div>
               <div className="mt-12 space-y-4">
                  <div>
                    <span className="px-3 py-1 bg-indigo-50 text-indigo-600 text-[10px] font-black uppercase tracking-widest rounded-full">
                      {selectedOfficial.classification}
                    </span>
                    <h3 className="text-2xl font-black text-slate-900 mt-2">{selectedOfficial.name}</h3>
                    <p className="text-sm font-bold text-slate-500 uppercase tracking-widest">{selectedOfficial.position}</p>
                  </div>
                  <div className="pt-6 border-t border-slate-100">
                    <p className="text-slate-500 text-sm leading-relaxed font-medium">
                      Melayani warga Desa {config.village} dengan integritas dan profesionalisme sebagai {selectedOfficial.position}.
                    </p>
                  </div>
               </div>
            </div>
          </div>
        </div>
      )}

      {/* About Section */}
      <section id="tentang" className="py-32 bg-indigo-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
           <h2 className="text-4xl font-black mb-8 tracking-tight">{config.aboutTitle || 'Tentang Kami'}</h2>
           <p className="text-lg opacity-90 leading-relaxed max-w-3xl whitespace-pre-line font-medium">{config.aboutContent}</p>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 py-24 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-16 border-b border-white/10 pb-16 mb-16">
            <div className="space-y-8">
              <div className="flex items-center space-x-4">
                {config.logoUrl ? (
                  <img src={config.logoUrl} alt="Logo" className="w-16 h-16 object-contain bg-white rounded-2xl p-3 shadow-xl" />
                ) : (
                  <div className="w-16 h-16 bg-indigo-600 rounded-2xl flex items-center justify-center text-2xl font-black shadow-lg">D</div>
                )}
                <div>
                  <h3 className="text-2xl font-black tracking-tight leading-none">SID Digital</h3>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mt-1">Pemerintah Desa {config.village}</p>
                </div>
              </div>
              <p className="text-slate-400 text-sm leading-relaxed max-w-xs font-medium">{config.address}</p>
            </div>
            
            <div className="space-y-8">
              <h4 className="text-xs font-black uppercase tracking-[0.4em] text-indigo-400">Peta Navigasi</h4>
              <ul className="grid grid-cols-2 gap-x-8 gap-y-4 text-slate-400 text-xs font-bold uppercase tracking-widest">
                {config.navItems.map(item => (
                   <li key={item.id}><a href={item.target} className="hover:text-white transition-colors">{item.label}</a></li>
                ))}
                <li><button onClick={onGoToLogin} className="hover:text-white transition-colors text-left">Layanan Admin</button></li>
              </ul>
            </div>

            <div className="space-y-8">
              <h4 className="text-xs font-black uppercase tracking-[0.4em] text-indigo-400">Kontak Layanan</h4>
              <div className="text-slate-400 text-sm space-y-4 font-medium">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center text-indigo-400"><i className="fas fa-phone"></i></div>
                  <span>Jam Kerja: 08.00 - 15.00 WIB</span>
                </div>
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center text-indigo-400"><i className="fas fa-envelope"></i></div>
                  <span>halo@desa-{config.village.toLowerCase()}.id</span>
                </div>
              </div>
            </div>
          </div>
          
          <div className="flex flex-col md:flex-row justify-between items-center gap-10">
            <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">© 2023 Pemerintah Desa {config.village} • Sistem Informasi Desa Digital (SIDD)</p>
            <div className="flex gap-4">
              <a href="#" className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center hover:bg-indigo-600 transition-all hover:-translate-y-1"><i className="fab fa-facebook-f text-base"></i></a>
              <a href="#" className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center hover:bg-indigo-600 transition-all hover:-translate-y-1"><i className="fab fa-instagram text-base"></i></a>
              <a href="#" className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center hover:bg-indigo-600 transition-all hover:-translate-y-1"><i className="fab fa-youtube text-base"></i></a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
