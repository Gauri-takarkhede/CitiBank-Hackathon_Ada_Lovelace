import express from 'express';
import protect from '../middleware/auth.js';
import User from '../models/User.js';

const router = express.Router();

router.put('/profile', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    user.financialProfile = { ...user.financialProfile.toObject(), ...req.body, onboardingComplete: true };
    await user.save();
    res.json({ success: true, financialProfile: user.financialProfile });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/profile', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    res.json(user.financialProfile);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
