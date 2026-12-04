import { useCallback, useEffect, useMemo, useState } from 'react';
import type { AnswerDetail, AppView, Question, QuizSettings, StudentSubmission } from './types';
import defaultQuestions from './data/defaultQuestions.json';
import { WEAPONS } from './data/weapons';
import { soundEngine } from './utils/sound';
import { TopBar } from './components/TopBar';
import { BerandaView } from './components/BerandaView';
import { QuizArena } from './components/QuizArena';
import { RingkasanView } from './components/RingkasanView';
import { PapanPeringkatView } from './components/PapanPeringkatView';
import { SenjataView } from './components/SenjataView';
import { MenuGuruView } from './components/MenuGuruView';

const DEFAULT_SETTINGS: QuizSettings = {
  durasiDetik: 600,
  kkm: 75,
  teacherPin: '1234',
  namaGuru: 'Guru Bahasa Indonesia',
  sekolah: 'SMA/SMK Kelas X',
  acakSoal: false,
};

function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export default function App() {
  const [view, setView] = useState<AppView>('beranda');
  const [soundEnabled, setSoundEnabled] = useState(true);

  const [studentName, setStudentName] = useState('');
  const [studentClass, setStudentClass] = useState('X-A');
  const [activeWeaponId, setActiveWeaponId] = useState(WEAPONS[0].id);

  const [questions, setQuestions] = useState<Question[]>(defaultQuestions as Question[]);
  const [quizQuestions, setQuizQuestions] = useState<Question[]>(defaultQuestions as Question[]);
  const [settings, setSettings] = useState<QuizSettings>(DEFAULT_SETTINGS);
  const [submissions, setSubmissions] = useState<StudentSubmission[]>([]);
  const [loadingSubmissions, setLoadingSubmissions] = useState(false);

  const [lastSubmission, setLastSubmission] = useState<StudentSubmission | null>(null);
  const [savingError, setSavingError] = useState('');
  const [teacherPin, setTeacherPin] = useState<string | null>(null);

  const activeWeapon = useMemo(
    () => WEAPONS.find((w) => w.id === activeWeaponId) || WEAPONS[0],
    [activeWeaponId]
  );

  const fetchAllData = useCallback(async () => {
    setLoadingSubmissions(true);
    try {
      const [qRes, sRes, subRes] = await Promise.all([
        fetch('/api/questions'),
        fetch('/api/settings'),
        fetch('/api/submissions'),
      ]);
      if (qRes.ok) {
        const qData = await qRes.json();
        if (Array.isArray(qData.questions) && qData.questions.length > 0) {
          setQuestions(qData.questions);
        }
      }
      if (sRes.ok) {
        const sData = await sRes.json();
        if (sData.settings) {
          setSettings((prev) => ({ ...prev, ...sData.settings }));
        }
      }
      if (subRes.ok) {
        const subData = await subRes.json();
        if (Array.isArray(subData.submissions)) {
          setSubmissions(subData.submissions);
        }
      }
    } catch {
      // Fallback gracefully to bundled defaults if server unreachable
    } finally {
      setLoadingSubmissions(false);
    }
  }, []);

  useEffect(() => {
    fetchAllData();
  }, [fetchAllData]);

  const handleToggleSound = () => {
    setSoundEnabled((prev) => {
      const next = !prev;
      soundEngine.setEnabled(next);
      return next;
    });
  };

  const handleStartQuiz = () => {
    const prepared = settings.acakSoal ? shuffleArray(questions) : [...questions];
    setQuizQuestions(prepared);
    setSavingError('');
    setView('arena');
  };

  const handleQuickStart = () => {
    if (studentName.trim() && studentClass.trim()) {
      handleStartQuiz();
    } else {
      setView('beranda');
    }
  };

  const handleNavigate = (target: AppView) => {
    if (view === 'arena') {
      // Prevent accidental loss unless clicking Keluar
      return;
    }
    if (target === 'peringkat' || target === 'guru') {
      fetchAllData();
    }
    setView(target);
  };

  const handleFinishQuiz = async (result: {
    jumlahBenar: number;
    totalSoal: number;
    nilai: number;
    waktuDetik: number;
    kecoakTertepuk: number;
    skorGame: number;
    detailJawaban: AnswerDetail[];
  }) => {
    const optimistic: StudentSubmission = {
      id: `local-${Date.now()}`,
      nama: studentName.trim(),
      kelas: studentClass.trim(),
      jumlahBenar: result.jumlahBenar,
      totalSoal: result.totalSoal,
      nilai: result.nilai,
      waktuDetik: result.waktuDetik,
      kecoakTertepuk: result.kecoakTertepuk,
      skorGame: result.skorGame,
      senjataId: activeWeapon.id,
      senjataNama: activeWeapon.nama,
      detailJawaban: result.detailJawaban,
      createdAt: new Date().toISOString(),
    };

    setLastSubmission(optimistic);
    setView('ringkasan');

    try {
      const res = await fetch('/api/submissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nama: optimistic.nama,
          kelas: optimistic.kelas,
          jumlahBenar: optimistic.jumlahBenar,
          totalSoal: optimistic.totalSoal,
          waktuDetik: optimistic.waktuDetik,
          kecoakTertepuk: optimistic.kecoakTertepuk,
          skorGame: optimistic.skorGame,
          senjataId: optimistic.senjataId,
          senjataNama: optimistic.senjataNama,
          detailJawaban: optimistic.detailJawaban,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.submission) {
          setLastSubmission(data.submission);
          setSubmissions((prev) => [data.submission, ...prev]);
        }
      } else {
        setSavingError('Catatan: Nilai tampil di layar, tetapi gagal menyimpan ke server.');
      }
    } catch {
      setSavingError('Catatan: Nilai tampil di layar, tetapi server tidak terjangkau.');
    }
  };

  const handleUnlockTeacher = async (pin: string): Promise<boolean> => {
    try {
      const res = await fetch('/api/teacher/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin }),
      });
      if (res.ok) {
        setTeacherPin(pin);
        await fetchAllData();
        return true;
      }
      return false;
    } catch {
      return false;
    }
  };

  const handleDeleteSubmission = async (id: string) => {
    if (!teacherPin) return;
    const res = await fetch(`/api/submissions/${id}`, {
      method: 'DELETE',
      headers: { 'x-teacher-pin': teacherPin },
    });
    if (res.ok) {
      setSubmissions((prev) => prev.filter((s) => s.id !== id));
    }
  };

  const handleClearAllSubmissions = async () => {
    if (!teacherPin) return;
    const res = await fetch('/api/submissions', {
      method: 'DELETE',
      headers: { 'x-teacher-pin': teacherPin },
    });
    if (res.ok) {
      setSubmissions([]);
    }
  };

  const handleSaveQuestions = async (nextQuestions: Question[]): Promise<boolean> => {
    if (!teacherPin) return false;
    const res = await fetch('/api/questions', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'x-teacher-pin': teacherPin,
      },
      body: JSON.stringify({ questions: nextQuestions }),
    });
    if (res.ok) {
      const data = await res.json();
      setQuestions(data.questions);
      return true;
    }
    return false;
  };

  const handleResetQuestions = async (): Promise<boolean> => {
    if (!teacherPin) return false;
    const res = await fetch('/api/questions/reset', {
      method: 'POST',
      headers: { 'x-teacher-pin': teacherPin },
    });
    if (res.ok) {
      const data = await res.json();
      setQuestions(data.questions);
      return true;
    }
    return false;
  };

  const handleSaveSettings = async (
    nextSettings: Partial<QuizSettings> & { newPin?: string }
  ): Promise<boolean> => {
    if (!teacherPin) return false;
    const res = await fetch('/api/settings', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'x-teacher-pin': teacherPin,
      },
      body: JSON.stringify({ settings: nextSettings }),
    });
    if (res.ok) {
      const data = await res.json();
      setSettings((prev) => ({ ...prev, ...data.settings }));
      if (nextSettings.newPin && nextSettings.newPin.trim().length >= 4) {
        setTeacherPin(nextSettings.newPin.trim());
      }
      return true;
    }
    return false;
  };

  return (
    <div className="min-h-screen flex flex-col">
      <TopBar
        activeView={view}
        onNavigate={handleNavigate}
        soundEnabled={soundEnabled}
        onToggleSound={handleToggleSound}
        inQuiz={view === 'arena'}
        onExitQuiz={() => setView('beranda')}
        onQuickStart={handleQuickStart}
      />

      {view === 'beranda' && (
        <BerandaView
          studentName={studentName}
          studentClass={studentClass}
          onChangeName={setStudentName}
          onChangeClass={setStudentClass}
          activeWeapon={activeWeapon}
          totalQuestions={questions.length}
          settings={settings}
          onStartQuiz={handleStartQuiz}
          onOpenWeapons={() => setView('senjata')}
        />
      )}

      {view === 'arena' && (
        <QuizArena
          studentName={studentName}
          studentClass={studentClass}
          questions={quizQuestions}
          totalDurationSeconds={settings.durasiDetik}
          activeWeapon={activeWeapon}
          onFinish={handleFinishQuiz}
        />
      )}

      {view === 'ringkasan' && lastSubmission && (
        <RingkasanView
          submission={lastSubmission}
          questions={quizQuestions}
          kkm={settings.kkm}
          savingError={savingError}
          onPlayAgain={handleStartQuiz}
          onViewLeaderboard={() => {
            fetchAllData();
            setView('peringkat');
          }}
          onBackHome={() => setView('beranda')}
        />
      )}

      {view === 'peringkat' && (
        <PapanPeringkatView
          submissions={submissions}
          loading={loadingSubmissions}
          onRefresh={fetchAllData}
        />
      )}

      {view === 'senjata' && (
        <SenjataView
          activeWeaponId={activeWeaponId}
          onSelectWeapon={setActiveWeaponId}
        />
      )}

      {view === 'guru' && (
        <MenuGuruView
          submissions={submissions}
          questions={questions}
          settings={settings}
          teacherPin={teacherPin}
          onUnlock={handleUnlockTeacher}
          onLock={() => setTeacherPin(null)}
          onDeleteSubmission={handleDeleteSubmission}
          onClearAllSubmissions={handleClearAllSubmissions}
          onSaveQuestions={handleSaveQuestions}
          onResetQuestions={handleResetQuestions}
          onSaveSettings={handleSaveSettings}
        />
      )}
    </div>
  );
}
