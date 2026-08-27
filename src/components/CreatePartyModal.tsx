import React, { useState } from 'react';
import { PartyLobby } from '../types';
import { sound } from '../utils/audio';
import { Users, MapPin, Clock, Coins, Tag, X } from 'lucide-react';

interface CreatePartyModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedCity: string;
  onCreateParty: (party: PartyLobby) => void;
}

export const CreatePartyModal: React.FC<CreatePartyModalProps> = ({
  isOpen,
  onClose,
  selectedCity,
  onCreateParty,
}) => {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<PartyLobby['category']>('gaming');
  const [description, setDescription] = useState('');
  const [locationName, setLocationName] = useState('Антикафе "Тайм Аут"');
  const [address, setAddress] = useState('ул. Ленина, 14');
  const [meetTime, setMeetTime] = useState('Сегодня в 19:30');
  const [maxParticipants, setMaxParticipants] = useState<number>(4);
  const [costPerPerson, setCostPerPerson] = useState<number>(1000);
  const [organizerLook, setOrganizerLook] = useState('В синей джинсовке у центрального входа');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;

    sound.playMatchSuccess();
    const newLobby: PartyLobby = {
      id: 'party-' + Date.now(),
      title,
      category,
      description,
      city: selectedCity,
      locationName,
      address,
      distanceKm: 0.8,
      meetTime,
      maxParticipants,
      currentParticipants: 1,
      joinedUserIds: ['user-me'],
      costPerPersonKZT: costPerPerson,
      organizerName: 'Вы (Организатор)',
      organizerLook,
      tags: [category === 'gaming' ? 'CS2' : category === 'outdoors' ? 'Прогулка' : 'Тусовка', selectedCity],
      isFull: false,
    };

    onCreateParty(newLobby);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-zinc-900 border border-zinc-700 rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl animate-in zoom-in-95 my-auto">
        <div className="bg-gradient-to-r from-emerald-600 to-teal-600 p-4 text-black flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-black" />
            <h3 className="font-extrabold text-base text-white">Создать Пати / Событие</h3>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 rounded-full bg-black/20 hover:bg-black/40 text-white flex items-center justify-center cursor-pointer"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4 max-h-[80vh] overflow-y-auto text-xs">
          <div>
            <label className="font-bold text-zinc-300 block mb-1">Название события / сбор:</label>
            <input
              type="text"
              required
              placeholder="Напр. CS2 5x5 в антикафе или покатушки на великах..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-750 rounded-xl p-2.5 text-zinc-100 placeholder-zinc-500 focus:border-emerald-500 focus:outline-none text-xs"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="font-bold text-zinc-300 block mb-1">Категория:</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as PartyLobby['category'])}
                className="w-full bg-zinc-950 border border-zinc-750 rounded-xl p-2.5 text-zinc-100 focus:border-emerald-500 focus:outline-none text-xs"
              >
                <option value="gaming">🎮 Киберспорт & CS2</option>
                <option value="outdoors">🚴 Спорт & Прогулки</option>
                <option value="boardgames">🎲 Настолки & Мафия</option>
                <option value="bar_poker">🍸 Бар & Покер</option>
                <option value="creative">🎨 Творчество & Музыка</option>
              </select>
            </div>

            <div>
              <label className="font-bold text-zinc-300 block mb-1">Количество участников:</label>
              <select
                value={maxParticipants}
                onChange={(e) => setMaxParticipants(Number(e.target.value))}
                className="w-full bg-zinc-950 border border-zinc-750 rounded-xl p-2.5 text-zinc-100 focus:border-emerald-500 focus:outline-none text-xs"
              >
                <option value={3}>3 человека (мини-пати)</option>
                <option value={4}>4 человека (идеально)</option>
                <option value={5}>5 человек (CS2 команда)</option>
                <option value={8}>8 человек (Мафия / Квиз)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="font-bold text-zinc-300 block mb-1">Описание и план встречи:</label>
            <textarea
              required
              rows={3}
              placeholder="Расскажите, что планируете делать, какой уровень игры/настроения ждете..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-750 rounded-xl p-2.5 text-zinc-100 placeholder-zinc-500 focus:border-emerald-500 focus:outline-none text-xs resize-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="font-bold text-zinc-300 block mb-1">Место сбора:</label>
              <input
                type="text"
                required
                value={locationName}
                onChange={(e) => setLocationName(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-750 rounded-xl p-2 text-zinc-100 text-xs"
              />
            </div>
            <div>
              <label className="font-bold text-zinc-300 block mb-1">Время сбора:</label>
              <input
                type="text"
                required
                value={meetTime}
                onChange={(e) => setMeetTime(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-750 rounded-xl p-2 text-zinc-100 text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="font-bold text-zinc-300 block mb-1">Сбор с человека (₸):</label>
              <input
                type="number"
                min={0}
                step={500}
                value={costPerPerson}
                onChange={(e) => setCostPerPerson(Number(e.target.value))}
                className="w-full bg-zinc-950 border border-zinc-750 rounded-xl p-2 text-zinc-100 text-xs"
              />
            </div>
            <div>
              <label className="font-bold text-zinc-300 block mb-1">Как вас узнать (одежда):</label>
              <input
                type="text"
                required
                value={organizerLook}
                onChange={(e) => setOrganizerLook(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-750 rounded-xl p-2 text-zinc-100 text-xs"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 text-black font-extrabold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg shadow-emerald-500/20"
          >
            <Users className="w-4 h-4" />
            <span>Опубликовать Пати в радиусе 5 км</span>
          </button>
        </form>
      </div>
    </div>
  );
};
