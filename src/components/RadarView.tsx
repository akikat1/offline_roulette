import React, { useState, useEffect, useCallback } from 'react';
import { GhostUser, UserProfile, ActiveMeetup } from '../types';
import { MOCK_GHOSTS, VERIFIED_VENUES, SAMPLE_MISSIONS } from '../data/mockData';
import { sound } from '../utils/audio';
import {
  calculateDistanceMeters,
  calculateBearingDegrees,
  findClosestCity,
  GeoCoordinates,
} from '../utils/geo';
import confetti from 'canvas-confetti';
import {
  Compass,
  Radio,
  Eye,
  BatteryCharging,
  Sparkles,
  MapPin,
  CheckCircle2,
  Lock,
  Zap,
  Crown,
  Bell,
  Smartphone,
  Navigation,
  RefreshCw,
  Share2,
  Copy,
  Check,
  QrCode,
  Sliders,
  Shield,
  Info,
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
  const [radarRadiusMeters, setRadarRadiusMeters] = useState<number>(100);
  const [ghosts, setGhosts] = useState<GhostUser[]>(MOCK_GHOSTS);
  const [selectedGhost, setSelectedGhost] = useState<GhostUser | null>(MOCK_GHOSTS[0]);
  const [revealedGhostId, setRevealedGhostId] = useState<string | null>(null);
  const [isRevealingMutual, setIsRevealingMutual] = useState<boolean>(false);
  const [revealsLeft, setRevealsLeft] = useState<number>(3);
  const [radarPingTime, setRadarPingTime] = useState<string>('только что');
  const [showClairvoyantModal, setShowClairvoyantModal] = useState<boolean>(false);
  const [showPairPhoneModal, setShowPairPhoneModal] = useState<boolean>(false);
  const [showSelfCardModal, setShowSelfCardModal] = useState<boolean>(false);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);

  // Real Geolocation state
  const [gpsStatus, setGpsStatus] = useState<'idle' | 'locating' | 'active' | 'denied' | 'unsupported'>('idle');
  const [userCoordinates, setUserCoordinates] = useState<GeoCoordinates | null>(null);
  const [gpsAccuracy, setGpsAccuracy] = useState<number | null>(null);
  const [detectedCity, setDetectedCity] = useState<string | null>(null);
  const [realPeers, setRealPeers] = useState<GhostUser[]>([]);

  // Request & Watch Real GPS
  const requestLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setGpsStatus('unsupported');
      return;
    }

    setGpsStatus('locating');
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const coords: GeoCoordinates = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy,
          timestamp: position.timestamp,
        };
        setUserCoordinates(coords);
        setGpsAccuracy(Math.round(position.coords.accuracy));
        setGpsStatus('active');

        const closest = findClosestCity(coords.latitude, coords.longitude);
        setDetectedCity(closest);

        sound.playRadarPing();
      },
      (error) => {
        console.warn('Geolocation error:', error);
        setGpsStatus('denied');
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 5000 }
    );
  }, []);

  // Initialize GPS on mount
  useEffect(() => {
    requestLocation();

    // Watch position
    if (navigator.geolocation) {
      const watchId = navigator.geolocation.watchPosition(
        (position) => {
          const coords: GeoCoordinates = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            accuracy: position.coords.accuracy,
            timestamp: position.timestamp,
          };
          setUserCoordinates(coords);
          setGpsAccuracy(Math.round(position.coords.accuracy));
          setGpsStatus('active');
        },
        () => {},
        { enableHighAccuracy: true, maximumAge: 5000 }
      );
      return () => navigator.geolocation.clearWatch(watchId);
    }
  }, [requestLocation]);

  // Cross-device / Cross-tab BroadcastChannel sync for real phone testing
  useEffect(() => {
    const channelName = 'zhivaya_roulette_radar_channel';
    let channel: BroadcastChannel | null = null;

    try {
      channel = new BroadcastChannel(channelName);
      channel.onmessage = (event) => {
        const data = event.data;
        if (data && data.type === 'PEER_BEACON' && data.peerId !== userProfile.phone) {
          // If we have GPS coords for both, calculate real distance
          let distance = data.distanceMeters || 35;
          let direction = data.directionDeg || 45;

          if (userCoordinates && data.latitude && data.longitude) {
            const calculatedDist = calculateDistanceMeters(
              userCoordinates.latitude,
              userCoordinates.longitude,
              data.latitude,
              data.longitude
            );
            distance = Math.max(2, calculatedDist);
            direction = calculateBearingDegrees(
              userCoordinates.latitude,
              userCoordinates.longitude,
              data.latitude,
              data.longitude
            );
          }

          const livePeer: GhostUser = {
            id: 'peer-' + data.peerId,
            name: data.name || '📱 Мой телефон',
            age: data.age || 25,
            distanceMeters: distance,
            directionDeg: direction,
            intent: data.intent || userProfile.selectedIntent,
            traits: data.traits || ['Подключен вживую', 'Реальный GPS', 'Рядом с вами'],
            status: 'hidden',
            avatarUrl: data.avatarUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=300&h=300&fit=crop',
            markerItem: data.markerItem || '📱 Смартфон в руке',
            nearVenue: 'В эфире вашего радара',
            isRealPeer: true,
            latitude: data.latitude,
            longitude: data.longitude,
            lastSeen: Date.now(),
          };

          setRealPeers((prev) => {
            const filtered = prev.filter((p) => p.id !== livePeer.id);
            return [livePeer, ...filtered];
          });
        }
      };
    } catch {
      // BroadcastChannel unsupported
    }

    // Broadcast our own beacon periodically if ghost mode is active
    const broadcastInterval = setInterval(() => {
      if (!isGhostModeActive) return;

      const payload = {
        type: 'PEER_BEACON',
        peerId: userProfile.phone || 'device_' + Math.floor(Math.random() * 10000),
        name: userProfile.name,
        age: userProfile.age,
        intent: userProfile.selectedIntent,
        traits: userProfile.traits,
        markerItem: userProfile.markerItem,
        latitude: userCoordinates?.latitude,
        longitude: userCoordinates?.longitude,
        timestamp: Date.now(),
      };

      try {
        channel?.postMessage(payload);
        localStorage.setItem('zhivaya_active_beacon', JSON.stringify(payload));
      } catch {
        // ignore
      }
    }, 4000);

    return () => {
      clearInterval(broadcastInterval);
      try {
        channel?.close();
      } catch {
        // ignore
      }
    };
  }, [isGhostModeActive, userCoordinates, userProfile]);

  // Combine mock ghosts and real connected peers
  useEffect(() => {
    // If we have real peers, prioritize showing them first
    if (realPeers.length > 0) {
      const activePeers = realPeers.filter((p) => Date.now() - (p.lastSeen || 0) < 60000);
      const combined = [...activePeers, ...MOCK_GHOSTS.filter((g) => !activePeers.some((p) => p.id === g.id))];
      setGhosts(combined);
      if (!selectedGhost || !combined.some((g) => g.id === selectedGhost.id)) {
        setSelectedGhost(combined[0]);
      }
    } else {
      setGhosts(MOCK_GHOSTS);
    }
  }, [realPeers, selectedGhost]);

  // Radar ping sound effect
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
      requestLocation();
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

  const handleCopyPairLink = () => {
    const currentUrl = window.location.origin + window.location.pathname;
    const testBeaconUrl = `${currentUrl}#radar_test=phone&name=${encodeURIComponent(userProfile.name)}`;
    navigator.clipboard.writeText(testBeaconUrl);
    setCopiedLink(true);
    sound.playClick();
    setTimeout(() => setCopiedLink(false), 3000);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      {/* Top Header & Ghost Mode Toggle */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-5 sm:p-6 shadow-xl flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="space-y-1 text-center md:text-left">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-bold">
            <Radio className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
            <span>РЕЖИМ ПРИЗРАКА • РАДАР {radarRadiusMeters} МЕТРОВ</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-white">
            Спонтанные знакомства вокруг вас
          </h2>
          <p className="text-xs text-zinc-400 flex items-center justify-center md:justify-start gap-1.5">
            <BatteryCharging className="w-3.5 h-3.5 text-emerald-400" />
            <span>Энергосберегающий GPS-трекинг • Поиск людей на расстоянии шаговой доступности</span>
          </p>
        </div>

        {/* Big Master Toggle Switch & Self Visibility */}
        <div className="flex flex-col sm:flex-row items-center gap-3">
          <button
            onClick={() => setShowSelfCardModal(true)}
            className="text-xs bg-zinc-950 hover:bg-zinc-800 text-zinc-300 px-3 py-2 rounded-xl border border-zinc-800 flex items-center gap-1.5 transition-colors cursor-pointer"
            title="Посмотреть, как ваш маяк выглядит для других"
          >
            <Eye className="w-3.5 h-3.5 text-cyan-400" />
            <span>Мой маяк в эфире</span>
          </button>

          <div className="flex items-center gap-3 bg-zinc-950 px-4 py-2.5 rounded-2xl border border-zinc-800">
            <div className="text-right">
              <div className="text-xs font-black text-zinc-200">
                {isGhostModeActive ? 'МАЯК АКТИВЕН' : 'НЕВИДИМКА'}
              </div>
              <div className="text-[11px] text-zinc-400">
                {isGhostModeActive ? `Радар пингует (${radarPingTime})` : 'Вас никто не видит'}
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
      </div>

      {/* GPS Telemetry Bar & Geolocation Controls */}
      <div className="bg-zinc-950 border border-zinc-800/80 rounded-2xl p-3 sm:px-4 sm:py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 font-bold">
            <Navigation className="w-4 h-4 text-cyan-400 animate-pulse" />
            <span className="text-zinc-300">Статус GPS:</span>
          </div>

          {gpsStatus === 'active' && userCoordinates ? (
            <span className="px-2 py-0.5 rounded-md bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-mono text-[11px] flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
              Координаты: {userCoordinates.latitude.toFixed(4)}°, {userCoordinates.longitude.toFixed(4)}°
              {gpsAccuracy && ` (±${gpsAccuracy}м)`}
            </span>
          ) : gpsStatus === 'locating' ? (
            <span className="px-2 py-0.5 rounded-md bg-amber-500/10 border border-amber-500/30 text-amber-400 font-mono text-[11px] flex items-center gap-1">
              <RefreshCw className="w-3 h-3 animate-spin" />
              Определение геопозиции...
            </span>
          ) : (
            <span className="px-2 py-0.5 rounded-md bg-zinc-800 border border-zinc-700 text-zinc-400 text-[11px]">
              GPS в режиме эмуляции района ({selectedCity})
            </span>
          )}
        </div>

        {/* GPS Control buttons & Radius Selector */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Radius Selector */}
          <div className="flex items-center bg-zinc-900 border border-zinc-800 rounded-lg p-0.5 text-[11px]">
            <button
              onClick={() => {
                sound.playClick();
                setRadarRadiusMeters(100);
              }}
              className={`px-2 py-1 rounded font-bold transition-colors cursor-pointer ${
                radarRadiusMeters === 100 ? 'bg-cyan-500 text-black' : 'text-zinc-400 hover:text-white'
              }`}
            >
              100м
            </button>
            <button
              onClick={() => {
                sound.playClick();
                setRadarRadiusMeters(300);
              }}
              className={`px-2 py-1 rounded font-bold transition-colors cursor-pointer ${
                radarRadiusMeters === 300 ? 'bg-cyan-500 text-black' : 'text-zinc-400 hover:text-white'
              }`}
            >
              300м
            </button>
            <button
              onClick={() => {
                sound.playClick();
                setRadarRadiusMeters(1000);
              }}
              className={`px-2 py-1 rounded font-bold transition-colors cursor-pointer ${
                radarRadiusMeters === 1000 ? 'bg-cyan-500 text-black' : 'text-zinc-400 hover:text-white'
              }`}
            >
              1км (VIP)
            </button>
          </div>

          <button
            onClick={requestLocation}
            className="px-2.5 py-1 rounded-lg bg-zinc-900 border border-zinc-800 hover:border-cyan-500/40 text-cyan-300 font-semibold flex items-center gap-1 cursor-pointer transition-colors"
            title="Обновить реальные GPS координаты"
          >
            <RefreshCw className="w-3 h-3" />
            <span>Обновить GPS</span>
          </button>

          <button
            onClick={() => setShowPairPhoneModal(true)}
            className="px-2.5 py-1 rounded-lg bg-cyan-950/80 border border-cyan-500/50 hover:bg-cyan-900 text-cyan-200 font-bold flex items-center gap-1 cursor-pointer transition-colors"
          >
            <Smartphone className="w-3.5 h-3.5 text-cyan-400" />
            <span>Найти свой телефон</span>
          </button>
        </div>
      </div>

      {/* Radar HUD and Nearby Cards Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: High-Tech Animated Radar Screen (7 cols) */}
        <div className="lg:col-span-7 bg-gradient-to-b from-zinc-950 to-zinc-900 border border-cyan-500/30 rounded-3xl p-5 sm:p-6 shadow-2xl relative flex flex-col items-center justify-center overflow-hidden min-h-[390px]">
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
            <span className="absolute top-2 text-[9px] font-mono text-cyan-400/60 font-bold">{radarRadiusMeters}m</span>
            <span className="absolute top-10 text-[9px] font-mono text-cyan-400/60 font-bold">{Math.round(radarRadiusMeters * 0.6)}m</span>
            <span className="absolute top-18 text-[9px] font-mono text-cyan-400/60 font-bold">{Math.round(radarRadiusMeters * 0.3)}m</span>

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

            {/* User Center Pulse (Self Beacon) */}
            <div
              onClick={() => setShowSelfCardModal(true)}
              className="relative z-30 w-8 h-8 rounded-full bg-cyan-400/40 border-2 border-cyan-300 flex items-center justify-center shadow-lg shadow-cyan-400/50 cursor-pointer group"
              title="Вы здесь (Ваш маяк). Нажмите, чтобы посмотреть параметры"
            >
              <div className="w-3 h-3 rounded-full bg-white animate-ping" />
              <div className="w-2.5 h-2.5 rounded-full bg-cyan-200 absolute" />
              <span className="absolute -bottom-5 px-1.5 py-0.5 bg-black/90 text-[9px] text-cyan-300 font-bold rounded border border-cyan-500/40 whitespace-nowrap shadow">
                🎯 ВЫ
              </span>
            </div>

            {/* Ghost Blips on Radar */}
            {isGhostModeActive &&
              ghosts.map((g) => {
                // Calculate position based on distance & angle scaled to radarRadiusMeters
                const normalizedDist = Math.min(g.distanceMeters, radarRadiusMeters * 1.2);
                const radiusPct = (normalizedDist / (radarRadiusMeters * 1.3)) * 45; // 0 to 45% radius
                const rad = (g.directionDeg * Math.PI) / 180;
                const x = 50 + radiusPct * Math.cos(rad);
                const y = 50 + radiusPct * Math.sin(rad);

                const isSelected = selectedGhost?.id === g.id;
                const isRealDevice = g.isRealPeer;

                return (
                  <button
                    key={g.id}
                    onClick={() => {
                      sound.playClick();
                      setSelectedGhost(g);
                    }}
                    style={{ left: `${x}%`, top: `${y}%` }}
                    className="absolute z-20 transform -translate-x-1/2 -translate-y-1/2 group cursor-pointer transition-transform hover:scale-125"
                  >
                    <div
                      className={`w-5 h-5 rounded-full flex items-center justify-center transition-all ${
                        isSelected
                          ? 'bg-amber-400 text-black ring-4 ring-amber-400/40 scale-110'
                          : isRealDevice
                          ? 'bg-emerald-400 text-black ring-2 ring-emerald-400/50 animate-bounce'
                          : 'bg-cyan-500 text-black hover:bg-white animate-pulse'
                      }`}
                    >
                      <span className="text-[9px] font-black">{isRealDevice ? '📱' : '👻'}</span>
                    </div>
                    <span
                      className={`absolute left-1/2 -translate-x-1/2 top-5 px-1.5 py-0.5 text-[10px] font-mono rounded whitespace-nowrap border ${
                        isRealDevice
                          ? 'bg-emerald-950/90 text-emerald-300 border-emerald-500/50 font-bold'
                          : 'bg-black/80 text-cyan-200 border-cyan-500/30'
                      }`}
                    >
                      {g.distanceMeters}м
                    </span>
                  </button>
                );
              })}
          </div>

          {/* Bottom Radar Status */}
          <div className="mt-4 flex flex-wrap items-center justify-between w-full text-xs text-zinc-400 border-t border-zinc-800/80 pt-3 gap-2">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              <span>
                Людей рядом: <strong className="text-zinc-200">{ghosts.length} активных маяка</strong>
              </span>
              {realPeers.length > 0 && (
                <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[10px] font-bold">
                  {realPeers.length} LIVE
                </span>
              )}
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
              <div
                className={`border rounded-2xl p-3.5 space-y-1 ${
                  selectedGhost.isRealPeer
                    ? 'bg-gradient-to-r from-emerald-950/80 to-teal-950/80 border-emerald-500/50'
                    : 'bg-gradient-to-r from-cyan-950/80 to-blue-950/80 border-cyan-500/40'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`text-[10px] font-black uppercase tracking-wider flex items-center gap-1 ${
                      selectedGhost.isRealPeer ? 'text-emerald-400' : 'text-cyan-400'
                    }`}
                  >
                    <Bell className="w-3 h-3 animate-bounce" />
                    {selectedGhost.isRealPeer ? '🟢 РЕАЛЬНОЕ УСТРОЙСТВО В ЭФИРЕ' : 'ВСПЛЫВАЮЩЕЕ ПУШ-УВЕДОМЛЕНИЕ'}
                  </span>
                  <span
                    className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${
                      selectedGhost.isRealPeer
                        ? 'bg-emerald-900/60 text-emerald-300 font-bold'
                        : 'bg-cyan-900/60 text-cyan-300'
                    }`}
                  >
                    {selectedGhost.distanceMeters}м от вас
                  </span>
                </div>
                <h3 className="font-extrabold text-sm text-white">
                  {selectedGhost.isRealPeer
                    ? `Внимание! Ваше второе устройство/собеседник в ${selectedGhost.distanceMeters}м!`
                    : `Внимание! Ваш Призрак в ${selectedGhost.distanceMeters} метрах слева!`}
                </h3>
                <p className="text-xs text-zinc-300">
                  Это {selectedGhost.name}, {selectedGhost.age} лет. {selectedGhost.nearVenue}
                </p>
              </div>

              {/* Traits Tags */}
              <div>
                <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider block mb-1.5">
                  Характеристики карточки:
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

              {/* Marker Item Notice */}
              <div className="p-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-zinc-300 flex items-center justify-between">
                <span className="text-zinc-400">Предмет-метка на столе:</span>
                <span className="text-amber-300 font-bold">{selectedGhost.markerItem}</span>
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
                    ☕ <strong>План действий:</strong> Заведение в 15 шагах. Вы подходите к столику с меткой{' '}
                    <span className="text-amber-300 font-bold">{selectedGhost.markerItem}</span>.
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
                    <span>
                      Бесплатных засветок сегодня: <strong className="text-zinc-200">{revealsLeft}/3</strong>
                    </span>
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

      {/* Pair / Test Phone Modal */}
      {showPairPhoneModal && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-cyan-500/50 rounded-3xl p-6 max-w-md w-full text-center space-y-4 shadow-2xl animate-in zoom-in-95 text-zinc-200">
            <div className="w-12 h-12 rounded-2xl bg-cyan-500/20 border border-cyan-500/40 text-cyan-300 flex items-center justify-center mx-auto text-2xl">
              📱
            </div>
            <h3 className="text-lg font-black text-white">Как найти себя или проверить со второго телефона?</h3>
            <p className="text-xs text-zinc-300 leading-relaxed text-left">
              1. <strong>На телефоне</strong> откройте этот же сайт и разрешите браузеру доступ к GPS.<br />
              2. Оба устройства начнут транслировать свой маяк в радиусе 100 метров.<br />
              3. При приближении на 15 метров сработает пуш: <em>«Призрак рядом!»</em>.
            </p>

            <div className="bg-zinc-950 p-3.5 rounded-2xl border border-zinc-800 space-y-2 text-left text-xs">
              <div className="flex items-center justify-between text-zinc-400">
                <span>Прямая ссылка для тестирования:</span>
                {copiedLink && <span className="text-emerald-400 font-bold flex items-center gap-1"><Check className="w-3 h-3" /> Скопировано!</span>}
              </div>
              <div className="flex gap-2">
                <input
                  readOnly
                  value={window.location.href}
                  className="bg-zinc-900 border border-zinc-800 text-zinc-300 text-xs px-3 py-2 rounded-xl flex-1 focus:outline-none"
                />
                <button
                  onClick={handleCopyPairLink}
                  className="px-3 py-2 bg-cyan-500 hover:bg-cyan-400 text-black font-bold rounded-xl text-xs flex items-center gap-1 cursor-pointer shrink-0"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>Копия</span>
                </button>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => {
                  // Simulate live test peer
                  const simulatedPeer: GhostUser = {
                    id: 'peer-test-' + Date.now(),
                    name: '📱 Мой Телефон (Тест)',
                    age: userProfile.age,
                    distanceMeters: 8,
                    directionDeg: 120,
                    intent: userProfile.selectedIntent,
                    traits: ['Реальный GPS', 'Мобильное устройство', '5 шагов от вас'],
                    status: 'hidden',
                    avatarUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=300&h=300&fit=crop',
                    markerItem: userProfile.markerItem,
                    nearVenue: 'В 5 метрах от вас',
                    isRealPeer: true,
                    lastSeen: Date.now(),
                  };
                  setRealPeers([simulatedPeer]);
                  setSelectedGhost(simulatedPeer);
                  setShowPairPhoneModal(false);
                  sound.playMatchSuccess();
                }}
                className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 text-black font-extrabold text-xs cursor-pointer"
              >
                Симулировать сигнал телефона (8м)
              </button>
              <button
                onClick={() => setShowPairPhoneModal(false)}
                className="py-2.5 px-4 rounded-xl bg-zinc-800 text-zinc-400 hover:text-white text-xs cursor-pointer"
              >
                Закрыть
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Self Beacon Modal */}
      {showSelfCardModal && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-cyan-500/50 rounded-3xl p-6 max-w-md w-full space-y-4 shadow-2xl animate-in zoom-in-95 text-zinc-200">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-cyan-500/20 text-cyan-300 flex items-center justify-center font-bold">
                  🎯
                </div>
                <div>
                  <h3 className="text-sm font-black text-white">Ваш активный маяк</h3>
                  <span className="text-[11px] text-zinc-400">Так вас видят люди в радиусе 100м</span>
                </div>
              </div>
              <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 rounded text-[10px] font-bold">
                В ЭФИРЕ
              </span>
            </div>

            <div className="bg-zinc-950 p-4 rounded-2xl border border-zinc-800 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="text-zinc-400">Имя и возраст:</span>
                <span className="font-bold text-white">{userProfile.name}, {userProfile.age} лет</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-zinc-400">Формат встречи:</span>
                <span className="font-bold text-cyan-300 uppercase">{userProfile.selectedIntent}</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-zinc-400">Опознавательный предмет на столе:</span>
                <span className="font-bold text-amber-300">{userProfile.markerItem}</span>
              </div>
              <div className="border-t border-zinc-800/80 pt-2">
                <span className="text-[11px] text-zinc-400 block mb-1">Ваши 3 характеристики:</span>
                <div className="flex flex-wrap gap-1">
                  {userProfile.traits.map((t, i) => (
                    <span key={i} className="px-2 py-0.5 bg-zinc-900 text-zinc-200 rounded text-[11px] border border-zinc-800">
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => {
                  setShowSelfCardModal(false);
                  onOpenProfile();
                }}
                className="flex-1 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black font-extrabold text-xs cursor-pointer"
              >
                Редактировать в Профиле
              </button>
              <button
                onClick={() => setShowSelfCardModal(false)}
                className="py-2.5 px-4 rounded-xl bg-zinc-800 text-zinc-400 hover:text-white text-xs cursor-pointer"
              >
                Закрыть
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Clairvoyant Mode Modal */}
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
                  setRadarRadiusMeters(1000);
                  alert('Режим Ясновидящего активирован! Радиус расширен до 1000 метров.');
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

