import { UserRole } from '../types';

// ─── Date / Time ──────────────────────────────────────────────────────────────

export function formatTimeAgo(dateString: string): string {
  const now = new Date();
  const date = new Date(dateString);
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (seconds < 60) return 'Just now';
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;
  return date.toLocaleDateString();
}

export function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}

export function formatDateTime(dateString: string): string {
  return new Date(dateString).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatTime(dateString: string): string {
  return new Date(dateString).toLocaleString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

// ─── Location ─────────────────────────────────────────────────────────────────

export function calculateDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  // Haversine formula — returns distance in km
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function toRad(deg: number): number {
  return deg * (Math.PI / 180);
}

export function formatDistance(km: number): string {
  if (km < 1) return `${Math.round(km * 1000)}m away`;
  return `${km.toFixed(1)}km away`;
}

// ─── Phone ────────────────────────────────────────────────────────────────────

export function formatPhone(phone: string): string {
  const cleaned = phone.replace(/\D/g, '');
  if (cleaned.length === 10) {
    return `(${cleaned.slice(0, 3)}) ${cleaned.slice(3, 6)}-${cleaned.slice(6)}`;
  }
  if (cleaned.length === 11) {
    return `+${cleaned[0]} (${cleaned.slice(1, 4)}) ${cleaned.slice(4, 7)}-${cleaned.slice(7)}`;
  }
  return phone;
}

export function isValidPhone(phone: string): boolean {
  const cleaned = phone.replace(/\D/g, '');
  return cleaned.length >= 10 && cleaned.length <= 15;
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// ─── Role Helpers ─────────────────────────────────────────────────────────────

export function getRoleDisplayName(role: UserRole): string {
  const names: Record<UserRole, string> = {
    child: 'Child',
    veteran: 'Veteran',
    senior: 'Senior',
    caregiver: 'Caregiver',
    volunteer: 'Volunteer Responder',
    admin: 'Administrator',
  };
  return names[role];
}

export function getRoleIcon(role: UserRole): string {
  const icons: Record<UserRole, string> = {
    child: 'person',
    veteran: 'shield',
    senior: 'accessibility',
    caregiver: 'heart',
    volunteer: 'hands-helping',
    admin: 'admin-panel-settings',
  };
  return icons[role];
}

export function isDependentRole(role: UserRole): boolean {
  return role === 'child' || role === 'senior' || role === 'veteran';
}

export function isSupervisorRole(role: UserRole): boolean {
  return role === 'caregiver' || role === 'admin';
}

// ─── Incident Helpers ─────────────────────────────────────────────────────────

export function getIncidentStatusColor(status: string): string {
  const colors: Record<string, string> = {
    active: '#DC2626',
    responding: '#F59E0B',
    resolved: '#16A34A',
    cancelled: '#6B7280',
    false_alarm: '#9CA3AF',
    pending: '#F59E0B',
    accepted: '#2563EB',
    declined: '#6B7280',
    on_scene: '#16A34A',
  };
  return colors[status] || '#6B7280';
}

export function getSeverityColor(severity: string): string {
  const colors: Record<string, string> = {
    low: '#F59E0B',
    medium: '#F97316',
    high: '#DC2626',
    critical: '#7C2D12',
  };
  return colors[severity] || '#6B7280';
}

// ─── Validation ───────────────────────────────────────────────────────────────

export function isStrongPassword(password: string): { valid: boolean; message: string } {
  if (password.length < 8) {
    return { valid: false, message: 'Password must be at least 8 characters' };
  }
  if (!/[A-Z]/.test(password)) {
    return { valid: false, message: 'Password must contain an uppercase letter' };
  }
  if (!/[a-z]/.test(password)) {
    return { valid: false, message: 'Password must contain a lowercase letter' };
  }
  if (!/[0-9]/.test(password)) {
    return { valid: false, message: 'Password must contain a number' };
  }
  return { valid: true, message: 'Password is strong' };
}

// ─── Misc ─────────────────────────────────────────────────────────────────────

export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

export function truncate(str: string, maxLength: number): string {
  if (str.length <= maxLength) return str;
  return str.slice(0, maxLength - 3) + '...';
}

export function debounce<T extends (...args: unknown[]) => unknown>(
  fn: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timer: ReturnType<typeof setTimeout>;
  return (...args: Parameters<T>) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}
