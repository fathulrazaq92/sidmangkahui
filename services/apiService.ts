
import { Resident, VillageConfig, NewsItem, Official } from '../types';

// Simulasi delay jaringan
const delay = (ms: number) => new Promise(res => setTimeout(res, ms));

/**
 * Service ini bertindak sebagai jembatan ke Database SQL melalui API.
 * Untuk menghubungkan ke database nyata, ganti logika localStorage dengan fetch('URL_API').
 */
export const apiService = {
  // CONFIGURATION
  async getConfig(): Promise<VillageConfig> {
    await delay(500);
    const data = localStorage.getItem('sid_config');
    return data ? JSON.parse(data) : null;
  },

  async saveConfig(config: VillageConfig): Promise<void> {
    await delay(800);
    localStorage.setItem('sid_config', JSON.stringify(config));
  },

  async getAdminPassword(): Promise<string> {
    return localStorage.getItem('sid_admin_password') || 'admin';
  },

  async saveAdminPassword(pw: string): Promise<void> {
    localStorage.setItem('sid_admin_password', pw);
  },

  // RESIDENTS
  async getResidents(): Promise<Resident[]> {
    await delay(600);
    const data = localStorage.getItem('sid_residents');
    return data ? JSON.parse(data) : [];
  },

  async saveResidents(residents: Resident[]): Promise<void> {
    await delay(500);
    localStorage.setItem('sid_residents', JSON.stringify(residents));
  },

  // NEWS
  async getNews(): Promise<NewsItem[]> {
    await delay(700);
    const data = localStorage.getItem('sid_news');
    return data ? JSON.parse(data) : [];
  },

  async saveNews(news: NewsItem[]): Promise<void> {
    localStorage.setItem('sid_news', JSON.stringify(news));
  },

  // OFFICIALS
  async getOfficials(): Promise<Official[]> {
    await delay(600);
    const data = localStorage.getItem('sid_officials');
    return data ? JSON.parse(data) : [];
  },

  async saveOfficials(officials: Official[]): Promise<void> {
    localStorage.setItem('sid_officials', JSON.stringify(officials));
  }
};
