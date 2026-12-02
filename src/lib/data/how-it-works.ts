import {
  BanOutline,
  DatabaseOutline,
  LinkBreakOutline,
  UserRemoveOutline
} from 'flowbite-svelte-icons';

type IconComponent = typeof BanOutline;

export interface SecurityPoint {
  title: string;
  icon: IconComponent;
}

export const steps = [
  { title: 'Pilih file', desc: 'File dibaca langsung dari perangkatmu.' },
  { title: 'Diproses di browser', desc: 'PDF diolah di memori perangkatmu.' },
  { title: 'Unduh hasil', desc: 'File hasil langsung bisa disimpan.' }
];

export const comparisons = [
  { title: 'Lokasi proses', usual: 'Server pihak ketiga', pdfman: 'Browser di perangkatmu' },
  { title: 'File diupload?', usual: 'Ya', pdfman: 'Tidak' },
  { title: 'Butuh akun?', usual: 'Sering', pdfman: 'Tidak' },
  { title: 'Bisa offline?', usual: 'Tidak', pdfman: 'Ya' }
];

export const securityPoints: SecurityPoint[] = [
  { title: 'Tanpa upload', icon: BanOutline },
  { title: 'Tanpa akun', icon: UserRemoveOutline },
  { title: 'Tanpa penyimpanan', icon: DatabaseOutline },
  { title: 'Bisa offline', icon: LinkBreakOutline }
];

export const faqs = [
  {
    question: 'Apakah butuh internet?',
    answer: 'Hanya saat pertama membuka halaman. Setelah itu tool tetap bisa dipakai offline.'
  },
  {
    question: 'Ada batas ukuran file?',
    answer: 'Tidak ada batas dari server. Besarnya mengikuti memori perangkatmu.'
  },
  {
    question: 'Browser apa yang didukung?',
    answer: 'Chrome, Edge, Firefox, dan Safari versi terbaru.'
  },
  {
    question: 'Apakah file disimpan?',
    answer: 'Tidak. File diproses di memori dan hilang setelah halaman ditutup.'
  }
];
