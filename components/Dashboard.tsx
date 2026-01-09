
import React, { useState } from 'react';
import { Resident, Gender } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, PieChart, Pie, Legend } from 'recharts';

interface DashboardProps {
  residents: Resident[];
}

const Dashboard: React.FC<DashboardProps> = ({ residents }) => {
  const [searchTerm, setSearchTerm] = useState('');

  const totalPop = residents.length;
  const maleCount = residents.filter(r => r.gender === Gender.MALE).length;
  const femaleCount = residents.filter(r => r.gender === Gender.FEMALE).length;

  // Age Distribution Logic
  const calculateAge = (birthDate: string) => {
    if (!birthDate) return 0;
    const today = new Date();
    const birth = new Date(birthDate);
    let age = today.getFullYear() - birth.getFullYear();
    const m = today.getMonth() - birth.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    return age;
  };

  const ageGroups = {
    'Balita (0-5)': 0,
    'Anak (6-12)': 0,
    'Remaja (13-17)': 0,
    'Dewasa (18-59)': 0,
    'Lansia (60+)': 0
  };

  residents.forEach(r => {
    const age = calculateAge(r.birthDate);
    if (age <= 5) ageGroups['Balita (0-5)']++;
    else if (age <= 12) ageGroups['Anak (6-12)']++;
    else if (age <= 17) ageGroups['Remaja (13-17)']++;
    else if (age <= 59) ageGroups['Dewasa (18-59)']++;
    else ageGroups['Lansia (60+)']++;
  });

  const ageChartData = Object.entries(ageGroups).map(([name, value]) => ({ name, value }));

  const genderData = [
    { name: 'Laki-laki', value: maleCount, color: '#6366f1' },
    { name: 'Perempuan', value: femaleCount, color: '#ec4899' },
  ];

  const rtDistribution = residents.reduce((acc: any, curr) => {
    const rt = curr.rt || '00';
    acc[rt] = (acc[rt] || 0) + 1;
    return acc;
  }, {});

  const rtChartData = Object.entries(rtDistribution)
    .map(([name, value]) => ({ name: `RT ${name}`, value }))
    .sort((a, b) => a.name.localeCompare(b.name));

  const filteredRecentResidents = residents
    .filter(r => 
      r.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.nik.includes(searchTerm) || 
      r.kk.includes(searchTerm)
    )
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 10);

  return (
    <div className="space-y-8">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-800 tracking-tight">Dashboard Statistik</h1>
          <p className="text-slate-500 font-medium">Informasi terkini kependudukan Desa Digital.</p>
        </div>
        <div className="bg-white px-4 py-2 rounded-2xl border border-slate-100 shadow-sm flex items-center space-x-2">
           <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
           <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Sistem Aktif</span>
        </div>
      </header>

      {/* Main Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { label: 'Total Penduduk', value: totalPop, icon: 'fa-users', color: 'bg-indigo-600', shadow: 'shadow-indigo-100' },
          { label: 'Laki-laki', value: maleCount, icon: 'fa-mars', color: 'bg-blue-500', shadow: 'shadow-blue-100' },
          { label: 'Perempuan', value: femaleCount, icon: 'fa-venus', color: 'bg-pink-500', shadow: 'shadow-pink-100' },
        ].map((stat, i) => (
          <div key={i} className={`bg-white p-8 rounded-[2.5rem] shadow-xl ${stat.shadow} border border-slate-50 flex items-center space-x-6 hover:scale-[1.02] transition-transform`}>
            <div className={`${stat.color} text-white w-16 h-16 rounded-[1.5rem] flex items-center justify-center text-2xl shadow-lg`}>
              <i className={`fas ${stat.icon}`}></i>
            </div>
            <div>
              <p className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] mb-1">{stat.label}</p>
              <h3 className="text-3xl font-black text-slate-900 leading-none">{stat.value} <span className="text-sm font-bold text-slate-300">Jiwa</span></h3>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Gender Distribution */}
        <div className="bg-white p-8 rounded-[3rem] shadow-sm border border-slate-100 flex flex-col">
          <h3 className="text-lg font-black text-slate-800 mb-8 uppercase tracking-widest">Jenis Kelamin</h3>
          <div className="h-64 flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={genderData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={8}
                  dataKey="value"
                  stroke="none"
                >
                  {genderData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center gap-8 mt-6">
            {genderData.map(d => (
              <div key={d.name} className="flex flex-col items-center">
                <div className="w-4 h-4 rounded-lg mb-2" style={{ backgroundColor: d.color }}></div>
                <span className="text-[10px] font-black text-slate-400 uppercase">{d.name}</span>
                <span className="text-lg font-black text-slate-800">{d.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Age Distribution Chart */}
        <div className="bg-white p-8 rounded-[3rem] shadow-sm border border-slate-100 lg:col-span-2">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-lg font-black text-slate-800 uppercase tracking-widest">Rentang Usia</h3>
            <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full">Distribusi Umur</span>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={ageChartData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#f1f5f9" />
                <XAxis type="number" axisLine={false} tickLine={false} hide />
                <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 10, fontWeight: 700 }} width={100} />
                <Tooltip 
                  cursor={{ fill: '#f8fafc' }} 
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 25px -5px rgb(0 0 0 / 0.1)' }} 
                />
                <Bar dataKey="value" fill="#6366f1" radius={[0, 10, 10, 0]} barSize={20}>
                  {ageChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={['#6366f1', '#818cf8', '#a5b4fc', '#c7d2fe', '#e0e7ff'][index % 5]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* RT Distribution */}
        <div className="bg-white p-8 rounded-[3rem] shadow-sm border border-slate-100">
          <h3 className="text-lg font-black text-slate-800 mb-8 uppercase tracking-widest">Sebaran Wilayah (RT)</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={rtChartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 10, fontWeight: 700 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 10, fontWeight: 700 }} />
                <Tooltip 
                  cursor={{ fill: '#f8fafc' }} 
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 25px -5px rgb(0 0 0 / 0.1)' }} 
                />
                <Bar dataKey="value" fill="#6366f1" radius={[10, 10, 0, 0]} barSize={30} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Residents */}
        <div className="bg-white rounded-[3rem] shadow-sm border border-slate-100 overflow-hidden flex flex-col">
          <div className="p-8 border-b border-slate-50 flex items-center justify-between">
            <div>
              <h3 className="text-lg font-black text-slate-800 uppercase tracking-widest">Penduduk Terbaru</h3>
              <p className="text-[10px] font-bold text-slate-400 mt-1 uppercase">Update sistem terakhir</p>
            </div>
            <div className="relative">
              <i className="fas fa-search absolute left-3 top-1/2 -translate-y-1/2 text-slate-300 text-xs"></i>
              <input 
                type="text" 
                placeholder="Cari..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8 pr-4 py-2 bg-slate-50 border border-slate-100 rounded-full text-xs focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
              />
            </div>
          </div>
          <div className="flex-1 overflow-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50/50 text-slate-400 text-[9px] font-black uppercase tracking-widest">
                <tr>
                  <th className="px-8 py-4">Warga</th>
                  <th className="px-8 py-4">NIK</th>
                  <th className="px-8 py-4 text-right">RT</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filteredRecentResidents.length > 0 ? filteredRecentResidents.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50/50 transition-colors group">
                    <td className="px-8 py-4">
                      <div className="text-xs font-black text-slate-800 group-hover:text-indigo-600 transition-colors">{r.name}</div>
                      <div className="text-[9px] text-slate-400 font-bold uppercase mt-0.5">{calculateAge(r.birthDate)} Tahun</div>
                    </td>
                    <td className="px-8 py-4 text-[10px] text-slate-500 font-mono">{r.nik}</td>
                    <td className="px-8 py-4 text-xs font-black text-slate-800 text-right">
                      <span className="bg-slate-100 px-2 py-1 rounded-lg">{r.rt || '00'}</span>
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan={3} className="px-8 py-10 text-center text-slate-400 text-[10px] font-black uppercase italic">
                      Tidak ada data
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
