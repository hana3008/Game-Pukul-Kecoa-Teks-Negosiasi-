import React, { useMemo, useState } from 'react';
import {
  Lock,
  Download,
  Printer,
  Trash2,
  Eye,
  Plus,
  RotateCcw,
  Save,
  X,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import type { OptionKey, Question, QuizSettings, StudentSubmission } from '../types';

interface MenuGuruViewProps {
  submissions: StudentSubmission[];
  questions: Question[];
  settings: QuizSettings;
  teacherPin: string | null;
  onUnlock: (pin: string) => Promise<boolean>;
  onLock: () => void;
  onDeleteSubmission: (id: string) => Promise<void>;
  onClearAllSubmissions: () => Promise<void>;
  onSaveQuestions: (nextQuestions: Question[]) => Promise<boolean>;
  onResetQuestions: () => Promise<boolean>;
  onSaveSettings: (nextSettings: Partial<QuizSettings> & { newPin?: string }) => Promise<boolean>;
}

type TeacherTab = 'rekap' | 'analisis' | 'soal' | 'pengaturan';

function formatDuration(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}m ${String(s).padStart(2, '0')}d`;
}

function formatDateID(iso: string): string {
  try {
    return new Date(iso).toLocaleString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

export const MenuGuruView: React.FC<MenuGuruViewProps> = ({
  submissions,
  questions,
  settings,
  teacherPin,
  onUnlock,
  onLock,
  onDeleteSubmission,
  onClearAllSubmissions,
  onSaveQuestions,
  onResetQuestions,
  onSaveSettings,
}) => {
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [verifying, setVerifying] = useState(false);

  const [activeTab, setActiveTab] = useState<TeacherTab>('rekap');
  const [filterClass, setFilterClass] = useState('ALL');
  const [searchText, setSearchText] = useState('');
  const [detailSubmission, setDetailSubmission] = useState<StudentSubmission | null>(null);
  const [confirmClearAll, setConfirmClearAll] = useState(false);

  // Settings form state
  const [durasiMenit, setDurasiMenit] = useState(Math.round(settings.durasiDetik / 60));
  const [kkmValue, setKkmValue] = useState(settings.kkm);
  const [namaGuru, setNamaGuru] = useState(settings.namaGuru);
  const [sekolah, setSekolah] = useState(settings.sekolah);
  const [acakSoal, setAcakSoal] = useState(settings.acakSoal);
  const [newPin, setNewPin] = useState('');
  const [statusToast, setStatusToast] = useState('');

  // New question quick form
  const [addingQuestion, setAddingQuestion] = useState(false);
  const [newMateri, setNewMateri] = useState('Teks negosiasi');
  const [newPertanyaan, setNewPertanyaan] = useState('');
  const [newOpsi, setNewOpsi] = useState<Record<OptionKey, string>>({
    A: '',
    B: '',
    C: '',
    D: '',
    E: '',
  });
  const [newKunci, setNewKunci] = useState<OptionKey>('C');
  const [newPembahasan, setNewPembahasan] = useState('');

  const showToast = (msg: string) => {
    setStatusToast(msg);
    window.setTimeout(() => setStatusToast(''), 3000);
  };

  const handleUnlockSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setVerifying(true);
    setPinError('');
    const ok = await onUnlock(pinInput.trim());
    setVerifying(false);
    if (!ok) {
      setPinError('PIN Guru salah. Silakan periksa kembali.');
    } else {
      setPinInput('');
    }
  };

  const classList = useMemo(() => {
    const s = new Set(submissions.map((item) => item.kelas));
    return ['ALL', ...Array.from(s).sort()];
  }, [submissions]);

  const filteredSubmissions = useMemo(() => {
    return submissions.filter((item) => {
      const matchClass = filterClass === 'ALL' || item.kelas === filterClass;
      const q = searchText.trim().toLowerCase();
      const matchName =
        !q ||
        item.nama.toLowerCase().includes(q) ||
        item.kelas.toLowerCase().includes(q);
      return matchClass && matchName;
    });
  }, [submissions, filterClass, searchText]);

  const kpis = useMemo(() => {
    const count = filteredSubmissions.length;
    if (count === 0) {
      return { count: 0, avgNilai: 0, maxNilai: 0, avgWaktu: 0, tuntasPct: 0 };
    }
    const sumNilai = filteredSubmissions.reduce((acc, s) => acc + s.nilai, 0);
    const maxNilai = Math.max(...filteredSubmissions.map((s) => s.nilai));
    const sumWaktu = filteredSubmissions.reduce((acc, s) => acc + s.waktuDetik, 0);
    const tuntasCount = filteredSubmissions.filter((s) => s.nilai >= settings.kkm).length;
    return {
      count,
      avgNilai: Math.round((sumNilai / count) * 10) / 10,
      maxNilai,
      avgWaktu: Math.round(sumWaktu / count),
      tuntasPct: Math.round((tuntasCount / count) * 100),
    };
  }, [filteredSubmissions, settings.kkm]);

  const itemAnalysis = useMemo(() => {
    return questions.map((q) => {
      let attempts = 0;
      let correct = 0;
      for (const sub of filteredSubmissions) {
        const d = sub.detailJawaban?.find((x) => x.questionId === q.id);
        if (d) {
          attempts++;
          if (d.isCorrect) correct++;
        }
      }
      const pct = attempts > 0 ? Math.round((correct / attempts) * 100) : 0;
      return { question: q, attempts, correct, pct };
    });
  }, [questions, filteredSubmissions]);

  const handleExportCSV = () => {
    const headers = [
      'No',
      'Nama Murid',
      'Kelas',
      'Jumlah Benar',
      'Total Soal',
      'Nilai Akhir',
      'Status KKM',
      'Waktu Pengerjaan (Detik)',
      'Kecoak Tertepuk',
      'Senjata',
      'Waktu Selesai',
    ];
    const rows = filteredSubmissions.map((s, idx) => [
      idx + 1,
      `"${s.nama.replace(/"/g, '""')}"`,
      `"${s.kelas.replace(/"/g, '""')}"`,
      s.jumlahBenar,
      s.totalSoal,
      s.nilai,
      s.nilai >= settings.kkm ? 'Tuntas' : 'Perlu Remedial',
      s.waktuDetik,
      s.kecoakTertepuk,
      `"${s.senjataNama.replace(/"/g, '""')}"`,
      `"${formatDateID(s.createdAt)}"`,
    ]);
    const csvContent = '\uFEFF' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Rekap_Nilai_Negosiasi_Kelas_X_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleAddQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPertanyaan.trim() || !newOpsi.A.trim() || !newOpsi.B.trim() || !newOpsi.C.trim() || !newOpsi.D.trim() || !newOpsi.E.trim()) {
      showToast('Lengkapi pertanyaan dan seluruh opsi A–E.');
      return;
    }
    const maxId = questions.reduce((m, q) => Math.max(m, q.id), 0);
    const created: Question = {
      id: maxId + 1,
      materi: newMateri.trim() || 'Teks negosiasi',
      pertanyaan: newPertanyaan.trim(),
      opsi: { ...newOpsi },
      kunci: newKunci,
      pembahasan: newPembahasan.trim() || `Kunci jawaban yang tepat adalah ${newKunci}.`,
    };
    const ok = await onSaveQuestions([...questions, created]);
    if (ok) {
      setAddingQuestion(false);
      setNewPertanyaan('');
      setNewOpsi({ A: '', B: '', C: '', D: '', E: '' });
      setNewPembahasan('');
      showToast('Soal baru berhasil ditambahkan.');
    }
  };

  const handleDeleteQuestion = async (id: number) => {
    if (questions.length <= 1) {
      showToast('Minimal harus ada 1 soal dalam asesmen.');
      return;
    }
    const ok = await onSaveQuestions(questions.filter((q) => q.id !== id));
    if (ok) showToast('Soal berhasil dihapus.');
  };

  // PIN Lock Screen
  if (!teacherPin) {
    return (
      <main className="min-h-[calc(100vh-4rem)] bg-[#F4F2EC] flex items-center justify-center px-4 py-12">
        <div className="max-w-md w-full bg-white rounded-2xl border border-slate-200 p-8 shadow-sm">
          <div className="w-12 h-12 rounded-xl bg-slate-900 text-amber-400 flex items-center justify-center mb-5">
            <Lock className="w-6 h-6" />
          </div>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            Menu Guru & Rekap Nilai
          </h1>
          <p className="text-sm text-slate-600 mt-1.5">
            Masukkan PIN Guru untuk mengakses rekap nilai murid, ekspor CSV, analisis butir soal, dan pengaturan kuis.
          </p>

          <form onSubmit={handleUnlockSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="teacher-pin" className="block text-xs font-semibold text-slate-700 mb-1.5">
                PIN Akses Guru
              </label>
              <input
                id="teacher-pin"
                type="password"
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                placeholder="Masukkan PIN (default: 1234)"
                className="w-full px-4 py-3 rounded-lg border border-slate-300 font-mono-num text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                autoFocus
              />
            </div>

            {pinError && (
              <p className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                {pinError}
              </p>
            )}

            <button
              type="submit"
              disabled={verifying}
              className="w-full py-3 px-4 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-semibold text-sm transition-colors cursor-pointer"
            >
              {verifying ? 'Memverifikasi...' : 'Buka Rekap Nilai Guru'}
            </button>

            <p className="text-xs text-slate-500 text-center">
              PIN standar guru: <span className="font-mono-num font-bold text-slate-700">1234</span> (dapat diubah di Pengaturan)
            </p>
          </form>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-[calc(100vh-4rem)] bg-[#F4F2EC] text-slate-900 py-8 px-4 sm:px-6">
      <div className="max-w-[1280px] mx-auto space-y-6">
        {/* Header Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-300/70 pb-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-amber-700 mb-1">
              Dasbor Penilaian Guru · {settings.sekolah}
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
              Rekap Nilai & Bank Soal Negosiasi
            </h1>
          </div>

          <div className="no-print flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleExportCSV}
              disabled={filteredSubmissions.length === 0}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-600 disabled:opacity-40 text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Unduh Rekap CSV
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              Cetak
            </button>
            <button
              type="button"
              onClick={onLock}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5" />
              Kunci
            </button>
          </div>
        </div>

        {statusToast && (
          <div className="no-print bg-slate-900 text-amber-300 text-sm font-medium px-4 py-2.5 rounded-lg">
            {statusToast}
          </div>
        )}

        {/* Teacher Section Tabs */}
        <div className="no-print inline-flex flex-wrap items-center gap-1 p-1 bg-white rounded-xl border border-slate-200">
          {(
            [
              ['rekap', 'Rekap Nilai Murid'],
              ['analisis', 'Analisis Butir Soal'],
              ['soal', `Bank Soal (${questions.length})`],
              ['pengaturan', 'Pengaturan Kuis'],
            ] as [TeacherTab, string][]
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === id
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* TAB 1: REKAP NILAI */}
        {activeTab === 'rekap' && (
          <div className="space-y-6">
            {/* 5 KPI Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
              <div className="bg-white rounded-xl border border-slate-200 p-4">
                <p className="text-xs text-slate-500">Total Murid</p>
                <p className="font-mono-num text-2xl font-bold text-slate-900 mt-1">{kpis.count}</p>
              </div>
              <div className="bg-white rounded-xl border border-slate-200 p-4">
                <p className="text-xs text-slate-500">Rata-Rata Nilai</p>
                <p className="font-mono-num text-2xl font-bold text-slate-900 mt-1">{kpis.avgNilai}</p>
              </div>
              <div className="bg-white rounded-xl border border-slate-200 p-4">
                <p className="text-xs text-slate-500">Nilai Tertinggi</p>
                <p className="font-mono-num text-2xl font-bold text-emerald-700 mt-1">{kpis.maxNilai}</p>
              </div>
              <div className="bg-white rounded-xl border border-slate-200 p-4">
                <p className="text-xs text-slate-500">Rata-Rata Waktu</p>
                <p className="font-mono-num text-2xl font-bold text-slate-900 mt-1">
                  {formatDuration(kpis.avgWaktu)}
                </p>
              </div>
              <div className="bg-white rounded-xl border border-slate-200 p-4 col-span-2 sm:col-span-1">
                <p className="text-xs text-slate-500">Tuntas (KKM {settings.kkm})</p>
                <p className="font-mono-num text-2xl font-bold text-amber-700 mt-1">
                  {kpis.tuntasPct}%
                </p>
              </div>
            </div>

            {/* Filter & Search */}
            <div className="no-print flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <select
                  aria-label="Filter Kelas"
                  value={filterClass}
                  onChange={(e) => setFilterClass(e.target.value)}
                  className="px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-800"
                >
                  {classList.map((c) => (
                    <option key={c} value={c}>
                      {c === 'ALL' ? 'Semua Kelas' : `Kelas ${c}`}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  placeholder="Cari nama murid..."
                  className="px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-xs text-slate-800 w-56"
                />
              </div>

              {submissions.length > 0 && (
                <div>
                  {confirmClearAll ? (
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-red-700 font-semibold">Yakin hapus semua?</span>
                      <button
                        type="button"
                        onClick={async () => {
                          await onClearAllSubmissions();
                          setConfirmClearAll(false);
                          showToast('Seluruh data nilai telah dihapus.');
                        }}
                        className="px-3 py-1.5 rounded-lg bg-red-600 text-white text-xs font-bold cursor-pointer"
                      >
                        Ya, Hapus
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmClearAll(false)}
                        className="px-3 py-1.5 rounded-lg bg-slate-200 text-slate-700 text-xs font-semibold cursor-pointer"
                      >
                        Batal
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmClearAll(true)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-red-700 hover:bg-red-50 border border-red-200 bg-white cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Reset Semua Rekap
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Grade Table */}
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
              {filteredSubmissions.length === 0 ? (
                <div className="p-10 text-center text-sm text-slate-500">
                  Belum ada murid yang menyelesaikan asesmen pada filter ini.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-900 text-slate-200 text-xs font-semibold uppercase tracking-wider">
                        <th className="py-3 px-4 w-12">No</th>
                        <th className="py-3 px-4">Nama Murid</th>
                        <th className="py-3 px-4">Kelas</th>
                        <th className="py-3 px-4 text-right">Benar</th>
                        <th className="py-3 px-4 text-right">Nilai</th>
                        <th className="py-3 px-4 text-right">Waktu</th>
                        <th className="py-3 px-4 text-right">Kecoak</th>
                        <th className="py-3 px-4">Keterangan</th>
                        <th className="py-3 px-4">Waktu Selesai</th>
                        <th className="no-print py-3 px-4 text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 text-sm">
                      {filteredSubmissions.map((s, idx) => {
                        const tuntas = s.nilai >= settings.kkm;
                        return (
                          <tr key={s.id} className="hover:bg-slate-50">
                            <td className="py-3 px-4 font-mono-num text-slate-500">{idx + 1}</td>
                            <td className="py-3 px-4 font-semibold text-slate-900">{s.nama}</td>
                            <td className="py-3 px-4 font-mono-num text-slate-700">{s.kelas}</td>
                            <td className="py-3 px-4 text-right font-mono-num">
                              {s.jumlahBenar}/{s.totalSoal}
                            </td>
                            <td className="py-3 px-4 text-right font-mono-num font-bold text-slate-900">
                              {s.nilai}
                            </td>
                            <td className="py-3 px-4 text-right font-mono-num text-slate-600">
                              {formatDuration(s.waktuDetik)}
                            </td>
                            <td className="py-3 px-4 text-right font-mono-num text-amber-700 font-semibold">
                              {s.kecoakTertepuk}
                            </td>
                            <td className="py-3 px-4 text-xs font-semibold">
                              <span className={tuntas ? 'text-emerald-700' : 'text-red-700'}>
                                {tuntas ? 'Tuntas' : 'Perlu Remedial'}
                              </span>
                            </td>
                            <td className="py-3 px-4 text-xs text-slate-500 whitespace-nowrap">
                              {formatDateID(s.createdAt)}
                            </td>
                            <td className="no-print py-3 px-4 text-right whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => setDetailSubmission(s)}
                                title="Lihat Detail Jawaban"
                                className="p-1.5 rounded hover:bg-slate-200 text-slate-700 mr-1 cursor-pointer"
                              >
                                <Eye className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => onDeleteSubmission(s.id)}
                                title="Hapus Data Murid"
                                className="p-1.5 rounded hover:bg-red-100 text-red-700 cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: ANALISIS BUTIR SOAL */}
        {activeTab === 'analisis' && (
          <div className="bg-white rounded-2xl border border-slate-200 p-6">
            <h2 className="font-display text-lg font-bold text-slate-900 mb-1">
              Analisis Penguasaan Materi per Butir Soal
            </h2>
            <p className="text-sm text-slate-500 mb-5">
              Berdasarkan {filteredSubmissions.length} hasil pengerjaan murid pada filter kelas aktif.
            </p>
            <div className="space-y-4">
              {itemAnalysis.map((row, idx) => (
                <div key={row.question.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50/70">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <div className="text-sm font-semibold text-slate-900">
                      <span className="font-mono-num text-amber-700 mr-2">No. {idx + 1}</span>
                      {row.question.materi} · Kunci: <span className="font-mono-num">{row.question.kunci}</span>
                    </div>
                    <div className="font-mono-num text-xs font-bold text-slate-700">
                      Benar: {row.correct}/{row.attempts} ({row.pct}%)
                    </div>
                  </div>
                  <div className="h-2.5 w-full bg-slate-200 rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all ${
                        row.pct >= 75 ? 'bg-emerald-600' : row.pct >= 50 ? 'bg-amber-500' : 'bg-red-500'
                      }`}
                      style={{ width: `${row.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: BANK SOAL */}
        {activeTab === 'soal' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-slate-600">
                Pedoman Penilaian Otomatis: Setiap soal benar dihitung proporsional menuju skor maksimal 100.
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setAddingQuestion((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  Tambah Soal
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    const ok = await onResetQuestions();
                    if (ok) showToast('Bank soal dikembalikan ke 10 soal PDF awal.');
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset Soal PDF
                </button>
              </div>
            </div>

            {addingQuestion && (
              <form
                onSubmit={handleAddQuestion}
                className="bg-white rounded-2xl border border-amber-300 p-6 space-y-4"
              >
                <h3 className="font-display text-base font-bold text-slate-900">Tambah Soal Baru</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Materi yang Diukur
                    </label>
                    <input
                      type="text"
                      value={newMateri}
                      onChange={(e) => setNewMateri(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Kunci Jawaban
                    </label>
                    <select
                      value={newKunci}
                      onChange={(e) => setNewKunci(e.target.value as OptionKey)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                    >
                      {(['A', 'B', 'C', 'D', 'E'] as OptionKey[]).map((k) => (
                        <option key={k} value={k}>
                          Opsi {k}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Teks Pertanyaan
                  </label>
                  <textarea
                    rows={2}
                    value={newPertanyaan}
                    onChange={(e) => setNewPertanyaan(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                    placeholder="Tulis pertanyaan di sini..."
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {(['A', 'B', 'C', 'D', 'E'] as OptionKey[]).map((k) => (
                    <div key={k}>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Pilihan {k}
                      </label>
                      <input
                        type="text"
                        value={newOpsi[k]}
                        onChange={(e) => setNewOpsi((prev) => ({ ...prev, [k]: e.target.value }))}
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                      />
                    </div>
                  ))}
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Pembahasan Singkat
                  </label>
                  <input
                    type="text"
                    value={newPembahasan}
                    onChange={(e) => setNewPembahasan(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                    placeholder="Penjelasan mengapa kunci tersebut benar..."
                  />
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-lg bg-slate-900 text-white text-xs font-bold cursor-pointer"
                  >
                    Simpan Soal
                  </button>
                  <button
                    type="button"
                    onClick={() => setAddingQuestion(false)}
                    className="px-4 py-2 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold cursor-pointer"
                  >
                    Batal
                  </button>
                </div>
              </form>
            )}

            <div className="space-y-3">
              {questions.map((q, idx) => (
                <div key={q.id} className="bg-white rounded-xl border border-slate-200 p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-xs font-semibold text-amber-700 mb-1">
                        Soal {idx + 1} · {q.materi} · Kunci: {q.kunci}
                      </p>
                      {q.stimulus && (
                        <p className="text-xs text-slate-500 mb-1 italic">
                          [{q.stimulus.judul}] {q.stimulus.teks || q.stimulus.baris?.map((b) => `${b.penutur}: ${b.ucapan}`).join(' ')}
                        </p>
                      )}
                      <p className="font-semibold text-slate-900 text-sm">{q.pertanyaan}</p>
                      <ul className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs text-slate-600">
                        {(['A', 'B', 'C', 'D', 'E'] as OptionKey[]).map((k) => (
                          <li
                            key={k}
                            className={k === q.kunci ? 'font-bold text-emerald-700' : ''}
                          >
                            {k}. {q.opsi[k]}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteQuestion(q.id)}
                      title="Hapus Soal"
                      className="p-2 rounded-lg hover:bg-red-50 text-red-600 shrink-0 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: PENGATURAN */}
        {activeTab === 'pengaturan' && (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const ok = await onSaveSettings({
                durasiDetik: Math.max(1, durasiMenit) * 60,
                kkm: kkmValue,
                namaGuru,
                sekolah,
                acakSoal,
                newPin: newPin.trim() || undefined,
              });
              if (ok) {
                setNewPin('');
                showToast('Pengaturan asesmen berhasil disimpan.');
              }
            }}
            className="bg-white rounded-2xl border border-slate-200 p-6 max-w-2xl space-y-5"
          >
            <h2 className="font-display text-lg font-bold text-slate-900">Pengaturan Asesmen</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Durasi Kuis (Menit)
                </label>
                <input
                  type="number"
                  min={1}
                  max={60}
                  value={durasiMenit}
                  onChange={(e) => setDurasiMenit(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm font-mono-num"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  KKM Ketuntasan (0–100)
                </label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={kkmValue}
                  onChange={(e) => setKkmValue(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm font-mono-num"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nama Guru Pengampu
                </label>
                <input
                  type="text"
                  value={namaGuru}
                  onChange={(e) => setNamaGuru(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Satuan Pendidikan / Kelas
                </label>
                <input
                  type="text"
                  value={sekolah}
                  onChange={(e) => setSekolah(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
                />
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <input
                id="acak-soal"
                type="checkbox"
                checked={acakSoal}
                onChange={(e) => setAcakSoal(e.target.checked)}
                className="w-4 h-4 accent-slate-900"
              />
              <label htmlFor="acak-soal" className="text-sm text-slate-700 font-medium">
                Acak urutan soal untuk setiap murid
              </label>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Ubah PIN Guru (kosongkan jika tidak ingin mengubah)
              </label>
              <input
                type="password"
                value={newPin}
                onChange={(e) => setNewPin(e.target.value)}
                placeholder="Minimal 4 karakter"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm font-mono-num"
              />
            </div>

            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold cursor-pointer"
            >
              <Save className="w-4 h-4" />
              Simpan Pengaturan
            </button>
          </form>
        )}
      </div>

      {/* Student Detail Modal */}
      {detailSubmission && (
        <div
          className="no-print fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4"
          onClick={() => setDetailSubmission(null)}
        >
          <div
            className="bg-white rounded-2xl border border-slate-200 max-w-2xl w-full max-h-[85vh] overflow-y-auto p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4 mb-4">
              <div>
                <h3 className="font-display text-lg font-bold text-slate-900">
                  Detail Jawaban · {detailSubmission.nama} ({detailSubmission.kelas})
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Nilai: {detailSubmission.nilai} · Benar: {detailSubmission.jumlahBenar}/{detailSubmission.totalSoal} · Waktu: {formatDuration(detailSubmission.waktuDetik)} · Kecoak: {detailSubmission.kecoakTertepuk}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDetailSubmission(null)}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2.5">
              {detailSubmission.detailJawaban.map((d, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-lg border border-slate-200 flex items-center justify-between gap-3 text-xs sm:text-sm"
                >
                  <div>
                    <span className="font-mono-num font-bold text-slate-700 mr-2">No. {idx + 1}</span>
                    <span className="text-slate-600">{d.materi}</span>
                  </div>
                  <div className="flex items-center gap-3 font-mono-num shrink-0">
                    <span>
                      Pilih: <strong>{d.chosen || '-'}</strong> / Kunci: <strong>{d.correctKey}</strong>
                    </span>
                    {d.isCorrect ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    ) : (
                      <XCircle className="w-4 h-4 text-red-600" />
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </main>
  );
};
