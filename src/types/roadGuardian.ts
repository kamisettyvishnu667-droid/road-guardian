export type RiskLevel = 'safe' | 'watch' | 'high_risk';

export type NavTab = 'home' | 'roads' | 'alerts' | 'black_spots' | 'reports' | 'settings';

export type AlertStatus = 'open' | 'acknowledged' | 'dismissed';

export type UserRole = 'admin' | 'operator' | 'viewer';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface RiskReason {
  id: string;
  text: string;
  impact: 'high' | 'medium' | 'low';
}

export interface SuggestedAction {
  id: string;
  title: string;
  detail: string;
  priority: 'urgent' | 'recommended';
}

export interface HourlyHistoryPoint {
  hour: string;
  speedingCars: number;
  vehicles: number;
  riskScoreDisplay: number;
  riskLabel: RiskLevel;
}

export interface RoadEventLog {
  id: string;
  timeAgo: string;
  summary: string;
  type: 'speeding' | 'braking' | 'helmet' | 'close_following' | 'wrong_way' | 'cleared';
}

export interface RoadSummary {
  id: string;
  name: string;
  corridor: string;
  lat: number;
  lng: number;
  speedLimitKmh: number;
  riskLevel: RiskLevel;
  vehiclesNow: number;
  speedingCarsLastHour: number;
  alertsOpen: number;
  cameraName: string;
  cameraOnline: boolean;
  isCalibrated: boolean;
  lastUpdated: string;
  nowSummary: string;
  helmetWearRatePercent: number;
  seatbeltRatePercent: number;
  suddenBrakingCount: number;
  closeFollowingCount: number;
  reasons: RiskReason[];
  suggestedActions: SuggestedAction[];
  historySummarySentence: string;
  hourlyHistory: HourlyHistoryPoint[];
  recentEvents: RoadEventLog[];
  advanced: {
    cameraId: string;
    calibrationMethod: string;
    medianSpeedKmh: number;
    p85SpeedKmh: number;
    detectionConfidence: number;
    trackingModel: string;
  };
}

export interface RoadAlert {
  id: string;
  roadId: string;
  roadName: string;
  riskLevel: RiskLevel;
  title: string;
  plainDescription: string;
  timeAgo: string;
  timestamp: string;
  status: AlertStatus;
  hasPrivacyBlurredClip: boolean;
  cameraLabel: string;
}

export interface BlackSpot {
  id: string;
  name: string;
  roadName: string;
  lat: number;
  lng: number;
  radiusMetres: number;
  accidentsInThreeYears: number;
  severitySummary: string;
  plainSummary: string;
  topCauses: string[];
  recommendedFix: string;
  sceneLayout: 'crossing' | 'curve' | 'bridge';
  advanced: {
    giStarZScore: string;
    empiricalBayesIndex: string;
  };
}

export interface CameraSlot {
  id: string;
  name: string;
  roadName: string;
  status: 'online' | 'offline';
  isCalibrated: boolean;
  lastFrameAgo: string;
  privacyBlurActive: boolean;
}
