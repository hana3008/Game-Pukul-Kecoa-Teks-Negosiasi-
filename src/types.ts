export type OptionKey = 'A' | 'B' | 'C' | 'D' | 'E';

export interface DialogLine {
  penutur: string;
  ucapan: string;
}

export interface QuestionStimulus {
  tipe: 'ilustrasi' | 'dialog' | 'kutipan';
  judul: string;
  teks?: string;
  baris?: DialogLine[];
}

export interface Question {
  id: number;
  materi: string;
  pertanyaan: string;
  stimulus?: QuestionStimulus;
  opsi: Record<OptionKey, string>;
  kunci: OptionKey;
  pembahasan: string;
}

export interface AnswerDetail {
  questionId: number;
  materi: string;
  chosen: OptionKey | null;
  correctKey: OptionKey;
  isCorrect: boolean;
  timeSpentSeconds: number;
}

export interface StudentSubmission {
  id: string;
  nama: string;
  kelas: string;
  jumlahBenar: number;
  totalSoal: number;
  nilai: number;
  waktuDetik: number;
  kecoakTertepuk: number;
  skorGame: number;
  senjataId: string;
  senjataNama: string;
  detailJawaban: AnswerDetail[];
  createdAt: string;
}

export interface QuizSettings {
  durasiDetik: number;
  kkm: number;
  teacherPin: string;
  namaGuru: string;
  sekolah: string;
  acakSoal: boolean;
}

export type AppView = 'beranda' | 'arena' | 'peringkat' | 'senjata' | 'guru' | 'ringkasan';

export interface Weapon {
  id: string;
  nama: string;
  deskripsi: string;
  efekTeks: string;
  warnaAksen: string;
  radiusBonus: number;
  suara: 'slap' | 'paper' | 'broom' | 'zap' | 'book';
}
