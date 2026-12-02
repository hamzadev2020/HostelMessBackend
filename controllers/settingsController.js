import SettingsModel from '../models/settingsModel.js';

export const getSettings = async (req, res) => {
  try {
    const settings = await SettingsModel.get();
    res.json({ success: true, data: settings });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateSettings = async (req, res) => {
  try {
    const payload = req.body || {};
    if (payload.defaultDailyRate !== undefined && Number(payload.defaultDailyRate) <= 0) {
      return res.status(400).json({ success: false, message: 'Default daily rate must be positive' });
    }
    const updated = await SettingsModel.save(payload);
    res.json({ success: true, data: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
