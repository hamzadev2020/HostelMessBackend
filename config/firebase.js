import { initializeApp, getApps, cert } from 'firebase-admin/app';
import { getFirestore as getAdminFirestore } from 'firebase-admin/firestore';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const MANUAL_SERVICE_ACCOUNT = {
  /*
  projectId: "your-firebase-project-id",
  clientEmail: "your-service-account-email@your-project.iam.gserviceaccount.com",
  privateKey: "-----BEGIN PRIVATE KEY-----\nYOUR_PRIVATE_KEY\n-----END PRIVATE KEY-----\n"
  */
};

let connected = false;
let firestoreConfigured = false;
let initErrorReason = null;

function getConfiguredFirestore() {
  const db = getAdminFirestore();
  if (!firestoreConfigured) {
    db.settings({ preferRest: true, ignoreUndefinedProperties: true });
    firestoreConfigured = true;
  }
  return db;
}

function initFirebase() {
  if (getApps().length > 0) {
    connected = true;
    return { db: getConfiguredFirestore(), isFirebaseConnected: true };
  }

  try {
    // 1. Environment Variables (.env or Vercel)
    if (process.env.FIREBASE_PROJECT_ID && process.env.FIREBASE_PRIVATE_KEY) {
      const privateKey = process.env.FIREBASE_PRIVATE_KEY
        .trim()
        .replace(/^["']|["']$/g, '')
        .replace(/\\n/g, '\n');
      initializeApp({
        credential: cert({
          projectId: process.env.FIREBASE_PROJECT_ID.trim(),
          clientEmail: (process.env.FIREBASE_CLIENT_EMAIL || '').trim(),
          privateKey,
        }),
      });
      console.log('✅ [Firebase Cloud] Connected via Environment Variables.');
      connected = true;
      return { db: getConfiguredFirestore(), isFirebaseConnected: true };
    }

    // 2. Local serviceAccountKey.json file
    const candidatePaths = [
      path.join(__dirname, '..', 'serviceAccountKey.json'),
      path.join(__dirname, 'serviceAccountKey.json'),
    ];
    const serviceAccountPath = candidatePaths.find((p) => fs.existsSync(p));
    if (serviceAccountPath) {
      const serviceAccount = JSON.parse(fs.readFileSync(serviceAccountPath, 'utf8'));
      initializeApp({
        credential: cert(serviceAccount),
      });
      console.log('✅ [Firebase Cloud] Connected via serviceAccountKey.json.');
      connected = true;
      return { db: getConfiguredFirestore(), isFirebaseConnected: true };
    }

    // 3. Manual Object inside this file
    if (MANUAL_SERVICE_ACCOUNT.projectId && MANUAL_SERVICE_ACCOUNT.privateKey) {
      initializeApp({
        credential: cert({
          projectId: MANUAL_SERVICE_ACCOUNT.projectId,
          clientEmail: MANUAL_SERVICE_ACCOUNT.clientEmail,
          privateKey: MANUAL_SERVICE_ACCOUNT.privateKey.replace(/\\n/g, '\n'),
        }),
      });
      console.log('✅ [Firebase Cloud] Connected via MANUAL_SERVICE_ACCOUNT.');
      connected = true;
      return { db: getConfiguredFirestore(), isFirebaseConnected: true };
    }

    // 4. Safe Local JSON DB Fallback
    initErrorReason = 'FIREBASE_PROJECT_ID or FIREBASE_PRIVATE_KEY env var is missing';
    console.log('ℹ️ [Firebase Notice] Credentials not provided; running with Local JSON DB (server/data/mess_db.json).');
    return { db: null, isFirebaseConnected: false };
  } catch (err) {
    initErrorReason = err.message;
    console.error('❌ [Firebase Error] Initialization failed:', err.message);
    console.log('⚡ Falling back to Local JSON DB so server stays active.');
    return { db: null, isFirebaseConnected: false };
  }
}

const firebaseInstance = initFirebase();

export function getFirestore() {
  return firebaseInstance.isFirebaseConnected ? getConfiguredFirestore() : null;
}

export function isFirebaseConnected() {
  return firebaseInstance.isFirebaseConnected;
}

export function getFirebaseError() {
  return initErrorReason;
}
