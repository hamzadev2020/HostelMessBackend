import { storage, getFirestore, DEFAULT_SETTINGS } from '../config/storage.js';

const SettingsModel = {
  DEFAULT_SETTINGS,

  async get() {
    const firestore = getFirestore();
    if (firestore) {
      const doc = await firestore.collection('system').doc('settings').get();
      if (!doc.exists) {
        await firestore.collection('system').doc('settings').set(DEFAULT_SETTINGS);
        return DEFAULT_SETTINGS;
      }
      return { ...DEFAULT_SETTINGS, ...doc.data() };
    }

    const data = storage.load();
    return data.settings ? { ...DEFAULT_SETTINGS, ...data.settings } : DEFAULT_SETTINGS;
  },

  async save(settingsPayload) {
    const current = await this.get();
    const updated = { ...current, ...settingsPayload };

    const firestore = getFirestore();
    if (firestore) {
      await firestore.collection('system').doc('settings').set(updated, { merge: true });
      return updated;
    }

    const data = storage.load();
    data.settings = updated;
    storage.save(data);
    return updated;
  },
};

export default SettingsModel;
