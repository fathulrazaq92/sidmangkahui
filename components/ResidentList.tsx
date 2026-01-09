
import React, { useState, useRef } from 'react';
import { Resident, Gender } from '../types';
import * as XLSX from 'xlsx';
import { jsPDF } from 'jspdf';
import 'jspdf-autotable';

interface ResidentListProps {
  residents: Resident[];
  setResidents: React.Dispatch<React.SetStateAction<Resident[]>>;
}

interface ToastMessage {
  id: number;
  message: string;
  type: 'success' | 'error' | 'info';
}

const ResidentList: React.FC<ResidentListProps> = ({ residents, setResidents }) => {
  const [showModal, setShowModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [editingResident, setEditingResident] = useState<Resident | null>(null);
  const [selectedDetail, setSelectedDetail] = useState<Resident | null>(null);
  const [isImporting, setIsImporting] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const addToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 3000);
  };

  const filteredResidents = residents.filter(r => 
    r.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    r.nik.includes(searchTerm) ||
    r.kk.includes(searchTerm)
  );

  const handleDelete = (id: string) => {
    if (confirm('Apakah Anda yakin ingin menghapus data penduduk ini? Tindakan ini tidak dapat dibatalkan.')) {
      setResidents(prev => prev.filter(r => r.id !== id));
      addToast('Data penduduk berhasil dihapus', 'success');
    }
  };

  const handleOpenModal = (r?: Resident) => {
    if (r) setEditingResident(r);
    else setEditingResident(null);
    setShowModal(true);
  };

  const handleOpenDetail = (r: Resident) => {
    setSelectedDetail(r);
    setShowDetailModal(true);
  };

  // PDF Export Logic
  const handleDownloadPDF = () => {
    const doc = new jsPDF() as any;
    const title = "LAPORAN KEPENDUDUKAN DESA DIGITAL";
    const dateStr = new Date().toLocaleDateString('id-ID', { 
      day: 'numeric', 
      month: 'long', 
      year: 'numeric' 
    });

    doc.setFontSize(16);
    doc.text(title, 105, 15, { align: 'center' });
    doc.setFontSize(10);
    doc.text(`Dicetak pada: ${dateStr}`, 105, 22, { align: 'center' });
    doc.line(10, 25, 200, 25);

    const tableColumn = ["No", "Nama", "NIK", "No. KK", "L/P", "RT", "Pekerjaan"];
    const tableRows: any[] = [];

    filteredResidents.forEach((r, index) => {
      const residentData = [
        index + 1,
        r.name,
        r.nik,
        r.kk,
        r.gender === Gender.MALE ? 'L' : 'P',
        r.rt || '-',
        r.occupation || '-'
      ];
      tableRows.push(residentData);
    });

    doc.autoTable({
      head: [tableColumn],
      body: tableRows,
      startY: 30,
      theme: 'grid',
      headStyles: { fillColor: [79, 70, 229], textColor: 255, fontStyle: 'bold' },
      styles: { fontSize: 8, cellPadding: 2 },
      alternateRowStyles: { fillColor: [249, 250, 251] }
    });

    doc.save(`Laporan_Kependudukan_${Date.now()}.pdf`);
    addToast('Laporan PDF berhasil diunduh', 'success');
  };

  const handleDownloadTemplate = () => {
    const headers = [
      ['Nama', 'NIK', 'No KK', 'Jenis Kelamin', 'Tempat Lahir', 'Tanggal Lahir', 'Pendidikan', 'Pekerjaan', 'Status Keluarga', 'Nama Ayah', 'Nama Ibu', 'Suku', 'Alamat', 'RT', 'Keterangan']
    ];
    const exampleData = [
      ['Budi Santoso', '1234567890123456', '1234567890123456', 'Laki-laki', 'Majalengka', '1990-01-01', 'S1', 'Wiraswasta', 'Kepala Keluarga', 'Bapak Budi', 'Ibu Budi', 'Sunda', 'Jl. Merdeka No. 1', '01', 'Warga Tetap']
    ];
    
    const ws = XLSX.utils.aoa_to_sheet([...headers, ...exampleData]);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Template Import');
    XLSX.writeFile(wb, 'Template_Import_Penduduk.xlsx');
    addToast('Template berhasil diunduh', 'info');
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsImporting(true);
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = new Uint8Array(event.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const json = XLSX.utils.sheet_to_json(worksheet) as any[];

        const importedResidents: Resident[] = json.map((row, index) => ({
          id: (Date.now() + index).toString(),
          name: String(row['Nama'] || row['name'] || ''),
          nik: String(row['NIK'] || row['nik'] || ''),
          kk: String(row['No KK'] || row['KK'] || row['kk'] || ''),
          gender: (row['Jenis Kelamin'] === 'Perempuan' || row['gender'] === 'Perempuan') ? Gender.FEMALE : Gender.MALE,
          birthPlace: String(row['Tempat Lahir'] || row['birthPlace'] || ''),
          birthDate: String(row['Tanggal Lahir'] || row['birthDate'] || ''),
          education: String(row['Pendidikan'] || row['education'] || ''),
          occupation: String(row['Pekerjaan'] || row['occupation'] || ''),
          familyStatus: String(row['Status Keluarga'] || row['familyStatus'] || ''),
          fatherName: String(row['Nama Ayah'] || row['fatherName'] || ''),
          motherName: String(row['Nama Ibu'] || row['motherName'] || ''),
          tribe: String(row['Suku'] || row['tribe'] || ''),
          address: String(row['Alamat'] || row['address'] || ''),
          rt: String(row['RT'] || row['rt'] || ''),
          remarks: String(row['Keterangan'] || row['remarks'] || ''),
          createdAt: new Date().toISOString()
        }));

        setResidents(prev => [...prev, ...importedResidents]);
        addToast(`${importedResidents.length} data penduduk berhasil diimpor`, 'success');
      } catch (err) {
        console.error(err);
        addToast('Gagal mengimpor file. Periksa format file Anda.', 'error');
      } finally {
        setIsImporting(false);
        if (fileInputRef.current) fileInputRef.current.value = '';
      }
    };
    reader.readAsArrayBuffer(file);
  };

  return (
    <div className="space-y-6 relative">
      <div className="fixed top-6 right-6 z-[100] flex flex-col gap-3 pointer-events-none">
        {toasts.map(toast => (
          <div 
            key={toast.id} 
            className={`pointer-events-auto px-6 py-3 rounded-2xl shadow-2xl border flex items-center space-x-3 animate-in slide-in-from-right-10 duration-300 ${
              toast.type === 'success' ? 'bg-emerald-600 border-emerald-500 text-white' : 
              toast.type === 'error' ? 'bg-rose-600 border-rose-500 text-white' : 
              'bg-slate-800 border-slate-700 text-white'
            }`}
          >
            <i className={`fas ${toast.type === 'success' ? 'fa-check-circle' : toast.type === 'error' ? 'fa-exclamation-circle' : 'fa-info-circle'}`}></i>
            <span className="font-semibold text-sm">{toast.message}</span>
          </div>
        ))}
      </div>

      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 print:hidden">
        <div>
          <h1 className="text-3xl font-black text-slate-800 tracking-tight">Manajemen Warga</h1>
          <p className="text-slate-500 text-sm font-medium">Kelola database kependudukan secara digital dan aman.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileChange} 
            accept=".xlsx, .xls, .csv" 
            className="hidden" 
          />
          <div className="bg-white p-1.5 rounded-2xl border border-slate-100 flex gap-1 shadow-sm">
            <button 
              onClick={handleDownloadTemplate}
              title="Unduh Template Excel"
              className="w-10 h-10 flex items-center justify-center text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all"
            >
              <i className="fas fa-file-export"></i>
            </button>
            <button 
              onClick={handleImportClick}
              disabled={isImporting}
              title="Impor Data Excel"
              className="w-10 h-10 flex items-center justify-center text-slate-500 hover:text-emerald-600 hover:bg-emerald-50 rounded-xl transition-all disabled:opacity-50"
            >
              <i className={`fas ${isImporting ? 'fa-spinner fa-spin' : 'fa-file-import'}`}></i>
            </button>
            <button 
              onClick={handleDownloadPDF}
              title="Unduh Laporan PDF"
              className="w-10 h-10 flex items-center justify-center text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all"
            >
              <i className="fas fa-file-pdf"></i>
            </button>
            <button 
              onClick={() => window.print()}
              title="Cetak Halaman"
              className="w-10 h-10 flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-all"
            >
              <i className="fas fa-print"></i>
            </button>
          </div>
          <button 
            onClick={() => handleOpenModal()}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2.5 rounded-2xl font-black flex items-center justify-center space-x-2 shadow-xl shadow-indigo-100 transition-all active:scale-95 text-sm uppercase tracking-widest"
          >
            <i className="fas fa-plus"></i>
            <span>Tambah Warga</span>
          </button>
        </div>
      </header>

      <div className="bg-white rounded-[3rem] shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-6 border-b border-slate-50 flex items-center print:hidden">
          <div className="relative flex-1 max-w-lg">
            <i className="fas fa-search absolute left-5 top-1/2 -translate-y-1/2 text-slate-300 text-sm"></i>
            <input 
              type="text"
              placeholder="Cari berdasarkan Nama, NIK, atau KK..."
              className="w-full pl-12 pr-6 py-3.5 bg-slate-50 border border-transparent focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 rounded-[1.5rem] transition-all outline-none text-sm font-medium"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-50/50 text-slate-400 text-[10px] font-black uppercase tracking-[0.2em]">
              <tr>
                <th className="px-8 py-5">Informasi Warga</th>
                <th className="px-8 py-5 hidden md:table-cell">Identitas (NIK/KK)</th>
                <th className="px-8 py-5">Kelahiran</th>
                <th className="px-8 py-5 hidden lg:table-cell">Domisili</th>
                <th className="px-8 py-5 text-right print:hidden">Kelola</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filteredResidents.length > 0 ? filteredResidents.map((r) => (
                <tr key={r.id} className="group hover:bg-slate-50/50 transition-all">
                  <td className="px-8 py-5">
                    <div className="font-black text-slate-800 text-sm group-hover:text-indigo-600 transition-colors">{r.name}</div>
                    <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest mt-1">
                      {r.occupation || 'Belum Bekerja'}
                    </div>
                  </td>
                  <td className="px-8 py-5 hidden md:table-cell">
                    <div className="flex flex-col gap-1">
                      <div className="text-[10px] text-slate-700 font-mono bg-slate-100 px-2 py-0.5 rounded-lg inline-block w-fit">NIK: {r.nik}</div>
                      <div className="text-[10px] text-slate-400 font-mono px-2">KK: {r.kk}</div>
                    </div>
                  </td>
                  <td className="px-8 py-5">
                    <div className="mb-2 flex flex-wrap gap-1">
                      <span className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-widest ${
                        r.gender === Gender.MALE ? 'bg-indigo-100 text-indigo-700' : 'bg-pink-100 text-pink-700'
                      }`}>
                        {r.gender}
                      </span>
                    </div>
                    <div className="text-[10px] text-slate-500 font-bold uppercase">{r.birthPlace}, {r.birthDate || '-'}</div>
                  </td>
                  <td className="px-8 py-5 hidden lg:table-cell">
                    <div className="text-xs text-slate-600 truncate max-w-[200px] font-medium leading-relaxed italic">{r.address || 'Alamat belum diatur'}</div>
                    <div className="text-[10px] font-black text-slate-400 uppercase mt-1">RT {r.rt || '00'}</div>
                  </td>
                  <td className="px-8 py-5 text-right print:hidden whitespace-nowrap">
                    <div className="flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button 
                        title="Lihat Detail"
                        onClick={() => handleOpenDetail(r)}
                        className="w-9 h-9 flex items-center justify-center text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-xl transition-all"
                      >
                        <i className="fas fa-eye"></i>
                      </button>
                      <button 
                        title="Edit Data"
                        onClick={() => handleOpenModal(r)}
                        className="w-9 h-9 flex items-center justify-center text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all"
                      >
                        <i className="fas fa-edit"></i>
                      </button>
                      <button 
                        title="Hapus Warga"
                        onClick={() => handleDelete(r.id)}
                        className="w-9 h-9 flex items-center justify-center text-slate-300 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all"
                      >
                        <i className="fas fa-trash-alt"></i>
                      </button>
                    </div>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={5} className="px-8 py-24 text-center">
                    <div className="max-w-xs mx-auto space-y-4">
                      <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto">
                        <i className="fas fa-user-slash text-2xl text-slate-200"></i>
                      </div>
                      <p className="font-black text-slate-300 uppercase tracking-widest text-[10px]">Data warga tidak ditemukan</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <ResidentFormModal 
          onClose={() => setShowModal(false)}
          onSubmit={(data) => {
            if (editingResident) {
              setResidents(prev => prev.map(r => r.id === editingResident.id ? { ...data, id: r.id, createdAt: r.createdAt } : r));
              addToast('Data penduduk berhasil diperbarui', 'success');
            } else {
              setResidents(prev => [...prev, { ...data, id: Date.now().toString(), createdAt: new Date().toISOString() }]);
              addToast('Penduduk baru berhasil ditambahkan', 'success');
            }
            setShowModal(false);
          }}
          initialData={editingResident}
          residents={residents}
        />
      )}

      {showDetailModal && selectedDetail && (
        <ResidentDetailModal 
          resident={selectedDetail} 
          onClose={() => setShowDetailModal(false)} 
        />
      )}
    </div>
  );
};

interface ResidentFormModalProps {
  onClose: () => void;
  onSubmit: (data: Omit<Resident, 'id' | 'createdAt'>) => void;
  initialData: Resident | null;
  residents: Resident[];
}

const ResidentFormModal: React.FC<ResidentFormModalProps> = ({ onClose, onSubmit, initialData, residents }) => {
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [formData, setFormData] = useState<Omit<Resident, 'id' | 'createdAt'>>(initialData ? {
    name: initialData.name,
    nik: initialData.nik,
    kk: initialData.kk,
    gender: initialData.gender,
    birthPlace: initialData.birthPlace,
    birthDate: initialData.birthDate,
    education: initialData.education,
    occupation: initialData.occupation,
    familyStatus: initialData.familyStatus,
    fatherName: initialData.fatherName,
    motherName: initialData.motherName,
    tribe: initialData.tribe,
    address: initialData.address,
    rt: initialData.rt,
    remarks: initialData.remarks
  } : {
    name: '',
    nik: '',
    kk: '',
    gender: Gender.MALE,
    birthPlace: '',
    birthDate: '',
    education: '',
    occupation: '',
    familyStatus: '',
    fatherName: '',
    motherName: '',
    tribe: '',
    address: '',
    rt: '',
    remarks: ''
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setErrorMsg(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validations
    if (!/^\d{16}$/.test(formData.nik)) {
      setErrorMsg('NIK harus berupa 16 digit angka');
      return;
    }
    if (!/^\d{16}$/.test(formData.kk)) {
      setErrorMsg('Nomor KK harus berupa 16 digit angka');
      return;
    }
    if (!formData.birthDate) {
      setErrorMsg('Tanggal lahir harus diisi');
      return;
    }
    const bDate = new Date(formData.birthDate);
    if (bDate > new Date()) {
      setErrorMsg('Tanggal lahir tidak boleh di masa depan');
      return;
    }
    if (!formData.name.trim()) {
      setErrorMsg('Nama lengkap harus diisi');
      return;
    }

    onSubmit(formData);
  };

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm overflow-y-auto">
      <div className="bg-white w-full max-w-4xl rounded-[3rem] shadow-2xl overflow-hidden my-auto p-10 animate-in zoom-in duration-200">
        <div className="flex justify-between items-start mb-10">
          <div>
            <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tight">{initialData ? 'Ubah Data Warga' : 'Registrasi Warga Baru'}</h2>
            <p className="text-xs font-bold text-slate-400 mt-1 uppercase tracking-widest">Lengkapi formulir di bawah ini dengan benar</p>
          </div>
          <button onClick={onClose} className="w-10 h-10 flex items-center justify-center bg-slate-50 text-slate-400 hover:text-rose-600 rounded-full transition-all">
            <i className="fas fa-times"></i>
          </button>
        </div>

        {errorMsg && (
          <div className="p-4 bg-rose-50 text-rose-600 border border-rose-100 rounded-[1.5rem] mb-8 text-xs font-black uppercase tracking-widest flex items-center gap-3 animate-in shake-in duration-300">
            <i className="fas fa-circle-exclamation text-lg"></i>
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-10">
          {/* Main Identity */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2 space-y-1.5">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Nama Lengkap Sesuai KTP</label>
              <input required name="name" placeholder="BUDI SANTOSO" value={formData.name} onChange={handleChange} className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all font-bold" />
            </div>
            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Jenis Kelamin</label>
              <select name="gender" value={formData.gender} onChange={handleChange} className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-4 focus:ring-indigo-500/10 transition-all font-bold">
                <option value={Gender.MALE}>LAKI-LAKI</option>
                <option value={Gender.FEMALE}>PEREMPUAN</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Nomor NIK (16 DIGIT)</label>
              <input required name="nik" placeholder="1234567890123456" maxLength={16} value={formData.nik} onChange={handleChange} className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-4 focus:ring-indigo-500/10 transition-all font-mono font-bold" />
            </div>
            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Nomor Kartu Keluarga (16 DIGIT)</label>
              <input required name="kk" placeholder="1234567890123456" maxLength={16} value={formData.kk} onChange={handleChange} className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-4 focus:ring-indigo-500/10 transition-all font-mono font-bold" />
            </div>
          </div>

          {/* Birth & Status */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Tempat Lahir</label>
              <input name="birthPlace" placeholder="MAJALENGKA" value={formData.birthPlace} onChange={handleChange} className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none transition-all font-bold" />
            </div>
            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Tanggal Lahir</label>
              <input required name="birthDate" type="date" value={formData.birthDate} onChange={handleChange} className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none transition-all font-bold" />
            </div>
            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Pekerjaan</label>
              <input name="occupation" placeholder="WIRASWASTA" value={formData.occupation} onChange={handleChange} className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none transition-all font-bold" />
            </div>
          </div>

          {/* Address */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="md:col-span-3 space-y-1.5">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Alamat Domisili</label>
              <textarea name="address" placeholder="JL. MERDEKA NO. 123" value={formData.address} onChange={handleChange} rows={2} className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none resize-none font-bold" />
            </div>
            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">RT / RW</label>
              <input name="rt" placeholder="01" value={formData.rt} onChange={handleChange} className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-bold text-center" />
            </div>
          </div>

          <div className="flex justify-end gap-4 mt-12 pt-10 border-t border-slate-50">
            <button type="button" onClick={onClose} className="px-8 py-4 text-slate-400 font-black text-xs uppercase tracking-[0.2em] hover:text-slate-600 transition-colors">BATAL</button>
            <button type="submit" className="px-14 py-4 bg-indigo-600 text-white rounded-[1.5rem] font-black text-xs uppercase tracking-[0.2em] shadow-2xl shadow-indigo-100 hover:bg-indigo-700 transition-all active:scale-95">
              {initialData ? 'Update Data' : 'Simpan Data'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const ResidentDetailModal: React.FC<{ resident: Resident; onClose: () => void }> = ({ resident, onClose }) => {
  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm overflow-y-auto">
      <div className="bg-white w-full max-w-2xl rounded-[3rem] shadow-2xl p-12 animate-in slide-in-from-bottom-8">
        <div className="flex justify-between items-start mb-12">
           <div className="flex items-center gap-6">
              <div className="w-20 h-20 bg-indigo-50 rounded-[2rem] flex items-center justify-center text-3xl text-indigo-600 shadow-inner">
                <i className={`fas ${resident.gender === Gender.MALE ? 'fa-user-tie' : 'fa-user-nurse'}`}></i>
              </div>
              <div>
                <h2 className="text-3xl font-black text-slate-900 tracking-tight leading-none">{resident.name}</h2>
                <div className="mt-2 flex items-center gap-3">
                  <span className="text-[10px] font-black text-indigo-500 uppercase tracking-widest bg-indigo-50 px-2 py-0.5 rounded-lg">NIK: {resident.nik}</span>
                </div>
              </div>
           </div>
           <button onClick={onClose} className="w-10 h-10 flex items-center justify-center bg-slate-50 text-slate-400 hover:text-slate-600 rounded-full"><i className="fas fa-times"></i></button>
        </div>
        
        <div className="grid grid-cols-2 gap-x-12 gap-y-8">
          {[
            { label: 'No. Kartu Keluarga', value: resident.kk },
            { label: 'Jenis Kelamin', value: resident.gender },
            { label: 'Tempat, Tgl Lahir', value: `${resident.birthPlace}, ${resident.birthDate}` },
            { label: 'Pekerjaan', value: resident.occupation || '-' },
            { label: 'Wilayah (RT)', value: resident.rt || '00' },
            { label: 'Terdaftar Sejak', value: new Date(resident.createdAt).toLocaleDateString('id-ID') },
          ].map((item, i) => (
            <div key={i} className="space-y-1">
              <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{item.label}</p>
              <p className="text-sm font-bold text-slate-800">{item.value}</p>
            </div>
          ))}
          <div className="col-span-2 space-y-1 bg-slate-50 p-6 rounded-[2rem] border border-slate-100">
            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Alamat Lengkap Domisili</p>
            <p className="text-sm font-bold text-slate-800 leading-relaxed italic">"{resident.address || 'Alamat belum tercatat di sistem.'}"</p>
          </div>
        </div>

        <div className="mt-12 flex justify-center">
          <button 
            onClick={() => window.print()} 
            className="bg-slate-900 hover:bg-black text-white px-10 py-4 rounded-2xl font-black text-xs uppercase tracking-widest flex items-center gap-3 transition-all shadow-xl"
          >
            <i className="fas fa-print text-sm"></i> 
            Cetak Biodata Lengkap
          </button>
        </div>
      </div>
    </div>
  );
};

export default ResidentList;
