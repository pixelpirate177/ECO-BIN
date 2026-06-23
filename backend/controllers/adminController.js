import User from '../models/User.js';
import Bin from '../models/Bin.js';
import DisposalHistory from '../models/DisposalHistory.js';
import Reward from '../models/Reward.js';
import RedeemedReward from '../models/RedeemedReward.js';

/**
 * @desc    Export cumulative recycling history as CSV
 * @route   GET /api/admin/export
 * @access  Private/Admin
 */
export const exportStats = async (req, res) => {
  try {
    const history = await DisposalHistory.find({})
      .populate('userId', 'name email')
      .sort({ timestamp: -1 });

    let csv = 'Timestamp,Student Name,Student Email,Item Type,Credits Earned,Weight (kg),Bin ID\n';
    
    history.forEach(log => {
      csv += `${new Date(log.timestamp).toISOString()},${log.userId?.name || 'Unknown'},${log.userId?.email || 'N/A'},${log.itemType},${log.creditsEarned},${log.weight},${log.binId}\n`;
    });

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=ecobin_sustainability_report.csv');
    return res.status(200).send(csv);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

/**
 * @desc    Get dashboard metrics & trends for admin panel
 * @route   GET /api/admin/stats
 * @access  Private/Admin
 */
export const getAdminStats = async (req, res) => {
  try {
    // 1. Core aggregates
    const totalUsers = await User.countDocuments({ role: 'student' });
    const totalBins = await Bin.countDocuments({});

    // Sum total waste from User models
    const userWasteAggregate = await User.aggregate([
      { $match: { role: 'student' } },
      { $group: { _id: null, total: { $sum: '$totalWaste' } } },
    ]);
    const totalWasteCollected = userWasteAggregate[0]?.total || 0;

    // Sum total credits currently in student possession
    const userCreditsAggregate = await User.aggregate([
      { $match: { role: 'student' } },
      { $group: { _id: null, total: { $sum: '$greenCredits' } } },
    ]);
    const currentActiveCredits = userCreditsAggregate[0]?.total || 0;

    // Total redemptions count
    const totalRedemptions = await RedeemedReward.countDocuments({});

    // 2. Waste item type breakdown for graphs
    const typeBreakdown = await DisposalHistory.aggregate([
      { $group: { _id: '$itemType', count: { $sum: 1 }, totalWeight: { $sum: '$weight' }, totalCredits: { $sum: '$creditsEarned' } } },
    ]);

    // 3. Recent redemptions (last 5)
    const recentRedemptions = await RedeemedReward.find({})
      .populate('userId', 'name email')
      .populate('rewardId', 'rewardName category')
      .sort({ redeemedAt: -1 })
      .limit(5);

    // 4. Monthly recycling trend (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
    const monthlyTrends = await DisposalHistory.aggregate([
      { $match: { timestamp: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: {
            year: { $year: '$timestamp' },
            month: { $month: '$timestamp' }
          },
          count: { $sum: 1 },
          weight: { $sum: '$weight' },
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    return res.json({
      summary: {
        totalUsers,
        totalBins,
        totalWasteCollected: parseFloat(totalWasteCollected.toFixed(2)),
        currentActiveCredits,
        totalRedemptions,
      },
      typeBreakdown,
      recentRedemptions,
      monthlyTrends,
    });
  } catch (error) {
    console.error('Admin Stats Error:', error);
    return res.status(500).json({ message: error.message });
  }
};

/**
 * @desc    Get all users list
 * @route   GET /api/admin/users
 * @access  Private/Admin
 */
export const getAdminUsers = async (req, res) => {
  try {
    const users = await User.find({}).sort({ createdAt: -1 });
    return res.json(users);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

/**
 * @desc    Modify user's active system role
 * @route   PUT /api/admin/users/:id/role
 * @access  Private/Admin
 */
export const updateUserRole = async (req, res) => {
  try {
    const { role } = req.body;
    if (!role || !['student', 'admin'].includes(role)) {
      return res.status(400).json({ message: 'Invalid role selection' });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    user.role = role;
    await user.save();

    return res.json({
      message: `User role modified to ${role} successfully.`,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

/**
 * @desc    Create new reward catalog item
 * @route   POST /api/admin/rewards
 * @access  Private/Admin
 */
export const createReward = async (req, res) => {
  try {
    const { rewardName, description, requiredCredits, category, icon, stock } = req.body;

    if (!rewardName || !description || !requiredCredits || !category) {
      return res.status(400).json({ message: 'Please provide rewardName, description, requiredCredits, and category' });
    }

    const rewardExists = await Reward.findOne({ rewardName });
    if (rewardExists) {
      return res.status(400).json({ message: 'Reward item with this name already exists' });
    }

    const reward = await Reward.create({
      rewardName,
      description,
      requiredCredits,
      category,
      icon: icon || 'Gift',
      stock: stock !== undefined ? stock : 100,
    });

    return res.status(201).json({
      message: 'New reward catalog item created!',
      reward,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

/**
 * @desc    Update reward catalog item
 * @route   PUT /api/admin/rewards/:id
 * @access  Private/Admin
 */
export const updateReward = async (req, res) => {
  try {
    const reward = await Reward.findById(req.params.id);
    if (!reward) {
      return res.status(404).json({ message: 'Reward item not found' });
    }

    reward.rewardName = req.body.rewardName || reward.rewardName;
    reward.description = req.body.description || reward.description;
    reward.requiredCredits = req.body.requiredCredits !== undefined ? req.body.requiredCredits : reward.requiredCredits;
    reward.category = req.body.category || reward.category;
    reward.icon = req.body.icon || reward.icon;
    reward.stock = req.body.stock !== undefined ? req.body.stock : reward.stock;

    const updatedReward = await reward.save();

    return res.json({
      message: 'Reward item updated successfully',
      reward: updatedReward,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

/**
 * @desc    Delete reward catalog item
 * @route   DELETE /api/admin/rewards/:id
 * @access  Private/Admin
 */
export const deleteReward = async (req, res) => {
  try {
    const reward = await Reward.findById(req.params.id);
    if (!reward) {
      return res.status(404).json({ message: 'Reward item not found' });
    }

    await reward.deleteOne();

    return res.json({ message: 'Reward item removed from database catalog successfully.' });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

/**
 * @desc    Reset physical bin fill level percentage
 * @route   POST /api/admin/bins/:id/reset
 * @access  Private/Admin
 */
export const resetBinFill = async (req, res) => {
  try {
    const bin = await Bin.findById(req.params.id);
    if (!bin) {
      return res.status(404).json({ message: 'Bin not found' });
    }

    bin.fillLevel = 0;
    bin.status = 'online';
    bin.fillHistory.push({
      fillLevel: 0,
      timestamp: new Date(),
    });
    await bin.save();

    return res.json({
      message: `Bin ${bin.binId} fill percentage reset to 0% successfully.`,
      bin,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};
