import React, { useState, useEffect } from 'react';
import { GhostUser, UserProfile, ActiveMeetup, IntentCategory } from '../types';
import { MOCK_GHOSTS, VERIFIED_VENUES, SAMPLE_MISSIONS } from '../data/mockData';
import { sound } from '../utils/audio';
import confetti from 'canvas-confetti';
import {
  Compass,
  Radio,
  Eye,
  EyeOff,
  BatteryCharging,
  Sparkles,
  MapPin,
  Flame,
  Coffee,
  CheckCircle2,
  Lock,
  Zap,
  Award,
  Crown,
  Bell,
} from 'lucide-react';

interface RadarViewProps {
  userProfile: UserProfile;
  selectedCity: string;
  onMatchCreated: (meetup: ActiveMeetup) => void;
  onOpenProfile: () => void;
}

export const RadarView: React.FC<RadarViewProps> = ({
  userProfile,
  selectedCity,
  onMatchCreated,
  onOpenProfile,
}) => {
  const [isGhostModeActive, setIsGhostModeActive] = useState<boolean>(true);
  const [ghosts, setGhosts] = useState<GhostUser[]>(MOCK_GHOSTS);
  const [selectedGhost, setSelectedGhost] = useState<GhostUser | null>(MOCK_GHOSTS[0]);
  const [revealedGhostId, setRevealedGhostId] = useState<string | null>(null);
  const [isRevealingMutual, setIsRevealingMutual] = useState<boolean>(false);
  const [revealsLeft, setRevealsLeft] = useState<number>(3);
  const [radarPingTime, setRadarPingTime] = useState<string>('только что');
  const [showClairvoyantModal, setShowClairvoyantModal] = useState<boolean>(false);

  // Radar ping effect
  useEffect(() => {
    if (!isGhostModeActive) return;
    const interval = setInterval(() => {
      sound.playRadarPing();
      setRadarPingTime('только что');
    }, 12000);
    return () => clearInterval(interval);
  }, [isGhostModeActive]);

  const handleToggleGhostMode = () => {
    sound.playClick();
    const nextState = !isGhostModeActive;
    setIsGhostModeActive(nextState);
    if (nextState) {
      sound.playRadarPing();
    }
  };

  const handleRevealMutual = (ghost: GhostUser) => {
    if (revealsLeft <= 0 && !userProfile.hasClairvoyantRadar) {
      setShowClairvoyantModal(true);
      return;
    }

    sound.playClick();
    setIsRevealingMutual(true);

    setTimeout(() => {
      setIsRevealingMutual(false);
      setRevealedGhostId(ghost.id);
      setRevealsLeft((prev) => Math.max(0, prev - 1));
      sound.playMatchSuccess();
      try {
        confetti({
          particleCount: 60,
          spread: 60,
          origin: { y: 0.6 },
        });
      } catch {
        // ignore
      }
    }, 1200);
  };

  const handleStartInstantMeetup = (ghost: GhostUser) => {
    sound.playMatchSuccess();
    const cityVenues = VERIFIED_VENUES[selectedCity] || VERIFIED_VENUES['Караганда'];
    const venue = cityVenues[0];
    const randomMission = SAMPLE_MISSIONS[0];

    const newMeetup: ActiveMeetup = {
      id: 'radar-meetup-' + Date.now(),
      partner: {
        id: ghost.id,
        name: ghost.name,
        age: ghost.age,
        gender: 'F',
        city: selectedCity,
        distanceKm: ghost.distanceMeters / 1000,
        intent: ghost.intent,
        timeframe: 'instant',
        traits: ghost.traits,
        bioSnippet: `Встреча в радиусе ${ghost.distanceMeters}м через Радар Призрака.`,
        markerItem: ghost.markerItem,
        avatarUrl: ghost.avatarUrl,
        occupation: 'Спонтанный искатель',
      },
      venue: venue,
      secretCodeWord: venue.secretWord,
      userMarkerItem: userProfile.markerItem,
      partnerMarkerItem: ghost.markerItem,
      scheduledTime: 'Прямо сейчас (5 минут)',
      timerSecondsLeft: 450,
      userArrived: false,
      partnerArrived: false,
      mission: randomMission,
      isMissionCompleted: false,
      status: 'confirmed',
      createdAt: Date.now(),
    };

    onMatchCreated(newMeetup);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Top Header & Ghost Mode Toggle */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-5 sm:p-6 shadow-xl flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="space-y-1 text-center md:text-left">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-bold">
            <Radio className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
            <span>РЕЖИМ ПРИЗРАКА • РАДАР 100 МЕТРОВ</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-white">
            Спонтанные знакомства вокруг вас
          </h2>
          <p className="text-xs text-zinc-400 flex items-center justify-center md:justify-start gap-1.5">
            <BatteryCharging className="w-3.5 h-3.5 text-emerald-400" />
            <span>Энергосберегающий режим (пингует раз в 5 минут, не сажает батарею)</span>
          </p>
        </div>

        {/* Big Master Toggle Switch */}
        <div className="flex items-center gap-3 bg-zinc-950 px-4 py-2.5 rounded-2xl border border-zinc-800">
          <div className="text-right">
            <div className="text-xs font-black text-zinc-200">
              {isGhostModeActive ? 'Я В ГОРОДЕ. ИЩУ ПРИКЛЮЧЕНИЙ' : 'РЕЖИМ ПРИЗРАКА ВЫКЛЮЧЕН'}
            </div>
            <div className="text-[11px] text-zinc-400">
              {isGhostModeActive ? `GPS активен (${radarPingTime})` : 'Вас никто не видит'}
            </div>
          </div>
          <button
            id="toggle-ghost-mode-btn"
            onClick={handleToggleGhostMode}
            className={`w-14 h-8 flex items-center rounded-full p-1 transition-colors cursor-pointer ${
              isGhostModeActive ? 'bg-gradient-to-r from-cyan-500 to-blue-600' : 'bg-zinc-800'
            }`}
          >
            <div
              className={`bg-white w-6 h-6 rounded-full shadow-md transform transition-transform ${
                isGhostModeActive ? 'translate-x-6' : 'translate-x-0'
              }`}
            />
          </button>
        </div>
      </div>

      {/* Radar HUD and Nearby Cards Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: High-Tech Animated Radar Screen (7 cols) */}
        <div className="lg:col-span-7 bg-gradient-to-b from-zinc-950 to-zinc-900 border border-cyan-500/30 rounded-3xl p-5 sm:p-6 shadow-2xl relative flex flex-col items-center justify-center overflow-hidden min-h-[380px]">
          {/* Radar Scanner Grid Canvas UI */}
          <div className="relative w-72 h-72 sm:w-80 sm:h-80 rounded-full border-2 border-cyan-500/20 flex items-center justify-center bg-black/60 shadow-inner">
            {/* Concentric distance rings */}
            <div className="absolute w-56 h-56 rounded-full border border-cyan-500/20" />
            <div className="absolute w-40 h-40 rounded-full border border-cyan-500/30" />
            <div className="absolute w-24 h-24 rounded-full border border-cyan-500/40" />

            {/* Radar Crosshairs */}
            <div className="absolute inset-x-0 top-1/2 h-[1px] bg-cyan-500/20" />
            <div className="absolute inset-y-0 left-1/2 w-[1px] bg-cyan-500/20" />

            {/* Range markers */}
            <span className="absolute top-2 text-[9px] font-mono text-cyan-400/60 font-bold">100m</span>
            <span className="absolute top-10 text-[9px] font-mono text-cyan-400/60 font-bold">60m</span>
            <span className="absolute top-18 text-[9px] font-mono text-cyan-400/60 font-bold">30m</span>

            {/* Sweeping Radar Needle */}
            {isGhostModeActive && (
              <div
                className="absolute inset-0 rounded-full pointer-events-none animate-spin-radar"
                style={{
                  background:
                    'conic-gradient(from 0deg, rgba(6,182,212,0.3) 0deg, rgba(6,182,212,0) 60deg, transparent 360deg)',
                }}
              />
            )}

            {/* User Center Pulse */}
            <div className="relative z-10 w-6 h-6 rounded-full bg-cyan-400/30 border-2 border-cyan-300 flex items-center justify-center shadow-lg shadow-cyan-400/50">
              <div className="w-2.5 h-2.5 rounded-full bg-white animate-ping" />
            </div>

            {/* Ghost Blips on Radar */}
            {isGhostModeActive &&
              ghosts.map((g) => {
                // Calculate position based on distance & angle
                const radiusPct = (g.distanceMeters / 150) * 45; // 0 to 45% radius
                const rad = (g.directionDeg * Math.PI) / 180;
                const x = 50 + radiusPct * Math.cos(rad);
                const y = 50 + radiusPct * Math.sin(rad);

                const isSelected = selectedGhost?.id === g.id;

                return (
                  <button
                    key={g.id}
                    onClick={() => {
                      sound.playClick();
                      setSelectedGhost(g);
                    }}
                    style={{ left: `${x}%`, top: `${y}%` }}
                    className={`absolute z-20 transform -translate-x-1/2 -translate-y-1/2 group cursor-pointer transition-transform hover:scale-125`}
                  >
                    <div
                      className={`w-5 h-5 rounded-full flex items-center justify-center transition-all ${
                        isSelected
                          ? 'bg-amber-400 text-black ring-4 ring-amber-400/40 scale-110'
                          : 'bg-cyan-500 text-black hover:bg-white animate-pulse'
                      }`}
                    >
                      <span className="text-[9px] font-black">👻</span>
                    </div>
                    <span className="absolute left-1/2 -translate-x-1/2 top-5 px-1.5 py-0.5 bg-black/80 text-[10px] text-cyan-200 font-mono rounded whitespace-nowrap border border-cyan-500/30">
                      {g.distanceMeters}м
                    </span>
                  </button>
                );
              })}
          </div>

          {/* Bottom Radar Status */}
          <div className="mt-4 flex items-center justify-between w-full text-xs text-zinc-400 border-t border-zinc-800/80 pt-3">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              <span>Найдено рядом: <strong className="text-zinc-200">{ghosts.length} призрака</strong></span>
            </div>
            <button
              onClick={() => setShowClairvoyantModal(true)}
              className="text-cyan-400 hover:text-cyan-300 font-semibold flex items-center gap-1 cursor-pointer"
            >
              <Crown className="w-3.5 h-3.5 text-amber-400" />
              <span>Режим Ясновидящего (1 км)</span>
            </button>
          </div>
        </div>

        {/* Right: Proximity Alert & Mutual Reveal Box (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          {selectedGhost ? (
            <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-5 shadow-xl space-y-4">
              {/* Push alert header */}
              <div className="bg-gradient-to-r from-cyan-950/80 to-blue-950/80 border border-cyan-500/40 rounded-2xl p-3.5 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-black uppercase tracking-wider text-cyan-400 flex items-center gap-1">
                    <Bell className="w-3 h-3 text-cyan-300 animate-bounce" />
                    ВСПЛЫВАЮЩЕЕ ПУШ-УВЕДОМЛЕНИЕ
                  </span>
                  <span className="text-[10px] font-mono text-cyan-300 bg-cyan-900/60 px-1.5 py-0.5 rounded">
                    {selectedGhost.distanceMeters}м от вас
                  </span>
                </div>
                <h3 className="font-extrabold text-sm text-white">
                  Внимание! Ваш Призрак в {selectedGhost.distanceMeters} метрах слева!
                </h3>
                <p className="text-xs text-zinc-300">
                  Это {selectedGhost.name}, {selectedGhost.age} лет. Она ищет собеседника для кофе.
                </p>
              </div>

              {/* Traits Tags */}
              <div>
                <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider block mb-1.5">
                  Характеристики:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {selectedGhost.traits.map((t, idx) => (
                    <span
                      key={idx}
                      className="px-2.5 py-1 rounded-lg bg-zinc-950 border border-zinc-800 text-cyan-200 text-xs font-semibold"
                    >
                      ✨ {t}
                    </span>
                  ))}
                </div>
              </div>

              {/* Mutual Reveal Condition */}
              {revealedGhostId === selectedGhost.id ? (
                <div className="bg-zinc-950 border border-emerald-500/50 rounded-2xl p-4 space-y-3 animate-in zoom-in-95">
                  <div className="flex items-center gap-3">
                    <img
                      src={selectedGhost.avatarUrl}
                      alt={selectedGhost.name}
                      className="w-14 h-14 rounded-full object-cover border-2 border-emerald-400 shadow-md"
                    />
                    <div>
                      <div className="flex items-center gap-1 text-emerald-400 text-xs font-bold">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Лица открыты! Взаимный контакт</span>
                      </div>
                      <h4 className="font-extrabold text-base text-white">
                        {selectedGhost.name}, {selectedGhost.age} лет
                      </h4>
                      <p className="text-xs text-zinc-400">{selectedGhost.nearVenue}</p>
                    </div>
                  </div>

                  <div className="p-2.5 rounded-lg bg-zinc-900 text-xs border border-zinc-800 text-zinc-300">
                    ☕ <strong>План действий:</strong> Заведение в 15 шагах. Предмет-метка собеседника: <span className="text-amber-300 font-bold">{selectedGhost.markerItem}</span>.
                  </div>

                  <button
                    id="instant-meetup-btn"
                    onClick={() => handleStartInstantMeetup(selectedGhost)}
                    className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 text-black font-extrabold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg shadow-emerald-500/20"
                  >
                    <Zap className="w-4 h-4" />
                    <span>ИДТИ НА ВСТРЕЧУ ПРЯМО СЕЙЧАС (5 мин)</span>
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="bg-zinc-950 p-3.5 rounded-2xl border border-zinc-800 text-xs text-zinc-400 space-y-1">
                    <div className="flex items-center gap-1.5 font-bold text-zinc-200">
                      <Lock className="w-3.5 h-3.5 text-amber-400" />
                      <span>Принцип взаимной безопасности:</span>
                    </div>
                    <p className="text-[11px] leading-relaxed">
                      Если оба нажали «Засветиться» — вы увидите фото друг друга и адрес кафе в 20 шагах. Если один не нажал — никто не узнает, кто это был.
                    </p>
                  </div>

                  <button
                    id="reveal-mutual-btn"
                    onClick={() => handleRevealMutual(selectedGhost)}
                    disabled={isRevealingMutual}
                    className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-cyan-500 via-blue-600 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-black font-black text-sm uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg shadow-cyan-500/20"
                  >
                    <Eye className="w-4 h-4" />
                    <span>{isRevealingMutual ? 'СВЕРЯЕМ ВЗАИМНОСТЬ...' : 'ЗАСВЕТИТЬСЯ (ОТКРЫТЬ ЛИЦО)'}</span>
                  </button>

                  <div className="flex items-center justify-between text-xs text-zinc-400 px-1">
                    <span>Бесплатных засветок сегодня: <strong className="text-zinc-200">{revealsLeft}/3</strong></span>
                    <button
                      onClick={() => setShowClairvoyantModal(true)}
                      className="text-amber-400 hover:underline font-semibold"
                    >
                      Безлимит VIP
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 text-center text-zinc-400">
              Выберите точку на радаре, чтобы посмотреть карточку призрака.
            </div>
          )}
        </div>
      </div>

      {/* Clairvoyant Mode Modal / Upsell */}
      {showClairvoyantModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-cyan-500/50 rounded-2xl p-6 max-w-md w-full text-center space-y-4 shadow-2xl animate-in zoom-in-95">
            <div className="w-12 h-12 rounded-2xl bg-cyan-500/20 border border-cyan-500/40 text-cyan-300 flex items-center justify-center mx-auto text-2xl">
              🔮
            </div>
            <h3 className="text-lg font-black text-white">Режим Ясновидящего (VIP Radar)</h3>
            <p className="text-xs text-zinc-300 leading-relaxed">
              Хотите постоянно видеть всех активных искателей в радиусе 1 километра и иметь безлимитные засветки без ограничений?
            </p>
            <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-800 text-xs">
              <span className="text-amber-400 font-extrabold text-base">1 500 ₸ / месяц</span>
              <p className="text-zinc-400 text-[11px] mt-0.5">Включает приоритет на радаре и бейдж 'Ясновидящий'</p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => {
                  sound.playMatchSuccess();
                  setShowClairvoyantModal(false);
                  alert('Режим Ясновидящего активирован!');
                }}
                className="flex-1 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black font-extrabold text-xs cursor-pointer"
              >
                Активировать за 1500 ₸
              </button>
              <button
                onClick={() => setShowClairvoyantModal(false)}
                className="py-2.5 px-4 rounded-xl bg-zinc-800 text-zinc-400 hover:text-white text-xs cursor-pointer"
              >
                Позже
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
