import Event from '../models/Event.js';
import Registration from '../models/Registration.js';
import User from '../models/User.js';

// @desc    Get comprehensive admin/organizer dashboard analytics
// @route   GET /api/admin/analytics
// @access  Private (Admin / Organizer)
export const getAdminAnalytics = async (req, res, next) => {
  try {
    const now = new Date();

    // 1. Basic Counts
    const totalEvents = await Event.countDocuments();
    const upcomingEvents = await Event.countDocuments({ date: { $gte: now }, status: 'published' });
    const completedEvents = await Event.countDocuments({
      $or: [{ date: { $lt: now } }, { status: 'completed' }]
    });
    const totalRegistrations = await Registration.countDocuments({ status: 'registered' });
    const totalStudents = await User.countDocuments({ role: 'student' });
    const totalUsers = await User.countDocuments();

    // 2. Capacity & Fill Rate Analysis
    const eventStats = await Event.aggregate([
      {
        $group: {
          _id: null,
          totalCapacity: { $sum: '$capacity' },
          totalRegistered: { $sum: '$registeredCount' }
        }
      }
    ]);

    const totalCapacity = eventStats[0]?.totalCapacity || 0;
    const overallFillRate = totalCapacity > 0
      ? Math.round(((eventStats[0]?.totalRegistered || 0) / totalCapacity) * 100)
      : 0;

    // 3. Category Breakdown
    const categoryStats = await Event.aggregate([
      {
        $group: {
          _id: '$category',
          eventCount: { $sum: 1 },
          totalRegistrations: { $sum: '$registeredCount' },
          totalCapacity: { $sum: '$capacity' }
        }
      },
      { $sort: { eventCount: -1 } }
    ]);

    // 4. Most Popular Events (by registrations)
    const topEvents = await Event.find({ status: { $in: ['published', 'completed'] } })
      .sort({ registeredCount: -1 })
      .limit(5)
      .select('title category registeredCount capacity venue date');

    // 5. Recent Registrations Activity Feed
    const recentRegistrations = await Registration.find({ status: 'registered' })
      .sort({ registeredAt: -1 })
      .limit(8)
      .populate('user', 'name email department')
      .populate('event', 'title category date');

    // 6. Registration Trend by Day (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const dailyRegistrations = await Registration.aggregate([
      {
        $match: {
          registeredAt: { $gte: sevenDaysAgo },
          status: 'registered'
        }
      },
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m-%d', date: '$registeredAt' }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    res.status(200).json({
      success: true,
      analytics: {
        totalEvents,
        upcomingEvents,
        completedEvents,
        totalRegistrations,
        totalStudents,
        totalUsers,
        totalCapacity,
        overallFillRate,
        categoryStats,
        topEvents,
        recentRegistrations,
        dailyRegistrations
      }
    });
  } catch (error) {
    next(error);
  }
};
