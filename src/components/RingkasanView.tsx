import React from 'react';
import { Award, CheckCircle2, XCircle, RotateCcw, Trophy, Home } from 'lucide-react';
import type { Question, StudentSubmission } from '../types';

interface RingkasanViewProps {
  submission: StudentSubmission;
  questions: Question[];
  kkm: number;
  savingError: string;
  onPlayAgain: () => void;
  onViewLeaderboard: () => void;
  onBackHome: () => void;
}

function formatDuration(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return m > 0 ? `${m}m ${s}d` : `${s} detik`;
}

export const RingkasanView: React.FC<RingkasanViewProps> = ({
  submission,
  questions,
  kkm,
  savingError,
  onPlayAgain,
  onViewLeaderboard,
  onBackHome,
}) => {
  const passed = submission.nilai >= kkm;

  return (
    <main className="min-h-[calc(100vh-4rem)] bg-[#F4F2EC] text-slate-900 py-8 sm:py-10 px-4 sm:px-6">
      <div className="max-w-[1000px] mx-auto space-y-6">
        {/* Top Score Summary Card */}
        <section className="bg-[#0B111E] text-white rounded-2xl border border-slate-800 p-6 sm:p-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-amber-400 mb-1">
                Hasil Asesmen Teks Negosiasi
              </p>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
                {submission.nama} · {submission.kelas}
              </h1>
              <p className="mt-2 text-sm text-slate-300">
                {passed
                  ? `Selamat! Kamu mencapai ketuntasan belajar (KKM ${kkm}). Data nilai sudah masuk ke rekap guru.`
                  : `Nilai belum mencapai KKM ${kkm}. Pelajari pembahasan di bawah lalu coba lagi!`}
              </p>
              {savingError && (
                <p className="mt-2 text-xs text-amber-300 bg-amber-950/50 border border-amber-500/30 rounded px-3 py-1.5 inline-block">
                  {savingError}
                </p>
              )}
            </div>

            <div className="flex items-center gap-4 bg-white/5 border border-white/10 rounded-xl px-6 py-4 shrink-0">
              <Award className={`w-10 h-10 ${passed ? 'text-emerald-400' : 'text-amber-400'}`} />
              <div>
                <p className="text-xs text-slate-400 font-medium">Nilai Akhir</p>
                <p className="font-mono-num text-4xl font-extrabold text-white">
                  {submission.nilai}
                </p>
              </div>
            </div>
          </div>

          {/* 4-Metric KPI Strip */}
          <div className="mt-6 pt-6 border-t border-white/10 grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="p-3.5 rounded-lg bg-white/5">
              <p className="text-xs text-slate-400">Jumlah Benar</p>
              <p className="font-mono-num text-xl font-bold text-emerald-400 mt-0.5">
                {submission.jumlahBenar} / {submission.totalSoal}
              </p>
            </div>
            <div className="p-3.5 rounded-lg bg-white/5">
              <p className="text-xs text-slate-400">Waktu Pengerjaan</p>
              <p className="font-mono-num text-xl font-bold text-white mt-0.5">
                {formatDuration(submission.waktuDetik)}
              </p>
            </div>
            <div className="p-3.5 rounded-lg bg-white/5">
              <p className="text-xs text-slate-400">Kecoak Tertepuk</p>
              <p className="font-mono-num text-xl font-bold text-amber-300 mt-0.5">
                {submission.kecoakTertepuk} ekor
              </p>
            </div>
            <div className="p-3.5 rounded-lg bg-white/5">
              <p className="text-xs text-slate-400">Status Ketuntasan</p>
              <p className={`text-base font-bold mt-1 ${passed ? 'text-emerald-400' : 'text-amber-400'}`}>
                {passed ? 'Tuntas KKM' : 'Perlu Remedial'}
              </p>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onPlayAgain}
              className="px-5 py-2.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Main Lagi
            </button>
            <button
              type="button"
              onClick={onViewLeaderboard}
              className="px-5 py-2.5 rounded-lg bg-white/10 hover:bg-white/15 text-white font-semibold text-sm inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <Trophy className="w-4 h-4 text-amber-400" />
              Papan Peringkat
            </button>
            <button
              type="button"
              onClick={onBackHome}
              className="px-5 py-2.5 rounded-lg bg-transparent border border-white/20 hover:bg-white/10 text-slate-200 font-semibold text-sm inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <Home className="w-4 h-4" />
              Beranda
            </button>
          </div>
        </section>

        {/* Detailed Question Review */}
        <section className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8">
          <h2 className="font-display text-xl font-bold text-slate-900 mb-1">
            Review Jawaban & Pembahasan
          </h2>
          <p className="text-sm text-slate-500 mb-6">
            Rumus Nilai Resmi: (Jumlah Jawaban Benar ÷ {submission.totalSoal}) × 100
          </p>

          <div className="space-y-4">
            {questions.map((q, idx) => {
              const detail = submission.detailJawaban.find((d) => d.questionId === q.id);
              const isCorrect = detail?.isCorrect ?? false;
              const chosen = detail?.chosen ?? null;

              return (
                <article
                  key={q.id}
                  className="p-4 sm:p-5 rounded-xl border border-slate-200 bg-slate-50/70"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <span className="text-xs font-semibold text-slate-500">
                      Soal {idx + 1} · {q.materi}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 text-xs font-bold ${
                        isCorrect ? 'text-emerald-700' : 'text-red-700'
                      }`}
                    >
                      {isCorrect ? (
                        <>
                          <CheckCircle2 className="w-4 h-4" /> Benar (+10)
                        </>
                      ) : (
                        <>
                          <XCircle className="w-4 h-4" /> Salah (0)
                        </>
                      )}
                    </span>
                  </div>

                  <p className="font-semibold text-slate-900 text-sm sm:text-base mb-2">
                    {q.stimulus ? `${q.stimulus.judul} ` : ''}
                    {q.pertanyaan}
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs sm:text-sm mt-2">
                    <div className="p-2.5 rounded-lg bg-white border border-slate-200">
                      <span className="text-slate-500 block text-xs">Jawaban Kamu:</span>
                      <span className={`font-semibold ${isCorrect ? 'text-emerald-700' : 'text-red-700'}`}>
                        {chosen ? `${chosen}. ${q.opsi[chosen]}` : 'Tidak dijawab (waktu habis)'}
                      </span>
                    </div>
                    <div className="p-2.5 rounded-lg bg-emerald-50/80 border border-emerald-200">
                      <span className="text-emerald-800 block text-xs">Kunci Jawaban:</span>
                      <span className="font-semibold text-emerald-950">
                        {q.kunci}. {q.opsi[q.kunci]}
                      </span>
                    </div>
                  </div>

                  <p className="mt-2.5 text-xs sm:text-sm text-slate-600">
                    <span className="font-semibold text-slate-800">Pembahasan:</span> {q.pembahasan}
                  </p>
                </article>
              );
            })}
          </div>
        </section>
      </div>
    </main>
  );
};
