// Emergency Service — Core emergency activation, incident management, responder alerts
import {
  doc,
  setDoc,
  updateDoc,
  getDoc,
  collection,
  query,
  where,
  orderBy,
  getDocs,
  onSnapshot,
  Unsubscribe,
} from 'firebase/firestore';
import { ref, set, onValue, off, Database } from 'firebase/database';
import { db, rtdb } from '../config/firebase';
import {
  EmergencyIncident,
  EmergencyContact,
  GeoLocation,
  IncidentStatus,
  IncidentSeverity,
  ResponderAlert,
  VolunteerResponder,
  User,
  ApiResponse,
} from '../types';
import { generateId } from '../utils/helpers';
import * as notificationService from './notificationService';
import * as smsService from './smsService';
import * as locationService from './locationService';

// ─── Create Emergency Incident ────────────────────────────────────────────────

export async function createEmergencyIncident(
  userId: string,
  userRole: string,
  location: GeoLocation,
  severity: IncidentSeverity = 'high'
): Promise<ApiResponse<EmergencyIncident>> {
  try {
    const incident: EmergencyIncident = {
      id: generateId(),
      userId,
      userRole: userRole as any,
      status: 'active',
      severity,
      location,
      startedAt: new Date().toISOString(),
      responderIds: [],
      contactNotified: [],
      gpsUpdates: [location],
    };

    await setDoc(doc(db, 'incidents', incident.id), incident);

    // Write to real-time database for live tracking
    set(ref(rtdb, `active_incidents/${incident.id}`), {
      status: 'active',
      userId,
      latitude: location.latitude,
      longitude: location.longitude,
      updatedAt: new Date().toISOString(),
    });

    return { success: true, data: incident };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

// ─── Notify Emergency Contacts ────────────────────────────────────────────────

export async function notifyEmergencyContacts(
  incident: EmergencyIncident,
  contacts: EmergencyContact[],
  userName: string
): Promise<ApiResponse<{ pushSent: number; smsSent: number }>> {
  let pushSent = 0;
  let smsSent = 0;

  // Push notifications
  const tokens = contacts
    .filter((c) => c.notificationToken)
    .map((c) => c.notificationToken!);

  if (tokens.length > 0) {
    const pushResult = await notificationService.sendEmergencyPush(
      tokens,
      incident.id,
      userName,
      incident.location.address || `${incident.location.latitude}, ${incident.location.longitude}`
    );
    if (pushResult.success) {
      pushSent = tokens.length;
    }
  }

  // SMS fallback for contacts without push tokens or if push failed
  const smsContacts = contacts.filter(
    (c) => !c.notificationToken || pushSent === 0
  );

  if (smsContacts.length > 0) {
    const smsResult = await smsService.sendEmergencySMS(smsContacts, incident, userName);
    smsSent = smsResult.data?.sent || 0;
  }

  // Update incident with notified contacts
  const notifiedIds = contacts.map((c) => c.id);
  await updateDoc(doc(db, 'incidents', incident.id), {
    contactNotified: notifiedIds,
  });

  // Create in-app notifications for each contact
  for (const contact of contacts) {
    await notificationService.createInAppNotification(
      contact.userId,
      'emergency_alert',
      `🚨 ${userName} needs help!`,
      `Emergency activated at ${incident.location.address || 'unknown location'}. Tap to respond.`,
      incident.id
    );
  }

  return { success: true, data: { pushSent, smsSent } };
}

// ─── Alert Community Responders ───────────────────────────────────────────────

export async function alertNearbyResponders(
  incident: EmergencyIncident,
  maxDistance: number = 5 // km
): Promise<ApiResponse<number>> {
  try {
    // Get all available volunteers
    const q = query(
      collection(db, 'volunteers'),
      where('status', '==', 'available')
    );
    const snapshot = await getDocs(q);
    const volunteers = snapshot.docs.map((d) => ({
      id: d.id,
      ...d.data(),
    })) as (VolunteerResponder & { userId: string })[];

    // Filter by distance
    const nearby = volunteers.filter((v) => {
      if (!v.currentLocation) return false;
      const distance = calculateDistanceKm(
        incident.location.latitude,
        incident.location.longitude,
        v.currentLocation.latitude,
        v.currentLocation.longitude
      );
      return distance <= maxDistance && distance <= v.maxResponseDistance;
    });

    // Create alert for each nearby responder
    let alertCount = 0;
    for (const volunteer of nearby) {
      const distance = calculateDistanceKm(
        incident.location.latitude,
        incident.location.longitude,
        volunteer.currentLocation!.latitude,
        volunteer.currentLocation!.longitude
      );

      const alert: ResponderAlert = {
        id: generateId(),
        incidentId: incident.id,
        responderId: volunteer.id,
        distance,
        status: 'pending',
        alertedAt: new Date().toISOString(),
      };

      await setDoc(doc(db, 'responder_alerts', alert.id), alert);

      // Send push notification
      const userDoc = await getDoc(doc(db, 'users', volunteer.userId));
      const user = userDoc.data() as User;
      if (user?.displayName) {
        await notificationService.createInAppNotification(
          volunteer.userId,
          'responder_assigned',
          '🚨 Emergency Nearby',
          `An emergency is ${distance.toFixed(1)}km from you. Tap to respond.`,
          incident.id
        );
      }

      alertCount++;
    }

    return { success: true, data: alertCount };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

// ─── Update Incident Location (GPS Refresh) ───────────────────────────────────

export async function updateIncidentLocation(
  incidentId: string,
  location: GeoLocation
): Promise<ApiResponse<void>> {
  try {
    // Update Firestore
    const incidentRef = doc(db, 'incidents', incidentId);
    const incidentDoc = await getDoc(incidentRef);
    const incidentData = incidentDoc.data() as EmergencyIncident;

    await updateDoc(incidentRef, {
      location,
      gpsUpdates: [...(incidentData.gpsUpdates || []), location].slice(-50), // Keep last 50
    });

    // Update real-time database
    set(ref(rtdb, `active_incidents/${incidentId}`), {
      latitude: location.latitude,
      longitude: location.longitude,
      updatedAt: new Date().toISOString(),
    });

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

// ─── Update Incident Status ───────────────────────────────────────────────────

export async function updateIncidentStatus(
  incidentId: string,
  status: IncidentStatus,
  notes?: string
): Promise<ApiResponse<void>> {
  try {
    const updates: Record<string, unknown> = {
      status,
      ...(notes ? { notes } : {}),
    };

    if (status === 'resolved') {
      updates.resolvedAt = new Date().toISOString();
    } else if (status === 'cancelled') {
      updates.cancelledAt = new Date().toISOString();
    }

    await updateDoc(doc(db, 'incidents', incidentId), updates);

    // Clean up real-time database if resolved/cancelled
    if (status === 'resolved' || status === 'cancelled') {
      set(ref(rtdb, `active_incidents/${incidentId}`), null);
    }

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

// ─── Responder Actions ────────────────────────────────────────────────────────

export async function responderAcceptAlert(
  alertId: string,
  responderId: string
): Promise<ApiResponse<void>> {
  try {
    await updateDoc(doc(db, 'responder_alerts', alertId), {
      status: 'responding',
      respondedAt: new Date().toISOString(),
    });

    // Update incident with responder
    const alertDoc = await getDoc(doc(db, 'responder_alerts', alertId));
    const alertData = alertDoc.data() as ResponderAlert;

    const incidentRef = doc(db, 'incidents', alertData.incidentId);
    const incidentDoc = await getDoc(incidentRef);
    const incident = incidentDoc.data() as EmergencyIncident;

    await updateDoc(incidentRef, {
      responderIds: [...new Set([...incident.responderIds, responderId])],
      status: 'responding',
    });

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function responderDeclineAlert(
  alertId: string
): Promise<ApiResponse<void>> {
  try {
    await updateDoc(doc(db, 'responder_alerts', alertId), {
      status: 'declined',
    });
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function responderMarkOnScene(
  alertId: string
): Promise<ApiResponse<void>> {
  try {
    await updateDoc(doc(db, 'responder_alerts', alertId), {
      status: 'on_scene',
      arrivedAt: new Date().toISOString(),
    });
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

// ─── Get Incident ─────────────────────────────────────────────────────────────

export async function getIncident(
  incidentId: string
): Promise<ApiResponse<EmergencyIncident>> {
  try {
    const docSnap = await getDoc(doc(db, 'incidents', incidentId));
    if (!docSnap.exists()) {
      return { success: false, error: 'Incident not found' };
    }
    return { success: true, data: docSnap.data() as EmergencyIncident };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

// ─── Get User Incidents ───────────────────────────────────────────────────────

export async function getUserIncidents(
  userId: string
): Promise<ApiResponse<EmergencyIncident[]>> {
  try {
    const q = query(
      collection(db, 'incidents'),
      where('userId', '==', userId),
      orderBy('startedAt', 'desc')
    );
    const snapshot = await getDocs(q);
    const incidents = snapshot.docs.map((d) => d.data() as EmergencyIncident);
    return { success: true, data: incidents };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

// ─── Get Active Incidents (Admin) ─────────────────────────────────────────────

export async function getActiveIncidents(): Promise<ApiResponse<EmergencyIncident[]>> {
  try {
    const q = query(
      collection(db, 'incidents'),
      where('status', 'in', ['active', 'responding']),
      orderBy('startedAt', 'desc')
    );
    const snapshot = await getDocs(q);
    const incidents = snapshot.docs.map((d) => d.data() as EmergencyIncident);
    return { success: true, data: incidents };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

// ─── Subscribe to Incident Updates (Real-time) ────────────────────────────────

export function subscribeToIncident(
  incidentId: string,
  callback: (incident: EmergencyIncident | null) => void
): Unsubscribe {
  return onSnapshot(doc(db, 'incidents', incidentId), (docSnap) => {
    if (docSnap.exists()) {
      callback(docSnap.data() as EmergencyIncident);
    } else {
      callback(null);
    }
  });
}

// ─── Subscribe to Live Location (Real-time DB) ────────────────────────────────

export function subscribeToLiveLocation(
  incidentId: string,
  callback: (lat: number, lng: number) => void
): () => void {
  const locationRef = ref(rtdb, `active_incidents/${incidentId}`);

  const handler = onValue(locationRef, (snapshot) => {
    const data = snapshot.val();
    if (data) {
      callback(data.latitude, data.longitude);
    }
  });

  return () => off(locationRef, 'value', handler);
}

// ─── Get Responder Alerts for Incident ────────────────────────────────────────

export async function getResponderAlerts(
  incidentId: string
): Promise<ApiResponse<ResponderAlert[]>> {
  try {
    const q = query(
      collection(db, 'responder_alerts'),
      where('incidentId', '==', incidentId)
    );
    const snapshot = await getDocs(q);
    const alerts = snapshot.docs.map((d) => d.data() as ResponderAlert);
    return { success: true, data: alerts };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

// ─── Get Pending Alerts for Responder ─────────────────────────────────────────

export async function getPendingResponderAlerts(
  responderId: string
): Promise<ApiResponse<ResponderAlert[]>> {
  try {
    const q = query(
      collection(db, 'responder_alerts'),
      where('responderId', '==', responderId),
      where('status', '==', 'pending')
    );
    const snapshot = await getDocs(q);
    const alerts = snapshot.docs.map((d) => d.data() as ResponderAlert);
    return { success: true, data: alerts };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

// ─── Cancel Emergency ─────────────────────────────────────────────────────────

export async function cancelEmergency(
  incidentId: string
): Promise<ApiResponse<void>> {
  try {
    await updateIncidentStatus(incidentId, 'cancelled');
    locationService.stopLocationTracking();

    // Notify contacts of cancellation
    const incidentDoc = await getDoc(doc(db, 'incidents', incidentId));
    const incident = incidentDoc.data() as EmergencyIncident;

    const contactsQ = query(
      collection(db, 'emergency_contacts'),
      where('userId', '==', incident.userId)
    );
    const contactsSnap = await getDocs(contactsQ);
    const contacts = contactsSnap.docs.map((d) => d.data() as EmergencyContact);

    for (const contact of contacts) {
      if (contact.notificationToken) {
        await notificationService.createInAppNotification(
          contact.userId,
          'incident_resolved',
          'Emergency Cancelled',
          'The emergency has been cancelled.',
          incidentId
        );
      }
    }

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

// ─── Resolve Emergency ────────────────────────────────────────────────────────

export async function resolveEmergency(
  incidentId: string,
  notes?: string
): Promise<ApiResponse<void>> {
  try {
    await updateIncidentStatus(incidentId, 'resolved', notes);
    locationService.stopLocationTracking();
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function calculateDistanceKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}
