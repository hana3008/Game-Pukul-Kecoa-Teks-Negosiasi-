import React, { useMemo, useState } from 'react';
import { Trophy, RefreshCw, Clock, CheckCircle2 } from 'lucide-react';
import type { StudentSubmission } from '../types';

interface PapanPeringkatViewProps {
  submissions: StudentSubmission[];
  loading: boolean;
  onRefresh: () => void;
}

function formatDuration(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}m ${String(s).padStart(2, '0')}d`;
}

export const PapanPeringkatView: React.FC<PapanPeringkatViewProps> = ({
  submissions,
  loading,
  onRefresh,
}) => {
  const [selectedClass, setSelectedClass] = useState<string>('ALL');

  const classes = useMemo(() => {
    const set = new Set(submissions.map((s) => s.kelas));
    return ['ALL', ...Array.from(set).sort()];
  }, [submissions]);

  const ranked = useMemo(() => {
    const filtered =
      selectedClass === 'ALL'
        ? submissions
        : submissions.filter((s) => s.kelas === selectedClass);

    return [...filtered].sort((a, b) => {
      if (b.nilai !== a.nilai) return b.nilai - a.nilai;
      if (a.waktuDetik !== b.waktuDetik) return a.waktuDetik - b.waktuDetik;
      return b.kecoakTertepuk - a.kecoakTertepuk;
    });
  }, [submissions, selectedClass]);

  return (
    <main className="min-h-[calc(100vh-4rem)] bg-[#F4F2EC] text-slate-900 py-8 sm:py-10 px-4 sm:px-6">
      <div className="max-w-[1140px] mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-amber-700 mb-1">
              Klasemen Asesmen · Bahasa Indonesia Kelas X
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
              Papan Peringkat Siswa
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Diurutkan berdasarkan nilai tertinggi, waktu tercepat, dan jumlah kecoak tertepuk.
            </p>
          </div>

          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white border border-slate-300 hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors cursor-pointer self-start sm:self-auto"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Perbarui Data
          </button>
        </div>

        {/* Class Filter Tabs */}
        <div className="mb-6 flex items-center gap-1.5 overflow-x-auto pb-1">
          {classes.map((cls) => {
            const active = selectedClass === cls;
            return (
              <button
                key={cls}
                type="button"
                onClick={() => setSelectedClass(cls)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-600 border-slate-200 hover:border-slate-400'
                }`}
              >
                {cls === 'ALL' ? 'Semua Kelas' : cls}
              </button>
            );
          })}
        </div>

        {ranked.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
            <Trophy className="w-10 h-10 text-amber-500 mx-auto mb-3" />
            <h2 className="font-display text-lg font-bold text-slate-900">
              Belum Ada Data Peringkat
            </h2>
            <p className="text-sm text-slate-500 mt-1 max-w-md mx-auto">
              Jadilah peserta pertama yang menyelesaikan kuis Teks Negosiasi dan menepuk kecoak di arena!
            </p>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-900 text-slate-200 text-xs font-semibold uppercase tracking-wider">
                    <th className="py-3.5 px-4 w-16">Rank</th>
                    <th className="py-3.5 px-4">Nama Siswa</th>
                    <th className="py-3.5 px-4">Kelas</th>
                    <th className="py-3.5 px-4 text-right">Benar</th>
                    <th className="py-3.5 px-4 text-right">Nilai</th>
                    <th className="py-3.5 px-4 text-right">Waktu</th>
                    <th className="py-3.5 px-4 text-right">Kecoak</th>
                    <th className="py-3.5 px-4">Senjata</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-sm">
                  {ranked.map((item, idx) => (
                    <tr key={item.id} className={idx < 3 ? 'bg-amber-50/40' : 'hover:bg-slate-50'}>
                      <td className="py-3.5 px-4 font-mono-num font-bold text-slate-900">
                        #{idx + 1}
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-slate-900">
                        {item.nama}
                      </td>
                      <td className="py-3.5 px-4 font-mono-num text-slate-600">
                        {item.kelas}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono-num text-slate-700">
                        <span className="inline-flex items-center gap-1 justify-end">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                          {item.jumlahBenar}/{item.totalSoal}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono-num font-bold text-slate-900">
                        {item.nilai}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono-num text-slate-600">
                        <span className="inline-flex items-center gap-1 justify-end">
                          <Clock className="w-3.5 h-3.5 text-slate-400" />
                          {formatDuration(item.waktuDetik)}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono-num font-semibold text-amber-700">
                        {item.kecoakTertepuk}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-600">
                        {item.senjataNama}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </main>
  );
};
