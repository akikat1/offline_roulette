import React from 'react';
import { AppTab, UserProfile } from '../types';
import { CITIES } from '../data/mockData';
import { sound } from '../utils/audio';
import { Compass, Sparkles, Users, Trophy, ShieldCheck, User, Coins, Volume2, VolumeX, Flame } from 'lucide-react';

interface NavbarProps {
  currentTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  userProfile: UserProfile;
  selectedCity: string;
  onSelectCity: (city: string) => void;
  onOpenSafety: () => void;
  onOpenProfile: () => void;
  isMuted: boolean;
  onToggleSound: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentTab,
  onSelectTab,
  userProfile,
  selectedCity,
  onSelectCity,
  onOpenSafety,
  onOpenProfile,
  isMuted,
  onToggleSound,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-zinc-950/90 backdrop-blur-md border-b border-zinc-800 text-zinc-100">
      {/* Top Banner Notice */}
      <div className="bg-gradient-to-r from-amber-500/20 via-orange-500/20 to-red-500/20 border-b border-amber-500/30 px-3 py-1 text-center text-xs text-amber-200 font-medium flex items-center justify-center gap-2">
        <Flame className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
        <span>НИКАКИХ ЧАТОВ. ТОЛЬКО ЖИВАЯ ВСТРЕЧА. ВЫБРАЛ — ПРИШЕЛ.</span>
        <span className="hidden sm:inline text-amber-400/80">• Встречи только в людных заведениях</span>
      </div>

      <div className="max-w-6xl mx-auto px-3 sm:px-6 py-2.5 flex items-center justify-between gap-2">
        {/* Brand & City */}
        <div className="flex items-center gap-3">
          <button
            id="brand-logo-btn"
            onClick={() => {
              sound.playClick();
              onSelectTab('roulette');
            }}
            className="text-left group cursor-pointer"
          >
            <div className="flex items-center gap-1.5">
              <span className="bg-gradient-to-br from-amber-400 via-orange-500 to-red-600 text-black font-black text-xs px-1.5 py-0.5 rounded shadow-sm">
                LIVE
              </span>
              <span className="font-extrabold text-base sm:text-lg tracking-tight text-white group-hover:text-amber-400 transition-colors">
                РЕАЛЬНОСТЬ
              </span>
            </div>
            <p className="text-[10px] text-zinc-400 hidden sm:block font-mono">
              Живая Рулетка Приключений
            </p>
          </button>

          {/* City Selector */}
          <div className="relative">
            <select
              id="city-selector-dropdown"
              value={selectedCity}
              onChange={(e) => {
                sound.playClick();
                onSelectCity(e.target.value);
              }}
              className="bg-zinc-900 border border-zinc-750 text-xs font-semibold text-zinc-200 rounded-lg px-2 py-1 pr-6 focus:outline-none focus:border-amber-500 cursor-pointer appearance-none"
            >
              {CITIES.map((city) => (
                <option key={city} value={city}>
                  📍 {city}
                </option>
              ))}
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-1.5 text-zinc-400 text-[10px]">
              ▼
            </div>
          </div>
        </div>

        {/* Action Controls & Profile */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Sound Toggle */}
          <button
            id="sound-toggle-btn"
            onClick={onToggleSound}
            title={isMuted ? 'Включить звук' : 'Выключить звук'}
            className="p-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-zinc-200 transition-colors"
          >
            {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4 text-amber-400" />}
          </button>

          {/* Safety Rules Button */}
          <button
            id="safety-rules-btn"
            onClick={() => {
              sound.playClick();
              onOpenSafety();
            }}
            className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-zinc-900 border border-zinc-800 text-xs text-zinc-300 hover:border-emerald-500/50 hover:text-emerald-300 transition-colors"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>Безопасность</span>
          </button>

          {/* Token Wallet Chip */}
          <button
            id="token-wallet-btn"
            onClick={() => {
              sound.playClick();
              onOpenProfile();
            }}
            className="flex items-center gap-1.5 bg-gradient-to-r from-amber-500/10 to-yellow-500/10 border border-amber-500/40 text-amber-300 px-2.5 py-1 rounded-full text-xs font-bold hover:border-amber-400 transition-colors"
          >
            <Coins className="w-3.5 h-3.5 text-amber-400 fill-amber-400/20 animate-spin-slow" />
            <span>{userProfile.tokens} Жетонов</span>
          </button>

          {/* User Profile Button */}
          <button
            id="user-profile-btn"
            onClick={() => {
              sound.playClick();
              onOpenProfile();
            }}
            className="flex items-center gap-1.5 bg-zinc-900 border border-zinc-800 hover:border-zinc-700 text-zinc-200 px-2.5 py-1 rounded-lg text-xs font-medium transition-colors"
          >
            <div className="w-5 h-5 rounded-full bg-gradient-to-tr from-amber-500 to-orange-500 flex items-center justify-center text-[10px] font-bold text-black">
              {userProfile.name[0] || 'Я'}
            </div>
            <span className="hidden sm:inline max-w-[80px] truncate">{userProfile.name}</span>
          </button>
        </div>
      </div>

      {/* Main Mode Navigation Bar */}
      <div className="border-t border-zinc-850 bg-zinc-950 px-2 sm:px-4">
        <nav className="max-w-6xl mx-auto flex items-center justify-between sm:justify-center gap-1 sm:gap-3 py-1.5 overflow-x-auto">
          <button
            id="nav-roulette-tab"
            onClick={() => {
              sound.playClick();
              onSelectTab('roulette');
            }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
              currentTab === 'roulette'
                ? 'bg-gradient-to-r from-amber-500 to-orange-600 text-black shadow-md shadow-orange-500/20'
                : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>РУЛЕТКА 🎰</span>
          </button>

          <button
            id="nav-radar-tab"
            onClick={() => {
              sound.playClick();
              onSelectTab('radar');
            }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
              currentTab === 'radar'
                ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-black shadow-md shadow-cyan-500/20'
                : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900'
            }`}
          >
            <Compass className="w-3.5 h-3.5 animate-spin-slow" />
            <span>РАДАР 100М 🎯</span>
          </button>

          <button
            id="nav-party-tab"
            onClick={() => {
              sound.playClick();
              onSelectTab('party');
            }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
              currentTab === 'party'
                ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-black shadow-md shadow-emerald-500/20'
                : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>ПАТИ & КС2 👥</span>
          </button>

          <button
            id="nav-jackpot-tab"
            onClick={() => {
              sound.playClick();
              onSelectTab('jackpot');
            }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
              currentTab === 'jackpot'
                ? 'bg-gradient-to-r from-purple-500 to-pink-600 text-white shadow-md shadow-purple-500/20'
                : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900'
            }`}
          >
            <Trophy className="w-3.5 h-3.5 text-yellow-300" />
            <span>ВЕЧЕРНИЙ КУШ 🏆</span>
          </button>
        </nav>
      </div>
    </header>
  );
};
