import React, { useState } from 'react';
import { Mission } from '../types';
import { sound } from '../utils/audio';
import confetti from 'canvas-confetti';
import { CheckCircle2, Award, Sparkles, MessageCircleQuestion, Camera, Zap } from 'lucide-react';

interface MissionCardProps {
  mission: Mission;
  isCompleted: boolean;
  onComplete: () => void;
}

export const MissionCard: React.FC<MissionCardProps> = ({ mission, isCompleted, onComplete }) => {
  const [userAnswer, setUserAnswer] = useState('');
  const [photoUploaded, setPhotoUploaded] = useState(false);

  const handleFinish = () => {
    sound.playMatchSuccess();
    try {
      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.7 },
      });
    } catch {
      // ignore
    }
    onComplete();
  };

  return (
    <div className="bg-gradient-to-br from-zinc-900 to-zinc-950 border border-amber-500/30 rounded-xl p-4 shadow-lg relative overflow-hidden">
      <div className="absolute -right-8 -top-8 w-24 h-24 bg-amber-500/10 rounded-full blur-2xl pointer-events-none" />

      {/* Header */}
      <div className="flex items-center justify-between gap-2 mb-2.5">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-lg">
            {mission.badgeIcon}
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300">
                КИК-СТАРТЕР ДЛЯ РАЗГОВОРА
              </span>
            </div>
            <h4 className="font-bold text-sm text-zinc-100">{mission.title}</h4>
          </div>
        </div>

        <div className="flex items-center gap-1 bg-amber-500/10 border border-amber-500/30 px-2 py-0.5 rounded-full text-xs font-bold text-amber-300">
          <Award className="w-3.5 h-3.5" />
          <span>+{mission.bonusTokens} Жетона</span>
        </div>
      </div>

      {/* Task Description */}
      <p className="text-xs text-zinc-300 leading-relaxed mb-3 bg-zinc-950/70 p-3 rounded-lg border border-zinc-800">
        🎯 {mission.description}
      </p>

      {/* Interactive Verification */}
      {!isCompleted ? (
        <div className="space-y-2">
          {mission.taskType === 'photo' ? (
            <div>
              {!photoUploaded ? (
                <button
                  id="mission-upload-photo-btn"
                  onClick={() => {
                    sound.playClick();
                    setPhotoUploaded(true);
                  }}
                  className="w-full py-2 px-3 rounded-lg bg-zinc-800 hover:bg-zinc-750 border border-zinc-700 text-xs text-zinc-200 font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <Camera className="w-4 h-4 text-amber-400" />
                  <span>Сделать / Загрузить совместное селфи</span>
                </button>
              ) : (
                <div className="flex items-center justify-between p-2 rounded-lg bg-emerald-950/40 border border-emerald-500/40 text-xs text-emerald-300">
                  <span>📸 Селфи с вывеской прикреплено!</span>
                  <button
                    onClick={() => setPhotoUploaded(false)}
                    className="text-zinc-400 hover:text-white underline text-[11px]"
                  >
                    Переснять
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div>
              <div className="relative">
                <input
                  id="mission-answer-input"
                  type="text"
                  placeholder="Ответ собеседника (напр. 'Кот Барсик и Сияние')..."
                  value={userAnswer}
                  onChange={(e) => setUserAnswer(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-750 rounded-lg px-3 py-1.5 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-amber-500"
                />
                <MessageCircleQuestion className="w-3.5 h-3.5 text-zinc-500 absolute right-2.5 top-2.5" />
              </div>
            </div>
          )}

          <button
            id="complete-mission-btn"
            onClick={handleFinish}
            disabled={mission.taskType === 'photo' ? !photoUploaded : userAnswer.trim().length === 0}
            className="w-full py-2 px-4 rounded-lg bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-black font-bold text-xs flex items-center justify-center gap-1.5 transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer shadow-md shadow-amber-500/10"
          >
            <Sparkles className="w-4 h-4" />
            <span>Подтвердить выполнение & Получить звание "{mission.badgeName}"</span>
          </button>
        </div>
      ) : (
        <div className="flex items-center justify-between p-2.5 rounded-lg bg-emerald-950/40 border border-emerald-500/40 text-emerald-300 text-xs">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span className="font-bold">Миссия выполнена! Награда начислена.</span>
          </div>
          <span className="bg-emerald-500/20 text-emerald-300 text-[10px] font-bold px-2 py-0.5 rounded-full border border-emerald-500/30">
            Звание: {mission.badgeName}
          </span>
        </div>
      )}
    </div>
  );
};
