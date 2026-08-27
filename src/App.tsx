import React, { useState, useEffect } from 'react';
import { AppTab, ActiveMeetup, UserProfile } from './types';
import { DEFAULT_USER_PROFILE } from './data/mockData';
import { Navbar } from './components/Navbar';
import { RouletteView } from './components/RouletteView';
import { RadarView } from './components/RadarView';
import { PartyLobbyView } from './components/PartyLobbyView';
import { EveningRoundView } from './components/EveningRoundView';
import { ActiveMeetupModal } from './components/ActiveMeetupModal';
import { SafetyModal } from './components/SafetyModal';
import { ProfileModal } from './components/ProfileModal';
import { sound } from './utils/audio';
import { Flame, ShieldCheck, MapPin, KeyRound, Clock, Coins } from 'lucide-react';

export default function App() {
  const [currentTab, setCurrentTab] = useState<AppTab>('roulette');
  const [selectedCity, setSelectedCity] = useState<string>('Караганда');
  const [isMuted, setIsMuted] = useState<boolean>(false);

  // Persistent User Profile
  const [userProfile, setUserProfile] = useState<UserProfile>(() => {
    const saved = localStorage.getItem('zhivaya_roulette_profile');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return DEFAULT_USER_PROFILE;
      }
    }
    return DEFAULT_USER_PROFILE;
  });

  // Persistent Active Meetup
  const [activeMeetup, setActiveMeetup] = useState<ActiveMeetup | null>(() => {
    const saved = localStorage.getItem('zhivaya_roulette_active_meetup');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return null;
      }
    }
    return null;
  });

  const [isSafetyOpen, setIsSafetyOpen] = useState<boolean>(false);
  const [isProfileOpen, setIsProfileOpen] = useState<boolean>(false);
  const [isMeetupModalOpen, setIsMeetupModalOpen] = useState<boolean>(false);

  // Sync to localStorage
  useEffect(() => {
    localStorage.setItem('zhivaya_roulette_profile', JSON.stringify(userProfile));
  }, [userProfile]);

  useEffect(() => {
    if (activeMeetup) {
      localStorage.setItem('zhivaya_roulette_active_meetup', JSON.stringify(activeMeetup));
    } else {
      localStorage.removeItem('zhivaya_roulette_active_meetup');
    }
  }, [activeMeetup]);

  const handleToggleSound = () => {
    const muted = sound.toggleMute();
    setIsMuted(muted);
  };

  const handleDeductToken = (): boolean => {
    if (userProfile.freeSpinsLeftToday > 0) {
      setUserProfile((prev) => ({
        ...prev,
        freeSpinsLeftToday: prev.freeSpinsLeftToday - 1,
      }));
      return true;
    }
    if (userProfile.tokens > 0) {
      setUserProfile((prev) => ({
        ...prev,
        tokens: prev.tokens - 1,
      }));
      return true;
    }
    return false;
  };

  const handleMatchCreated = (newMeetup: ActiveMeetup) => {
    setActiveMeetup(newMeetup);
    setIsMeetupModalOpen(true);
  };

  const handleUserArrive = () => {
    if (!activeMeetup) return;
    setActiveMeetup((prev) => (prev ? { ...prev, userArrived: true } : null));
  };

  const handleCompleteMission = () => {
    if (!activeMeetup) return;
    const mission = activeMeetup.mission;
    setActiveMeetup((prev) => (prev ? { ...prev, isMissionCompleted: true } : null));

    // Award badge and tokens
    setUserProfile((prev) => ({
      ...prev,
      tokens: prev.tokens + mission.bonusTokens,
      earnedBadges: prev.earnedBadges.includes(mission.badgeName)
        ? prev.earnedBadges
        : [...prev.earnedBadges, mission.badgeName],
    }));
  };

  const handleFinishMeetup = () => {
    sound.playMatchSuccess();
    setActiveMeetup(null);
    setIsMeetupModalOpen(false);
    setUserProfile((prev) => ({
      ...prev,
      completedMeetupsCount: prev.completedMeetupsCount + 1,
    }));
  };

  const handleCancelMeetup = () => {
    sound.playClick();
    setActiveMeetup(null);
    setIsMeetupModalOpen(false);
  };

  return (
    <div className="min-h-screen bg-black text-zinc-100 flex flex-col font-sans selection:bg-amber-500 selection:text-black">
      {/* Navigation Header */}
      <Navbar
        currentTab={currentTab}
        onSelectTab={setCurrentTab}
        userProfile={userProfile}
        selectedCity={selectedCity}
        onSelectCity={setSelectedCity}
        onOpenSafety={() => setIsSafetyOpen(true)}
        onOpenProfile={() => setIsProfileOpen(true)}
        isMuted={isMuted}
        onToggleSound={handleToggleSound}
      />

      {/* Main Dynamic View Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-3 sm:px-6 py-6 sm:py-8">
        {currentTab === 'roulette' && (
          <RouletteView
            userProfile={userProfile}
            selectedCity={selectedCity}
            onDeductToken={handleDeductToken}
            onMatchCreated={handleMatchCreated}
            onOpenProfile={() => setIsProfileOpen(true)}
            activeMeetup={activeMeetup}
            onOpenActiveMeetup={() => setIsMeetupModalOpen(true)}
          />
        )}

        {currentTab === 'radar' && (
          <RadarView
            userProfile={userProfile}
            selectedCity={selectedCity}
            onMatchCreated={handleMatchCreated}
            onOpenProfile={() => setIsProfileOpen(true)}
          />
        )}

        {currentTab === 'party' && (
          <PartyLobbyView
            userProfile={userProfile}
            selectedCity={selectedCity}
          />
        )}

        {currentTab === 'jackpot' && (
          <EveningRoundView
            userProfile={userProfile}
            selectedCity={selectedCity}
            onDeductToken={handleDeductToken}
          />
        )}
      </main>

      {/* Persistent Floating Bottom Bar if Meetup is Active */}
      {activeMeetup && !isMeetupModalOpen && (
        <div className="fixed bottom-4 inset-x-3 sm:inset-x-auto sm:right-6 z-40 max-w-md bg-gradient-to-r from-amber-500 to-orange-600 text-black p-3.5 rounded-2xl shadow-2xl flex items-center justify-between gap-3 animate-in slide-in-from-bottom-5">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-black text-amber-400 font-black flex items-center justify-center text-xs">
              📍
            </div>
            <div className="text-xs">
              <span className="font-extrabold uppercase tracking-wider block">
                Активная встреча с {activeMeetup.partner.name}
              </span>
              <span className="font-semibold text-black/80">
                {activeMeetup.venue.name} • Код: "{activeMeetup.secretCodeWord}"
              </span>
            </div>
          </div>
          <button
            id="floating-meetup-btn"
            onClick={() => setIsMeetupModalOpen(true)}
            className="px-3 py-1.5 bg-black text-amber-400 rounded-xl font-bold text-xs hover:bg-zinc-900 transition-colors shrink-0 cursor-pointer"
          >
            Открыть
          </button>
        </div>
      )}

      {/* Modals */}
      {activeMeetup && isMeetupModalOpen && (
        <ActiveMeetupModal
          meetup={activeMeetup}
          onClose={() => setIsMeetupModalOpen(false)}
          onUserArrive={handleUserArrive}
          onCompleteMission={handleCompleteMission}
          onFinishMeetup={handleFinishMeetup}
          onCancelMeetup={handleCancelMeetup}
        />
      )}

      <SafetyModal
        isOpen={isSafetyOpen}
        onClose={() => setIsSafetyOpen(false)}
        selectedCity={selectedCity}
      />

      <ProfileModal
        isOpen={isProfileOpen}
        onClose={() => setIsProfileOpen(false)}
        userProfile={userProfile}
        onUpdateProfile={setUserProfile}
      />

      {/* Footer */}
      <footer className="border-t border-zinc-900 py-6 px-4 text-center text-xs text-zinc-400 space-y-2 bg-zinc-950">
        <div className="flex flex-wrap items-center justify-center gap-4 text-zinc-400">
          <button onClick={() => setIsSafetyOpen(true)} className="hover:text-zinc-200 transition-colors">
            Правило "Третьего места"
          </button>
          <span>•</span>
          <button onClick={() => setIsSafetyOpen(true)} className="hover:text-zinc-200 transition-colors">
            Белый список заведений
          </button>
          <span>•</span>
          <button onClick={() => setIsProfileOpen(true)} className="hover:text-zinc-200 transition-colors">
            Магазин жетонов
          </button>
        </div>
        <p className="text-[11px] text-zinc-400">
          «ЖИВАЯ РУЛЕТКА / РЕАЛЬНОСТЬ» — Никаких чатов. Только встреча. Создано для спонтанных приключений в твоем городе.
        </p>
      </footer>
    </div>
  );
}
