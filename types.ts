
export enum Gender {
  MALE = 'Laki-laki',
  FEMALE = 'Perempuan'
}

export enum OfficialClassification {
  PEMERINTAH = 'Pemerintah Desa',
  BPD = 'BPD',
  RT = 'RT / RW',
  KADER = 'Kader',
  PKK = 'PKK',
  MANTIR = 'Mantir Adat',
  KARANG_TARUNA = 'Karang Taruna'
}

export interface Official {
  id: string;
  name: string;
  position: string;
  classification: OfficialClassification;
  photoUrl?: string;
  order: number; // For sorting in organizational structure
}

export interface Resident {
  id: string;
  nik: string;
  kk: string;
  name: string;
  gender: Gender;
  birthPlace: string;
  birthDate: string;
  education: string;
  occupation: string;
  familyStatus: string;
  fatherName: string;
  motherName: string;
  tribe: string;
  address: string;
  rt: string;
  remarks: string;
  createdAt: string;
}

export interface NewsItem {
  id: string;
  title: string;
  summary: string;
  content: string;
  date: string;
  imageUrl?: string;
}

export interface NavItem {
  id: string;
  label: string;
  target: string;
}

export interface User {
  username: string;
  role: 'admin';
}

export interface VillageConfig {
  regency: string;
  district: string;
  village: string;
  address: string;
  zipCode: string;
  headName: string;
  logoUrl?: string;
  heroBackgroundUrl?: string;
  // Landing Page Customization
  heroTitle?: string;
  heroSubtitle?: string;
  aboutTitle?: string;
  aboutContent?: string;
  navItems: NavItem[];
}
