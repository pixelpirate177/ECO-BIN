import User from '../models/User.js';
import Bin from '../models/Bin.js';
import DisposalHistory from '../models/DisposalHistory.js';
import { calculateEcoMetrics } from '../utils/creditCalculator.js';

/**
 * @desc    Get all smart bins status
 * @route   GET /api/bin
 * @access  Public
 */
export const getBins = async (req, res) => {
  try {
    const bins = await Bin.find({});
    return res.json(bins);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

/**
 * @desc    ESP32 IoT disposal trigger - adds credits and logs history
 * @route   POST /api/bin/dispose
 * @access  Public (Secured with ESP32_API_KEY header check)
 */
export const disposeWaste = async (req, res) => {
  try {
    const apiKey = req.headers['x-api-key'];
    const configuredApiKey = process.env.ESP32_API_KEY || 'ecobin_secure_esp32_iot_key_2026';

    if (!apiKey || apiKey !== configuredApiKey) {
      return res.status(401).json({ message: 'Unauthorized IoT hardware payload signature' });
    }

    const { userId, itemType: rawItemType, validWaste, binId } = req.body;

    if (!userId || !rawItemType || validWaste === undefined || !binId) {
      return res.status(400).json({
        message: 'Invalid payload: userId, itemType, validWaste, and binId are required fields',
      });
    }

    const itemType = rawItemType.toLowerCase();

    if (!validWaste) {
      return res.status(400).json({
        message: 'Disposal aborted: Invalid e-waste type detected by IoT proximity sensors',
      });
    }

    // Find the user
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: `Disposal rejected: Student User ID [${userId}] not registered` });
    }

    // Find or create the bin to record states
    let bin = await Bin.findOne({ binId });
    if (!bin) {
      // Create a default bin if it doesn't exist
      bin = await Bin.create({
        binId,
        location: 'Campus Main Lobby',
        status: 'online',
        fillLevel: 0,
      });
    }

    // Calculate credits and weights
    const { credits, defaultWeight, fillIncrement } = calculateEcoMetrics(itemType);

    // Create Disposal History Entry
    const history = await DisposalHistory.create({
      userId: user._id,
      itemType,
      creditsEarned: credits,
      weight: defaultWeight,
      binId,
    });

    // Update user stats
    user.greenCredits += credits;
    user.totalWaste += defaultWeight;

    // Gamification Badge evaluation
    if (user.totalWaste >= 10.0 && !user.badges.includes('Planet Guardian')) {
      user.badges.push('Planet Guardian');
    }
    if (user.totalWaste >= 5.0 && !user.badges.includes('Eco Master')) {
      user.badges.push('Eco Master');
    }
    if (user.totalWaste >= 2.0 && !user.badges.includes('Waste Warrior')) {
      user.badges.push('Waste Warrior');
    }

    await user.save();

    bin.fillLevel = Math.min(100, bin.fillLevel + fillIncrement);
    bin.lastDisposal = new Date();
    bin.status = 'online';
    bin.fillHistory.push({
      fillLevel: bin.fillLevel,
      timestamp: new Date(),
    });

    // Cap history array size at 50 logs
    if (bin.fillHistory.length > 50) {
      bin.fillHistory.shift();
    }
    await bin.save();

    return res.status(201).json({
      success: true,
      message: 'Electronic waste verified! Eco credits have been awarded.',
      creditsEarned: credits,
      weightCollected: defaultWeight,
      newCreditsTotal: user.greenCredits,
      newTotalWaste: user.totalWaste,
      badges: user.badges,
      binStatus: {
        binId: bin.binId,
        fillLevel: bin.fillLevel,
      },
    });
  } catch (error) {
    console.error('ESP32 Webhook Error:', error);
    return res.status(500).json({ message: error.message });
  }
};
