import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  plaidAccessToken: { type: String, default: null },
  plaidItemId: { type: String, default: null },
  financialProfile: {
    currentSavings: { type: Number, default: 0 },
    monthlyIncome: { type: Number, default: 0 },
    monthlyExpenses: { type: Number, default: 0 },
    savingsGoalAmount: { type: Number, default: 0 },
    savingsGoalDeadline: { type: String, default: '' },
    primaryGoal: { type: String, default: '' },
    riskAppetite: { type: String, enum: ['conservative', 'moderate', 'aggressive'], default: 'moderate' },
    investmentPreference: [{ type: String }],
    emergencyFund: { type: Number, default: 0 },
    existingDebts: { type: Number, default: 0 },
    dependents: { type: Number, default: 0 },
    insuranceCoverage: { type: Boolean, default: false },
    taxBracket: { type: String, default: '' },
    onboardingComplete: { type: Boolean, default: false }
  },
  locationAlerts: [{
    location: String,
    merchant: String,
    lat: Number,
    lng: Number,
    totalSpent: Number,
    visitCount: Number,
    lastVisit: Date,
    alertShown: Boolean
  }],
  createdAt: { type: Date, default: Date.now }
});

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

userSchema.methods.matchPassword = async function (password) {
  return bcrypt.compare(password, this.password);
};

export default mongoose.model('User', userSchema);
