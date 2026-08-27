import React from 'react';
import { Venue } from '../types';
import { VERIFIED_VENUES } from '../data/mockData';
import { ShieldCheck, MapPin, Eye, CheckCircle2, AlertTriangle, KeyRound, Coffee, Lock } from 'lucide-react';

interface SafetyModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedCity: string;
}

export const SafetyModal: React.FC<SafetyModalProps> = ({ isOpen, onClose, selectedCity }) => {
  if (!isOpen) return null;

  const venues = VERIFIED_VENUES[selectedCity] || VERIFIED_VENUES['Караганда'];

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-zinc-900 border border-zinc-700 rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl animate-in zoom-in-95 my-auto">
        {/* Header */}
        <div className="bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 p-4 sm:p-5 text-black flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-black" />
            <div>
              <h3 className="font-extrabold text-base sm:text-lg text-white">
                Безопасность & Правило "Третьего места"
              </h3>
              <p className="text-[11px] text-emerald-100">
                Защита от маньяков, анонимность и проверенные заведения
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-black/20 hover:bg-black/40 text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            ✕
          </button>
        </div>

        <div className="p-4 sm:p-6 space-y-5 max-h-[80vh] overflow-y-auto text-xs text-zinc-300">
          {/* Core Principles Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="bg-zinc-950 p-3.5 rounded-2xl border border-zinc-800 space-y-1.5">
              <div className="flex items-center gap-1.5 font-extrabold text-emerald-400">
                <Lock className="w-4 h-4" />
                <span>1. Никаких номеров и переписок</span>
              </div>
              <p className="text-zinc-400 text-[11px] leading-relaxed">
                Вы не отдаете личный телефон незнакомцам. Все свидания происходят через фиксированные геометки, столик и секретный код.
              </p>
            </div>

            <div className="bg-zinc-950 p-3.5 rounded-2xl border border-zinc-800 space-y-1.5">
              <div className="flex items-center gap-1.5 font-extrabold text-amber-400">
                <Coffee className="w-4 h-4" />
                <span>2. Предмет-метка на столе</span>
              </div>
              <p className="text-zinc-400 text-[11px] leading-relaxed">
                Первый пришедший кладет предмет-метку на стол (шарф, книга, яркий стаканчик). Второй подходит и сразу узнает вас без звонков.
              </p>
            </div>

            <div className="bg-zinc-950 p-3.5 rounded-2xl border border-zinc-800 space-y-1.5">
              <div className="flex items-center gap-1.5 font-extrabold text-cyan-400">
                <ShieldCheck className="w-4 h-4" />
                <span>3. Белый список заведений</span>
              </div>
              <p className="text-zinc-400 text-[11px] leading-relaxed">
                Встречи происходят ТОЛЬКО в публичных местах с видеокамерами и персоналом (кафе, антикафе, торговые центры).
              </p>
            </div>

            <div className="bg-zinc-950 p-3.5 rounded-2xl border border-zinc-800 space-y-1.5">
              <div className="flex items-center gap-1.5 font-extrabold text-rose-400">
                <AlertTriangle className="w-4 h-4" />
                <span>4. Защита от срывов (Анти-флейк)</span>
              </div>
              <p className="text-zinc-400 text-[11px] leading-relaxed">
                Подтверждение «Я на месте» за 15 минут. Если один не пришел — он получает бан на 24 часа, а вы — бесплатный компенсационный жетон.
              </p>
            </div>
          </div>

          {/* Verified Venues in Selected City */}
          <div className="space-y-3">
            <h4 className="font-extrabold text-sm text-zinc-100 flex items-center justify-between">
              <span>Белый список заведений в г. {selectedCity}:</span>
              <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-full">
                Проверено модерацией
              </span>
            </h4>

            <div className="space-y-2">
              {venues.map((venue) => (
                <div
                  key={venue.id}
                  className="bg-zinc-950 p-3 rounded-2xl border border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-1.5">
                      <span className="font-bold text-zinc-100">{venue.name}</span>
                      <span className="text-[10px] text-amber-400 font-bold">★ {venue.rating}</span>
                    </div>
                    <p className="text-zinc-400 text-[11px] flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-emerald-400" />
                      {venue.address}
                    </p>
                    <p className="text-zinc-500 text-[10px]">{venue.perks}</p>
                  </div>

                  <div className="sm:text-right shrink-0">
                    <span className="inline-block text-[10px] font-bold text-emerald-400 bg-emerald-950 px-2 py-0.5 rounded border border-emerald-500/30">
                      {venue.discount}
                    </span>
                    <div className="text-[10px] text-zinc-400 mt-0.5">
                      Камеры: <strong className="text-emerald-400">24/7 HD</strong>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-extrabold text-xs uppercase tracking-wider transition-colors cursor-pointer"
          >
            Понятно, я соблюдаю правила
          </button>
        </div>
      </div>
    </div>
  );
};
