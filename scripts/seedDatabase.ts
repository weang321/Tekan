// Seed Database — Creates demo users, contacts, incidents for development
// Run: npx ts-node scripts/seedDatabase.ts
import { initializeApp } from 'firebase/app';
import { getAuth, createUserWithEmailAndPassword } from 'firebase/auth';
import { getFirestore, setDoc, doc, collection } from 'firebase/firestore';

// Use the same config as the app
const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY || 'YOUR_API_KEY',
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN || 'YOUR_PROJECT.firebaseapp.com',
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID || 'YOUR_PROJECT_ID',
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET || 'YOUR_PROJECT.appspot.com',
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || 'YOUR_SENDER_ID',
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID || 'YOUR_APP_ID',
  databaseURL: process.env.EXPO_PUBLIC_FIREBASE_DATABASE_URL || 'https://YOUR_PROJECT.firebaseio.com',
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// ─── Seed Data ────────────────────────────────────────────────────────────────

const DEMO_USERS = [
  {
    email: 'senior@tekan.app',
    password: 'Tekan123!',
    displayName: 'Grandma Rose',
    role: 'senior',
    phone: '+15551234567',
  },
  {
    email: 'caregiver@tekan.app',
    password: 'Tekan123!',
    displayName: 'Sarah Johnson',
    role: 'caregiver',
    phone: '+15551234568',
  },
  {
    email: 'child@tekan.app',
    password: 'Tekan123!',
    displayName: 'Tommy Johnson',
    role: 'child',
    phone: '+15551234569',
  },
  {
    email: 'veteran@tekan.app',
    password: 'Tekan123!',
    displayName: 'James Wilson',
    role: 'veteran',
    phone: '+15551234570',
    isVeteran: true,
  },
  {
    email: 'volunteer@tekan.app',
    password: 'Tekan123!',
    displayName: 'Alex Martinez',
    role: 'volunteer',
    phone: '+15551234571',
  },
  {
    email: 'admin@tekan.app',
    password: 'Tekan123!',
    displayName: 'Admin User',
    role: 'admin',
    phone: '+15551234572',
  },
];

const DEMO_CONTACTS = [
  {
    userId: 'senior_rose',
    name: 'Sarah Johnson',
    phone: '+15551234568',
    relationship: 'Daughter',
    isPrimary: true,
    isCaregiver: true,
  },
  {
    userId: 'senior_rose',
    name: 'Dr. Michael Chen',
    phone: '+15559876543',
    relationship: 'Doctor',
    isPrimary: false,
    isCaregiver: false,
  },
  {
    userId: 'senior_rose',
    name: 'Neighbor Betty',
    phone: '+15555551234',
    relationship: 'Neighbor',
    isPrimary: false,
    isCaregiver: false,
  },
  {
    userId: 'child_tommy',
    name: 'Sarah Johnson',
    phone: '+15551234568',
    relationship: 'Mother',
    isPrimary: true,
    isCaregiver: true,
  },
  {
    userId: 'child_tommy',
    name: 'Dad Johnson',
    phone: '+15551234580',
    relationship: 'Father',
    isPrimary: false,
    isCaregiver: false,
  },
  {
    userId: 'veteran_james',
    name: 'VA Support Line',
    phone: '988',
    relationship: 'VA Hotline',
    isPrimary: true,
    isCaregiver: false,
  },
];

const DEMO_SAFE_LOCATIONS = [
  {
    id: 'safe_1', name: 'City General Hospital', type: 'hospital',
    location: { latitude: 3.1412, longitude: 101.689, timestamp: '' },
    address: 'Jalan Pahang, 50586 KL', phone: '+60326987888', isOpen24h: true,
  },
  {
    id: 'safe_2', name: 'Central Police Station', type: 'police_station',
    location: { latitude: 3.138, longitude: 101.692, timestamp: '' },
    address: 'Jalan Tun Perak, 50050 KL', phone: '+60320719999', isOpen24h: true,
  },
  {
    id: 'safe_3', name: 'Klinik Kesihatan', type: 'clinic',
    location: { latitude: 3.145, longitude: 101.696, timestamp: '' },
    address: 'Jalan Tun Razak, 50400 KL', phone: '+60326125555', isOpen24h: false,
  },
];

// ─── Seed Function ────────────────────────────────────────────────────────────

async function seedDatabase() {
  console.log('🌱 Seeding Tekan database...\n');

  // Create users
  for (const userData of DEMO_USERS) {
    try {
      const credential = await createUserWithEmailAndPassword(
        auth,
        userData.email,
        userData.password
      );

      const userId = credential.user.uid;
      const roleKey = userData.role;

      const userDoc = {
        id: userId,
        email: userData.email,
        displayName: userData.displayName,
        phone: userData.phone,
        role: userData.role,
        twoFactorEnabled: false,
        locationSharingConsent: true,
        audioRecordingConsent: true,
        isVeteran: userData.isVeteran || false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        isActive: true,
      };

      await setDoc(doc(db, 'users', userId), userDoc);
      console.log(`✅ Created ${userData.role}: ${userData.email}`);
    } catch (error: any) {
      console.warn(`⚠️  Failed to create ${userData.email}: ${error.message}`);
    }
  }

  console.log('\n📞 Creating emergency contacts...');
  for (const contact of DEMO_CONTACTS) {
    try {
      const contactId = `contact_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;
      await setDoc(doc(db, 'emergency_contacts', contactId), {
        id: contactId,
        ...contact,
        createdAt: new Date().toISOString(),
      });
      console.log(`  ✅ ${contact.name} → ${contact.userId}`);
    } catch (error: any) {
      console.warn(`  ⚠️  Failed: ${error.message}`);
    }
  }

  console.log('\n📍 Creating safe locations...');
  for (const location of DEMO_SAFE_LOCATIONS) {
    try {
      await setDoc(doc(db, 'safe_locations', location.id), location);
      console.log(`  ✅ ${location.name}`);
    } catch (error: any) {
      console.warn(`  ⚠️  Failed: ${error.message}`);
    }
  }

  // Create volunteer record
  console.log('\n🤝 Creating volunteer profile...');
  try {
    await setDoc(doc(db, 'volunteers', 'vol_demo_1'), {
      id: 'vol_demo_1',
      userId: 'volunteer_user_id',
      status: 'available',
      skills: ['first_aid', 'cpr'],
      maxResponseDistance: 10,
      totalResponses: 0,
      rating: 5.0,
      isVerified: true,
    });
    console.log('  ✅ Volunteer profile created');
  } catch (error: any) {
    console.warn(`  ⚠️  Failed: ${error.message}`);
  }

  console.log('\n🎉 Seed complete!');
  console.log('\n📋 Demo accounts:');
  DEMO_USERS.forEach((u) => {
    console.log(`  ${u.role.padEnd(12)} ${u.email.padEnd(25)} Password: ${u.password}`);
  });
}

seedDatabase().catch(console.error);
