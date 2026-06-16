// Authentication Service — handles sign-up, login, 2FA, role management
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  updateProfile,
  User as FirebaseUser,
} from 'firebase/auth';
import { doc, setDoc, getDoc, updateDoc, collection, query, where, getDocs } from 'firebase/firestore';
import { auth, db } from '../config/firebase';
import { User, UserRole, ApiResponse } from '../types';
import { generateId } from '../utils/helpers';

// ─── Auth State Observer ──────────────────────────────────────────────────────

export function subscribeToAuthChanges(
  callback: (user: FirebaseUser | null) => void
) {
  return onAuthStateChanged(auth, callback);
}

// ─── Sign Up ──────────────────────────────────────────────────────────────────

export async function signUp(
  email: string,
  password: string,
  displayName: string,
  role: UserRole,
  phone: string
): Promise<ApiResponse<User>> {
  try {
    const credential = await createUserWithEmailAndPassword(auth, email, password);
    const firebaseUser = credential.user;

    await updateProfile(firebaseUser, { displayName });

    const user: User = {
      id: firebaseUser.uid,
      email,
      displayName,
      phone,
      role,
      twoFactorEnabled: false,
      locationSharingConsent: false,
      audioRecordingConsent: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      isActive: true,
    };

    await setDoc(doc(db, 'users', firebaseUser.uid), user);

    return { success: true, data: user };
  } catch (error: any) {
    return { success: false, error: error.message || 'Sign up failed' };
  }
}

// ─── Login ────────────────────────────────────────────────────────────────────

export async function login(
  email: string,
  password: string
): Promise<ApiResponse<User>> {
  try {
    const credential = await signInWithEmailAndPassword(auth, email, password);
    const userDoc = await getDoc(doc(db, 'users', credential.user.uid));

    if (!userDoc.exists()) {
      return { success: false, error: 'User profile not found' };
    }

    return { success: true, data: userDoc.data() as User };
  } catch (error: any) {
    const message =
      error.code === 'auth/invalid-credential'
        ? 'Invalid email or password'
        : error.code === 'auth/too-many-requests'
        ? 'Too many attempts. Please try again later.'
        : error.message || 'Login failed';
    return { success: false, error: message };
  }
}

// ─── Logout ───────────────────────────────────────────────────────────────────

export async function logout(): Promise<ApiResponse<void>> {
  try {
    await firebaseSignOut(auth);
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

// ─── Get Current User ─────────────────────────────────────────────────────────

export async function getCurrentUser(): Promise<ApiResponse<User>> {
  try {
    const firebaseUser = auth.currentUser;
    if (!firebaseUser) {
      return { success: false, error: 'Not authenticated' };
    }

    const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
    if (!userDoc.exists()) {
      return { success: false, error: 'User profile not found' };
    }

    return { success: true, data: userDoc.data() as User };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

// ─── Update User Profile ──────────────────────────────────────────────────────

export async function updateUserProfile(
  userId: string,
  updates: Partial<User>
): Promise<ApiResponse<User>> {
  try {
    const userRef = doc(db, 'users', userId);
    await updateDoc(userRef, {
      ...updates,
      updatedAt: new Date().toISOString(),
    });

    const updatedDoc = await getDoc(userRef);
    return { success: true, data: updatedDoc.data() as User };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

// ─── Enable 2FA ───────────────────────────────────────────────────────────────

export async function enableTwoFactor(userId: string): Promise<ApiResponse<string>> {
  try {
    // Generate a verification code (in production, use a proper 2FA service)
    const code = Math.floor(100000 + Math.random() * 900000).toString();

    await updateDoc(doc(db, 'users', userId), {
      twoFactorEnabled: true,
      twoFactorSecret: code, // In production, encrypt this
      updatedAt: new Date().toISOString(),
    });

    // In production: send code via SMS or authenticator app
    return { success: true, data: code, message: '2FA code sent to your phone' };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

// ─── Verify 2FA ───────────────────────────────────────────────────────────────

export async function verifyTwoFactor(
  userId: string,
  code: string
): Promise<ApiResponse<boolean>> {
  try {
    const userDoc = await getDoc(doc(db, 'users', userId));
    const userData = userDoc.data();

    if (userData?.twoFactorSecret === code) {
      return { success: true, data: true };
    }

    return { success: false, error: 'Invalid verification code' };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

// ─── Get Users by Role ────────────────────────────────────────────────────────

export async function getUsersByRole(role: UserRole): Promise<ApiResponse<User[]>> {
  try {
    const q = query(collection(db, 'users'), where('role', '==', role));
    const snapshot = await getDocs(q);
    const users = snapshot.docs.map((d) => d.data() as User);
    return { success: true, data: users };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

// ─── Get User by ID ───────────────────────────────────────────────────────────

export async function getUserById(userId: string): Promise<ApiResponse<User>> {
  try {
    const userDoc = await getDoc(doc(db, 'users', userId));
    if (!userDoc.exists()) {
      return { success: false, error: 'User not found' };
    }
    return { success: true, data: userDoc.data() as User };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

// ─── Set Location/Audio Consent ───────────────────────────────────────────────

export async function setConsent(
  userId: string,
  consent: { locationSharing?: boolean; audioRecording?: boolean }
): Promise<ApiResponse<void>> {
  try {
    const updates: Record<string, unknown> = { updatedAt: new Date().toISOString() };
    if (consent.locationSharing !== undefined) {
      updates.locationSharingConsent = consent.locationSharing;
    }
    if (consent.audioRecording !== undefined) {
      updates.audioRecordingConsent = consent.audioRecording;
    }
    await updateDoc(doc(db, 'users', userId), updates);
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}
