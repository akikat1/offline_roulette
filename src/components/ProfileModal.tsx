import React, { useState } from 'react';
import { UserProfile } from '../types';
import { MARKER_ITEMS } from '../data/mockData';
import { sound } from '../utils/audio';
import confetti from 'canvas-confetti';
import {
  User,
  Coins,
  Sparkles,
  Award,
  Crown,
  CheckCircle2,
  Tag,
  Shield,
  Coffee,
  Plus,
} from 'lucide-react';

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  userProfile: UserProfile;
  onUpdateProfile: (updated: UserProfile) => void;
}

export const ProfileModal: React.FC<ProfileModalProps> = ({
  isOpen,
  onClose,
  userProfile,
  onUpdateProfile,
}) => {
  const [name, setName] = useState(userProfile.name);
  const [trait1, setTrait1] = useState(userProfile.traits[0]);
  const [trait2, setTrait2] = useState(userProfile.traits[1]);
  const [trait3, setTrait3] = useState(userProfile.traits[2]);
  const [markerItem, setMarkerItem] = useState(userProfile.markerItem);
  const [savedMsg, setSavedMsg] = useState(false);

  if (!isOpen) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    sound.playMatchSuccess();
    onUpdateProfile({
      ...userProfile,
      name,
      traits: [trait1, trait2, trait3],
      markerItem,
    });
    setSavedMsg(true);
    setTimeout(() => setSavedMsg(false), 2000);
  };

  const handleBuyTokens = (amount: number, costKZT: number) => {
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
    onUpdateProfile({
      ...userProfile,
      tokens: userProfile.tokens + amount,
    });
    alert(`Успешно начислено +${amount} жетонов! (${costKZT} ₸)`);
  };

  const handleToggleSilver = () => {
    sound.playMatchSuccess();
    onUpdateProfile({
      ...userProfile,
      hasSilverStatus: !userProfile.hasSilverStatus,
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-zinc-900 border border-zinc-700 rounded-3xl w-full max-w-xl overflow-hidden shadow-2xl animate-in zoom-in-95 my-auto">
        {/* Top Header */}
        <div className="bg-gradient-to-r from-amber-600 via-orange-600 to-red-600 p-4 sm:p-5 text-black flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-black text-amber-400 font-extrabold flex items-center justify-center text-sm shadow">
              {userProfile.name[0] || 'Я'}
            </div>
            <div>
              <h3 className="font-extrabold text-base sm:text-lg text-white">
                Профиль & Жетоны
              </h3>
              <p className="text-[11px] text-amber-100">
                Ваша визитка в рулетке (без фото — только 3 характеристики)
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

        <div className="p-4 sm:p-6 space-y-6 max-h-[80vh] overflow-y-auto text-xs text-zinc-300">
          {/* Token Store Section */}
          <div className="bg-zinc-950 border border-amber-500/30 rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Coins className="w-5 h-5 text-amber-400" />
                <span className="font-bold text-sm text-zinc-100">
                  Баланс: <strong className="text-amber-400 text-base">{userProfile.tokens} жетонов</strong>
                </span>
              </div>
              <span className="text-[10px] text-zinc-400 bg-zinc-900 px-2 py-0.5 rounded border border-zinc-800">
                1 спин / день бесплатно
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1">
              <button
                onClick={() => handleBuyTokens(3, 500)}
                className="p-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-850 border border-zinc-800 text-left transition-colors cursor-pointer"
              >
                <div className="font-bold text-zinc-200">+3 Жетона</div>
                <div className="text-amber-400 font-black text-xs">500 ₸</div>
                <div className="text-[10px] text-zinc-500">Цена чашки кофе</div>
              </button>

              <button
                onClick={() => handleBuyTokens(10, 1000)}
                className="p-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-850 border border-amber-500/40 text-left transition-colors cursor-pointer relative"
              >
                <span className="absolute top-1 right-1 text-[9px] bg-amber-500 text-black font-black px-1 rounded">
                  ХИТ
                </span>
                <div className="font-bold text-zinc-200">+10 Жетонов</div>
                <div className="text-amber-400 font-black text-xs">1 000 ₸</div>
                <div className="text-[10px] text-zinc-500">Для активных поисков</div>
              </button>

              <button
                onClick={handleToggleSilver}
                className={`p-2.5 rounded-xl border text-left transition-colors cursor-pointer col-span-2 sm:col-span-1 ${
                  userProfile.hasSilverStatus
                    ? 'bg-zinc-850 border-cyan-400'
                    : 'bg-zinc-900 border-zinc-800'
                }`}
              >
                <div className="font-bold text-zinc-200 flex items-center gap-1">
                  <Crown className="w-3 h-3 text-cyan-400" />
                  <span>Серебро VIP</span>
                </div>
                <div className="text-cyan-400 font-black text-xs">2 500 ₸/мес</div>
                <div className="text-[10px] text-zinc-500">Топ выдачи</div>
              </button>
            </div>
          </div>

          {/* User Characteristics Form */}
          <form onSubmit={handleSave} className="space-y-4">
            <h4 className="font-extrabold text-sm text-zinc-100 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>Ваши 3 характеристики в рулетке:</span>
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <div>
                <label className="text-[10px] text-zinc-400 block mb-1">Черта 1:</label>
                <input
                  type="text"
                  value={trait1}
                  onChange={(e) => setTrait1(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-750 rounded-xl p-2 text-xs text-zinc-100 focus:border-amber-500 focus:outline-none"
                  placeholder="Напр. Любит котиков"
                />
              </div>

              <div>
                <label className="text-[10px] text-zinc-400 block mb-1">Черта 2:</label>
                <input
                  type="text"
                  value={trait2}
                  onChange={(e) => setTrait2(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-750 rounded-xl p-2 text-xs text-zinc-100 focus:border-amber-500 focus:outline-none"
                  placeholder="Напр. Играет на гитаре"
                />
              </div>

              <div>
                <label className="text-[10px] text-zinc-400 block mb-1">Черта 3:</label>
                <input
                  type="text"
                  value={trait3}
                  onChange={(e) => setTrait3(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-750 rounded-xl p-2 text-xs text-zinc-100 focus:border-amber-500 focus:outline-none"
                  placeholder="Напр. Обожает винишко"
                />
              </div>
            </div>

            {/* Marker Item on the table */}
            <div>
              <label className="text-[11px] font-bold text-zinc-300 block mb-1">
                Ваш опознавательный предмет-метка на столе:
              </label>
              <select
                value={markerItem}
                onChange={(e) => setMarkerItem(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-750 rounded-xl p-2.5 text-xs text-zinc-100 focus:border-amber-500 focus:outline-none"
              >
                {MARKER_ITEMS.map((item, idx) => (
                  <option key={idx} value={item}>
                    🏷️ {item}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center justify-between pt-1">
              <button
                type="submit"
                className="py-2.5 px-5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-extrabold text-xs uppercase tracking-wider transition-colors cursor-pointer"
              >
                Сохранить анкету (10 сек)
              </button>

              {savedMsg && (
                <span className="text-emerald-400 font-bold flex items-center gap-1">
                  <CheckCircle2 className="w-4 h-4" />
                  Сохранено!
                </span>
              )}
            </div>
          </form>

          {/* Badges Earned */}
          <div className="border-t border-zinc-800 pt-4 space-y-2">
            <h4 className="font-extrabold text-sm text-zinc-100 flex items-center gap-1.5">
              <Award className="w-4 h-4 text-yellow-400" />
              <span>Полученные звания за выполненные миссии:</span>
            </h4>
            <div className="flex flex-wrap gap-2">
              {userProfile.earnedBadges.map((badge, idx) => (
                <span
                  key={idx}
                  className="px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-bold flex items-center gap-1"
                >
                  🏅 {badge}
                </span>
              ))}
              <span className="px-3 py-1 rounded-full bg-zinc-950 border border-zinc-800 text-zinc-500 text-xs">
                +3 доступно в миссиях
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
