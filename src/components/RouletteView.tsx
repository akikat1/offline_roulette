import React, { useState, useEffect } from 'react';
import { Candidate, IntentCategory, TimeframeOption, UserProfile, Venue, ActiveMeetup } from '../types';
import { SAMPLE_CANDIDATES, VERIFIED_VENUES, SAMPLE_MISSIONS } from '../data/mockData';
import { sound } from '../utils/audio';
import confetti from 'canvas-confetti';
import {
  Sparkles,
  Flame,
  Coffee,
  Heart,
  Zap,
  Clock,
  MapPin,
  CheckCircle2,
  XCircle,
  RotateCw,
  Coins,
  ShieldCheck,
  Award,
  AlertCircle,
} from 'lucide-react';

interface RouletteViewProps {
  userProfile: UserProfile;
  selectedCity: string;
  onDeductToken: () => boolean;
  onMatchCreated: (meetup: ActiveMeetup) => void;
  onOpenProfile: () => void;
  activeMeetup: ActiveMeetup | null;
  onOpenActiveMeetup: () => void;
}

export const RouletteView: React.FC<RouletteViewProps> = ({
  userProfile,
  selectedCity,
  onDeductToken,
  onMatchCreated,
  onOpenProfile,
  activeMeetup,
  onOpenActiveMeetup,
}) => {
  const [selectedIntent, setSelectedIntent] = useState<IntentCategory>('romance');
  const [selectedTimeframe, setSelectedTimeframe] = useState<TimeframeOption>('instant');
  const [isSpinning, setIsSpinning] = useState<boolean>(false);
  const [currentCandidate, setCurrentCandidate] = useState<Candidate | null>(null);
  const [spinStepIndex, setSpinStepIndex] = useState<number>(0);
  const [reelItems, setReelItems] = useState<string[]>([]);
  const [safetyChecked, setSafetyChecked] = useState<boolean>(true);
  const [notificationMsg, setNotificationMsg] = useState<string | null>(null);

  // Available candidates filtered by intent and city (or fallback)
  const getFilteredPool = () => {
    const matched = SAMPLE_CANDIDATES.filter(
      (c) => c.intent === selectedIntent
    );
    return matched.length > 0 ? matched : SAMPLE_CANDIDATES;
  };

  const handleSpin = () => {
    if (activeMeetup) {
      setNotificationMsg('У вас уже есть активная встреча! Завершите её или откройте в окне.');
      return;
    }

    // Check token payment
    const canSpin = onDeductToken();
    if (!canSpin) {
      setNotificationMsg('Закончились жетоны! Пополните баланс (1 бесплатный спин в день).');
      return;
    }

    sound.playClick();
    setIsSpinning(true);
    setCurrentCandidate(null);
    setNotificationMsg(null);

    const pool = getFilteredPool();
    const candidateNames = pool.map((c) => `${c.name} (${c.age}) • ${c.traits[0]}`);
    setReelItems(candidateNames);

    // Audio & Reel ticker animation
    let ticks = 0;
    const maxTicks = 16;
    const interval = setInterval(() => {
      ticks++;
      sound.playSpinTick(350 + ticks * 25);
      setSpinStepIndex((prev) => (prev + 1) % candidateNames.length);

      if (ticks >= maxTicks) {
        clearInterval(interval);
        // Pick winner from pool
        const randomIndex = Math.floor(Math.random() * pool.length);
        const winner = pool[randomIndex];
        setCurrentCandidate(winner);
        setIsSpinning(false);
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
      }
    }, 90);
  };

  const handleAcceptCandidate = () => {
    if (!currentCandidate) return;
    if (!safetyChecked) {
      alert('Пожалуйста, подтвердите согласие с правилами безопасности в людных местах.');
      return;
    }

    sound.playMatchSuccess();

    // Pick verified venue in selected city or fallback
    const cityVenues = VERIFIED_VENUES[selectedCity] || VERIFIED_VENUES['Караганда'];
    const venue = cityVenues[Math.floor(Math.random() * cityVenues.length)];
    const randomMission = SAMPLE_MISSIONS[Math.floor(Math.random() * SAMPLE_MISSIONS.length)];

    const newMeetup: ActiveMeetup = {
      id: 'meetup-' + Date.now(),
      partner: currentCandidate,
      venue: venue,
      secretCodeWord: venue.secretWord,
      userMarkerItem: userProfile.markerItem,
      partnerMarkerItem: currentCandidate.markerItem,
      scheduledTime: selectedTimeframe === 'instant' ? 'Через 15 минут' : selectedTimeframe === 'one_hour' ? 'Через 1 час' : 'Сегодня в 20:00',
      timerSecondsLeft: selectedTimeframe === 'instant' ? 900 : 3600,
      userArrived: false,
      partnerArrived: false,
      mission: randomMission,
      isMissionCompleted: false,
      status: 'confirmed',
      createdAt: Date.now(),
    };

    onMatchCreated(newMeetup);
    setCurrentCandidate(null);
  };

  const handleSkipCandidate = () => {
    sound.playClick();
    setCurrentCandidate(null);
    handleSpin();
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Active Meetup Bar Alert if in progress */}
      {activeMeetup && (
        <div className="bg-gradient-to-r from-amber-500/20 to-orange-500/20 border border-amber-500/50 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-lg">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-amber-500 text-black flex items-center justify-center font-black animate-pulse">
              📍
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold bg-amber-500/30 text-amber-300 px-2 py-0.5 rounded">
                  АКТИВНАЯ ВСТРЕЧА
                </span>
                <span className="text-xs text-zinc-400">{activeMeetup.venue.name}</span>
              </div>
              <p className="text-sm font-bold text-white mt-0.5">
                Собеседник: {activeMeetup.partner.name} ({activeMeetup.partner.age}) • Код: "{activeMeetup.secretCodeWord}"
              </p>
            </div>
          </div>
          <button
            id="open-active-meetup-btn"
            onClick={onOpenActiveMeetup}
            className="w-full sm:w-auto px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-extrabold text-xs transition-all shadow-md cursor-pointer"
          >
            Открыть карточку встречи →
          </button>
        </div>
      )}

      {/* Hero Title & Philosophy */}
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-2 bg-gradient-to-r from-amber-500/10 to-orange-500/10 border border-amber-500/30 rounded-full px-3.5 py-1 text-xs font-bold text-amber-300">
          <Flame className="w-3.5 h-3.5 text-amber-400" />
          <span>ИГРОВОЙ АВТОМАТ ПО ПОИСКУ ПРИКЛЮЧЕНИЙ</span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-black text-white tracking-tight">
          ЖИВАЯ РУЛЕТКА
        </h1>
        <p className="text-xs sm:text-sm text-zinc-400 max-w-lg mx-auto leading-relaxed">
          Знакомство с самыми безумными, интересными и неожиданными людьми твоего города. Никаких чатов — только реальная встреча.
        </p>
      </div>

      {/* Filter 1: "Без дураков" - 3 Clear Intention Tabs */}
      <div className="bg-zinc-900/90 border border-zinc-800 rounded-2xl p-4 sm:p-5 space-y-4 shadow-xl">
        <div>
          <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider block mb-2">
            1. Выберите честную цель (Фильтр без обмана):
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {/* Tab 1: Chat */}
            <button
              id="intent-chat-btn"
              onClick={() => {
                sound.playClick();
                setSelectedIntent('chat');
              }}
              className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                selectedIntent === 'chat'
                  ? 'bg-blue-950/60 border-blue-500 text-white shadow-md shadow-blue-500/20 ring-1 ring-blue-500'
                  : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:border-zinc-700'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-lg">🍻</span>
                {selectedIntent === 'chat' && <CheckCircle2 className="w-4 h-4 text-blue-400" />}
              </div>
              <div className="font-extrabold text-sm text-zinc-100">ПОБОЛТАТЬ</div>
              <div className="text-[11px] text-zinc-400 mt-0.5">Для друзей, кофе и собеседников</div>
            </button>

            {/* Tab 2: Romance */}
            <button
              id="intent-romance-btn"
              onClick={() => {
                sound.playClick();
                setSelectedIntent('romance');
              }}
              className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                selectedIntent === 'romance'
                  ? 'bg-rose-950/60 border-rose-500 text-white shadow-md shadow-rose-500/20 ring-1 ring-rose-500'
                  : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:border-zinc-700'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-lg">❤️</span>
                {selectedIntent === 'romance' && <CheckCircle2 className="w-4 h-4 text-rose-400" />}
              </div>
              <div className="font-extrabold text-sm text-zinc-100">РОМАНТИКА</div>
              <div className="text-[11px] text-zinc-400 mt-0.5">Для свиданий и взаимных искр</div>
            </button>

            {/* Tab 3: Casual */}
            <button
              id="intent-casual-btn"
              onClick={() => {
                sound.playClick();
                setSelectedIntent('casual');
              }}
              className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                selectedIntent === 'casual'
                  ? 'bg-orange-950/60 border-orange-500 text-white shadow-md shadow-orange-500/20 ring-1 ring-orange-500'
                  : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:border-zinc-700'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-lg">🔥</span>
                {selectedIntent === 'casual' && <CheckCircle2 className="w-4 h-4 text-orange-400" />}
              </div>
              <div className="font-extrabold text-sm text-zinc-100">БЕЗ ОБЯЗАТЕЛЬСТВ</div>
              <div className="text-[11px] text-zinc-400 mt-0.5">Честная метка для искренних желаний</div>
            </button>
          </div>
        </div>

        {/* Filter 2: Timeframe & "Режим Экстрим" */}
        <div>
          <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider block mb-2">
            2. Когда встретиться:
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <button
              id="time-instant-btn"
              onClick={() => {
                sound.playClick();
                setSelectedTimeframe('instant');
              }}
              className={`p-2.5 rounded-xl border flex items-center justify-between text-xs font-bold transition-all cursor-pointer ${
                selectedTimeframe === 'instant'
                  ? 'bg-gradient-to-r from-red-950/80 to-amber-950/80 border-amber-500 text-amber-300 ring-1 ring-amber-500'
                  : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:border-zinc-700'
              }`}
            >
              <div className="flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                <span>РЕЖИМ ЭКСТРИМ</span>
              </div>
              <span className="text-[10px] bg-red-500/20 text-red-300 px-1.5 py-0.5 rounded font-mono">
                Прямо сейчас (500м)
              </span>
            </button>

            <button
              id="time-1hour-btn"
              onClick={() => {
                sound.playClick();
                setSelectedTimeframe('one_hour');
              }}
              className={`p-2.5 rounded-xl border flex items-center justify-between text-xs font-bold transition-all cursor-pointer ${
                selectedTimeframe === 'one_hour'
                  ? 'bg-zinc-800 border-amber-500 text-white ring-1 ring-amber-500'
                  : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:border-zinc-700'
              }`}
            >
              <div className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-zinc-300" />
                <span>ЧЕРЕЗ 1 ЧАС</span>
              </div>
              <span className="text-[10px] text-zinc-400">Успеешь собраться</span>
            </button>

            <button
              id="time-today20-btn"
              onClick={() => {
                sound.playClick();
                setSelectedTimeframe('today_20');
              }}
              className={`p-2.5 rounded-xl border flex items-center justify-between text-xs font-bold transition-all cursor-pointer ${
                selectedTimeframe === 'today_20'
                  ? 'bg-zinc-800 border-amber-500 text-white ring-1 ring-amber-500'
                  : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:border-zinc-700'
              }`}
            >
              <div className="flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-yellow-400" />
                <span>СЕГОДНЯ В 20:00</span>
              </div>
              <span className="text-[10px] text-zinc-400">Вечерний слот</span>
            </button>
          </div>
        </div>
      </div>

      {/* Notification if any */}
      {notificationMsg && (
        <div className="bg-amber-950/60 border border-amber-500/40 rounded-xl p-3 text-xs text-amber-200 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
          <span>{notificationMsg}</span>
        </div>
      )}

      {/* The Big Spin Section / Slot Cylinder */}
      {!currentCandidate && (
        <div className="bg-gradient-to-b from-zinc-900 to-zinc-950 border-2 border-amber-500/30 rounded-3xl p-6 sm:p-10 text-center shadow-2xl relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-amber-500/10 via-transparent to-transparent pointer-events-none" />

          {/* Dynamic Spinning Reel Display */}
          <div className="max-w-md mx-auto mb-6">
            <div className="bg-black/80 border-2 border-zinc-700 rounded-2xl p-4 shadow-inner">
              <div className="text-[11px] uppercase tracking-widest text-zinc-450 font-mono mb-1">
                {isSpinning ? 'ИДЕТ ПОИСК АКТИВНЫХ АНКЕТ В РАДИУСЕ 3 КМ...' : 'ГОТОВ К ЗАПУСКУ'}
              </div>
              <div className="h-12 flex items-center justify-center overflow-hidden">
                {isSpinning ? (
                  <div className="text-base sm:text-lg font-black text-amber-400 animate-pulse font-mono truncate">
                    🎰 {reelItems[spinStepIndex] || 'Поиск подходящего кандидата...'}
                  </div>
                ) : (
                  <div className="text-sm sm:text-base font-bold text-zinc-300">
                    Нажмите «КРУТИТЬ», чтобы система нашла человека рядом
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Main Action Trigger */}
          <div className="space-y-3">
            <button
              id="spin-roulette-btn"
              onClick={handleSpin}
              disabled={isSpinning}
              className="w-full max-w-md mx-auto py-5 px-8 rounded-2xl bg-gradient-to-r from-amber-400 via-orange-500 to-red-600 hover:from-amber-300 hover:via-orange-400 hover:to-red-500 text-black font-black text-lg sm:text-xl tracking-wider uppercase transition-all transform hover:scale-[1.02] active:scale-[0.98] shadow-2xl shadow-orange-500/30 flex items-center justify-center gap-3 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <RotateCw className={`w-6 h-6 ${isSpinning ? 'animate-spin' : ''}`} />
              <span>{isSpinning ? 'ИЩЕМ ПРИКЛЮЧЕНИЕ...' : 'КРУТИТЬ РУЛЕТКУ 🎰'}</span>
            </button>

            <div className="flex items-center justify-center gap-4 text-xs text-zinc-400">
              <span>🎟️ Бесплатно 1 раз в день ({userProfile.freeSpinsLeftToday} спин остался)</span>
              <span>•</span>
              <button
                onClick={onOpenProfile}
                className="text-amber-400 hover:underline font-semibold flex items-center gap-1 cursor-pointer"
              >
                <Coins className="w-3 h-3" />
                <span>Баланс: {userProfile.tokens} жетонов</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Candidate Card (Revealed after Spin) - NO FULL PHOTO, 3 TRAITS + TIME */}
      {currentCandidate && (
        <div className="bg-gradient-to-b from-zinc-900 to-zinc-950 border-2 border-amber-500 rounded-3xl p-5 sm:p-8 shadow-2xl animate-in zoom-in-95 duration-300 space-y-6">
          {/* Match Alert Top Bar */}
          <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
            <div className="flex items-center gap-2">
              <span className="bg-amber-500 text-black text-xs font-black px-2.5 py-1 rounded-full animate-bounce">
                🎉 НАЙДЕНО СОВПАДЕНИЕ!
              </span>
              <span className="text-xs text-zinc-400 font-mono">
                📍 {currentCandidate.city} (~{currentCandidate.distanceKm} км от вас)
              </span>
            </div>
            <div className="text-xs font-bold text-amber-300 bg-amber-500/10 px-2.5 py-1 rounded-lg border border-amber-500/30">
              {selectedTimeframe === 'instant' ? '⚡ Встреча прямо сейчас' : '⏳ Встреча через 1 час'}
            </div>
          </div>

          {/* Core Info: Name, Age & The 3 Characteristics */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
            {/* Silhouette Mystery Avatar */}
            <div className="sm:col-span-1 flex flex-col items-center justify-center p-4 bg-zinc-950 rounded-2xl border border-zinc-800 text-center">
              <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-zinc-800 to-zinc-700 border-2 border-amber-500/60 flex items-center justify-center relative overflow-hidden mb-2">
                <img
                  src={currentCandidate.avatarUrl}
                  alt="Mystery avatar"
                  className="w-full h-full object-cover blur-md opacity-40"
                />
                <span className="absolute font-black text-3xl text-amber-400">?</span>
              </div>
              <h3 className="font-extrabold text-base text-white">
                {currentCandidate.name}, {currentCandidate.age} лет
              </h3>
              <p className="text-xs text-zinc-400 mt-0.5">{currentCandidate.occupation}</p>
            </div>

            {/* 3 Prominent Traits & Bio */}
            <div className="sm:col-span-2 space-y-3">
              <div>
                <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider block mb-1.5">
                  ТРИ ХАРАКТЕРИСТИКИ КАНДИДАТА:
                </span>
                <div className="flex flex-wrap gap-2">
                  {currentCandidate.traits.map((trait, idx) => (
                    <span
                      key={idx}
                      className="px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/40 text-amber-200 text-xs font-bold flex items-center gap-1.5"
                    >
                      <Sparkles className="w-3 h-3 text-amber-400" />
                      {trait}
                    </span>
                  ))}
                </div>
              </div>

              <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-850">
                <span className="text-[10px] uppercase font-bold text-zinc-500 block mb-1">Слова кандидата:</span>
                <p className="text-xs text-zinc-300 italic">"{currentCandidate.bioSnippet}"</p>
              </div>

              <div className="flex items-center justify-between text-xs text-zinc-400 bg-zinc-900/60 px-3 py-2 rounded-lg border border-zinc-800">
                <span>Метка в рулетке:</span>
                <span className="font-bold text-zinc-200">
                  {currentCandidate.intent === 'chat' ? '🍻 ПОБОЛТАТЬ' : currentCandidate.intent === 'romance' ? '❤️ РОМАНТИКА' : '🔥 БЕЗ ОБЯЗАТЕЛЬСТВ'}
                </span>
              </div>
            </div>
          </div>

          {/* Safety Checkbox */}
          <div className="bg-emerald-950/30 border border-emerald-500/30 rounded-xl p-3 flex items-start gap-2 text-xs">
            <input
              type="checkbox"
              id="safety-agree-check"
              checked={safetyChecked}
              onChange={(e) => setSafetyChecked(e.target.checked)}
              className="mt-0.5 rounded text-amber-500 focus:ring-amber-400 bg-zinc-900 border-zinc-700 cursor-pointer"
            />
            <label htmlFor="safety-agree-check" className="text-zinc-300 cursor-pointer">
              <strong className="text-emerald-300">Гарантия безопасности:</strong> Я согласен встретиться в людном заведении из белого списка сайта (с камерами и персоналом) и иметь при себе предмет-метку на столе.
            </label>
          </div>

          {/* Two Decisive Buttons: "ИДУ!" vs "ПРОПУСТИТЬ" */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <button
              id="accept-candidate-btn"
              onClick={handleAcceptCandidate}
              className="py-4 px-6 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-black font-black text-base uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-lg shadow-emerald-500/20 transform hover:scale-[1.02] cursor-pointer"
            >
              <CheckCircle2 className="w-5 h-5" />
              <span>🔥 ИДУ! (Согласен на встречу)</span>
            </button>

            <button
              id="skip-candidate-btn"
              onClick={handleSkipCandidate}
              className="py-4 px-6 rounded-2xl bg-zinc-800 hover:bg-zinc-750 text-zinc-300 hover:text-white font-bold text-sm flex items-center justify-center gap-2 transition-all border border-zinc-700 cursor-pointer"
            >
              <RotateCw className="w-4 h-4 text-zinc-400" />
              <span>ПРОПУСТИТЬ (Крутить дальше)</span>
            </button>
          </div>
        </div>
      )}

      {/* Safety & Logistics Quick Explanation */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-zinc-400">
        <div className="bg-zinc-900/60 border border-zinc-800 rounded-xl p-3 space-y-1">
          <div className="font-bold text-zinc-200 flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>Без номеров и слежки</span>
          </div>
          <p className="text-zinc-400 text-[11px]">
            Вы не даете свой телефон никому. Координация идет через столик и кодовое слово.
          </p>
        </div>

        <div className="bg-zinc-900/60 border border-zinc-800 rounded-xl p-3 space-y-1">
          <div className="font-bold text-zinc-200 flex items-center gap-1.5">
            <Coffee className="w-3.5 h-3.5 text-amber-400" />
            <span>Предмет-метка</span>
          </div>
          <p className="text-zinc-400 text-[11px]">
            Тот, кто пришел первым, кладет свой предмет на стол (шарф, книга). Никаких неловких взглядов.
          </p>
        </div>

        <div className="bg-zinc-900/60 border border-zinc-800 rounded-xl p-3 space-y-1">
          <div className="font-bold text-zinc-200 flex items-center gap-1.5">
            <Award className="w-3.5 h-3.5 text-orange-400" />
            <span>Миссии-айсбрейкеры</span>
          </div>
          <p className="text-zinc-400 text-[11px]">
            Система выдаст веселый квест при встрече, чтобы вы сразу начали говорить о главном.
          </p>
        </div>
      </div>
    </div>
  );
};
