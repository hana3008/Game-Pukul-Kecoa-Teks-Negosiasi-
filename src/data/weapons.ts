import type { Weapon } from '../types';

export const WEAPONS: Weapon[] = [
  {
    id: 'sandal-swallow',
    nama: 'Sandal Jepit Swallow',
    deskripsi: 'Senjata legendaris serbaguna dengan daya tepuk seketika dan bunyi nyaring.',
    efekTeks: 'PLAK!',
    warnaAksen: '#0284C7',
    radiusBonus: 1,
    suara: 'slap',
  },
  {
    id: 'koran-gulung',
    nama: 'Koran Gulung Harian',
    deskripsi: 'Gulungan koran berita pagi yang ringan, lincah, dan cepat diayunkan.',
    efekTeks: 'BAP!',
    warnaAksen: '#475569',
    radiusBonus: 1.08,
    suara: 'paper',
  },
  {
    id: 'sapu-lidi',
    nama: 'Sapu Lidi Ikat',
    deskripsi: 'Jangkauan tepukan lebih lebar untuk menghalau kawanan kecoak yang lari cepat.',
    efekTeks: 'SWUSH!',
    warnaAksen: '#D97706',
    radiusBonus: 1.2,
    suara: 'broom',
  },
  {
    id: 'raket-nyamuk',
    nama: 'Raket Listrik Kuning',
    deskripsi: 'Menghasilkan efek kejut listrik instan setiap kali mengenai target kecoak.',
    efekTeks: 'ZZZT!',
    warnaAksen: '#EAB308',
    radiusBonus: 1.12,
    suara: 'zap',
  },
  {
    id: 'buku-bahasa',
    nama: 'Buku Paket Bahasa X',
    deskripsi: 'Tebal, mantap, dan penuh kaidah kebahasaan Teks Negosiasi.',
    efekTeks: 'BUK!',
    warnaAksen: '#059669',
    radiusBonus: 1.15,
    suara: 'book',
  },
];

export const DEFAULT_CLASSES = [
  'X-A',
  'X-B',
  'X-C',
  'X-D',
  'X-E',
  'X-F',
  'X-1',
  'X-2',
  'X-3',
  'X-4',
];
