import { ScenarioPrompt } from '../types/concierge';

export const KAFFAH_EMBLEM_SRC = '/src/assets/images/kaffah_concierge_emblem_1795804027533.jpg';
export const KAFFAH_COURTYARD_SRC = '/src/assets/images/kaffah_courtyard_banner_1795804028584.jpg';

export const MASTODON_MAX_CHARS = 480;

export const SCENARIO_PROMPTS: ScenarioPrompt[] = [
  {
    id: 'muamalah-preorder',
    category: 'Muamalah',
    title: 'Transparansi Pre-Order Komunitas',
    handle: '@nisa_umkm@fediverse.id',
    mode: 'single',
    prompt:
      'Bagaimana adab dan prinsip muamalah yang adil jika usaha kecil komunitas kami mengalami keterlambatan pengiriman barang pre-order?',
  },
  {
    id: 'fediverse-deescalation',
    category: 'Akhlak Daring',
    title: 'Menjawab Komentar Bernada Keras',
    handle: '@farhan_k@mastodon.social',
    mode: 'single',
    prompt:
      'Ada anggota lain yang menanggapi utas saya dengan nada sinis dan memojokkan. Bagaimana cara membalas di Mastodon agar tetap berhikmah dan menenangkan suasana?',
  },
  {
    id: 'fiqh-zakat-referral',
    category: 'Fikih & Konsultasi',
    title: 'Perhitungan Zakat Profesi & Saham',
    handle: '@ridwan_dev@komunitas.id',
    mode: 'single',
    prompt:
      'Apakah penghasilan freelance luar negeri dan portofolio saham syariah wajib digabung dalam satu nisab zakat profesi? Mohon kepastian hukumnya.',
  },
  {
    id: 'sustainability-thread',
    category: 'Maslahat Sosial',
    title: 'Utas Pengelolaan Limbah Acara',
    handle: '@panitia_masjid@fediverse.id',
    mode: 'thread',
    prompt:
      'Buatkan utas singkat 3 bagian untuk mengajak jemaah mengurangi sampah plastik sekali pakai saat kajian pekan depan tanpa terkesan menggurui.',
  },
];

export interface KaffahPillar {
  number: string;
  title: string;
  arabicConcept: string;
  summary: string;
  fediversePractice: string;
}

export const KAFFAH_PILLARS: KaffahPillar[] = [
  {
    number: '01',
    title: 'Akhlak & Hikmah Komunikasi',
    arabicConcept: 'Al-Hikmah wal Maw’izhah Hasanah',
    summary:
      'Mengutamakan kelembutan, empati, dan pilihan kata yang memuliakan lawan bicara di tengah perbedaan pandangan.',
    fediversePractice:
      'Menghindari nada menghakimi, menjaga privasi saat koreksi, dan meredakan ketegangan pada balasan publik.',
  },
  {
    number: '02',
    title: 'Keadilan & Transparansi Muamalah',
    arabicConcept: 'Al-‘Adl wal Amanah',
    summary:
      'Mendorong kejelasan akad, keterbukaan informasi harga atau risiko, serta pencegahan gharar dalam interaksi ekonomi warga.',
    fediversePractice:
      'Menjelaskan syarat transaksi secara ringkas dan mengarahkan sengketa niaga ke mediasi yang berwenang.',
  },
  {
    number: '03',
    title: 'Maslahat Sosial & Keberlanjutan',
    arabicConcept: 'Al-Maslahah al-‘Ammah',
    summary:
      'Menimbang dampak nyata bagi kemaslahatan bersama, kelestarian lingkungan, dan ketahanan ekosistem komunitas.',
    fediversePractice:
      'Mendorong solusi praktis, aksesibel, dan ramah bagi anggota baru maupun lintas latar belakang.',
  },
  {
    number: '04',
    title: 'Sikap Ilmiah yang Rendah Hati',
    arabicConcept: 'Tawadhu’ ‘Ilmi',
    summary:
      'Membedakan prinsip umum dari fatwa mengikat, mengakui keterbatasan data, dan merujuk kepada ulama atau pakar berwenang.',
    fediversePractice:
      'Menyertakan pertanyaan klarifikasi singkat bila konteks belum utuh dan tidak mengklaim otoritas fatwa.',
  },
];

export const CONCIERGE_STANDARDS = [
  {
    index: '01',
    rule: 'Ringkas & Siap Terbit (< 480 Karakter)',
    detail:
      'Setiap balasan disusun dalam poin pendek yang mudah dibaca di linimasa Mastodon tanpa tabel lebar atau blok kode panjang.',
  },
  {
    index: '02',
    rule: 'Bahasa Santun Sesuai Bahasa Pengguna',
    detail:
      'Menyesuaikan bahasa pengguna secara otomatis dengan tutur kata yang tenang, inklusif, dan bebas diksi provokatif.',
  },
  {
    index: '03',
    rule: 'Rujukan Ulama & Pakar untuk Fikih Kritikal',
    detail:
      'Pada isu fikih spesifik, sengketa, atau keputusan krusial, concierge memaparkan prinsip umum berimbang lalu menyarankan rujukan ahli.',
  },
  {
    index: '04',
    rule: 'Klarifikasi Aman Saat Konteks Terbatas',
    detail:
      'Bila pertanyaan masih samar, concierge mengajukan maksimal satu pertanyaan klarifikasi atau memberi langkah awal paling aman.',
  },
];
