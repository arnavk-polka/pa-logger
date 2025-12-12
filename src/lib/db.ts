import { initializeApp, getApps, cert } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

if (!getApps().length) {
  const serviceAccount = process.env.FIREBASE_SERVICE_ACC_CONFIG
    ? JSON.parse(process.env.FIREBASE_SERVICE_ACC_CONFIG)
    : null;

  if (!serviceAccount) {
    throw new Error('FIREBASE_SERVICE_ACC_CONFIG environment variable is required');
  }

  initializeApp({
    credential: cert(serviceAccount),
  });
}

const db = getFirestore();
export default db;

