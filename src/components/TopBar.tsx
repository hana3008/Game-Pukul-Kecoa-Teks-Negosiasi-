import React from 'react';
import { Volume2, VolumeX, LogOut, Play } from 'lucide-react';
import type { AppView } from '../types';
import { CockroachSVG } from './Graphics';

interface TopBarProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  inQuiz: boolean;
  onExitQuiz: () => void;
  onQuickStart: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  activeView,
  onNavigate,
  soundEnabled,
  onToggleSound,
  inQuiz,
  onExitQuiz,
  onQuickStart,
}) => {
  const navItems: { id: AppView; label: string }[] = [
    { id: 'beranda', label: 'Beranda' },
    { id: 'peringkat', label: 'Papan Peringkat' },
    { id: 'senjata', label: 'Senjata' },
    { id: 'guru', label: 'Menu Guru' },
  ];

  return (
    <header className="no-print sticky top-0 z-40 bg-[#0B111E] border-b border-white/10 text-slate-100">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4 md:gap-8">
        {/* Zone 1: Brand Wordmark */}
        <button
          type="button"
          onClick={() => (inQuiz ? onExitQuiz() : onNavigate('beranda'))}
          className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-amber-400 rounded-md py-1"
        >
          <span className="w-8 h-8 rounded-lg bg-amber-500/15 border border-amber-400/30 flex items-center justify-center shrink-0">
            <CockroachSVG className="w-6 h-6 -rotate-45" />
          </span>
          <span className="font-display text-base sm:text-lg font-bold tracking-tight text-white">
            Tangkap Kecoak Kuis
          </span>
        </button>

        {/* Zone 2: Navigation Links */}
        <nav
          aria-label="Navigasi Utama"
          className="hidden md:flex items-center gap-6 text-sm font-medium"
        >
          {navItems.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`whitespace-nowrap shrink-0 py-1.5 border-b-2 transition-colors ${
                  isActive
                    ? 'border-amber-400 text-amber-300'
                    : 'border-transparent text-slate-300 hover:text-white hover:border-slate-500'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Primary Action */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onToggleSound}
            title={soundEnabled ? 'Matikan Suara Efek' : 'Nyalakan Suara Efek'}
            aria-label={soundEnabled ? 'Matikan Suara Efek' : 'Nyalakan Suara Efek'}
            className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
          >
            {soundEnabled ? <Volume2 className="w-4 h-4 text-emerald-400" /> : <VolumeX className="w-4 h-4 text-slate-400" />}
          </button>

          {inQuiz ? (
            <button
              type="button"
              onClick={onExitQuiz}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-red-600 hover:bg-red-500 text-white transition-colors whitespace-nowrap shrink-0"
            >
              <LogOut className="w-3.5 h-3.5" />
              Keluar
            </button>
          ) : (
            <button
              type="button"
              onClick={onQuickStart}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-amber-500 hover:bg-amber-400 text-slate-950 transition-colors whitespace-nowrap shrink-0"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              Mulai Kuis
            </button>
          )}
        </div>
      </div>

      {/* Mobile Nav Bar */}
      {!inQuiz && (
        <div className="md:hidden border-t border-white/10 px-4 py-2 flex items-center justify-between gap-2 overflow-x-auto">
          {navItems.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                  isActive
                    ? 'bg-amber-500/20 text-amber-300'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      )}
    </header>
  );
};
