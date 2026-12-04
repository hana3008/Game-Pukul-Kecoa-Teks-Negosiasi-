import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.join(__dirname, 'data');
const STORE_PATH = path.join(DATA_DIR, 'store.json');
const DEFAULT_QUESTIONS_PATH = path.join(__dirname, 'src', 'data', 'defaultQuestions.json');

interface StoreData {
  questions: unknown[];
  submissions: Array<{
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
    detailJawaban: unknown[];
    createdAt: string;
  }>;
  settings: {
    durasiDetik: number;
    kkm: number;
    teacherPin: string;
    namaGuru: string;
    sekolah: string;
    acakSoal: boolean;
  };
}

function loadDefaultQuestions(): unknown[] {
  try {
    const raw = fs.readFileSync(DEFAULT_QUESTIONS_PATH, 'utf-8');
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

function createInitialStore(): StoreData {
  return {
    questions: loadDefaultQuestions(),
    submissions: [],
    settings: {
      durasiDetik: 600,
      kkm: 75,
      teacherPin: '1234',
      namaGuru: 'Guru Bahasa Indonesia',
      sekolah: 'SMA/SMK Kelas X',
      acakSoal: false,
    },
  };
}

function readStore(): StoreData {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(STORE_PATH)) {
    const initial = createInitialStore();
    fs.writeFileSync(STORE_PATH, JSON.stringify(initial, null, 2), 'utf-8');
    return initial;
  }
  try {
    const raw = fs.readFileSync(STORE_PATH, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<StoreData>;
    const defaults = createInitialStore();
    return {
      questions: Array.isArray(parsed.questions) && parsed.questions.length > 0 ? parsed.questions : defaults.questions,
      submissions: Array.isArray(parsed.submissions) ? parsed.submissions : [],
      settings: { ...defaults.settings, ...(parsed.settings || {}) },
    };
  } catch {
    return createInitialStore();
  }
}

function writeStore(store: StoreData): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(STORE_PATH, JSON.stringify(store, null, 2), 'utf-8');
}

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.use(express.json({ limit: '2mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.get('/api/questions', (_req, res) => {
    const store = readStore();
    res.json({ questions: store.questions });
  });

  app.put('/api/questions', (req, res) => {
    const store = readStore();
    const pin = String(req.headers['x-teacher-pin'] || req.body?.pin || '');
    if (pin !== store.settings.teacherPin) {
      res.status(403).json({ error: 'PIN Guru tidak valid.' });
      return;
    }
    if (!Array.isArray(req.body?.questions) || req.body.questions.length === 0) {
      res.status(400).json({ error: 'Daftar soal tidak boleh kosong.' });
      return;
    }
    store.questions = req.body.questions;
    writeStore(store);
    res.json({ ok: true, questions: store.questions });
  });

  app.post('/api/questions/reset', (req, res) => {
    const store = readStore();
    const pin = String(req.headers['x-teacher-pin'] || req.body?.pin || '');
    if (pin !== store.settings.teacherPin) {
      res.status(403).json({ error: 'PIN Guru tidak valid.' });
      return;
    }
    store.questions = loadDefaultQuestions();
    writeStore(store);
    res.json({ ok: true, questions: store.questions });
  });

  app.get('/api/settings', (_req, res) => {
    const store = readStore();
    res.json({
      settings: {
        durasiDetik: store.settings.durasiDetik,
        kkm: store.settings.kkm,
        namaGuru: store.settings.namaGuru,
        sekolah: store.settings.sekolah,
        acakSoal: store.settings.acakSoal,
      },
    });
  });

  app.post('/api/teacher/verify', (req, res) => {
    const store = readStore();
    const pin = String(req.body?.pin || '');
    if (pin === store.settings.teacherPin) {
      res.json({ ok: true });
      return;
    }
    res.status(403).json({ ok: false, error: 'PIN salah.' });
  });

  app.put('/api/settings', (req, res) => {
    const store = readStore();
    const pin = String(req.headers['x-teacher-pin'] || req.body?.pin || '');
    if (pin !== store.settings.teacherPin) {
      res.status(403).json({ error: 'PIN Guru tidak valid.' });
      return;
    }
    const nextSettings = req.body?.settings || {};
    store.settings = {
      durasiDetik: Math.max(60, Math.min(3600, Number(nextSettings.durasiDetik) || store.settings.durasiDetik)),
      kkm: Math.max(0, Math.min(100, Number(nextSettings.kkm) || store.settings.kkm)),
      teacherPin: nextSettings.newPin && String(nextSettings.newPin).trim().length >= 4
        ? String(nextSettings.newPin).trim()
        : store.settings.teacherPin,
      namaGuru: typeof nextSettings.namaGuru === 'string' && nextSettings.namaGuru.trim()
        ? nextSettings.namaGuru.trim()
        : store.settings.namaGuru,
      sekolah: typeof nextSettings.sekolah === 'string' && nextSettings.sekolah.trim()
        ? nextSettings.sekolah.trim()
        : store.settings.sekolah,
      acakSoal: Boolean(nextSettings.acakSoal),
    };
    writeStore(store);
    res.json({
      ok: true,
      settings: {
        durasiDetik: store.settings.durasiDetik,
        kkm: store.settings.kkm,
        namaGuru: store.settings.namaGuru,
        sekolah: store.settings.sekolah,
        acakSoal: store.settings.acakSoal,
      },
    });
  });

  app.get('/api/submissions', (_req, res) => {
    const store = readStore();
    res.json({ submissions: store.submissions });
  });

  app.post('/api/submissions', (req, res) => {
    const store = readStore();
    const body = req.body || {};
    const nama = String(body.nama || '').trim();
    const kelas = String(body.kelas || '').trim();
    if (!nama || !kelas) {
      res.status(400).json({ error: 'Nama dan kelas murid wajib diisi.' });
      return;
    }

    const totalSoal = Math.max(1, Number(body.totalSoal) || store.questions.length || 10);
    const jumlahBenar = Math.max(0, Math.min(totalSoal, Number(body.jumlahBenar) || 0));
    const nilai = Math.round((jumlahBenar / totalSoal) * 100);
    const waktuDetik = Math.max(0, Number(body.waktuDetik) || 0);
    const kecoakTertepuk = Math.max(0, Number(body.kecoakTertepuk) || 0);
    const skorGame = Math.max(0, Number(body.skorGame) || nilai + kecoakTertepuk * 5);

    const submission = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      nama,
      kelas,
      jumlahBenar,
      totalSoal,
      nilai,
      waktuDetik,
      kecoakTertepuk,
      skorGame,
      senjataId: String(body.senjataId || 'sandal-swallow'),
      senjataNama: String(body.senjataNama || 'Sandal Jepit Swallow'),
      detailJawaban: Array.isArray(body.detailJawaban) ? body.detailJawaban : [],
      createdAt: new Date().toISOString(),
    };

    store.submissions.unshift(submission);
    writeStore(store);
    res.status(201).json({ ok: true, submission });
  });

  app.delete('/api/submissions/:id', (req, res) => {
    const store = readStore();
    const pin = String(req.headers['x-teacher-pin'] || '');
    if (pin !== store.settings.teacherPin) {
      res.status(403).json({ error: 'PIN Guru tidak valid.' });
      return;
    }
    store.submissions = store.submissions.filter((s) => s.id !== req.params.id);
    writeStore(store);
    res.json({ ok: true });
  });

  app.delete('/api/submissions', (req, res) => {
    const store = readStore();
    const pin = String(req.headers['x-teacher-pin'] || '');
    if (pin !== store.settings.teacherPin) {
      res.status(403).json({ error: 'PIN Guru tidak valid.' });
      return;
    }
    store.submissions = [];
    writeStore(store);
    res.json({ ok: true });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.join(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server berjalan pada http://0.0.0.0:${PORT}`);
  });
}

startServer();
