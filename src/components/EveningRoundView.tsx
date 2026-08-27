import React, { useState, useEffect } from 'react';
import { UserProfile } from '../types';
import { sound } from '../utils/audio';
import confetti from 'canvas-confetti';
import {
  Trophy,
  Coins,
  Sparkles,
  Timer,
  Users,
  Camera,
  CheckCircle2,
  Flame,
  Gift,
  ShieldCheck,
} from 'lucide-react';

interface EveningRoundViewProps {
  userProfile: UserProfile;
  selectedCity: string;
  onDeductToken: () => boolean;
}

export const EveningRoundView: React.FC<EveningRoundViewProps> = ({
  userProfile,
  selectedCity,
  onDeductToken,
}) => {
  const [bankPool, setBankPool] = useState<number>(48000);
  const [participantsCount, setParticipantsCount] = useState<number>(48);
  const [hasEntered, setHasEntered] = useState<boolean>(false);
  const [countdownSeconds, setCountdownSeconds] = useState<number>(480); // 8 minutes left
  const [isDrawing, setIsDrawing] = useState<boolean>(false);
  const [winnerPair, setWinnerPair] = useState<{ person1: string; person2: string; venue: string } | null>(null);
  const [photoSent, setPhotoSent] = useState<boolean>(false);
  const [prizeClaimed, setPrizeClaimed] = useState<boolean>(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdownSeconds((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatCountdown = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const s = secs % 60;
    return `${mins.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const handleEnterRound = () => {
    sound.playClick();
    setHasEntered(true);
    setBankPool((prev) => prev + 1000);
    setParticipantsCount((prev) => prev + 1);
    sound.playMatchSuccess();
    try {
      confetti({
        particleCount: 50,
        spread: 50,
        origin: { y: 0.6 },
      });
    } catch {
      // ignore
    }
  };

  const handleSimulateDraw = () => {
    sound.playClick();
    setIsDrawing(true);
    setWinnerPair(null);
    setPhotoSent(false);
    setPrizeClaimed(false);

    let ticks = 0;
    const interval = setInterval(() => {
      ticks++;
      sound.playSpinTick(400 + ticks * 20);

      if (ticks >= 15) {
        clearInterval(interval);
        setIsDrawing(false);
        setWinnerPair({
          person1: 'Данияр (27)',
          person2: 'Диана (23)',
          venue: 'Гастропаб "Караганда Лофт", Столик №8',
        });
        sound.playMatchSuccess();
        try {
          confetti({
            particleCount: 100,
            spread: 80,
            origin: { y: 0.5 },
          });
        } catch {
          // ignore
        }
      }
    }, 100);
  };

  const handleClaimJackpot = () => {
    sound.playMatchSuccess();
    setPrizeClaimed(true);
    try {
      confetti({
        particleCount: 120,
        spread: 90,
        origin: { y: 0.5 },
      });
    } catch {
      // ignore
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header Banner */}
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-2 bg-gradient-to-r from-purple-500/20 to-pink-500/20 border border-purple-500/40 rounded-full px-4 py-1 text-xs font-bold text-purple-300">
          <Trophy className="w-4 h-4 text-yellow-400" />
          <span>ЕЖЕДНЕВНЫЙ РОЗЫГРЫШ В 20:00 • АЗАРТ & СВИДАНИЕ</span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-black text-white tracking-tight">
          ВЕЧЕРНИЙ КУШ
        </h1>
        <p className="text-xs sm:text-sm text-zinc-400 max-w-lg mx-auto">
          Каждый вечер формируется общий банк. Система случайно выбирает одну пару, которая забирает весь куш, просто придя на встречу и сделав совместное фото!
        </p>
      </div>

      {/* The Jackpot Pot Card */}
      <div className="bg-gradient-to-b from-purple-950/60 via-zinc-900 to-zinc-950 border-2 border-purple-500/50 rounded-3xl p-6 sm:p-8 text-center shadow-2xl space-y-6 relative overflow-hidden">
        <div className="absolute -top-12 -left-12 w-36 h-36 bg-purple-500/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-12 -right-12 w-36 h-36 bg-pink-500/20 rounded-full blur-3xl pointer-events-none" />

        {/* Bank Counter */}
        <div className="space-y-1">
          <span className="text-[11px] font-extrabold uppercase tracking-widest text-purple-300 font-mono">
            ТЕКУЩИЙ ОБЩИЙ БАНК РАУНДА:
          </span>
          <div className="text-4xl sm:text-6xl font-black bg-gradient-to-r from-yellow-300 via-amber-400 to-yellow-500 bg-clip-text text-transparent font-mono tracking-tight animate-pulse">
            {bankPool.toLocaleString()} ₸
          </div>
          <p className="text-xs text-zinc-400">
            Чистый выигрыш победителей: <strong className="text-emerald-400 font-bold">{Math.round(bankPool * 0.9).toLocaleString()} ₸</strong> (комиссия 10%)
          </p>
        </div>

        {/* Countdown & Participants Bar */}
        <div className="grid grid-cols-2 gap-3 max-w-md mx-auto">
          <div className="bg-black/60 border border-zinc-800 rounded-2xl p-3 text-center">
            <span className="text-[10px] text-zinc-400 uppercase font-bold block mb-0.5">До розыгрыша в 20:00:</span>
            <div className="font-mono text-xl sm:text-2xl font-black text-amber-400 flex items-center justify-center gap-1.5">
              <Timer className="w-5 h-5 text-amber-400" />
              <span>{formatCountdown(countdownSeconds)}</span>
            </div>
          </div>

          <div className="bg-black/60 border border-zinc-800 rounded-2xl p-3 text-center">
            <span className="text-[10px] text-zinc-400 uppercase font-bold block mb-0.5">Участников в комнате:</span>
            <div className="font-mono text-xl sm:text-2xl font-black text-purple-300 flex items-center justify-center gap-1.5">
              <Users className="w-5 h-5 text-purple-400" />
              <span>{participantsCount} чел</span>
            </div>
          </div>
        </div>

        {/* Enter Room Trigger Button */}
        {!hasEntered ? (
          <div className="max-w-md mx-auto space-y-2">
            <button
              id="enter-evening-round-btn"
              onClick={handleEnterRound}
              className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-purple-500 via-pink-500 to-amber-500 hover:from-purple-400 hover:to-amber-400 text-black font-black text-base uppercase tracking-wider transition-all transform hover:scale-[1.02] shadow-xl shadow-purple-500/25 cursor-pointer flex items-center justify-center gap-2"
            >
              <Coins className="w-5 h-5" />
              <span>Внести 1000 ₸ в общий банк</span>
            </button>
            <p className="text-[11px] text-zinc-400">
              🎟️ Дает 1 лотерейный билет в вечернем пуле и гарантирует участие в подборе
            </p>
          </div>
        ) : (
          <div className="max-w-md mx-auto bg-emerald-950/40 border border-emerald-500/50 rounded-2xl p-3.5 flex items-center justify-center gap-2 text-emerald-300 text-xs font-bold">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>Вы в игре! Ваш билет принят в вечерний банк.</span>
          </div>
        )}

        {/* Live Simulator for testing the draw */}
        <div className="pt-4 border-t border-zinc-800/80">
          <button
            id="simulate-draw-btn"
            onClick={handleSimulateDraw}
            disabled={isDrawing}
            className="py-2.5 px-5 rounded-xl bg-zinc-800 hover:bg-zinc-750 text-zinc-200 text-xs font-bold border border-zinc-700 transition-colors cursor-pointer disabled:opacity-50"
          >
            {isDrawing ? '🎰 Выбираем счастливую пару...' : '⚡ Запустить демонстрацию розыгрыша'}
          </button>
        </div>
      </div>

      {/* Winner Pair Announcement (When Drawn) */}
      {winnerPair && (
        <div className="bg-gradient-to-b from-zinc-900 to-zinc-950 border-2 border-yellow-500 rounded-3xl p-6 sm:p-8 shadow-2xl animate-in zoom-in-95 space-y-5">
          <div className="text-center space-y-1">
            <span className="text-[10px] font-black uppercase tracking-widest text-yellow-400 bg-yellow-950/60 px-3 py-1 rounded-full border border-yellow-500/40">
              🎉 СЧАСТЛИВАЯ ПАРА ВЫБРАНА!
            </span>
            <h3 className="text-xl sm:text-2xl font-black text-white">
              {winnerPair.person1} & {winnerPair.person2}
            </h3>
            <p className="text-xs text-zinc-400">
              Забронированное место встречи: <strong className="text-amber-300">{winnerPair.venue}</strong>
            </p>
          </div>

          <div className="bg-zinc-950 rounded-2xl p-4 border border-zinc-800 space-y-3 text-xs">
            <div className="flex items-center gap-2 text-zinc-200 font-bold">
              <Camera className="w-4 h-4 text-yellow-400" />
              <span>Условие получения куша {Math.round(bankPool * 0.9).toLocaleString()} ₸:</span>
            </div>
            <p className="text-zinc-400 text-[11px] leading-relaxed">
              Прийти в заведение к назначенному столику, встретиться и отправить совместное фото-подтверждение в поддержку приложения.
            </p>

            {!photoSent ? (
              <button
                id="send-proof-photo-btn"
                onClick={() => {
                  sound.playClick();
                  setPhotoSent(true);
                }}
                className="w-full py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-750 border border-zinc-700 text-zinc-200 font-bold text-xs flex items-center justify-center gap-2 cursor-pointer"
              >
                <Camera className="w-4 h-4 text-yellow-400" />
                <span>📸 Симулировать загрузку селфи за столиком</span>
              </button>
            ) : !prizeClaimed ? (
              <button
                id="claim-jackpot-btn"
                onClick={handleClaimJackpot}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-yellow-400 via-amber-500 to-orange-500 hover:from-yellow-300 text-black font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg shadow-amber-500/20"
              >
                <Gift className="w-4 h-4" />
                <span>Забрать куш {Math.round(bankPool * 0.9).toLocaleString()} ₸!</span>
              </button>
            ) : (
              <div className="p-3 rounded-xl bg-emerald-950/60 border border-emerald-500/60 text-emerald-300 text-center font-bold">
                🎊 Куш {Math.round(bankPool * 0.9).toLocaleString()} ₸ успешно зачислен паре!
              </div>
            )}
          </div>
        </div>
      )}

      {/* Rules Explanation */}
      <div className="bg-zinc-900/60 border border-zinc-800 rounded-2xl p-4 space-y-2 text-xs text-zinc-400">
        <h4 className="font-bold text-zinc-200 flex items-center gap-1.5">
          <ShieldCheck className="w-4 h-4 text-purple-400" />
          <span>Как работают Вечерние Раунды:</span>
        </h4>
        <ul className="list-disc list-inside space-y-1 text-[11px] leading-relaxed">
          <li>Каждый вечер комната открывается в 19:50, а розыгрыш пары стартует ровно в 20:00.</li>
          <li>Взнос 1000 ₸ идет в призовой фонд. Сервис берет 10% за бронирование столика и логистику.</li>
          <li>Победители получают уведомление и идут в партнерское кафе с бронью на имя победителей.</li>
        </ul>
      </div>
    </div>
  );
};
