# Tekan — Emergency Assistance App

**Tekan** (Malay for "Press") is an emergency assistance mobile app designed for children, veterans, seniors, and vulnerable individuals. One tap activates a comprehensive emergency response: GPS sharing, contact notification, audio recording, and community responder alerts.

---

## Features

### Core
- **One-Tap Emergency Button** — Large, always-visible red button with 3-second countdown to prevent accidental activation
- **GPS Live Tracking** — Updates location every 30 seconds during active emergencies
- **Auto Audio Recording** — Records audio during emergencies and saves to secure cloud storage
- **Push Notifications + SMS Fallback** — Ensures contacts are reached regardless of connectivity

### Modules
| Module | Description |
|---|---|
| **Emergency Activation** | Creates incident, notifies contacts, alerts responders, starts recording |
| **Emergency Contacts** | Add/edit/remove contacts, set primary, caregiver management for dependents |
| **Community Responders** | Nearby volunteer alerts, accept/decline/mark on-scene, distance display |
| **Family Dashboard** | Caregiver monitors dependents, views live map, manages contacts |
| **Veteran Support** | Wellness checks, veteran support contacts, community resources |
| **Evidence Collection** | Auto-recorded audio linked to incidents, cloud-stored, permission-controlled |
| **Safety Map** | Live user location, nearby responders, hospitals, police, clinics, safe zones |
| **Admin Dashboard** | Active incidents, analytics, user management, response time reports |

### User Roles
- **Child** — Simple emergency access
- **Veteran** — Specialized support resources + wellness checks
- **Senior** — Large UI, simplified navigation
- **Caregiver** — Monitor dependents, manage their contacts
- **Volunteer Responder** — Receive and respond to nearby emergencies
- **Administrator** — Full system oversight, analytics, user management

### Security
- Two-factor authentication
- Encrypted database (Firebase)
- Role-based access control
- User consent for location and audio recording
- Audit logs for admin access

---

## Tech Stack

| Layer | Technology |
|---|---|
| **Framework** | React Native (Expo SDK 52) |
| **Language** | TypeScript |
| **Navigation** | React Navigation v6 (Stack + Bottom Tabs) |
| **Backend** | Firebase (Auth, Firestore, Realtime DB, Storage) |
| **State** | Context API + useReducer |
| **Maps** | react-native-maps |
| **Audio** | expo-av |
| **Location** | expo-location |
| **Notifications** | expo-notifications |
| **SMS** | Twilio / Vonage gateway (configurable) |

---

## Project Structure

```
tekan-app/
├── App.tsx                          # Entry point
├── app.json                         # Expo configuration
├── package.json
├── tsconfig.json
├── babel.config.js
├── scripts/
│   └── seedDatabase.ts              # Demo data seeder
└── src/
    ├── config/
    │   └── firebase.ts              # Firebase initialization
    ├── types/
    │   └── index.ts                 # All TypeScript interfaces
    ├── constants/
    │   └── theme.ts                 # Design system (colors, spacing, typography)
    ├── utils/
    │   └── helpers.ts               # Utility functions
    ├── services/
    │   ├── authService.ts           # Auth, 2FA, user management
    │   ├── emergencyService.ts      # Core emergency flow
    │   ├── locationService.ts       # GPS tracking, geocoding
    │   ├── notificationService.ts   # Push notifications
    │   ├── smsService.ts            # SMS fallback gateway
    │   └── storageService.ts        # Audio evidence upload
    ├── context/
    │   ├── AuthContext.tsx           # Authentication state
    │   └── EmergencyContext.tsx      # Emergency state + actions
    ├── navigation/
    │   └── AppNavigator.tsx          # Stack + Tab navigation
    ├── components/
    │   ├── EmergencyButton.tsx       # Large red SOS button
    │   ├── CountdownTimer.tsx        # 3-second countdown
    │   ├── ContactCard.tsx           # Emergency contact display
    │   ├── StatusBadge.tsx           # Incident status indicator
    │   └── MapViewComponent.tsx      # Safety map with markers
    └── screens/
        ├── SplashScreen.tsx          # Branded splash screen
        ├── LoginScreen.tsx           # Sign in
        ├── SignUpScreen.tsx          # Registration
        ├── RoleSelectionScreen.tsx   # Choose user role
        ├── HomeScreen.tsx            # Main emergency screen
        ├── CountdownScreen.tsx       # Emergency countdown
        ├── ActiveEmergencyScreen.tsx # Live emergency status
        ├── LiveLocationMapScreen.tsx # Full-screen live map
        ├── EmergencyContactsScreen.tsx # Manage contacts
        ├── FamilyDashboardScreen.tsx # Caregiver dashboard
        ├── SafetyMapScreen.tsx       # Nearby safe places
        ├── IncidentHistoryScreen.tsx # Past incidents
        ├── ProfileSettingsScreen.tsx # Profile + privacy settings
        ├── VeteranSupportScreen.tsx  # Veteran resources
        ├── VolunteerResponderScreen.tsx # Responder dashboard
        └── AdminDashboardScreen.tsx  # Admin panel
```

---

## Setup

### Prerequisites
- Node.js 18+
- npm or yarn
- Expo CLI (`npm install -g expo-cli`)
- Firebase project (free tier works)

### 1. Install Dependencies

```bash
cd tekan-app
npm install
```

### 2. Configure Firebase

1. Create a Firebase project at [console.firebase.google.com](https://console.firebase.google.com)
2. Enable these services:
   - **Authentication** (Email/Password)
   - **Cloud Firestore** (database)
   - **Realtime Database** (live location tracking)
   - **Storage** (audio evidence)
3. Copy your Firebase config
4. Create `.env` in project root:

```env
EXPO_PUBLIC_FIREBASE_API_KEY=your_api_key
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
EXPO_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
EXPO_PUBLIC_FIREBASE_APP_ID=your_app_id
EXPO_PUBLIC_FIREBASE_DATABASE_URL=https://your-project.firebaseio.com
EXPO_PUBLIC_PROJECT_ID=your-project-id
```

### 3. Configure SMS Gateway (Optional)

For SMS fallback, set up a Twilio or Vonage account and add:

```env
EXPO_PUBLIC_SMS_PROVIDER=twilio
EXPO_PUBLIC_SMS_API_KEY=your_twilio_sid
EXPO_PUBLIC_SMS_FROM_NUMBER=+1234567890
```

### 4. Seed Demo Data

```bash
npm run seed
```

Demo accounts:
| Role | Email | Password |
|---|---|---|
| Senior | senior@tekan.app | Tekan123! |
| Caregiver | caregiver@tekan.app | Tekan123! |
| Child | child@tekan.app | Tekan123! |
| Veteran | veteran@tekan.app | Tekan123! |
| Volunteer | volunteer@tekan.app | Tekan123! |
| Admin | admin@tekan.app | Tekan123! |

### 5. Run

```bash
# Start Expo dev server
npm start

# iOS simulator
npm run ios

# Android emulator
npm run android
```

---

## Design Principles

1. **One-Tap Emergency** — Maximum 1 step from any screen to activation
2. **Large Touch Targets** — Minimum 48x48pt, emergency button 180x180pt
3. **High Contrast** — WCAG AA compliant colors throughout
4. **Minimal Steps** — Emergency flow: press → 3s countdown → active
5. **Always Visible** — Emergency button accessible from every main screen
6. **Accessible** — Screen reader labels, scalable fonts, clear focus states
7. **Panic-Proof** — Cancel button during countdown, confirmation for resolve

---

## Firebase Security Rules

Recommended Firestore security rules (add in Firebase console):

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users can read/write their own data
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
      allow read: if request.auth != null && get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }

    // Emergency contacts - user and their caregivers
    match /emergency_contacts/{contactId} {
      allow read, write: if request.auth != null &&
        (resource.data.userId == request.auth.uid ||
         get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'caregiver' ||
         get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin');
    }

    // Incidents - creator, caregivers, admins
    match /incidents/{incidentId} {
      allow read: if request.auth != null &&
        (resource.data.userId == request.auth.uid ||
         get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role in ['caregiver', 'admin', 'volunteer']);
      allow create: if request.auth != null;
      allow update: if request.auth != null &&
        (resource.data.userId == request.auth.uid ||
         get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role in ['admin', 'volunteer']);
    }

    // Evidence - user and authorized caregivers
    match /evidence/{evidenceId} {
      allow read: if request.auth != null && request.auth.uid in resource.data.accessPermissions;
      allow create: if request.auth != null;
    }

    // Notifications - user can read their own
    match /notifications/{notifId} {
      allow read: if request.auth != null && resource.data.userId == request.auth.uid;
      allow create: if request.auth != null;
      allow update: if request.auth != null && resource.data.userId == request.auth.uid;
    }
  }
}
```

---

## Screens

1. **Splash Screen** — Animated Tekan branding
2. **Login / Sign Up** — Simple auth with validation
3. **Role Selection** — Choose from 6 user roles
4. **Home Emergency Screen** — Large red button, quick actions
5. **Countdown Screen** — 3-second countdown with cancel
6. **Active Emergency Screen** — Live status, recording, GPS, responders
7. **Live Location Map** — Full-screen map with real-time updates
8. **Emergency Contacts** — CRUD contacts, set primary
9. **Family Dashboard** — Caregiver monitoring panel
10. **Volunteer Responder Dashboard** — Alert management, status toggle
11. **Veteran Support** — Wellness checks, support contacts, resources
12. **Incident History** — Past emergencies with filters
13. **Safety Map** — Nearby hospitals, police, clinics, responders
14. **Profile & Privacy Settings** — Consent management, 2FA, account
15. **Admin Dashboard** — Incidents, analytics, user management

---

## License

MIT
