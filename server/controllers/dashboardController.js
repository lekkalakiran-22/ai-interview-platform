const Interview = require("../models/Interview");
const User = require("../models/user");

exports.getDashboard = async (req, res) => {
  try {
    const interviews = await Interview.find({
      user: req.user._id,
    }).sort({ createdAt: 1 });

    const totalInterviews = interviews.length;

    const averageScore =
      totalInterviews > 0
        ? (
            interviews.reduce(
              (sum, item) => sum + item.overallScore,
              0
            ) / totalInterviews
          ).toFixed(1)
        : 0;

    const bestScore =
      totalInterviews > 0
        ? Math.max(...interviews.map((i) => i.overallScore))
        : 0;

    const latestInterview =
      totalInterviews > 0
        ? interviews[interviews.length - 1]
        : null;

    const user = await User.findById(req.user._id).select("-password");

    const recentInterviews = await Interview.find({
      user: req.user._id,
    })
      .sort({ createdAt: -1 })
      .limit(5);

    const averageTechnicalScore =
      totalInterviews > 0
        ? Math.round(
            interviews.reduce(
              (sum, item) => sum + (item.technicalScore || 0),
              0
            ) / totalInterviews
          )
        : 0;

    const averageCommunicationScore =
      totalInterviews > 0
        ? Math.round(
            interviews.reduce(
              (sum, item) => sum + (item.communicationScore || 0),
              0
            ) / totalInterviews
          )
        : 0;

    const chartData = interviews.map((item, index) => ({
      interview: index + 1,
      score: item.overallScore,
      technical: item.technicalScore || 0,
      communication: item.communicationScore || 0,
      role: item.role,
      date: new Date(item.createdAt).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      }),
    }));

    const roleMap = {};

    interviews.forEach((item) => {
      if (!roleMap[item.role]) {
        roleMap[item.role] = {
          total: 0,
          count: 0,
        };
      }

      roleMap[item.role].total += item.overallScore;
      roleMap[item.role].count += 1;
    });

    const skillProgress = Object.keys(roleMap).map((role) => ({
      role,
      score: Math.round(
        roleMap[role].total / roleMap[role].count
      ),
    }));

    const weeklyActivity = [];

    for (let i = 6; i >= 0; i--) {
      const day = new Date();
      day.setHours(0, 0, 0, 0);
      day.setDate(day.getDate() - i);

      const hasInterview = interviews.some((item) => {
        const interviewDate = new Date(item.createdAt);
        interviewDate.setHours(0, 0, 0, 0);

        return interviewDate.getTime() === day.getTime();
      });

      weeklyActivity.push({
        day: day.toLocaleDateString("en-US", {
          weekday: "short",
        }),
        active: hasInterview,
      });
    }

    const interviewDays = [
      ...new Set(
        interviews.map((item) => {
          const d = new Date(item.createdAt);
          d.setHours(0, 0, 0, 0);
          return d.getTime();
        })
      ),
    ].sort((a, b) => b - a);

    let streak = 0;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    for (let i = 0; i < interviewDays.length; i++) {
      const checkDate = new Date(today);
      checkDate.setDate(today.getDate() - i);

      if (interviewDays.includes(checkDate.getTime())) {
        streak++;
      } else {
        break;
      }
    }

    res.json({
      success: true,
      user,

      analytics: {
        totalInterviews,
        averageScore,
        averageTechnicalScore,
        averageCommunicationScore,
        bestScore,
        latestScore: latestInterview
          ? latestInterview.overallScore
          : 0,
        streak,
      },
      recentInterviews,
      chartData,
      skillProgress,
      weeklyActivity,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};