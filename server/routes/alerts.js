import express from 'express';
import protect from '../middleware/auth.js';
import User from '../models/User.js';

const router = express.Router();

// Calculate distance between two coordinates in km
const getDistance = (lat1, lng1, lat2, lng2) => {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

router.post('/check-location', protect, async (req, res) => {
  try {
    const { lat, lng, transactions } = req.body;
    const user = await User.findById(req.user._id);
    const profile = user.financialProfile;
    const alerts = [];

    // Build location spend map from transactions
    const locationMap = {};
    transactions?.forEach(t => {
      if (t.location?.lat && t.location?.lon && !t.necessary) {
        const key = `${Math.round(t.location.lat * 100) / 100}_${Math.round(t.location.lon * 100) / 100}`;
        if (!locationMap[key]) {
          locationMap[key] = { lat: t.location.lat, lng: t.location.lon, merchant: t.name, total: 0, count: 0 };
        }
        locationMap[key].total += t.amount;
        locationMap[key].count += 1;
      }
    });

    // Check if user is near any high-spend location
    if (lat && lng) {
      Object.values(locationMap).forEach(loc => {
        const dist = getDistance(lat, lng, loc.lat, loc.lng);
        if (dist < 0.5 && loc.total > 500) { // Within 500m and spent > ₹500
          const monthsToGoal = profile.savingsGoalAmount && profile.monthlyIncome
            ? Math.ceil(profile.savingsGoalAmount / ((profile.monthlyIncome - profile.monthlyExpenses) || 1))
            : null;
          
          alerts.push({
            type: 'location',
            severity: loc.total > 2000 ? 'high' : 'medium',
            merchant: loc.merchant,
            distance: Math.round(dist * 1000),
            totalSpent: loc.total,
            visitCount: loc.count,
            message: `⚠️ You've spent ₹${loc.total.toLocaleString('en-IN')} at ${loc.merchant} (${loc.count} visit${loc.count > 1 ? 's' : ''}).`,
            goalImpact: monthsToGoal ? `Spending here again could delay your "${profile.primaryGoal}" goal by ${Math.ceil(loc.total / ((profile.monthlyIncome - profile.monthlyExpenses) || 1) * 30)} days.` : null,
            suggestion: `Consider this before spending: Your goal is ₹${profile.savingsGoalAmount?.toLocaleString('en-IN')}. Every rupee counts!`
          });
        }
      });
    }

    res.json({ alerts, nearbyHighSpendLocations: Object.values(locationMap).filter(l => l.total > 500) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/spending-heatmap', protect, async (req, res) => {
  try {
    const { transactions } = req.query;
    // Return mock heatmap data based on Pune locations
    const heatmapData = [
      { lat: 18.5362, lng: 73.8938, weight: 8, label: 'Koregaon Park', totalSpent: 4200 },
      { lat: 18.5204, lng: 73.8567, weight: 5, label: 'FC Road', totalSpent: 1890 },
      { lat: 18.5089, lng: 73.9259, weight: 6, label: 'Magarpatta', totalSpent: 3200 },
      { lat: 18.5590, lng: 73.7868, weight: 4, label: 'Baner', totalSpent: 1880 },
      { lat: 18.5975, lng: 73.7617, weight: 3, label: 'Wakad', totalSpent: 1560 },
    ];
    res.json(heatmapData);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
