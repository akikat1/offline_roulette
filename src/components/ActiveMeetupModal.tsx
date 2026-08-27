import React, { useState, useEffect } from 'react';
import { ActiveMeetup } from '../types';
import { MissionCard } from './MissionCard';
import { sound } from '../utils/audio';
import {
  ShieldCheck,
  MapPin,
  Clock,
  KeyRound,
  Eye,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Sparkles,
  Flame,
  Award,
  Coffee,
  Check,
} from 'lucide-react';

interface ActiveMeetupModalProps {
  meetup: ActiveMeetup;
  onClose: () => void;
  onUserArrive: () => void;
  onCompleteMission: () => void;
  onFinishMeetup: () => void;
  onCancelMeetup: () => void;
}

export const ActiveMeetupModal: React.FC<ActiveMeetupModalProps> = ({
  meetup,
  onClose,
  onUserArrive,
  onCompleteMission,
  onFinishMeetup,
  onCancelMeetup,
}) => {
  const [timeLeft, setTimeLeft] = useState(meetup.timerSecondsLeft);
  const [partnerStatus, setPartnerStatus] = useState<string>(
    meetup.partnerArrived ? 'На месте за столиком' : 'В пути (будет через ~7 мин)'
  );

  useEffect(() => {
    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // Simulate partner arriving after user checks in if not already
  useEffect(() => {
    if (meetup.userArrived && !meetup.partnerArrived) {
      const timer = setTimeout(() => {
        setPartnerStatus('На месте за столиком! Ищет предмет-метку.');
        sound.playRadarPing();
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [meetup.userArrived, meetup.partnerArrived]);

  const formatTimer = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const s = secs % 60;
    return `${mins.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const intentLabel =
    meetup.partner.intent === 'chat'
      ? '🍻 ПОБОЛТАТЬ'
      : meetup.partner.intent === 'romance'
      ? '❤️ РОМАНТИКА'
      : '🔥 БЕЗ ОБЯЗАТЕЛЬСТВ';

  const intentBadgeColor =
    meetup.partner.intent === 'chat'
      ? 'bg-blue-500/20 border-blue-500/40 text-blue-300'
      : meetup.partner.intent === 'romance'
      ? 'bg-rose-500/20 border-rose-500/40 text-rose-300'
      : 'bg-orange-500/20 border-orange-500/40 text-orange-300';

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-zinc-900 border border-zinc-700 rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-200 my-auto">
        {/* Modal Top Header */}
        <div className="bg-gradient-to-r from-amber-600 via-orange-600 to-red-600 p-4 text-black flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="bg-black text-amber-400 text-xs font-black px-2 py-0.5 rounded shadow">
              ВСТРЕЧА НАЗНАЧЕНА
            </span>
            <span className="font-extrabold text-sm sm:text-base text-white">
              {meetup.partner.name}, {meetup.partner.age} лет
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className={`text-[11px] font-extrabold px-2.5 py-0.5 rounded-full border bg-black/40 text-white`}>
              {intentLabel}
            </span>
            <button
              onClick={onClose}
              className="w-7 h-7 rounded-full bg-black/20 hover:bg-black/40 text-white flex items-center justify-center transition-colors"
            >
              ✕
            </button>
          </div>
        </div>

        <div className="p-4 sm:p-6 space-y-4 max-h-[80vh] overflow-y-auto">
          {/* Rule "Third Place" & Safety Bar */}
          <div className="bg-emerald-950/40 border border-emerald-500/40 rounded-xl p-3 flex items-start gap-3 text-xs text-emerald-200">
            <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-emerald-300">Правило "Третьего места" (Белый список):</span>
              <p className="text-zinc-300 mt-0.5">
                Встреча проходит исключительно в людном заведении с видеонаблюдением. Никаких частных квартир и темных переулков.
              </p>
            </div>
          </div>

          {/* Logistics Grid: Venue + Table + Code-word */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Venue Card */}
            <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-3.5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-amber-400" />
                  Локация встречи
                </span>
                <span className="text-[10px] font-bold bg-amber-500/10 text-amber-300 px-1.5 py-0.5 rounded border border-amber-500/30">
                  {meetup.venue.discount}
                </span>
              </div>
              <div>
                <h3 className="font-bold text-sm text-zinc-100">{meetup.venue.name}</h3>
                <p className="text-xs text-zinc-400">{meetup.venue.address}</p>
              </div>
              <div className="pt-2 border-t border-zinc-850 flex items-center justify-between text-xs">
                <span className="text-zinc-400">Рекомендация:</span>
                <span className="font-semibold text-amber-300">{meetup.venue.tableRecommended}</span>
              </div>
            </div>

            {/* Secret Code & Marker Item */}
            <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-3.5 space-y-2.5">
              <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider flex items-center gap-1">
                <KeyRound className="w-3.5 h-3.5 text-orange-400" />
                Как найти друг друга
              </span>

              <div className="bg-zinc-900/80 rounded-lg p-2 border border-zinc-800 flex items-center justify-between text-xs">
                <span className="text-zinc-400">Код-пароль:</span>
                <span className="font-mono font-bold text-sm text-amber-400 px-2 py-0.5 bg-black/50 rounded border border-amber-500/30">
                  "{meetup.secretCodeWord}"
                </span>
              </div>

              <div className="space-y-1 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-zinc-400">Ваш предмет на столе:</span>
                  <span className="font-semibold text-zinc-200 text-right">{meetup.userMarkerItem}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-zinc-400">Предмет партнера:</span>
                  <span className="font-semibold text-amber-300 text-right">{meetup.partnerMarkerItem}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Live Check-in & Timer Bar */}
          <div className="bg-gradient-to-r from-zinc-950 to-zinc-900 border border-zinc-800 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-amber-400" />
                <span className="text-xs font-bold text-zinc-300">Таймер до встречи:</span>
                <span className="font-mono text-sm font-black text-amber-400 bg-black/40 px-2 py-0.5 rounded border border-zinc-700">
                  {formatTimer(timeLeft)}
                </span>
              </div>
              <div className="text-[11px] text-zinc-400">
                Статус партнера: <span className="text-emerald-400 font-semibold">{partnerStatus}</span>
              </div>
            </div>

            {/* Check-in buttons */}
            <div className="flex flex-col sm:flex-row items-center gap-2.5">
              {!meetup.userArrived ? (
                <button
                  id="user-check-in-btn"
                  onClick={() => {
                    sound.playMatchSuccess();
                    onUserArrive();
                  }}
                  className="w-full sm:flex-1 py-2.5 px-4 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-black font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all shadow-lg shadow-emerald-500/20 cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  <span>Я НА МЕСТЕ (За столом с предметом-меткой)</span>
                </button>
              ) : (
                <div className="w-full sm:flex-1 py-2.5 px-4 rounded-xl bg-emerald-950/60 border border-emerald-500/50 text-emerald-300 font-bold text-xs sm:text-sm flex items-center justify-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span>Вы на месте! Ожидайте собеседника</span>
                </div>
              )}

              <button
                id="cancel-meetup-btn"
                onClick={onCancelMeetup}
                className="w-full sm:w-auto py-2.5 px-3 rounded-xl bg-zinc-800 hover:bg-zinc-750 text-zinc-400 hover:text-rose-400 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors border border-zinc-700 cursor-pointer"
              >
                <XCircle className="w-4 h-4" />
                <span>Отменить встречу</span>
              </button>
            </div>

            {/* Anti-flake policy note */}
            <p className="text-[11px] text-zinc-400 leading-tight">
              ⚠️ <strong className="text-zinc-300">Защита от срывов:</strong> Если участник не подтверждает прибытие, с него списывается штрафной жетон и выдается бан на 24 часа. Вам автоматически начисляется компенсационный жетон.
            </p>
          </div>

          {/* Icebreaker Mission Component */}
          <div>
            <MissionCard
              mission={meetup.mission}
              isCompleted={meetup.isMissionCompleted}
              onComplete={onCompleteMission}
            />
          </div>

          {/* Meetup Finish Button */}
          {meetup.userArrived && (
            <div className="pt-2 flex justify-end">
              <button
                id="finish-meetup-btn"
                onClick={onFinishMeetup}
                className="py-2 px-4 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer border border-zinc-700"
              >
                <span>Завершить встречу & Оставить отзыв о заведении</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
