import { storage } from '../config/storage.js';
import { isFirebaseConnected, getFirebaseError } from '../config/firebase.js';

export const getHealth = (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    firebaseConnected: isFirebaseConnected(),
    firebaseError: isFirebaseConnected() ? null : getFirebaseError(),
    environment: process.env.NODE_ENV || 'development',
  });
};

export const getFirebaseStatus = (req, res) => {
  const connected = isFirebaseConnected();
  res.json({
    success: true,
    connected,
    message: connected
      ? '🔥 Firebase Cloud Firestore is ACTIVE and synced!'
      : 'ℹ️ Firebase credentials pending. Server is running safely on Local JSON DB mode.',
  });
};

export const resetDemoData = async (req, res) => {
  try {
    await storage.resetAll();
    res.json({ success: true, message: 'Demo data restored successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
