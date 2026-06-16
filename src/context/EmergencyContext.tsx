// Emergency Context — Manages emergency state, audio recording, GPS tracking
import React, { createContext, useContext, useReducer, useCallback, useRef, ReactNode } from 'react';
import { Audio, Recording } from 'expo-av';
import {
  EmergencyIncident,
  EmergencyContact,
  GeoLocation,
  IncidentStatus,
  ApiResponse,
} from '../types';
import * as emergencyService from '../services/emergencyService';
import * as locationService from '../services/locationService';
import * as storageService from '../services/storageService';
import { useAuth } from './AuthContext';

// ─── State ────────────────────────────────────────────────────────────────────

interface EmergencyState {
  // Incident
  activeIncident: EmergencyIncident | null;
  incidentHistory: EmergencyIncident[];

  // Countdown
  isCountingDown: boolean;
  countdownSeconds: number;

  // Status
  isActive: boolean;
  isRecording: boolean;
  isTrackingLocation: boolean;
  isNotifyingContacts: boolean;

  // Contacts
  emergencyContacts: EmergencyContact[];

  // Location
  currentLocation: GeoLocation | null;

  // Error
  error: string | null;
}

const initialState: EmergencyState = {
  activeIncident: null,
  incidentHistory: [],
  isCountingDown: false,
  countdownSeconds: 3,
  isActive: false,
  isRecording: false,
  isTrackingLocation: false,
  isNotifyingContacts: false,
  emergencyContacts: [],
  currentLocation: null,
  error: null,
};

// ─── Actions ──────────────────────────────────────────────────────────────────

type EmergencyAction =
  | { type: 'START_COUNTDOWN' }
  | { type: 'CANCEL_COUNTDOWN' }
  | { type: 'SET_COUNTDOWN'; payload: number }
  | { type: 'SET_ACTIVE_INCIDENT'; payload: EmergencyIncident }
  | { type: 'UPDATE_INCIDENT'; payload: Partial<EmergencyIncident> }
  | { type: 'CLEAR_ACTIVE_INCIDENT' }
  | { type: 'SET_RECORDING'; payload: boolean }
  | { type: 'SET_TRACKING'; payload: boolean }
  | { type: 'SET_LOCATION'; payload: GeoLocation }
  | { type: 'SET_CONTACTS'; payload: EmergencyContact[] }
  | { type: 'SET_HISTORY'; payload: EmergencyIncident[] }
  | { type: 'SET_NOTIFYING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null };

function emergencyReducer(state: EmergencyState, action: EmergencyAction): EmergencyState {
  switch (action.type) {
    case 'START_COUNTDOWN':
      return { ...state, isCountingDown: true, countdownSeconds: 3 };
    case 'CANCEL_COUNTDOWN':
      return { ...state, isCountingDown: false, countdownSeconds: 3 };
    case 'SET_COUNTDOWN':
      return { ...state, countdownSeconds: action.payload };
    case 'SET_ACTIVE_INCIDENT':
      return { ...state, activeIncident: action.payload, isActive: true };
    case 'UPDATE_INCIDENT':
      return {
        ...state,
        activeIncident: state.activeIncident
          ? { ...state.activeIncident, ...action.payload }
          : null,
      };
    case 'CLEAR_ACTIVE_INCIDENT':
      return { ...state, activeIncident: null, isActive: false };
    case 'SET_RECORDING':
      return { ...state, isRecording: action.payload };
    case 'SET_TRACKING':
      return { ...state, isTrackingLocation: action.payload };
    case 'SET_LOCATION':
      return { ...state, currentLocation: action.payload };
    case 'SET_CONTACTS':
      return { ...state, emergencyContacts: action.payload };
    case 'SET_HISTORY':
      return { ...state, incidentHistory: action.payload };
    case 'SET_NOTIFYING':
      return { ...state, isNotifyingContacts: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload };
    default:
      return state;
  }
}

// ─── Context ──────────────────────────────────────────────────────────────────

interface EmergencyContextType extends EmergencyState {
  activateEmergency: () => Promise<void>;
  cancelEmergency: () => Promise<void>;
  resolveEmergency: (notes?: string) => Promise<void>;
  startCountdown: () => void;
  cancelCountdown: () => void;
  refreshContacts: () => Promise<void>;
  refreshHistory: () => Promise<void>;
}

const EmergencyContext = createContext<EmergencyContextType | undefined>(undefined);

// ─── Provider ─────────────────────────────────────────────────────────────────

export function EmergencyProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(emergencyReducer, initialState);
  const { user } = useAuth();
  const recordingRef = useRef<Recording | null>(null);
  const countdownTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // ─── Audio Recording ─────────────────────────────────────────────────────

  const startAudioRecording = useCallback(async () => {
    try {
      await Audio.requestPermissionsAsync();
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });

      const { recording } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY
      );

      recordingRef.current = recording;
      dispatch({ type: 'SET_RECORDING', payload: true });
    } catch (error) {
      console.warn('[Emergency] Failed to start audio recording:', error);
    }
  }, []);

  const stopAudioRecording = useCallback(async (): Promise<string | null> => {
    try {
      if (!recordingRef.current) return null;

      await recordingRef.current.stopAndUnloadAsync();
      const uri = recordingRef.current.getURI();
      recordingRef.current = null;
      dispatch({ type: 'SET_RECORDING', payload: false });

      return uri;
    } catch (error) {
      console.warn('[Emergency] Failed to stop audio recording:', error);
      dispatch({ type: 'SET_RECORDING', payload: false });
      return null;
    }
  }, []);

  // ─── Location Tracking ───────────────────────────────────────────────────

  const startLocationTracking = useCallback(
    (incidentId: string) => {
      locationService.startLocationTracking(
        async (location) => {
          dispatch({ type: 'SET_LOCATION', payload: location });
          await emergencyService.updateIncidentLocation(incidentId, location);
        },
        30000 // 30 seconds
      );
      dispatch({ type: 'SET_TRACKING', payload: true });
    },
    []
  );

  const stopLocationTracking = useCallback(() => {
    locationService.stopLocationTracking();
    dispatch({ type: 'SET_TRACKING', payload: false });
  }, []);

  // ─── Emergency Activation ────────────────────────────────────────────────

  const activateEmergency = useCallback(async () => {
    if (!user) return;

    try {
      dispatch({ type: 'SET_ERROR', payload: null });

      // 1. Get current location
      const locationResult = await locationService.getCurrentLocation();
      if (!locationResult.success || !locationResult.data) {
        dispatch({ type: 'SET_ERROR', payload: 'Could not get your location' });
        return;
      }

      const location = locationResult.data;
      dispatch({ type: 'SET_LOCATION', payload: location });

      // 2. Create incident record
      const incidentResult = await emergencyService.createEmergencyIncident(
        user.id,
        user.role,
        location
      );

      if (!incidentResult.success || !incidentResult.data) {
        dispatch({ type: 'SET_ERROR', payload: 'Failed to create emergency incident' });
        return;
      }

      const incident = incidentResult.data;
      dispatch({ type: 'SET_ACTIVE_INCIDENT', payload: incident });

      // 3. Start audio recording
      startAudioRecording();

      // 4. Start GPS tracking (every 30 seconds)
      startLocationTracking(incident.id);

      // 5. Notify emergency contacts
      dispatch({ type: 'SET_NOTIFYING', payload: true });
      await emergencyService.notifyEmergencyContacts(
        incident,
        state.emergencyContacts,
        user.displayName
      );
      dispatch({ type: 'SET_NOTIFYING', payload: false });

      // 6. Alert nearby community responders
      await emergencyService.alertNearbyResponders(incident);
    } catch (error: any) {
      dispatch({ type: 'SET_ERROR', payload: error.message });
    }
  }, [user, state.emergencyContacts, startAudioRecording, startLocationTracking]);

  // ─── Cancel Emergency ────────────────────────────────────────────────────

  const cancelEmergency = useCallback(async () => {
    if (!state.activeIncident) return;

    try {
      // Stop recording and upload if we have data
      const audioUri = await stopAudioRecording();
      if (audioUri && state.activeIncident) {
        await storageService.uploadAudioEvidence(
          state.activeIncident.id,
          user!.id,
          audioUri,
          0 // duration calculated from timestamps
        );
      }

      // Stop tracking
      stopLocationTracking();

      // Cancel in backend
      await emergencyService.cancelEmergency(state.activeIncident.id);

      dispatch({ type: 'CLEAR_ACTIVE_INCIDENT' });
    } catch (error: any) {
      dispatch({ type: 'SET_ERROR', payload: error.message });
    }
  }, [state.activeIncident, user, stopAudioRecording, stopLocationTracking]);

  // ─── Resolve Emergency ───────────────────────────────────────────────────

  const resolveEmergency = useCallback(
    async (notes?: string) => {
      if (!state.activeIncident) return;

      try {
        // Stop recording and upload
        const audioUri = await stopAudioRecording();
        if (audioUri) {
          await storageService.uploadAudioEvidence(
            state.activeIncident.id,
            user!.id,
            audioUri,
            0
          );
        }

        stopLocationTracking();
        await emergencyService.resolveEmergency(state.activeIncident.id, notes);
        dispatch({ type: 'CLEAR_ACTIVE_INCIDENT' });
      } catch (error: any) {
        dispatch({ type: 'SET_ERROR', payload: error.message });
      }
    },
    [state.activeIncident, user, stopAudioRecording, stopLocationTracking]
  );

  // ─── Countdown ───────────────────────────────────────────────────────────

  const startCountdown = useCallback(() => {
    dispatch({ type: 'START_COUNTDOWN' });

    let seconds = 3;
    countdownTimerRef.current = setInterval(() => {
      seconds--;
      dispatch({ type: 'SET_COUNTDOWN', payload: seconds });

      if (seconds <= 0) {
        if (countdownTimerRef.current) {
          clearInterval(countdownTimerRef.current);
          countdownTimerRef.current = null;
        }
        dispatch({ type: 'CANCEL_COUNTDOWN' });
        activateEmergency();
      }
    }, 1000);
  }, [activateEmergency]);

  const cancelCountdown = useCallback(() => {
    if (countdownTimerRef.current) {
      clearInterval(countdownTimerRef.current);
      countdownTimerRef.current = null;
    }
    dispatch({ type: 'CANCEL_COUNTDOWN' });
  }, []);

  // ─── Refresh ─────────────────────────────────────────────────────────────

  const refreshContacts = useCallback(async () => {
    // Contacts are managed through Firestore
    // This would fetch from the emergency_contacts collection
    // For now, we keep contacts in state
  }, []);

  const refreshHistory = useCallback(async () => {
    if (!user) return;
    const result = await emergencyService.getUserIncidents(user.id);
    if (result.success && result.data) {
      dispatch({ type: 'SET_HISTORY', payload: result.data });
    }
  }, [user]);

  return (
    <EmergencyContext.Provider
      value={{
        ...state,
        activateEmergency,
        cancelEmergency,
        resolveEmergency,
        startCountdown,
        cancelCountdown,
        refreshContacts,
        refreshHistory,
      }}
    >
      {children}
    </EmergencyContext.Provider>
  );
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useEmergency(): EmergencyContextType {
  const context = useContext(EmergencyContext);
  if (!context) {
    throw new Error('useEmergency must be used within an EmergencyProvider');
  }
  return context;
}
