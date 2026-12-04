import React from 'react';
import { Check, Volume2 } from 'lucide-react';
import type { Weapon } from '../types';
import { WEAPONS } from '../data/weapons';
import { WeaponSVG } from './Graphics';
import { soundEngine } from '../utils/sound';

interface SenjataViewProps {
  activeWeaponId: string;
  onSelectWeapon: (weaponId: string) => void;
}

export const SenjataView: React.FC<SenjataViewProps> = ({
  activeWeaponId,
  onSelectWeapon,
}) => {
  return (
    <main className="min-h-[calc(100vh-4rem)] bg-[#F4F2EC] text-slate-900 py-8 sm:py-10 px-4 sm:px-6">
      <div className="max-w-[1140px] mx-auto">
        <div className="mb-8 border-b border-slate-300/70 pb-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-amber-700 mb-1">
            Perlengkapan Tepuk Kecoak
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
            Pilih Senjata Andalanmu
          </h1>
          <p className="text-sm text-slate-600 mt-1.5">
            Setiap senjata memiliki efek suara dan jangkauan tepuk tersendiri saat kawanan kecoak muncul.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {WEAPONS.map((w: Weapon) => {
            const isSelected = w.id === activeWeaponId;
            return (
              <div
                key={w.id}
                className={`rounded-2xl border p-6 flex flex-col justify-between transition-colors ${
                  isSelected
                    ? 'bg-[#0B111E] text-white border-amber-400'
                    : 'bg-white text-slate-900 border-slate-200 hover:border-slate-300'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-4 mb-4">
                    <div
                      className={`w-16 h-16 rounded-xl flex items-center justify-center border ${
                        isSelected
                          ? 'bg-white/10 border-white/15'
                          : 'bg-stone-100 border-stone-200'
                      }`}
                    >
                      <WeaponSVG weaponId={w.id} className="w-12 h-12" />
                    </div>
                    <span
                      className={`font-mono-num text-xs font-bold ${
                        isSelected ? 'text-amber-300' : 'text-slate-500'
                      }`}
                    >
                      Efek: {w.efekTeks}
                    </span>
                  </div>

                  <h2 className="font-display text-lg font-bold">{w.nama}</h2>
                  <p
                    className={`mt-1.5 text-sm leading-relaxed ${
                      isSelected ? 'text-slate-300' : 'text-slate-600'
                    }`}
                  >
                    {w.deskripsi}
                  </p>
                  <p
                    className={`mt-3 text-xs font-mono-num ${
                      isSelected ? 'text-slate-400' : 'text-slate-500'
                    }`}
                  >
                    Jangkauan Tepuk: {Math.round(w.radiusBonus * 100)}%
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-current/10 flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playSwat(w.suara, true);
                    }}
                    className={`px-3 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 border transition-colors cursor-pointer ${
                      isSelected
                        ? 'border-white/20 text-slate-200 hover:bg-white/10'
                        : 'border-slate-300 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    Uji Suara
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      onSelectWeapon(w.id);
                      soundEngine.playSwat(w.suara, true);
                    }}
                    className={`flex-1 py-2 px-4 rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-amber-500 text-slate-950'
                        : 'bg-slate-900 hover:bg-slate-800 text-white'
                    }`}
                  >
                    {isSelected ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        Dipakai
                      </>
                    ) : (
                      'Pilih Senjata'
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </main>
  );
};
