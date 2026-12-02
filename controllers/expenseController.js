import ExpenseModel from '../models/expenseModel.js';
import { getTodayString } from '../utils/messCalculations.js';

export const listExpenses = async (req, res) => {
  try {
    const { date, month, category } = req.query;
    const expenses = await ExpenseModel.findAll({ date, month, category });
    const totalAmount = expenses.reduce((sum, e) => sum + (Number(e.totalPrice) || 0), 0);

    res.json({
      success: true,
      totalAmount,
      count: expenses.length,
      data: expenses,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createExpense = async (req, res) => {
  try {
    const { itemName, quantity, unit, pricePerUnit, purchaseDate, category, description } = req.body;

    if (!itemName || !String(itemName).trim()) {
      return res.status(400).json({ success: false, message: 'Item name is required' });
    }
    if (!quantity || Number(quantity) <= 0) {
      return res.status(400).json({ success: false, message: 'Valid quantity is required' });
    }
    if (pricePerUnit === undefined || pricePerUnit === '' || Number(pricePerUnit) < 0) {
      return res.status(400).json({ success: false, message: 'Valid price per unit is required' });
    }

    const qty = Number(quantity);
    const rate = Number(pricePerUnit);
    const totalPrice = Number.isFinite(qty * rate) ? qty * rate : 0;

    const newExpense = {
      itemName: String(itemName).trim(),
      quantity: qty,
      unit: unit || 'KG',
      pricePerUnit: rate,
      totalPrice,
      purchaseDate: purchaseDate || getTodayString(),
      category: category || 'Vegetables',
      description: description ? String(description).trim() : '',
      createdAt: new Date().toISOString(),
    };

    const saved = await ExpenseModel.save(newExpense);
    res.status(201).json({ success: true, data: saved });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateExpense = async (req, res) => {
  try {
    const existing = await ExpenseModel.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Expense not found' });
    }

    const { itemName, quantity, unit, pricePerUnit, purchaseDate, category, description } = req.body;
    if (!itemName || !String(itemName).trim()) {
      return res.status(400).json({ success: false, message: 'Item name is required' });
    }
    if (!quantity || Number(quantity) <= 0) {
      return res.status(400).json({ success: false, message: 'Valid quantity is required' });
    }
    if (pricePerUnit === undefined || pricePerUnit === '' || Number(pricePerUnit) < 0) {
      return res.status(400).json({ success: false, message: 'Valid price per unit is required' });
    }

    const qty = Number(quantity);
    const rate = Number(pricePerUnit);

    const updated = await ExpenseModel.save({
      ...existing,
      id: req.params.id,
      itemName: String(itemName).trim(),
      quantity: qty,
      unit: unit || existing.unit || 'KG',
      pricePerUnit: rate,
      totalPrice: Number.isFinite(qty * rate) ? qty * rate : 0,
      purchaseDate: purchaseDate || existing.purchaseDate || getTodayString(),
      category: category || existing.category || 'Vegetables',
      description: description !== undefined ? String(description).trim() : existing.description,
    });

    res.json({ success: true, data: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteExpense = async (req, res) => {
  try {
    const existing = await ExpenseModel.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Expense not found' });
    }
    await ExpenseModel.deleteById(req.params.id);
    res.json({ success: true, message: 'Expense deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
