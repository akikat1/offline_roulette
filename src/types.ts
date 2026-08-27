export type AppTab = 'roulette' | 'radar' | 'party' | 'jackpot';

export type IntentCategory = 'chat' | 'romance' | 'casual';

export type TimeframeOption = 'instant' | 'one_hour' | 'today_20';

export interface Venue {
  id: string;
  name: string;
  type: 'cafe' | 'anticafe' | 'bar' | 'park' | 'mall';
  address: string;
  city: string;
  tableRecommended: string;
  secretWord: string;
  hasCameras: boolean;
  perks: string;
  rating: number;
  discount: string;
  popularFor: string;
}

export interface Candidate {
  id: string;
  name: string;
  age: number;
  gender: 'M' | 'F';
  city: string;
  distanceKm: number;
  intent: IntentCategory;
  timeframe: TimeframeOption;
  traits: [string, string, string];
  bioSnippet: string;
  markerItem: string;
  avatarUrl: string;
  occupation: string;
}

export interface GhostUser {
  id: string;
  name: string;
  age: number;
  distanceMeters: number;
  directionDeg: number;
  intent: IntentCategory;
  traits: [string, string, string];
  status: 'hidden' | 'revealed';
  avatarUrl: string;
  markerItem: string;
  nearVenue: string;
  isRealPeer?: boolean;
  latitude?: number;
  longitude?: number;
  lastSeen?: number;
}

export interface ActiveMeetup {
  id: string;
  partner: Candidate | GhostUser;
  venue: Venue;
  secretCodeWord: string;
  userMarkerItem: string;
  partnerMarkerItem: string;
  scheduledTime: string;
  timerSecondsLeft: number;
  userArrived: boolean;
  partnerArrived: boolean;
  mission: Mission;
  isMissionCompleted: boolean;
  status: 'matching' | 'confirmed' | 'arrived' | 'completed' | 'cancelled';
  createdAt: number;
}

export interface Mission {
  id: string;
  title: string;
  description: string;
  badgeName: string;
  badgeIcon: string;
  bonusTokens: number;
  taskType: 'question' | 'photo' | 'action';
}

export interface PartyLobby {
  id: string;
  title: string;
  category: 'gaming' | 'outdoors' | 'boardgames' | 'bar_poker' | 'creative';
  description: string;
  city: string;
  locationName: string;
  address: string;
  distanceKm: number;
  meetTime: string;
  maxParticipants: number;
  currentParticipants: number;
  joinedUserIds: string[];
  costPerPersonKZT: number;
  organizerName: string;
  organizerLook: string;
  tags: string[];
  isFull: boolean;
}

export interface UserProfile {
  name: string;
  phone: string;
  gender: 'M' | 'F';
  age: number;
  city: string;
  traits: [string, string, string];
  selectedIntent: IntentCategory;
  markerItem: string;
  tokens: number;
  freeSpinsLeftToday: number;
  hasSilverStatus: boolean;
  hasClairvoyantRadar: boolean;
  completedMeetupsCount: number;
  earnedBadges: string[];
}
