
import React, { useState, useRef } from 'react';
import { VillageConfig, NewsItem, NavItem, Official, OfficialClassification } from '../types';
import ReactQuill from 'react-quill-new';

interface SettingsProps {
  config: VillageConfig;
  setConfig: React.Dispatch<React.SetStateAction<VillageConfig>>;
  news: NewsItem[];
  setNews: React.Dispatch<React.SetStateAction<NewsItem[]>>;
  officials: Official[];
  setOfficials: React.Dispatch<React.SetStateAction<Official[]>>;
  adminPassword?: string;
  setAdminPassword: (pw: string) => void;
}

const Settings: React.FC<SettingsProps> = ({ config, setConfig, news, setNews, officials, setOfficials, adminPassword, setAdminPassword }) => {
  const [activeTab, setActiveTab] = useState<'profile' | 'landing' | 'news' | 'nav' | 'officials' | 'security'>('profile');
  const [formData, setFormData] = useState<VillageConfig>({ ...config });
  const [isSaved, setIsSaved] = useState(false);
  
  const logoInputRef = useRef<HTMLInputElement>(null);
  const heroBgInputRef = useRef<HTMLInputElement>(null);
  
  // Security State
  const [securityData, setSecurityData] = useState({ currentPw: '', newPw: '', confirmPw: '' });
  const [securityError, setSecurityError] = useState('');
  const [securitySuccess, setSecuritySuccess] = useState(false);

  // Modals
  const [showNewsModal, setShowNewsModal] = useState(false);
  const [showNavModal, setShowNavModal] = useState(false);
  const [showOfficialModal, setShowOfficialModal] = useState(false);

  // States for Editing
  const [editingNews, setEditingNews] = useState<NewsItem | null>(null);
  const [newsFormData, setNewsFormData] = useState<Omit<NewsItem, 'id' | 'date'>>({ title: '', summary: '', content: '', imageUrl: '' });

  const [editingNav, setEditingNav] = useState<NavItem | null>(null);
  const [navFormData, setNavFormData] = useState<Omit<NavItem, 'id'>>({ label: '', target: '' });

  const [editingOfficial, setEditingOfficial] = useState<Official | null>(null);
  const [officialFormData, setOfficialFormData] = useState<Omit<Official, 'id'>>({
    name: '',
    position: '',
    classification: OfficialClassification.PEMERINTAH,
    photoUrl: '',
    order: 0
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setIsSaved(false);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, field: 'logoUrl' | 'heroBackgroundUrl') => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, [field]: reader.result as string }));
        setIsSaved(false);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveConfig = (e: React.FormEvent) => {
    e.preventDefault();
    setConfig(formData);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  const handleSecuritySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSecurityError('');
    setSecuritySuccess(false);

    if (securityData.currentPw !== adminPassword) {
      setSecurityError('Password lama tidak sesuai');
      return;
    }
    if (securityData.newPw !== securityData.confirmPw) {
      setSecurityError('Konfirmasi password baru tidak cocok');
      return;
    }
    if (securityData.newPw.length < 4) {
      setSecurityError('Password baru minimal 4 karakter');
      return;
    }

    setAdminPassword(securityData.newPw);
    setSecuritySuccess(true);
    setSecurityData({ currentPw: '', newPw: '', confirmPw: '' });
  };

  // Officials
  const handleAddOfficial = () => {
    setEditingOfficial(null);
    setOfficialFormData({ name: '', position: '', classification: OfficialClassification.PEMERINTAH, photoUrl: '', order: 0 });
    setShowOfficialModal(true);
  };

  const handleEditOfficial = (o: Official) => {
    setEditingOfficial(o);
    setOfficialFormData({ name: o.name, position: o.position, classification: o.classification, photoUrl: o.photoUrl, order: o.order });
    setShowOfficialModal(true);
  };

  const handleDeleteOfficial = (id: string) => {
    if (confirm('Hapus aparat ini?')) {
      setOfficials(prev => prev.filter(o => o.id !== id));
    }
  };

  const handleOfficialSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingOfficial) {
      setOfficials(prev => prev.map(o => o.id === editingOfficial.id ? { ...o, ...officialFormData } : o));
    } else {
      setOfficials(prev => [...prev, { id: Date.now().toString(), ...officialFormData }]);
    }
    setShowOfficialModal(false);
  };

  // Nav Menu
  const handleAddNav = () => {
    setEditingNav(null);
    setNavFormData({ label: '', target: '' });
    setShowNavModal(true);
  };

  const handleEditNav = (item: NavItem) => {
    setEditingNav(item);
    setNavFormData({ label: item.label, target: item.target });
    setShowNavModal(true);
  };

  const handleDeleteNav = (id: string) => {
    if (confirm('Hapus menu ini?')) {
      setFormData(prev => ({ ...prev, navItems: prev.navItems.filter(i => i.id !== id) }));
    }
  };

  const handleNavSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingNav) {
      setFormData(prev => ({
        ...prev,
        navItems: prev.navItems.map(i => i.id === editingNav.id ? { ...i, ...navFormData } : i)
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        navItems: [...prev.navItems, { id: Date.now().toString(), ...navFormData }]
      }));
    }
    setShowNavModal(false);
  };

  // News logic
  const handleAddNews = () => {
    setEditingNews(null);
    setNewsFormData({ title: '', summary: '', content: '', imageUrl: '' });
    setShowNewsModal(true);
  };
  
  const handleEditNews = (item: NewsItem) => {
    setEditingNews(item);
    setNewsFormData({ title: item.title, summary: item.summary, content: item.content, imageUrl: item.imageUrl });
    setShowNewsModal(true);
  };
  
  const handleDeleteNews = (id: string) => {
    if(confirm('Apakah Anda yakin ingin menghapus berita ini?')) {
      setNews(prev => prev.filter(n => n.id !== id));
    }
  };
  
  const handleNewsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingNews) {
      setNews(prev => prev.map(n => n.id === editingNews.id ? { ...n, ...newsFormData } : n));
    } else {
      setNews(prev => [{
        id: Date.now().toString(),
        date: new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }),
        ...newsFormData
      }, ...prev]);
    }
    setShowNewsModal(false);
  };

  const handleNewsImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewsFormData(prev => ({ ...prev, imageUrl: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const quillModules = {
    toolbar: [
      [{ 'header': [1, 2, false] }],
      ['bold', 'italic', 'underline', 'strike'],
      [{ 'list': 'ordered' }, { 'list': 'bullet' }],
      ['link', 'clean'],
    ],
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Pengaturan Sistem</h1>
          <p className="text-slate-500 text-sm">Sesuaikan profil desa, tampilan publik, dan keamanan sistem.</p>
        </div>
        <div className="flex bg-slate-200/50 p-1.5 rounded-2xl border border-slate-200 overflow-x-auto no-scrollbar">
          {[
            { id: 'profile', label: 'Profil', icon: 'fa-landmark' },
            { id: 'landing', label: 'Tampilan', icon: 'fa-paint-brush' },
            { id: 'nav', label: 'Menu Navigasi', icon: 'fa-compass' },
            { id: 'officials', label: 'Aparat Desa', icon: 'fa-user-tie' },
            { id: 'news', label: 'Berita', icon: 'fa-newspaper' },
            { id: 'security', label: 'Keamanan', icon: 'fa-shield-halved' }
          ].map(tab => (
            <button 
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-2 ${activeTab === tab.id ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
            >
              <i className={`fas ${tab.icon}`}></i>
              {tab.label}
            </button>
          ))}
        </div>
      </header>

      <div className="max-w-4xl">
        {activeTab === 'profile' && (
          <form onSubmit={handleSaveConfig} className="bg-white rounded-[2.5rem] shadow-sm border border-slate-100 overflow-hidden">
            <div className="p-8 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
               <h3 className="font-black text-slate-800 uppercase tracking-widest text-xs flex items-center gap-3">
                 <i className="fas fa-id-card text-indigo-500"></i>
                 Identitas Resmi Pemerintah Desa
               </h3>
            </div>
            <div className="p-8 space-y-10">
              <div className="flex flex-col md:flex-row gap-8 items-center md:items-start bg-indigo-50/30 p-8 rounded-[2rem] border border-indigo-100/50">
                <div className="relative group flex-shrink-0">
                  <div className="w-40 h-40 bg-white rounded-[2rem] shadow-xl border-2 border-dashed border-indigo-200 flex items-center justify-center overflow-hidden">
                    {formData.logoUrl ? (
                      <img src={formData.logoUrl} alt="Logo" className="w-full h-full object-contain p-4" />
                    ) : (
                      <div className="text-center text-indigo-300">
                        <i className="fas fa-cloud-upload-alt text-3xl mb-2"></i>
                        <p className="text-[10px] font-bold uppercase">Logo Desa</p>
                      </div>
                    )}
                  </div>
                  <button type="button" onClick={() => logoInputRef.current?.click()} className="absolute inset-0 bg-indigo-600/0 group-hover:bg-indigo-600/60 transition-all flex items-center justify-center rounded-[2rem] opacity-0 group-hover:opacity-100">
                    <span className="text-white text-xs font-black bg-indigo-600 px-4 py-2 rounded-full shadow-lg">GANTI LOGO</span>
                  </button>
                  <input type="file" ref={logoInputRef} onChange={(e) => handleFileUpload(e, 'logoUrl')} accept="image/*" className="hidden" />
                </div>
                <div className="space-y-4">
                   <h4 className="font-black text-slate-800 text-lg">Logo Desa</h4>
                   <p className="text-sm text-slate-500 leading-relaxed max-w-sm">Logo ini akan muncul pada kop surat, laporan PDF, dan header aplikasi publik.</p>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                 <div className="space-y-1.5">
                   <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Nama Desa</label>
                   <input required type="text" name="village" value={formData.village} onChange={handleChange} className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-bold" />
                 </div>
                 <div className="space-y-1.5">
                   <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Kepala Desa</label>
                   <input required type="text" name="headName" value={formData.headName} onChange={handleChange} className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-bold" />
                 </div>
                 <div className="space-y-1.5">
                   <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Kecamatan</label>
                   <input type="text" name="district" value={formData.district} onChange={handleChange} className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none" />
                 </div>
                 <div className="space-y-1.5">
                   <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Kabupaten</label>
                   <input type="text" name="regency" value={formData.regency} onChange={handleChange} className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none" />
                 </div>
                 <div className="md:col-span-2 space-y-1.5">
                   <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Alamat Kantor</label>
                   <textarea name="address" value={formData.address} onChange={handleChange} rows={2} className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none resize-none"></textarea>
                 </div>
              </div>
            </div>
            <div className="p-8 bg-slate-50 border-t border-slate-100 flex justify-end">
              <button type="submit" className="px-12 py-4 bg-indigo-600 text-white rounded-2xl font-black shadow-xl">SIMPAN PROFIL</button>
            </div>
          </form>
        )}

        {activeTab === 'landing' && (
          <form onSubmit={handleSaveConfig} className="bg-white rounded-[2.5rem] shadow-sm border border-slate-100 overflow-hidden">
            <div className="p-8 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
               <h3 className="font-black text-slate-800 uppercase tracking-widest text-xs flex items-center gap-3">
                 <i className="fas fa-paint-brush text-indigo-500"></i>
                 Tampilan Landing Page
               </h3>
            </div>
            <div className="p-8 space-y-10">
              <div className="space-y-6">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Gambar Latar Hero (Background)</label>
                <div className="relative h-64 bg-slate-100 rounded-[2rem] overflow-hidden group">
                  {formData.heroBackgroundUrl ? (
                    <img src={formData.heroBackgroundUrl} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-slate-300">
                      <i className="fas fa-image text-6xl"></i>
                    </div>
                  )}
                  <button type="button" onClick={() => heroBgInputRef.current?.click()} className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center text-white font-black text-xs uppercase tracking-[0.2em]">KLIK UNTUK UPLOAD BACKGROUND</button>
                  <input type="file" ref={heroBgInputRef} onChange={(e) => handleFileUpload(e, 'heroBackgroundUrl')} accept="image/*" className="hidden" />
                </div>
              </div>
              
              <div className="grid grid-cols-1 gap-8">
                 <div className="space-y-1.5">
                   <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Judul Utama (Hero Title)</label>
                   <input type="text" name="heroTitle" value={formData.heroTitle} onChange={handleChange} className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-bold text-lg" />
                 </div>
                 <div className="space-y-1.5">
                   <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Sub Judul (Hero Subtitle)</label>
                   <textarea name="heroSubtitle" value={formData.heroSubtitle} onChange={handleChange} rows={3} className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none resize-none"></textarea>
                 </div>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                   <div className="space-y-1.5">
                     <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Judul Tentang Kami</label>
                     <input type="text" name="aboutTitle" value={formData.aboutTitle} onChange={handleChange} className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-bold" />
                   </div>
                   <div className="space-y-1.5">
                     <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Isi Tentang Kami</label>
                     <textarea name="aboutContent" value={formData.aboutContent} onChange={handleChange} rows={4} className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none"></textarea>
                   </div>
                 </div>
              </div>
            </div>
            <div className="p-8 bg-slate-50 border-t border-slate-100 flex justify-end">
              <button type="submit" className="px-12 py-4 bg-indigo-600 text-white rounded-2xl font-black shadow-xl">SIMPAN TAMPILAN</button>
            </div>
          </form>
        )}

        {activeTab === 'nav' && (
          <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-100 overflow-hidden">
            <div className="p-8 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
               <h3 className="font-black text-slate-800 uppercase tracking-widest text-xs">Menu Navigasi Landing Page</h3>
               <button onClick={handleAddNav} className="px-5 py-2.5 bg-indigo-600 text-white rounded-xl text-xs font-black shadow-lg shadow-indigo-100">+ TAMBAH MENU</button>
            </div>
            <div className="p-8 space-y-4">
               {formData.navItems.length > 0 ? formData.navItems.map(item => (
                 <div key={item.id} className="flex items-center justify-between p-6 bg-slate-50 rounded-[1.5rem] border border-slate-100 group hover:border-indigo-300 transition-all">
                    <div>
                      <p className="font-black text-slate-800">{item.label}</p>
                      <p className="text-[10px] font-mono text-slate-400 uppercase tracking-widest mt-1">Target: {item.target}</p>
                    </div>
                    <div className="flex gap-2">
                       <button onClick={() => handleEditNav(item)} className="w-10 h-10 flex items-center justify-center text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all"><i className="fas fa-edit"></i></button>
                       <button onClick={() => handleDeleteNav(item.id)} className="w-10 h-10 flex items-center justify-center text-slate-300 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all"><i className="fas fa-trash-alt"></i></button>
                    </div>
                 </div>
               )) : (
                 <div className="py-20 text-center text-slate-300">
                    <i className="fas fa-compass text-6xl mb-4 opacity-20"></i>
                    <p className="text-sm font-bold uppercase tracking-widest">Belum ada menu navigasi</p>
                 </div>
               )}
            </div>
          </div>
        )}

        {activeTab === 'officials' && (
          <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-100 overflow-hidden">
            <div className="p-8 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
               <h3 className="font-black text-slate-800 uppercase tracking-widest text-xs">Daftar Aparat & Struktur Organisasi</h3>
               <button onClick={handleAddOfficial} className="px-5 py-2.5 bg-indigo-600 text-white rounded-xl text-xs font-black shadow-lg shadow-indigo-100">+ TAMBAH APARAT</button>
            </div>
            <div className="p-8 space-y-12">
               {Object.values(OfficialClassification).map(cat => {
                 const members = officials.filter(o => o.classification === cat);
                 return (
                   <div key={cat} className="space-y-6">
                      <div className="flex items-center gap-4">
                        <h4 className="text-[10px] font-black text-indigo-500 uppercase tracking-[0.3em] whitespace-nowrap">{cat}</h4>
                        <div className="h-px w-full bg-slate-100"></div>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {members.length > 0 ? members.map(o => (
                          <div key={o.id} className="flex items-center gap-4 p-4 bg-slate-50 rounded-[1.5rem] border border-slate-100 group">
                             <div className="w-14 h-14 bg-white rounded-2xl overflow-hidden shadow-sm border border-slate-100">
                                {o.photoUrl ? <img src={o.photoUrl} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-slate-200"><i className="fas fa-user"></i></div>}
                             </div>
                             <div className="flex-1 min-w-0">
                                <p className="font-black text-slate-800 text-sm truncate">{o.name}</p>
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{o.position}</p>
                             </div>
                             <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button onClick={() => handleEditOfficial(o)} className="w-8 h-8 flex items-center justify-center text-slate-400 hover:text-indigo-600 transition-all"><i className="fas fa-edit text-xs"></i></button>
                                <button onClick={() => handleDeleteOfficial(o.id)} className="w-8 h-8 flex items-center justify-center text-slate-300 hover:text-rose-600 transition-all"><i className="fas fa-trash-alt text-xs"></i></button>
                             </div>
                          </div>
                        )) : (
                          <p className="text-[10px] text-slate-300 italic px-4">Belum ada personil terdaftar</p>
                        )}
                      </div>
                   </div>
                 )
               })}
            </div>
          </div>
        )}

        {activeTab === 'news' && (
          <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-100 overflow-hidden">
            <div className="p-8 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
              <div>
                <h3 className="font-black text-slate-800 uppercase tracking-widest text-xs">Pengelolaan Berita Desa</h3>
                <p className="text-[10px] font-bold text-slate-400 mt-1 uppercase">Publikasikan informasi terkini untuk warga</p>
              </div>
              <button 
                onClick={handleAddNews} 
                className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl text-xs font-black shadow-lg shadow-indigo-100 transition-all active:scale-95 flex items-center gap-2"
              >
                <i className="fas fa-plus"></i> TULIS BERITA
              </button>
            </div>
            <div className="p-8">
              <div className="grid grid-cols-1 gap-6">
                {news.length > 0 ? news.map(item => (
                  <div key={item.id} className="flex flex-col sm:flex-row gap-6 p-6 bg-slate-50 rounded-[2rem] border border-slate-100 hover:bg-white transition-all group hover:shadow-xl hover:shadow-slate-200/50">
                    <div className="w-full sm:w-40 h-40 bg-slate-200 rounded-[1.5rem] overflow-hidden flex-shrink-0 shadow-inner border border-slate-100 relative">
                      {item.imageUrl ? (
                        <img src={item.imageUrl} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-slate-300">
                          <i className="fas fa-image text-3xl"></i>
                        </div>
                      )}
                      <div className="absolute top-3 left-3 px-3 py-1 bg-indigo-600 text-[8px] font-black text-white rounded-full uppercase tracking-widest shadow-lg">
                        {item.date}
                      </div>
                    </div>
                    <div className="flex-1 min-w-0 flex flex-col">
                      <h4 className="font-black text-slate-800 text-lg group-hover:text-indigo-600 transition-colors leading-tight line-clamp-1">{item.title}</h4>
                      <p className="text-xs text-slate-500 mt-3 line-clamp-2 leading-relaxed font-medium">{item.summary}</p>
                      <div className="mt-auto pt-4 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                           <span className="text-[9px] font-black text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-lg uppercase tracking-widest">PUBLISHED</span>
                        </div>
                        <div className="flex gap-2">
                          <button 
                            onClick={() => handleEditNews(item)} 
                            className="w-10 h-10 flex items-center justify-center text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all"
                            title="Edit Berita"
                          >
                            <i className="fas fa-edit"></i>
                          </button>
                          <button 
                            onClick={() => handleDeleteNews(item.id)} 
                            className="w-10 h-10 flex items-center justify-center text-slate-300 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all"
                            title="Hapus Berita"
                          >
                            <i className="fas fa-trash-alt"></i>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )) : (
                  <div className="py-24 text-center bg-slate-50/50 rounded-[3rem] border-2 border-dashed border-slate-200">
                    <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center mx-auto shadow-sm mb-6">
                      <i className="fas fa-newspaper text-3xl text-slate-200"></i>
                    </div>
                    <h4 className="text-sm font-black text-slate-400 uppercase tracking-widest">Belum Ada Berita</h4>
                    <p className="text-xs text-slate-300 mt-2 font-medium">Klik tombol "Tulis Berita" untuk memulai publikasi.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'security' && (
          <form onSubmit={handleSecuritySubmit} className="bg-white rounded-[2.5rem] shadow-sm border border-slate-100 overflow-hidden">
            <div className="p-8 border-b border-slate-100 bg-slate-50/50">
               <h3 className="font-black text-slate-800 uppercase tracking-widest text-xs">Keamanan Akun Administrator</h3>
            </div>
            <div className="p-8 space-y-6">
               {securityError && <div className="p-4 bg-rose-50 text-rose-600 rounded-xl text-xs font-black uppercase tracking-widest">{securityError}</div>}
               {securitySuccess && <div className="p-4 bg-emerald-50 text-emerald-600 rounded-xl text-xs font-black uppercase tracking-widest">Password Berhasil Diperbarui</div>}
               <div className="space-y-4">
                  <input required type="password" value={securityData.currentPw} onChange={e => setSecurityData({...securityData, currentPw: e.target.value})} placeholder="Password Lama" className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none" />
                  <input required type="password" value={securityData.newPw} onChange={e => setSecurityData({...securityData, newPw: e.target.value})} placeholder="Password Baru" className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none" />
                  <input required type="password" value={securityData.confirmPw} onChange={e => setSecurityData({...securityData, confirmPw: e.target.value})} placeholder="Konfirmasi Password Baru" className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none" />
               </div>
            </div>
            <div className="p-8 bg-slate-50 border-t border-slate-100 flex justify-end">
              <button type="submit" className="px-12 py-4 bg-slate-900 text-white rounded-2xl font-black shadow-xl">GANTI PASSWORD</button>
            </div>
          </form>
        )}
      </div>

      {/* Nav Menu Modal */}
      {showNavModal && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white w-full max-w-sm rounded-[2.5rem] shadow-2xl p-8 space-y-6 animate-in zoom-in duration-200">
            <h2 className="text-xl font-black text-slate-800">{editingNav ? 'Edit Menu' : 'Tambah Menu Baru'}</h2>
            <form onSubmit={handleNavSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Label Tampilan</label>
                <input required value={navFormData.label} onChange={e => setNavFormData({...navFormData, label: e.target.value})} className="w-full px-5 py-3 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-bold" placeholder="Contoh: Berita" />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Target Link / Anchor (#)</label>
                <input required value={navFormData.target} onChange={e => setNavFormData({...navFormData, target: e.target.value})} className="w-full px-5 py-3 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-mono" placeholder="#berita" />
              </div>
              <div className="pt-6 flex gap-3">
                <button type="button" onClick={() => setShowNavModal(false)} className="flex-1 py-4 text-slate-500 font-black text-xs uppercase tracking-widest">BATAL</button>
                <button type="submit" className="flex-1 py-4 bg-indigo-600 text-white rounded-2xl font-black shadow-lg">SIMPAN</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Official Modal */}
      {showOfficialModal && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white w-full max-w-md rounded-[2.5rem] shadow-2xl p-8 space-y-6 animate-in zoom-in duration-200">
            <h2 className="text-xl font-black text-slate-800">{editingOfficial ? 'Edit Data Aparat' : 'Registrasi Aparat Desa'}</h2>
            <form onSubmit={handleOfficialSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Nama Lengkap</label>
                <input required value={officialFormData.name} onChange={e => setOfficialFormData({...officialFormData, name: e.target.value})} className="w-full px-5 py-3 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-bold" />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Jabatan Resmi</label>
                <input required value={officialFormData.position} onChange={e => setOfficialFormData({...officialFormData, position: e.target.value})} className="w-full px-5 py-3 bg-slate-50 border border-slate-100 rounded-2xl outline-none" placeholder="Sekretaris Desa" />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Klasifikasi Lembaga</label>
                <select value={officialFormData.classification} onChange={e => setOfficialFormData({...officialFormData, classification: e.target.value as any})} className="w-full px-5 py-3 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-bold">
                  {Object.values(OfficialClassification).map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="pt-6 flex gap-3">
                <button type="button" onClick={() => setShowOfficialModal(false)} className="flex-1 py-4 text-slate-500 font-black text-xs uppercase tracking-widest">BATAL</button>
                <button type="submit" className="flex-1 py-4 bg-indigo-600 text-white rounded-2xl font-black shadow-lg">SIMPAN DATA</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* News Modal */}
      {showNewsModal && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white w-full max-w-4xl rounded-[3rem] shadow-2xl p-10 space-y-8 animate-in zoom-in duration-200 max-h-[90vh] overflow-y-auto no-scrollbar">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-black text-slate-800 tracking-tight">{editingNews ? 'Edit Berita' : 'Tulis Berita Baru'}</h2>
              <button onClick={() => setShowNewsModal(false)} className="text-slate-400 hover:text-rose-600 transition-colors">
                <i className="fas fa-times text-xl"></i>
              </button>
            </div>
            <form onSubmit={handleNewsSubmit} className="space-y-6">
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Judul Berita</label>
                <input required value={newsFormData.title} onChange={e => setNewsFormData({...newsFormData, title: e.target.value})} className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-bold text-slate-800" placeholder="Masukkan judul berita..." />
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Ringkasan Pendek</label>
                  <textarea required value={newsFormData.summary} onChange={e => setNewsFormData({...newsFormData, summary: e.target.value})} className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none resize-none text-sm h-32" placeholder="Tuliskan intisari berita..."></textarea>
                </div>
                <div className="space-y-1.5">
                   <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Foto Cover Berita</label>
                   <div className="h-32 bg-slate-50 border-2 border-dashed border-slate-200 rounded-2xl relative overflow-hidden flex items-center justify-center group/img">
                      {newsFormData.imageUrl ? (
                        <>
                          <img src={newsFormData.imageUrl} className="w-full h-full object-cover" />
                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover/img:opacity-100 transition-opacity flex items-center justify-center text-white text-[10px] font-black">GANTI FOTO</div>
                        </>
                      ) : (
                        <div className="text-center text-slate-300">
                           <i className="fas fa-camera text-2xl mb-1"></i>
                           <p className="text-[9px] font-black uppercase">Upload Cover</p>
                        </div>
                      )}
                      <input type="file" onChange={handleNewsImageUpload} accept="image/*" className="absolute inset-0 opacity-0 cursor-pointer" />
                   </div>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Konten Lengkap Berita</label>
                <div className="border border-slate-100 rounded-2xl overflow-hidden min-h-[300px]">
                  <ReactQuill theme="snow" value={newsFormData.content} onChange={val => setNewsFormData({...newsFormData, content: val})} modules={quillModules} placeholder="Tuliskan rincian berita selengkapnya di sini..." />
                </div>
              </div>
              
              <div className="pt-6 flex gap-4">
                <button type="button" onClick={() => setShowNewsModal(false)} className="flex-1 py-4 text-slate-400 font-black text-xs uppercase tracking-widest hover:bg-slate-50 rounded-2xl transition-all">BATAL</button>
                <button type="submit" className="flex-1 py-4 bg-indigo-600 text-white rounded-[1.5rem] font-black text-xs uppercase tracking-widest shadow-xl shadow-indigo-100 hover:bg-indigo-700 transition-all active:scale-95">
                  {editingNews ? 'SIMPAN PERUBAHAN' : 'TERBITKAN SEKARANG'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Settings;
