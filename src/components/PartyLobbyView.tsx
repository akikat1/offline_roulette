import React, { useState } from 'react';
import { PartyLobby, UserProfile } from '../types';
import { INITIAL_PARTIES } from '../data/mockData';
import { CreatePartyModal } from './CreatePartyModal';
import { sound } from '../utils/audio';
import confetti from 'canvas-confetti';
import {
  Users,
  Gamepad2,
  Bike,
  Dices,
  Wine,
  Sparkles,
  MapPin,
  Clock,
  Coins,
  CheckCircle2,
  PlusCircle,
  ShieldCheck,
  Flame,
  Check,
} from 'lucide-react';

interface PartyLobbyViewProps {
  userProfile: UserProfile;
  selectedCity: string;
}

export const PartyLobbyView: React.FC<PartyLobbyViewProps> = ({ userProfile, selectedCity }) => {
  const [parties, setParties] = useState<PartyLobby[]>(INITIAL_PARTIES);
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState<boolean>(false);
  const [assembledParty, setAssembledParty] = useState<PartyLobby | null>(null);

  const filteredParties = parties.filter((p) => {
    if (activeCategory === 'all') return true;
    return p.category === activeCategory;
  });

  const handleJoinParty = (party: PartyLobby) => {
    sound.playClick();
    const isAlreadyJoined = party.joinedUserIds.includes('user-me');

    let updated: PartyLobby;
    if (isAlreadyJoined) {
      // Leave
      updated = {
        ...party,
        currentParticipants: party.currentParticipants - 1,
        joinedUserIds: party.joinedUserIds.filter((id) => id !== 'user-me'),
        isFull: false,
      };
    } else {
      // Join
      const newCount = party.currentParticipants + 1;
      const willBeFull = newCount >= party.maxParticipants;
      updated = {
        ...party,
        currentParticipants: newCount,
        joinedUserIds: [...party.joinedUserIds, 'user-me'],
        isFull: willBeFull,
      };

      if (willBeFull) {
        sound.playMatchSuccess();
        try {
          confetti({
            particleCount: 70,
            spread: 70,
            origin: { y: 0.6 },
          });
        } catch {
          // ignore
        }
        setAssembledParty(updated);
      }
    }

    setParties((prev) => prev.map((p) => (p.id === party.id ? updated : p)));
  };

  const handleCreateParty = (newLobby: PartyLobby) => {
    setParties([newLobby, ...parties]);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Top Banner & Philosophy */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-5 sm:p-6 shadow-xl flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="space-y-1 text-center md:text-left">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-bold">
            <Users className="w-3.5 h-3.5 text-emerald-400" />
            <span>СОБЕРИ ПАТИ • ГРУППОВЫЕ ТУСОВКИ</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-white">
            Игры, спорт и тусовки без неловких свиданий
          </h2>
          <p className="text-xs text-zinc-400 max-w-lg">
            Когда вас 4–5 человек — 0% стресса и 100% кайфа. Найдите компанию для CS2, покатушек на великах с гитарой или настолок прямо сегодня!
          </p>
        </div>

        <button
          id="create-party-btn"
          onClick={() => {
            sound.playClick();
            setIsCreateModalOpen(true);
          }}
          className="w-full md:w-auto px-5 py-3 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 text-black font-extrabold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-lg shadow-emerald-500/20 cursor-pointer shrink-0"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Создать свою Пати</span>
        </button>
      </div>

      {/* Category Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        <button
          onClick={() => {
            sound.playClick();
            setActiveCategory('all');
          }}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
            activeCategory === 'all'
              ? 'bg-emerald-500 text-black shadow-md shadow-emerald-500/20'
              : 'bg-zinc-900 text-zinc-400 hover:text-white border border-zinc-800'
          }`}
        >
          Все события ({parties.length})
        </button>

        <button
          onClick={() => {
            sound.playClick();
            setActiveCategory('gaming');
          }}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
            activeCategory === 'gaming'
              ? 'bg-emerald-500 text-black shadow-md shadow-emerald-500/20'
              : 'bg-zinc-900 text-zinc-400 hover:text-white border border-zinc-800'
          }`}
        >
          <Gamepad2 className="w-3.5 h-3.5" />
          <span>CS2 & Киберспорт</span>
        </button>

        <button
          onClick={() => {
            sound.playClick();
            setActiveCategory('outdoors');
          }}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
            activeCategory === 'outdoors'
              ? 'bg-emerald-500 text-black shadow-md shadow-emerald-500/20'
              : 'bg-zinc-900 text-zinc-400 hover:text-white border border-zinc-800'
          }`}
        >
          <Bike className="w-3.5 h-3.5" />
          <span>Велики & Прогулки</span>
        </button>

        <button
          onClick={() => {
            sound.playClick();
            setActiveCategory('boardgames');
          }}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
            activeCategory === 'boardgames'
              ? 'bg-emerald-500 text-black shadow-md shadow-emerald-500/20'
              : 'bg-zinc-900 text-zinc-400 hover:text-white border border-zinc-800'
          }`}
        >
          <Dices className="w-3.5 h-3.5" />
          <span>Мафия & Настолки</span>
        </button>

        <button
          onClick={() => {
            sound.playClick();
            setActiveCategory('bar_poker');
          }}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
            activeCategory === 'bar_poker'
              ? 'bg-emerald-500 text-black shadow-md shadow-emerald-500/20'
              : 'bg-zinc-900 text-zinc-400 hover:text-white border border-zinc-800'
          }`}
        >
          <Wine className="w-3.5 h-3.5" />
          <span>Покер & Бар</span>
        </button>
      </div>

      {/* Lobbies List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredParties.map((party) => {
          const isJoined = party.joinedUserIds.includes('user-me');
          const slotsLeft = party.maxParticipants - party.currentParticipants;

          return (
            <div
              key={party.id}
              className={`bg-zinc-900 border rounded-3xl p-5 shadow-xl flex flex-col justify-between space-y-4 transition-all ${
                party.isFull
                  ? 'border-emerald-500/60 bg-gradient-to-b from-zinc-900 to-emerald-950/20'
                  : 'border-zinc-800 hover:border-zinc-700'
              }`}
            >
              <div className="space-y-3">
                {/* Header Badge */}
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full bg-zinc-950 border border-zinc-800 text-zinc-300">
                    📍 {party.city} (~{party.distanceKm} км)
                  </span>
                  <span
                    className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                      party.isFull
                        ? 'bg-emerald-500 text-black'
                        : 'bg-amber-500/20 border border-amber-500/40 text-amber-300'
                    }`}
                  >
                    {party.isFull ? '🔥 СОБРАНА' : `Осталось мест: ${slotsLeft}`}
                  </span>
                </div>

                {/* Title & Description */}
                <div>
                  <h3 className="font-extrabold text-base text-white">{party.title}</h3>
                  <p className="text-xs text-zinc-400 mt-1 leading-relaxed">{party.description}</p>
                </div>

                {/* Logistics Info */}
                <div className="bg-zinc-950 rounded-2xl p-3 border border-zinc-850 space-y-2 text-xs">
                  <div className="flex items-center justify-between text-zinc-300">
                    <span className="flex items-center gap-1 text-zinc-400">
                      <Clock className="w-3.5 h-3.5 text-amber-400" />
                      Время сбора:
                    </span>
                    <span className="font-bold text-zinc-100">{party.meetTime}</span>
                  </div>

                  <div className="flex items-center justify-between text-zinc-300">
                    <span className="flex items-center gap-1 text-zinc-400">
                      <MapPin className="w-3.5 h-3.5 text-emerald-400" />
                      Локация:
                    </span>
                    <span className="font-semibold text-zinc-200">{party.locationName}</span>
                  </div>

                  <div className="flex items-center justify-between text-zinc-300">
                    <span className="flex items-center gap-1 text-zinc-400">
                      <Coins className="w-3.5 h-3.5 text-yellow-400" />
                      Сбор с носа:
                    </span>
                    <span className="font-bold text-amber-300">
                      {party.costPerPersonKZT > 0 ? `${party.costPerPersonKZT} ₸` : 'Бесплатно'}
                    </span>
                  </div>
                </div>

                {/* Organizer Marker */}
                <div className="text-[11px] text-zinc-400 flex items-center gap-1.5 px-1">
                  <span>Организатор:</span>
                  <strong className="text-zinc-200">{party.organizerName}</strong>
                  <span className="text-zinc-500">({party.organizerLook})</span>
                </div>
              </div>

              {/* Progress Bar & Join Button */}
              <div className="space-y-2 pt-2 border-t border-zinc-800">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-zinc-400">
                    Участники: <strong className="text-zinc-200">{party.currentParticipants} из {party.maxParticipants}</strong>
                  </span>
                  <span className="text-[11px] text-zinc-500 font-mono">
                    {Math.round((party.currentParticipants / party.maxParticipants) * 100)}%
                  </span>
                </div>

                <div className="w-full bg-zinc-950 h-2 rounded-full overflow-hidden border border-zinc-800">
                  <div
                    className="bg-gradient-to-r from-emerald-500 to-teal-400 h-full rounded-full transition-all duration-300"
                    style={{ width: `${(party.currentParticipants / party.maxParticipants) * 100}%` }}
                  />
                </div>

                <button
                  id={`join-party-btn-${party.id}`}
                  onClick={() => handleJoinParty(party)}
                  className={`w-full py-2.5 rounded-xl font-extrabold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer ${
                    isJoined
                      ? 'bg-zinc-800 hover:bg-rose-950 text-rose-300 border border-zinc-700'
                      : party.isFull
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 cursor-default'
                      : 'bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 text-black shadow-md shadow-emerald-500/20'
                  }`}
                >
                  {isJoined ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Вы в пати (Нажмите, чтобы выйти)</span>
                    </>
                  ) : party.isFull ? (
                    <span>Пати полностью укомплектована</span>
                  ) : (
                    <>
                      <Users className="w-4 h-4" />
                      <span>Я с вами! (Вступить в Пати)</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal / Notification when Party is Assembled */}
      {assembledParty && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-zinc-900 border-2 border-emerald-500 rounded-3xl p-6 max-w-md w-full text-center space-y-4 shadow-2xl animate-in zoom-in-95">
            <div className="w-14 h-14 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center mx-auto text-3xl animate-bounce">
              🎉
            </div>
            <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400 bg-emerald-950 px-2 py-0.5 rounded-full border border-emerald-500/30">
              СИСТЕМНОЕ УВЕДОМЛЕНИЕ
            </span>
            <h3 className="text-xl font-black text-white">Пати собрана!</h3>
            <p className="text-xs text-zinc-300 leading-relaxed bg-zinc-950 p-3 rounded-xl border border-zinc-800">
              Все {assembledParty.maxParticipants} человек подтвердили участие!
              <br />
              <strong className="text-emerald-300">Встречаемся:</strong> {assembledParty.locationName} в {assembledParty.meetTime}.
              <br />
              Организатор: {assembledParty.organizerName} ({assembledParty.organizerLook}).
            </p>
            <button
              onClick={() => setAssembledParty(null)}
              className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-extrabold text-xs cursor-pointer uppercase tracking-wider"
            >
              Отлично, я иду на сбор!
            </button>
          </div>
        </div>
      )}

      {/* Modal for Creating Party */}
      <CreatePartyModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        selectedCity={selectedCity}
        onCreateParty={handleCreateParty}
      />
    </div>
  );
};
