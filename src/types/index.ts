// ─── User & Role Types ───────────────────────────────────────────────────────

export type UserRole =
  | 'child'
  | 'veteran'
  | 'senior'
  | 'caregiver'
  | 'volunteer'
  | 'admin';

export interface User {
  id: string;
  email: string;
  displayName: string;
  phone: string;
  role: UserRole;
  avatarUrl?: string;
  isVeteran?: boolean;
  emergencyPin?: string;
  twoFactorEnabled: boolean;
  locationSharingConsent: boolean;
  audioRecordingConsent: boolean;
  createdAt: string;
  updatedAt: string;
  isActive: boolean;
}

export interface Dependent {
  id: string;
  caregiverId: string;
  userId: string;
  user: User;
  relationship: string;
  addedAt: string;
}

// ─── Emergency Contact Types ─────────────────────────────────────────────────

export interface EmergencyContact {
  id: string;
  userId: string;
  name: string;
  phone: string;
  email?: string;
  relationship: string;
  isPrimary: boolean;
  isCaregiver: boolean;
  notificationToken?: string;
  createdAt: string;
}

// ─── Emergency Incident Types ────────────────────────────────────────────────

export type IncidentStatus =
  | 'active'
  | 'responding'
  | 'resolved'
  | 'cancelled'
  | 'false_alarm';

export type IncidentSeverity = 'low' | 'medium' | 'high' | 'critical';

export interface EmergencyIncident {
  id: string;
  userId: string;
  userRole: UserRole;
  status: IncidentStatus;
  severity: IncidentSeverity;
  location: GeoLocation;
  startedAt: string;
  resolvedAt?: string;
  cancelledAt?: string;
  responderIds: string[];
  contactNotified: string[];
  audioRecordingUrl?: string;
  notes?: string;
  gpsUpdates: GeoLocation[];
}

export interface GeoLocation {
  latitude: number;
  longitude: number;
  accuracy?: number;
  timestamp: string;
  address?: string;
}

// ─── Community Responder Types ───────────────────────────────────────────────

export type ResponderStatus = 'available' | 'responding' | 'on_scene' | 'offline';

export interface VolunteerResponder {
  id: string;
  userId: string;
  status: ResponderStatus;
  currentLocation?: GeoLocation;
  skills: string[];
  maxResponseDistance: number; // in km
  totalResponses: number;
  rating: number;
  isVerified: boolean;
  certifiedAt?: string;
}

export interface ResponderAlert {
  id: string;
  incidentId: string;
  responderId: string;
  distance: number;
  status: 'pending' | 'accepted' | 'declined' | 'responding' | 'on_scene';
  alertedAt: string;
  respondedAt?: string;
  arrivedAt?: string;
}

// ─── Evidence Types ──────────────────────────────────────────────────────────

export interface AudioEvidence {
  id: string;
  incidentId: string;
  userId: string;
  recordingUrl: string;
  duration: number; // seconds
  startedAt: string;
  endedAt?: string;
  fileSize: number; // bytes
  isSecure: boolean;
  accessPermissions: string[]; // user IDs with access
}

// ─── Safety Map Types ────────────────────────────────────────────────────────

export type SafeLocationType =
  | 'hospital'
  | 'police_station'
  | 'clinic'
  | 'fire_station'
  | 'community_center'
  | 'school'
  | 'shelter';

export interface SafeLocation {
  id: string;
  name: string;
  type: SafeLocationType;
  location: GeoLocation;
  address: string;
  phone?: string;
  isOpen24h: boolean;
}

// ─── Notification Types ──────────────────────────────────────────────────────

export type NotificationType =
  | 'emergency_alert'
  | 'location_update'
  | 'responder_assigned'
  | 'incident_resolved'
  | 'wellness_check'
  | 'system';

export interface AppNotification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  body: string;
  incidentId?: string;
  data?: Record<string, unknown>;
  isRead: boolean;
  createdAt: string;
}

// ─── Veteran Support Types ───────────────────────────────────────────────────

export interface VeteranProfile {
  userId: string;
  serviceBranch?: string;
  serviceYears?: string;
  vaId?: string;
  supportContacts: VeteranSupportContact[];
  wellnessChecks: WellnessCheck[];
  communityResources: CommunityResource[];
}

export interface VeteranSupportContact {
  id: string;
  name: string;
  organization: string;
  phone: string;
  type: 'va_hotline' | 'crisis_line' | 'peer_support' | 'medical' | 'other';
}

export interface WellnessCheck {
  id: string;
  veteranId: string;
  requestedAt: string;
  respondedAt?: string;
  respondedBy?: string;
  status: 'pending' | 'completed' | 'missed';
  notes?: string;
}

export interface CommunityResource {
  id: string;
  name: string;
  description: string;
  category: string;
  phone?: string;
  address?: string;
  website?: string;
}

// ─── Admin Types ─────────────────────────────────────────────────────────────

export interface IncidentReport {
  totalIncidents: number;
  activeIncidents: number;
  resolvedToday: number;
  averageResponseTime: number; // in seconds
  incidentsBySeverity: Record<IncidentSeverity, number>;
  incidentsByRole: Record<UserRole, number>;
  topResponders: { id: string; name: string; responses: number }[];
}

export interface AuditLog {
  id: string;
  adminId: string;
  action: string;
  targetUserId?: string;
  targetIncidentId?: string;
  details: string;
  timestamp: string;
}

// ─── Navigation Types ────────────────────────────────────────────────────────

export type RootStackParamList = {
  Splash: undefined;
  Login: undefined;
  SignUp: undefined;
  RoleSelection: undefined;
  MainTabs: undefined;
  Countdown: { incidentId: string };
  ActiveEmergency: { incidentId: string };
  LiveMap: { incidentId: string };
  ContactForm: { contactId?: string };
  ProfileSettings: undefined;
  IncidentHistory: undefined;
  AdminDashboard: undefined;
  VeteranSupport: undefined;
  ResponderDashboard: undefined;
};

export type MainTabParamList = {
  Home: undefined;
  SafetyMap: undefined;
  FamilyDashboard: undefined;
  Contacts: undefined;
  Profile: undefined;
};

// ─── API Response Types ──────────────────────────────────────────────────────

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
}
