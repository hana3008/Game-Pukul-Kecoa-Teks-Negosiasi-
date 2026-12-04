import React, { useEffect, useRef, useState, useCallback } from 'react';
import { ArrowRight, CheckCircle2, XCircle, Clock } from 'lucide-react';
import type { AnswerDetail, OptionKey, Question, Weapon } from '../types';
import { CockroachSVG, WeaponSVG } from './Graphics';
import { soundEngine } from '../utils/sound';

interface QuizArenaProps {
  studentName: string;
  studentClass: string;
  questions: Question[];
  totalDurationSeconds: number;
  activeWeapon: Weapon;
  onFinish: (result: {
    jumlahBenar: number;
    totalSoal: number;
    nilai: number;
    waktuDetik: number;
    kecoakTertepuk: number;
    skorGame: number;
    detailJawaban: AnswerDetail[];
  }) => void;
}

type ArenaPhase = 'ANSWERING' | 'FEEDBACK';

interface OptionRoach {
  key: OptionKey;
  text: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  squashed: boolean;
  hovered: boolean;
}

interface SwingFX {
  id: number;
  x: number;
  y: number;
  label: string;
  hit: boolean;
}

const OPTION_KEYS: OptionKey[] = ['A', 'B', 'C', 'D', 'E'];

function formatClock(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

export const QuizArena: React.FC<QuizArenaProps> = ({
  studentName,
  studentClass,
  questions,
  totalDurationSeconds,
  activeWeapon,
  onFinish,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [phase, setPhase] = useState<ArenaPhase>('ANSWERING');
  const [chosenKey, setChosenKey] = useState<OptionKey | null>(null);
  const [wasCorrect, setWasCorrect] = useState(false);

  const [correctCount, setCorrectCount] = useState(0);
  const [swattedCount, setSwattedCount] = useState(0);
  const [gameScore, setGameScore] = useState(0);
  const [details, setDetails] = useState<AnswerDetail[]>([]);

  const [remainingSec, setRemainingSec] = useState(totalDurationSeconds);
  const [elapsedSec, setElapsedSec] = useState(0);

  const [roaches, setRoaches] = useState<OptionRoach[]>([]);
  const [swingEffects, setSwingEffects] = useState<SwingFX[]>([]);

  const arenaRef = useRef<HTMLDivElement | null>(null);
  const roachesRef = useRef<OptionRoach[]>([]);
  const questionStartRef = useRef<number>(Date.now());
  const finishedRef = useRef(false);
  const fxIdRef = useRef(1);
  const onFinishRef = useRef(onFinish);
  onFinishRef.current = onFinish;

  const metricsRef = useRef({
    correctCount: 0,
    swattedCount: 0,
    gameScore: 0,
    elapsedSec: 0,
    details: [] as AnswerDetail[],
  });

  useEffect(() => {
    metricsRef.current = {
      correctCount,
      swattedCount,
      gameScore,
      elapsedSec,
      details,
    };
  }, [correctCount, swattedCount, gameScore, elapsedSec, details]);

  const triggerFinalFinish = useCallback(
    (overrideDetails?: AnswerDetail[], overrideCorrect?: number, overrideScore?: number) => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      soundEngine.playFinish();
      const finalDetails = overrideDetails ?? metricsRef.current.details;
      const finalCorrect = overrideCorrect ?? metricsRef.current.correctCount;
      const total = questions.length;
      const nilai = Math.round((finalCorrect / total) * 100);
      const finalSwatted = metricsRef.current.swattedCount;
      const finalGameScore = overrideScore ?? metricsRef.current.gameScore;
      onFinishRef.current({
        jumlahBenar: finalCorrect,
        totalSoal: total,
        nilai,
        waktuDetik: Math.max(1, metricsRef.current.elapsedSec),
        kecoakTertepuk: finalSwatted,
        skorGame: finalGameScore,
        detailJawaban: finalDetails,
      });
    },
    [questions.length]
  );

  // Main Assessment Timer (1s tick)
  useEffect(() => {
    const timer = window.setInterval(() => {
      setElapsedSec((prev) => prev + 1);
      setRemainingSec((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          triggerFinalFinish();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [triggerFinalFinish]);

  const currentQ = questions[currentIndex];

  // Spawn 5 cockroaches carrying options A, B, C, D, E whenever question changes
  useEffect(() => {
    if (!currentQ) return;
    const rect = arenaRef.current?.getBoundingClientRect();
    const width = rect?.width && rect.width > 300 ? rect.width : 1080;
    const height = rect?.height && rect.height > 300 ? rect.height : 560;
    const isNarrow = width < 720;

    // Spread initial positions cleanly across 5 distinct zones so placards never overlap
    const slots = isNarrow
      ? [
          { rx: 0.28, ry: 0.22 },
          { rx: 0.72, ry: 0.25 },
          { rx: 0.28, ry: 0.5 },
          { rx: 0.72, ry: 0.54 },
          { rx: 0.5, ry: 0.78 },
        ]
      : [
          { rx: 0.2, ry: 0.28 },
          { rx: 0.5, ry: 0.24 },
          { rx: 0.8, ry: 0.29 },
          { rx: 0.33, ry: 0.67 },
          { rx: 0.68, ry: 0.67 },
        ];

    const padX = isNarrow ? 95 : 145;
    const padTop = 95;
    const padBottom = 90;
    const usableW = Math.max(120, width - padX * 2);
    const usableH = Math.max(160, height - padTop - padBottom);

    const spawned: OptionRoach[] = OPTION_KEYS.map((key, idx) => {
      const slot = slots[idx];
      const angleRad = Math.random() * Math.PI * 2;
      const speed = isNarrow ? 24 + Math.random() * 14 : 36 + Math.random() * 18;
      return {
        key,
        text: currentQ.opsi[key],
        x: padX + slot.rx * usableW,
        y: padTop + slot.ry * usableH,
        vx: Math.cos(angleRad) * speed,
        vy: Math.sin(angleRad) * speed,
        angle: (angleRad * 180) / Math.PI,
        squashed: false,
        hovered: false,
      };
    });

    roachesRef.current = spawned;
    setRoaches(spawned);
  }, [currentIndex, currentQ]);

  // Smooth gentle crawl + soft separation physics so option placards stay legible
  useEffect(() => {
    if (phase !== 'ANSWERING') return;

    let animId = 0;
    let lastTime = performance.now();

    const step = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const rect = arenaRef.current?.getBoundingClientRect();
      const width = rect?.width && rect.width > 300 ? rect.width : 1080;
      const height = rect?.height && rect.height > 300 ? rect.height : 560;
      const isNarrow = width < 720;

      const minX = isNarrow ? 108 : 145;
      const maxX = Math.max(minX + 20, width - minX);
      const minY = 96;
      const maxY = Math.max(minY + 60, height - 92);

      const sepX = isNarrow ? 165 : 250;
      const sepY = isNarrow ? 110 : 132;

      const list = roachesRef.current;
      const updated = list.map((r, i) => {
        if (r.squashed) return r;

        let nvx = r.vx;
        let nvy = r.vy;

        // Soft separation from other cockroaches to prevent placard overlap
        for (let j = 0; j < list.length; j++) {
          if (i === j) continue;
          const other = list[j];
          const dx = r.x - other.x;
          const dy = r.y - other.y;
          const normDist = Math.hypot(dx / sepX, dy / sepY);
          if (normDist > 0 && normDist < 1) {
            const push = (1 - normDist) * 85 * dt;
            nvx += (dx / (Math.abs(dx) + 12)) * push;
            nvy += (dy / (Math.abs(dy) + 12)) * push;
          }
        }

        // Clamp velocity to gentle readable speed
        const speed = Math.hypot(nvx, nvy);
        const maxSpeed = isNarrow ? 34 : 48;
        const minSpeed = isNarrow ? 18 : 26;
        if (speed > maxSpeed) {
          nvx = (nvx / speed) * maxSpeed;
          nvy = (nvy / speed) * maxSpeed;
        } else if (speed < minSpeed && speed > 0.01) {
          nvx = (nvx / speed) * minSpeed;
          nvy = (nvy / speed) * minSpeed;
        }

        const speedFactor = r.hovered ? 0.15 : 1;
        let nx = r.x + nvx * dt * speedFactor;
        let ny = r.y + nvy * dt * speedFactor;

        if (nx < minX) {
          nx = minX;
          nvx = Math.abs(nvx);
        } else if (nx > maxX) {
          nx = maxX;
          nvx = -Math.abs(nvx);
        }

        if (ny < minY) {
          ny = minY;
          nvy = Math.abs(nvy);
        } else if (ny > maxY) {
          ny = maxY;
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

      roachesRef.current = updated;
      setRoaches(updated);
      animId = requestAnimationFrame(step);
    };

    animId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(animId);
  }, [phase]);

  const advanceQuestion = useCallback(() => {
    if (currentIndex + 1 >= questions.length) {
      triggerFinalFinish();
      return;
    }
    setCurrentIndex((prev) => prev + 1);
    setChosenKey(null);
    setWasCorrect(false);
    setPhase('ANSWERING');
    questionStartRef.current = Date.now();
  }, [currentIndex, questions.length, triggerFinalFinish]);

  const addSwingFX = (x: number, y: number, label: string, hit: boolean) => {
    const id = fxIdRef.current++;
    setSwingEffects((prev) => [...prev, { id, x, y, label, hit }]);
    window.setTimeout(() => {
      setSwingEffects((prev) => prev.filter((fx) => fx.id !== id));
    }, 820);
  };

  const handleSwatOptionRoach = useCallback(
    (opt: OptionKey, e?: React.MouseEvent | React.TouchEvent) => {
      if (e) e.stopPropagation();
      if (phase !== 'ANSWERING' || !currentQ) return;

      const target = roachesRef.current.find((r) => r.key === opt);
      const fxX = target ? target.x : 300;
      const fxY = target ? target.y : 250;

      const timeSpent = Math.max(1, Math.round((Date.now() - questionStartRef.current) / 1000));
      const isCorrect = opt === currentQ.kunci;

      const detail: AnswerDetail = {
        questionId: currentQ.id,
        materi: currentQ.materi,
        chosen: opt,
        correctKey: currentQ.kunci,
        isCorrect,
        timeSpentSeconds: timeSpent,
      };

      const nextDetails = [...details, detail];
      setDetails(nextDetails);
      setChosenKey(opt);
      setWasCorrect(isCorrect);

      // Squash the tapped cockroach
      const squashedList = roachesRef.current.map((r) =>
        r.key === opt ? { ...r, squashed: true } : r
      );
      roachesRef.current = squashedList;
      setRoaches(squashedList);

      if (isCorrect) {
        const nextCorrect = correctCount + 1;
        const nextScore = gameScore + 10;
        setCorrectCount(nextCorrect);
        setSwattedCount((prev) => prev + 1);
        setGameScore(nextScore);
        soundEngine.playSwat(activeWeapon.suara, true);
        soundEngine.playCorrect();
        addSwingFX(fxX, fxY, `${activeWeapon.efekTeks} BENAR +10`, true);
      } else {
        soundEngine.playSwat(activeWeapon.suara, false);
        soundEngine.playWrong();
        addSwingFX(fxX, fxY, `${activeWeapon.efekTeks} Salah!`, false);
      }

      setPhase('FEEDBACK');
    },
    [phase, currentQ, details, correctCount, gameScore, activeWeapon]
  );

  // Keyboard shortcuts A-E / 1-5 to swat the corresponding cockroach
  useEffect(() => {
    if (phase !== 'ANSWERING') return;
    const onKeyDown = (e: KeyboardEvent) => {
      const k = e.key.toUpperCase();
      if (k === 'A' || k === '1') handleSwatOptionRoach('A');
      if (k === 'B' || k === '2') handleSwatOptionRoach('B');
      if (k === 'C' || k === '3') handleSwatOptionRoach('C');
      if (k === 'D' || k === '4') handleSwatOptionRoach('D');
      if (k === 'E' || k === '5') handleSwatOptionRoach('E');
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase, handleSwatOptionRoach]);

  const handleFloorMissClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (phase !== 'ANSWERING' || !arenaRef.current) return;
    const rect = arenaRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    soundEngine.playSwat(activeWeapon.suara, false);
    addSwingFX(x, y, 'Meleset', false);
  };

  if (!currentQ) return null;

  const progressPct = ((currentIndex + 1) / questions.length) * 100;
  const timerUrgent = remainingSec <= 60;

  return (
    <div className="min-h-[calc(100vh-4rem)] flex flex-col bg-[#0B111E]">
      {/* Question Banner (Top Dark Panel just like Screenshot) */}
      <section className="bg-[#0B111E] text-white border-b border-white/10 px-4 sm:px-6 pt-3.5 pb-3">
        <div className="max-w-[1280px] mx-auto">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
              <span className="text-amber-400 uppercase tracking-wider">
                Tepuk Kecoak Yang Membawa Jawaban Ini:
              </span>
              <span className="text-slate-500" aria-hidden="true">·</span>
              <span className="font-mono-num text-white">
                Soal {currentIndex + 1} / {questions.length}
              </span>
              <span className="text-slate-500" aria-hidden="true">·</span>
              <span className="text-slate-300">{currentQ.materi}</span>
            </div>

            <div className="flex items-center gap-4 sm:gap-6 text-xs sm:text-sm font-mono-num">
              <div className="text-emerald-400">
                Benar: <span className="font-bold text-white">{correctCount}</span>
              </div>
              <div className="text-amber-300">
                Kecoak: <span className="font-bold text-white">{swattedCount}</span>
              </div>
              <div
                className={`inline-flex items-center gap-1.5 font-bold ${
                  timerUrgent ? 'text-red-400' : 'text-amber-400'
                }`}
              >
                <Clock className="w-4 h-4" />
                <span>{formatClock(remainingSec)}</span>
              </div>
            </div>
          </div>

          {/* Stimulus (Dialog / Ilustrasi / Kutipan) & Main Question inside top dark banner */}
          {currentQ.stimulus && (
            <div className="mb-2.5 p-3 rounded-xl bg-white/5 border border-white/10 text-xs sm:text-sm text-slate-200 leading-relaxed max-w-5xl">
              <p className="font-semibold text-amber-300 mb-1">{currentQ.stimulus.judul}</p>
              {currentQ.stimulus.tipe === 'dialog' && currentQ.stimulus.baris ? (
                <div className="space-y-0.5">
                  {currentQ.stimulus.baris.map((line, idx) => (
                    <p key={idx}>
                      <span className="font-bold text-white">{line.penutur}:</span>{' '}
                      <span>{line.ucapan}</span>
                    </p>
                  ))}
                </div>
              ) : (
                <p className={currentQ.stimulus.tipe === 'kutipan' ? 'italic text-white' : ''}>
                  {currentQ.stimulus.teks}
                </p>
              )}
            </div>
          )}

          <h2 className="font-display text-lg sm:text-2xl font-bold text-white leading-snug max-w-5xl">
            {currentQ.pertanyaan}
          </h2>

          {/* Progress Bar */}
          <div className="mt-3 h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-amber-400 transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </section>

      {/* Main Tiled Classroom Floor Arena with Answer-Carrying Cockroaches */}
      <div
        ref={arenaRef}
        onClick={handleFloorMissClick}
        className={`tiled-arena relative flex-1 min-h-[580px] flex flex-col justify-between overflow-hidden select-none ${
          phase === 'ANSWERING' ? 'cursor-crosshair' : ''
        }`}
      >
        {/* Top Floor Hint */}
        <div className="px-4 sm:px-6 pt-3 flex items-center justify-between gap-4 pointer-events-none z-10">
          <p className="text-xs font-mono-num text-stone-600">
            Ubin Ruang Kelas X · Sentuh / Klik Kecoak Pembawa Jawaban yang Tepat (atau tekan tombol A–E)
          </p>
          <p className="text-xs font-mono-num text-stone-600 hidden sm:block">
            Waktu Berjalan: {formatClock(elapsedSec)}
          </p>
        </div>

        {/* 5 Cockroaches Carrying Options A, B, C, D, E */}
        {roaches.map((r) => {
          const isTargetKey = r.key === currentQ.kunci;
          const isChosen = r.key === chosenKey;

          return (
            <button
              key={`${currentIndex}-${r.key}`}
              type="button"
              disabled={phase !== 'ANSWERING'}
              onMouseEnter={() => {
                roachesRef.current = roachesRef.current.map((item) =>
                  item.key === r.key ? { ...item, hovered: true } : item
                );
              }}
              onMouseLeave={() => {
                roachesRef.current = roachesRef.current.map((item) =>
                  item.key === r.key ? { ...item, hovered: false } : item
                );
              }}
              onClick={(e) => handleSwatOptionRoach(r.key, e)}
              style={{
                left: 0,
                top: 0,
                transform: `translate3d(${r.x}px, ${r.y}px, 0) translate(-50%, -50%)`,
              }}
              className={`group absolute flex flex-col items-center focus:outline-none ${
                phase === 'ANSWERING'
                  ? 'z-20 cursor-pointer'
                  : isChosen || isTargetKey
                  ? 'z-20'
                  : 'z-10 opacity-55'
              }`}
            >
              {/* Upright Readable Answer Signboard attached to the Cockroach */}
              <div
                className={`mb-1 px-2.5 py-1.5 rounded-xl border shadow-md flex items-center gap-2 text-left max-w-[210px] sm:max-w-[250px] transition-transform ${
                  phase === 'ANSWERING' ? 'group-hover:scale-105' : ''
                } ${
                  phase === 'FEEDBACK' && isTargetKey
                    ? 'bg-emerald-950 border-emerald-400 text-white'
                    : phase === 'FEEDBACK' && isChosen && !wasCorrect
                    ? 'bg-red-950 border-red-400 text-white'
                    : 'bg-[#0F172A]/95 border-amber-400/70 text-white'
                }`}
              >
                <span
                  className={`w-6 h-6 rounded-full font-mono-num font-extrabold text-xs flex items-center justify-center shrink-0 ${
                    phase === 'FEEDBACK' && isTargetKey
                      ? 'bg-emerald-400 text-slate-950'
                      : phase === 'FEEDBACK' && isChosen && !wasCorrect
                      ? 'bg-red-400 text-slate-950'
                      : 'bg-amber-400 text-slate-950'
                  }`}
                >
                  {r.key}
                </span>
                <span className="text-[11px] sm:text-xs font-semibold leading-snug">
                  {r.text}
                </span>
              </div>

              {/* Rotating Crawling Cockroach Underneath the Signboard */}
              <div
                style={{ transform: `rotate(${r.angle}deg)` }}
                className={r.squashed ? '' : 'animate-roach-wiggle'}
              >
                <CockroachSVG
                  squashed={r.squashed}
                  golden={phase === 'FEEDBACK' && isTargetKey}
                  className="w-20 h-20 sm:w-24 sm:h-24 drop-shadow-md"
                />
              </div>
            </button>
          );
        })}

        {/* Weapon Swat Swing & Floating Score FX */}
        {swingEffects.map((fx) => (
          <React.Fragment key={fx.id}>
            <div
              style={{ left: fx.x, top: fx.y }}
              className="pointer-events-none absolute z-30 animate-swat-impact"
            >
              <WeaponSVG weaponId={activeWeapon.id} className="w-24 h-24 drop-shadow-md" />
            </div>
            <div
              style={{ left: fx.x, top: fx.y - 24 }}
              className={`pointer-events-none absolute z-30 animate-float-up-pop font-display font-extrabold text-sm sm:text-base px-2.5 py-0.5 rounded shadow-xs whitespace-nowrap ${
                fx.hit ? 'bg-emerald-600 text-white' : 'bg-red-700 text-white text-xs'
              }`}
            >
              {fx.label}
            </div>
          </React.Fragment>
        ))}

        {/* Compact Feedback Banner after Swatting a Cockroach */}
        {phase === 'FEEDBACK' && (
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative z-30 max-w-xl w-[calc(100%-2rem)] mx-auto my-auto bg-white/95 backdrop-blur-xs rounded-2xl border border-slate-300 shadow-xl p-5 sm:p-6"
          >
            <div className="flex items-center gap-2.5 mb-2.5">
              {wasCorrect ? (
                <>
                  <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />
                  <h3 className="font-display text-lg font-bold text-emerald-800">
                    Tepukan Tepat! Jawaban Benar (+10 Poin)
                  </h3>
                </>
              ) : (
                <>
                  <XCircle className="w-6 h-6 text-red-600 shrink-0" />
                  <h3 className="font-display text-lg font-bold text-red-800">
                    Kurang Tepat! Kecoak yang Tepat adalah {currentQ.kunci}
                  </h3>
                </>
              )}
            </div>

            <div className="text-sm text-slate-700 space-y-2 mb-4">
              {!wasCorrect && (
                <p>
                  Kecoak yang kamu tepuk:{' '}
                  <span className="font-semibold text-red-700">
                    {chosenKey}. {chosenKey ? currentQ.opsi[chosenKey] : '-'}
                  </span>
                </p>
              )}
              <p className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-950">
                <span className="font-bold">Kunci ({currentQ.kunci}):</span>{' '}
                {currentQ.opsi[currentQ.kunci]}
              </p>
              <p className="text-slate-600 leading-relaxed">
                <span className="font-semibold text-slate-800">Pembahasan:</span>{' '}
                {currentQ.pembahasan}
              </p>
            </div>

            <button
              type="button"
              onClick={advanceQuestion}
              className="w-full py-3 px-5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-display font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              {currentIndex + 1 >= questions.length
                ? 'Lihat Hasil Penilaian'
                : 'Lanjut Soal Berikutnya'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Bottom Arena HUD (Student & Active Weapon) */}
        <div
          onClick={(e) => e.stopPropagation()}
          className="relative z-20 px-4 sm:px-6 pb-3 pt-2 flex flex-wrap items-center justify-between gap-3 pointer-events-none"
        >
          <div className="pointer-events-auto bg-stone-900/90 text-white px-3.5 py-2 rounded-lg border border-white/10 text-xs sm:text-sm flex items-center gap-2 shadow-sm">
            <span className="text-stone-400">Siswa:</span>
            <span className="font-bold">{studentName}</span>
            <span className="text-amber-300 font-mono-num">({studentClass})</span>
          </div>

          <div className="pointer-events-auto bg-stone-900/90 text-white px-3.5 py-2 rounded-lg border border-white/10 flex items-center gap-2.5 shadow-sm">
            <WeaponSVG weaponId={activeWeapon.id} className="w-7 h-7 shrink-0" />
            <div className="leading-tight">
              <p className="text-[10px] uppercase tracking-wider text-stone-400 font-semibold">
                Senjata Aktif
              </p>
              <p className="text-xs font-bold text-amber-300">{activeWeapon.nama}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
