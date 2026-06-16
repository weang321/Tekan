// Auth Context — Manages user authentication state throughout the app
import React, { createContext, useContext, useReducer, useEffect, ReactNode } from 'react';
import { User as FirebaseUser } from 'firebase/auth';
import { User, UserRole, ApiResponse } from '../types';
import * as authService from '../services/authService';

// ─── State ────────────────────────────────────────────────────────────────────

interface AuthState {
  user: User | null;
  firebaseUser: FirebaseUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  isOnboarded: boolean;
  error: string | null;
}

const initialState: AuthState = {
  user: null,
  firebaseUser: null,
  isLoading: true,
  isAuthenticated: false,
  isOnboarded: false,
  error: null,
};

// ─── Actions ──────────────────────────────────────────────────────────────────

type AuthAction =
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_USER'; payload: { user: User; firebaseUser: FirebaseUser } }
  | { type: 'UPDATE_USER'; payload: User }
  | { type: 'CLEAR_USER' }
  | { type: 'SET_ERROR'; payload: string }
  | { type: 'SET_ONBOARDED'; payload: boolean };

function authReducer(state: AuthState, action: AuthAction): AuthState {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    case 'SET_USER':
      return {
        ...state,
        user: action.payload.user,
        firebaseUser: action.payload.firebaseUser,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      };
    case 'UPDATE_USER':
      return { ...state, user: action.payload };
    case 'CLEAR_USER':
      return { ...initialState, isLoading: false, isOnboarded: state.isOnboarded };
    case 'SET_ERROR':
      return { ...state, error: action.payload, isLoading: false };
    case 'SET_ONBOARDED':
      return { ...state, isOnboarded: action.payload };
    default:
      return state;
  }
}

// ─── Context ──────────────────────────────────────────────────────────────────

interface AuthContextType extends AuthState {
  login: (email: string, password: string) => Promise<ApiResponse<User>>;
  signUp: (
    email: string,
    password: string,
    displayName: string,
    role: UserRole,
    phone: string
  ) => Promise<ApiResponse<User>>;
  logout: () => Promise<void>;
  updateProfile: (updates: Partial<User>) => Promise<ApiResponse<User>>;
  enable2FA: () => Promise<ApiResponse<string>>;
  verify2FA: (code: string) => Promise<ApiResponse<boolean>>;
  refreshUser: () => Promise<void>;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// ─── Provider ─────────────────────────────────────────────────────────────────

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(authReducer, initialState);

  // Listen to Firebase auth changes
  useEffect(() => {
    const unsubscribe = authService.subscribeToAuthChanges(async (firebaseUser) => {
      if (firebaseUser) {
        try {
          const result = await authService.getCurrentUser();
          if (result.success && result.data) {
            dispatch({
              type: 'SET_USER',
              payload: { user: result.data, firebaseUser },
            });
          } else {
            dispatch({ type: 'CLEAR_USER' });
          }
        } catch {
          dispatch({ type: 'CLEAR_USER' });
        }
      } else {
        dispatch({ type: 'CLEAR_USER' });
      }
    });

    return () => unsubscribe();
  }, []);

  // ─── Auth Methods ─────────────────────────────────────────────────────────

  const login = async (email: string, password: string) => {
    dispatch({ type: 'SET_LOADING', payload: true });
    const result = await authService.login(email, password);
    if (!result.success) {
      dispatch({ type: 'SET_ERROR', payload: result.error || 'Login failed' });
    }
    return result;
  };

  const signUp = async (
    email: string,
    password: string,
    displayName: string,
    role: UserRole,
    phone: string
  ) => {
    dispatch({ type: 'SET_LOADING', payload: true });
    const result = await authService.signUp(email, password, displayName, role, phone);
    if (!result.success) {
      dispatch({ type: 'SET_ERROR', payload: result.error || 'Sign up failed' });
    }
    return result;
  };

  const logout = async () => {
    await authService.logout();
    dispatch({ type: 'CLEAR_USER' });
  };

  const updateProfile = async (updates: Partial<User>) => {
    if (!state.user) {
      return { success: false as const, error: 'Not authenticated' };
    }
    const result = await authService.updateUserProfile(state.user.id, updates);
    if (result.success && result.data) {
      dispatch({ type: 'UPDATE_USER', payload: result.data });
    }
    return result;
  };

  const enable2FA = async () => {
    if (!state.user) {
      return { success: false as const, error: 'Not authenticated' };
    }
    return authService.enableTwoFactor(state.user.id);
  };

  const verify2FA = async (code: string) => {
    if (!state.user) {
      return { success: false as const, error: 'Not authenticated' };
    }
    return authService.verifyTwoFactor(state.user.id, code);
  };

  const refreshUser = async () => {
    if (!state.user) return;
    const result = await authService.getCurrentUser();
    if (result.success && result.data) {
      dispatch({ type: 'UPDATE_USER', payload: result.data });
    }
  };

  const clearError = () => dispatch({ type: 'SET_ERROR', payload: '' });

  return (
    <AuthContext.Provider
      value={{
        ...state,
        login,
        signUp,
        logout,
        updateProfile,
        enable2FA,
        verify2FA,
        refreshUser,
        clearError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
