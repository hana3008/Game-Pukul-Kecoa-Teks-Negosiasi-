import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Clock, CheckCircle2, BookOpen, Shield } from 'lucide-react';
import type { QuizSettings, Weapon } from '../types';
import { DEFAULT_CLASSES } from '../data/weapons';
import { CockroachSVG, WeaponSVG } from './Graphics';
import { soundEngine } from '../utils/sound';

interface BerandaViewProps {
  studentName: string;
  studentClass: string;
  onChangeName: (val: string) => void;
  onChangeClass: (val: string) => void;
  activeWeapon: Weapon;
  totalQuestions: number;
  settings: QuizSettings;
  onStartQuiz: () => void;
  onOpenWeapons: () => void;
}

interface DemoRoach {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  squashed: boolean;
}

interface DemoFX {
  id: number;
  x: number;
  y: number;
  text: string;
}

export const BerandaView: React.FC<BerandaViewProps> = ({
  studentName,
  studentClass,
  onChangeName,
  onChangeClass,
  activeWeapon,
  totalQuestions,
  settings,
  onStartQuiz,
  onOpenWeapons,
}) => {
  const [customClassMode, setCustomClassMode] = useState(
    Boolean(studentClass && !DEFAULT_CLASSES.includes(studentClass))
  );
  const [studyTab, setStudyTab] = useState<'pengertian' | 'struktur' | 'kaidah'>('pengertian');
  const [errorMsg, setErrorMsg] = useState('');

  // Live Interactive Cockroach Demo Strip right on Beranda
  const demoBoxRef = useRef<HTMLDivElement | null>(null);
  const demoRoachesRef = useRef<DemoRoach[]>([
    { id: 1, x: 110, y: 78, vx: 95, vy: 45, angle: 25, squashed: false },
    { id: 2, x: 340, y: 110, vx: -110, vy: 55, angle: 155, squashed: false },
    { id: 3, x: 560, y: 68, vx: 80, vy: -60, angle: -35, squashed: false },
  ]);
  const [demoRoaches, setDemoRoaches] = useState<DemoRoach[]>(demoRoachesRef.current);
  const [demoHits, setDemoHits] = useState(0);
  const [demoFX, setDemoFX] = useState<DemoFX[]>([]);
  const fxCounterRef = useRef(1);

  useEffect(() => {
    let animId = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      const rect = demoBoxRef.current?.getBoundingClientRect();
      const maxW = rect && rect.width > 120 ? rect.width - 44 : 760;
      const maxH = rect && rect.height > 80 ? rect.height - 44 : 130;

      const updated = demoRoachesRef.current.map((r) => {
        if (r.squashed) return r;
        let nx = r.x + r.vx * dt;
        let ny = r.y + r.vy * dt;
        let nvx = r.vx;
        let nvy = r.vy;

        if (nx < 44) {
          nx = 44;
          nvx = Math.abs(nvx);
        } else if (nx > maxW) {
          nx = maxW;
          nvx = -Math.abs(nvx);
        }
        if (ny < 44) {
          ny = 44;
          nvy = Math.abs(nvy);
        } else if (ny > maxH) {
          ny = maxH;
          nvy = -Math.abs(nvy);
        }
        return {
          ...r,
          x: nx,
          y: ny,
          vx: nvx,
          vy: nvy,
          angle: (Math.atan2(nvy, nvx) * 180) / Math.PI,
        };
      });

      demoRoachesRef.current = updated;
      setDemoRoaches(updated);
      animId = requestAnimationFrame(tick);
    };

    animId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animId);
  }, []);

  const handleSwatDemo = (e: React.MouseEvent, id: number) => {
    e.stopPropagation();
    const target = demoRoachesRef.current.find((r) => r.id === id);
    if (!target || target.squashed) return;

    soundEngine.playSwat(activeWeapon.suara, true);
    setDemoHits((prev) => prev + 1);

    const fxId = fxCounterRef.current++;
    setDemoFX((prev) => [...prev, { id: fxId, x: target.x, y: target.y, text: activeWeapon.efekTeks }]);
    window.setTimeout(() => {
      setDemoFX((prev) => prev.filter((f) => f.id !== fxId));
    }, 700);

    demoRoachesRef.current = demoRoachesRef.current.map((r) =>
      r.id === id ? { ...r, squashed: true } : r
    );
    setDemoRoaches(demoRoachesRef.current);

    // Respawn the demo cockroach after 1.6s so users can keep testing
    window.setTimeout(() => {
      const rect = demoBoxRef.current?.getBoundingClientRect();
      const w = rect && rect.width > 120 ? rect.width - 88 : 600;
      const h = rect && rect.height > 80 ? rect.height - 88 : 100;
      const dir = Math.random() * Math.PI * 2;
      const spd = 95 + Math.random() * 55;
      demoRoachesRef.current = demoRoachesRef.current.map((r) =>
        r.id === id
          ? {
              ...r,
              x: 44 + Math.random() * Math.max(80, w),
              y: 44 + Math.random() * Math.max(40, h),
              vx: Math.cos(dir) * spd,
              vy: Math.sin(dir) * spd,
              angle: (dir * 180) / Math.PI,
              squashed: false,
            }
          : r
      );
      setDemoRoaches(demoRoachesRef.current);
    }, 1600);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentName.trim()) {
      setErrorMsg('Silakan masukkan nama lengkap kamu terlebih dahulu.');
      return;
    }
    if (!studentClass.trim()) {
      setErrorMsg('Silakan pilih atau isi kelas kamu (contoh: X-A).');
      return;
    }
    setErrorMsg('');
    onStartQuiz();
  };

  const durationMinutes = Math.round(settings.durasiDetik / 60);

  return (
    <main className="min-h-[calc(100vh-4rem)] bg-[#F4F2EC] text-slate-900 py-8 sm:py-10 px-4 sm:px-6">
      <div className="max-w-[1200px] mx-auto space-y-6">
        {/* Clean Editorial Intro */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-300/70 pb-5">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-amber-700 mb-2">
              Bahasa Indonesia · Kelas X · {settings.sekolah}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 text-balance">
              Asesmen Interaktif Teks Negosiasi
            </h1>
            <p className="mt-2 text-base text-slate-600 leading-relaxed">
              Jawab setiap pertanyaan seputar negosiasi dengan tepat. Setiap jawaban benar akan memunculkan kawanan kecoak di lantai kelas untuk kamu tepuk!
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs text-slate-600 font-medium shrink-0">
            <span className="font-mono-num">{totalQuestions} Soal</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-num">Waktu {durationMinutes} Menit</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-num">KKM {settings.kkm}</span>
          </div>
        </div>

        {/* Live Interactive Tiled Cockroach Arena Preview / Warm-up */}
        <section
          ref={demoBoxRef}
          className="tiled-arena relative h-44 rounded-2xl border border-stone-300 overflow-hidden select-none cursor-crosshair"
          onClick={() => soundEngine.playSwat(activeWeapon.suara, false)}
        >
          <div className="relative z-10 px-4 py-2.5 flex items-center justify-between gap-3 pointer-events-none">
            <span className="text-xs font-mono-num font-semibold text-stone-700 bg-white/85 px-2.5 py-1 rounded-md border border-stone-300">
              Latihan Tepuk Kecoak · Ketuk kecoak di ubin dengan {activeWeapon.nama}
            </span>
            <span className="text-xs font-mono-num font-bold text-slate-900 bg-amber-400 px-2.5 py-1 rounded-md">
              Latihan Tertepuk: {demoHits}
            </span>
          </div>

          {demoRoaches.map((r) => (
            <button
              key={r.id}
              type="button"
              aria-label="Ketuk kecoak latihan"
              onClick={(e) => handleSwatDemo(e, r.id)}
              style={{
                left: 0,
                top: 0,
                transform: `translate3d(${r.x - 42}px, ${r.y - 42}px, 0) rotate(${r.angle}deg)`,
              }}
              className={`absolute w-[84px] h-[84px] flex items-center justify-center focus:outline-none ${
                r.squashed ? 'pointer-events-none z-10' : 'z-20 cursor-pointer'
              }`}
            >
              <div className={r.squashed ? '' : 'animate-roach-wiggle'}>
                <CockroachSVG squashed={r.squashed} className="w-20 h-20 drop-shadow-sm" />
              </div>
            </button>
          ))}

          {demoFX.map((fx) => (
            <React.Fragment key={fx.id}>
              <div
                style={{ left: fx.x, top: fx.y }}
                className="pointer-events-none absolute z-30 animate-swat-impact"
              >
                <WeaponSVG weaponId={activeWeapon.id} className="w-20 h-20" />
              </div>
              <div
                style={{ left: fx.x, top: fx.y - 16 }}
                className="pointer-events-none absolute z-30 animate-float-up-pop bg-emerald-600 text-white font-display font-extrabold text-xs px-2 py-0.5 rounded"
              >
                {fx.text}
              </div>
            </React.Fragment>
          ))}
        </section>

        {/* 2-Column Balanced Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left: Student Identity & Start Form */}
          <section className="lg:col-span-7 bg-white rounded-xl border border-slate-200 p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-4 mb-6">
                <div>
                  <h2 className="font-display text-xl font-bold text-slate-900">
                    Identitas Peserta Didik
                  </h2>
                  <p className="text-sm text-slate-500 mt-0.5">
                    Data nama dan kelas otomatis tercatat dalam rekap nilai guru.
                  </p>
                </div>
                <div className="hidden sm:flex w-12 h-12 rounded-xl bg-amber-50 border border-amber-200 items-center justify-center shrink-0">
                  <CockroachSVG className="w-9 h-9 -rotate-12" />
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label
                    htmlFor="student-name"
                    className="block text-sm font-semibold text-slate-800 mb-1.5"
                  >
                    Nama Lengkap Murid
                  </label>
                  <input
                    id="student-name"
                    type="text"
                    value={studentName}
                    onChange={(e) => {
                      onChangeName(e.target.value);
                      if (errorMsg) setErrorMsg('');
                    }}
                    placeholder="Contoh: Nadira Putri Pratama"
                    className="w-full px-4 py-3 rounded-lg border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 text-sm"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label
                      htmlFor="student-class"
                      className="block text-sm font-semibold text-slate-800"
                    >
                      Kelas
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setCustomClassMode((prev) => !prev);
                        if (!customClassMode) {
                          onChangeClass('');
                        } else {
                          onChangeClass(DEFAULT_CLASSES[0]);
                        }
                      }}
                      className="text-xs font-medium text-amber-700 hover:text-amber-800 underline underline-offset-2"
                    >
                      {customClassMode ? 'Pilih dari daftar kelas' : 'Tulis nama kelas lain'}
                    </button>
                  </div>

                  {customClassMode ? (
                    <input
                      id="student-class"
                      type="text"
                      value={studentClass}
                      onChange={(e) => {
                        onChangeClass(e.target.value);
                        if (errorMsg) setErrorMsg('');
                      }}
                      placeholder="Contoh: X-TKJ 2 atau X-Merdeka 1"
                      className="w-full px-4 py-3 rounded-lg border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 text-sm"
                    />
                  ) : (
                    <div className="grid grid-cols-5 gap-2">
                      {DEFAULT_CLASSES.map((cls) => {
                        const selected = studentClass === cls;
                        return (
                          <button
                            key={cls}
                            type="button"
                            onClick={() => {
                              onChangeClass(cls);
                              if (errorMsg) setErrorMsg('');
                            }}
                            className={`py-2.5 px-2 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap ${
                              selected
                                ? 'bg-slate-900 text-white border-slate-900'
                                : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-400'
                            }`}
                          >
                            {cls}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Active Weapon Preview */}
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-11 h-11 rounded-lg bg-white border border-slate-200 flex items-center justify-center shrink-0">
                      <WeaponSVG weaponId={activeWeapon.id} className="w-9 h-9" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs text-slate-500 font-medium">Senjata Tepuk Aktif</p>
                      <p className="text-sm font-bold text-slate-900 truncate">
                        {activeWeapon.nama}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={onOpenWeapons}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-white border border-slate-300 text-slate-700 hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0"
                  >
                    <Shield className="w-3.5 h-3.5" />
                    Ganti Senjata
                  </button>
                </div>

                {errorMsg && (
                  <p role="alert" className="text-sm font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-4 py-2.5">
                    {errorMsg}
                  </p>
                )}

                <button
                  type="submit"
                  className="w-full py-3.5 px-6 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-display font-bold text-base inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  Mulai Kuis & Tangkap Kecoak
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            </div>

            <div className="mt-6 pt-5 border-t border-slate-200 grid grid-cols-3 gap-4 text-xs text-slate-600">
              <div className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>Jawaban benar bernilai 10 poin (maks. 100)</span>
              </div>
              <div className="flex items-start gap-2">
                <Clock className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <span>Kecepatan pengerjaan tercatat otomatis</span>
              </div>
              <div className="flex items-start gap-2">
                <BookOpen className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
                <span>Pembahasan muncul tiap jawaban selesai</span>
              </div>
            </div>
          </section>

          {/* Right: Quick Study Guide (Teks Negosiasi Kelas X) */}
          <aside className="lg:col-span-5 bg-[#0F172A] text-slate-100 rounded-xl border border-slate-800 p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <h2 className="font-display text-xl font-bold text-white">
                Ringkasan Materi: Teks Negosiasi
              </h2>
              <p className="text-sm text-slate-400 mt-1">
                Baca sekilas sebelum memulai asesmen agar nilai maksimal.
              </p>

              <div className="mt-5 grid grid-cols-3 gap-1 p-1 bg-slate-900 rounded-lg border border-slate-800">
                <button
                  type="button"
                  onClick={() => setStudyTab('pengertian')}
                  className={`py-2 px-2 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                    studyTab === 'pengertian'
                      ? 'bg-amber-500 text-slate-950'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  Pengertian
                </button>
                <button
                  type="button"
                  onClick={() => setStudyTab('struktur')}
                  className={`py-2 px-2 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                    studyTab === 'struktur'
                      ? 'bg-amber-500 text-slate-950'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  5 Struktur
                </button>
                <button
                  type="button"
                  onClick={() => setStudyTab('kaidah')}
                  className={`py-2 px-2 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                    studyTab === 'kaidah'
                      ? 'bg-amber-500 text-slate-950'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  Kaidah & Sikap
                </button>
              </div>

              <div className="mt-6 space-y-4 text-sm text-slate-300 leading-relaxed">
                {studyTab === 'pengertian' && (
                  <>
                    <div className="p-4 rounded-lg bg-white/5 border border-white/10">
                      <h3 className="font-semibold text-amber-300 mb-1">Apa itu Negosiasi?</h3>
                      <p>
                        Proses komunikasi dua arah antara pihak yang memiliki kepentingan berbeda untuk mencapai kesepakatan bersama yang saling menguntungkan.
                      </p>
                    </div>
                    <div className="p-4 rounded-lg bg-white/5 border border-white/10">
                      <h3 className="font-semibold text-amber-300 mb-1">Ciri Utama Teks Negosiasi</h3>
                      <ul className="list-disc pl-4 space-y-1 text-slate-300">
                        <li>Melibatkan dua pihak atau lebih dengan kepentingan berbeda.</li>
                        <li>Mengutamakan dialog santun tanpa pemaksaan kehendak.</li>
                        <li>Menghasilkan kesepakatan bersama atau penawaran balik.</li>
                      </ul>
                    </div>
                  </>
                )}

                {studyTab === 'struktur' && (
                  <ol className="space-y-2.5">
                    {[
                      ['01. Orientasi', 'Salam pembuka atau penyampaian maksud dan tujuan awal.'],
                      ['02. Pengajuan', 'Pihak pertama menyampaikan permintaan atau usulan.'],
                      ['03. Penawaran', 'Proses tawar-menawar atau pengajuan alternatif kedua pihak.'],
                      ['04. Persetujuan', 'Titik temu kesepakatan atas syarat atau harga yang disetujui.'],
                      ['05. Penutup', 'Ucapan terima kasih dan salam penutup setelah sepakat.'],
                    ].map(([title, desc]) => (
                      <li key={title} className="p-3 rounded-lg bg-white/5 border border-white/10">
                        <span className="font-semibold text-amber-300 block">{title}</span>
                        <span className="text-xs text-slate-300">{desc}</span>
                      </li>
                    ))}
                  </ol>
                )}

                {studyTab === 'kaidah' && (
                  <>
                    <div className="p-4 rounded-lg bg-white/5 border border-white/10">
                      <h3 className="font-semibold text-amber-300 mb-1">Bahasa Persuasif & Interogatif</h3>
                      <p>
                        Gunakan kalimat persuasif yang mengajak secara halus (misalnya kata <em>sebaiknya</em>, <em>mari</em>) serta kalimat tanya sopan untuk menggali kesepakatan.
                      </p>
                    </div>
                    <div className="p-4 rounded-lg bg-white/5 border border-white/10">
                      <h3 className="font-semibold text-amber-300 mb-1">Sikap Saat Bernegosiasi</h3>
                      <p>
                        Selalu bersikap terbuka, santun, menghargai pendapat lawan bicara, dan siap mencari alternatif solusi bersama bila terjadi perbedaan.
                      </p>
                    </div>
                  </>
                )}
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-white/10 flex items-center justify-between text-xs text-slate-400">
              <span>Pengampu: {settings.namaGuru}</span>
              <span>Cara main: Jawab Benar → Tepuk Kecoak</span>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
};
