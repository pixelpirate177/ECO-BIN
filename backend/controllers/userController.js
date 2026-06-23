import User from '../models/User.js';
import DisposalHistory from '../models/DisposalHistory.js';
import Reward from '../models/Reward.js';
import RedeemedReward from '../models/RedeemedReward.js';

/**
 * @desc    Get user's green credits and total waste
 * @route   GET /api/users/credits
 * @access  Private
 */
export const getUserCredits = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('greenCredits totalWaste');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    return res.json(user);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

/**
 * @desc    Get user's e-waste disposal history
 * @route   GET /api/users/history
 * @access  Private
 */
export const getUserHistory = async (req, res) => {
  try {
    const { itemType, search } = req.query;
    const query = { userId: req.user._id };

    if (itemType && itemType !== 'all') {
      query.itemType = itemType;
    }

    const history = await DisposalHistory.find(query).sort({ timestamp: -1 });
    return res.json(history);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

/**
 * @desc    Redeem a campus reward
 * @route   POST /api/users/redeem
 * @access  Private
 */
export const redeemReward = async (req, res) => {
  try {
    const { rewardId } = req.body;

    if (!rewardId) {
      return res.status(400).json({ message: 'Please provide a reward ID' });
    }

    // Find the reward
    const reward = await Reward.findById(rewardId);
    if (!reward) {
      return res.status(404).json({ message: 'Reward item not found' });
    }

    // Check if in stock
    if (reward.stock <= 0) {
      return res.status(400).json({ message: 'Reward is currently out of stock' });
    }

    // Find user
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Check credits
    if (user.greenCredits < reward.requiredCredits) {
      return res.status(400).json({
        message: `Insufficient credits. You need ${reward.requiredCredits} credits, but only have ${user.greenCredits}.`,
      });
    }

    // Generate static alphanumeric voucher code
    const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let codeResult = 'ECB-';
    for (let i = 0; i < 8; i++) {
      codeResult += characters.charAt(Math.floor(Math.random() * characters.length));
    }

    // Deduct credits and save user
    user.greenCredits -= reward.requiredCredits;
    await user.save();

    // Deduct stock and save reward
    reward.stock -= 1;
    await reward.save();

    // Create redemption record
    const redemption = await RedeemedReward.create({
      userId: user._id,
      rewardId: reward._id,
      creditsSpent: reward.requiredCredits,
      code: codeResult,
      status: 'pending',
    });

    return res.status(201).json({
      message: 'Reward redeemed successfully!',
      redemption: {
        _id: redemption._id,
        rewardName: reward.rewardName,
        category: reward.category,
        code: redemption.code,
        creditsSpent: redemption.creditsSpent,
        status: redemption.status,
        redeemedAt: redemption.redeemedAt,
      },
      newCreditsBalance: user.greenCredits,
    });
  } catch (error) {
    console.error('Redeem Reward Error:', error);
    return res.status(500).json({ message: error.message });
  }
};

/**
 * @desc    Get user's redeemed rewards list
 * @route   GET /api/users/redeemed-rewards
 * @access  Private
 */
export const getUserRedeemedRewards = async (req, res) => {
  try {
    const redemptions = await RedeemedReward.find({ userId: req.user._id })
      .populate('rewardId', 'rewardName description category icon')
      .sort({ redeemedAt: -1 });

    return res.json(redemptions);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

/**
 * @desc    Get leaderboard rankings
 * @route   GET /api/users/leaderboard
 * @access  Public
 */
export const getLeaderboard = async (req, res) => {
  try {
    // Sort users by greenCredits (or totalWaste) descending, limit to top 20
    const leaders = await User.find({ role: 'student' })
      .select('name greenCredits totalWaste badges')
      .sort({ greenCredits: -1 })
      .limit(20);

    return res.json(leaders);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

/**
 * @desc    Update user profile details
 * @route   PUT /api/users/profile
 * @access  Private
 */
export const updateProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    user.name = req.body.name || user.name;
    if (req.body.password) {
      user.password = req.body.password;
    }

    const updatedUser = await user.save();

    return res.json({
      _id: updatedUser._id,
      name: updatedUser.name,
      email: updatedUser.email,
      role: updatedUser.role,
      greenCredits: updatedUser.greenCredits,
      totalWaste: updatedUser.totalWaste,
      badges: updatedUser.badges,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

/**
 * @desc    Get all active rewards from catalog
 * @route   GET /api/rewards
 * @access  Private
 */
export const getAllRewards = async (req, res) => {
  try {
    const rewards = await Reward.find({});
    return res.json(rewards);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

