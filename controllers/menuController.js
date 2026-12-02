import MenuModel from '../models/menuModel.js';

export const getMenu = async (req, res) => {
  try {
    const menu = await MenuModel.get();
    res.json({ success: true, data: menu });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateMenu = async (req, res) => {
  try {
    const payload = req.body || {};
    if (payload.breakfastRate !== undefined && Number(payload.breakfastRate) < 0) {
      return res.status(400).json({ success: false, message: 'Breakfast rate cannot be negative' });
    }
    if (payload.lunchRate !== undefined && Number(payload.lunchRate) < 0) {
      return res.status(400).json({ success: false, message: 'Lunch rate cannot be negative' });
    }

    const updated = await MenuModel.save(payload);
    res.json({
      success: true,
      data: updated,
      message: 'Menu and meal pricing updated successfully',
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
