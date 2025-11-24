import { Transaction } from "../models/Transaction.js";
import { Budget } from "../models/Budget.js";
import { Payment } from "../models/Payment.js";
import { Vendor } from "../models/Vendor.js";
import { Op, Sequelize } from "sequelize";
import { sequelize } from "../models/db.js";

export const analyticsDashboard = async (req, res) => {
  try {
    const currentYear = new Date().getFullYear();
    const currentMonth = new Date().getMonth() + 1;

    // Monthly revenue and expense trends (last 6 months)
    const monthlyTrends = await Transaction.findAll({
      attributes: [
        [Sequelize.fn('YEAR', Sequelize.col('date')), 'year'],
        [Sequelize.fn('MONTH', Sequelize.col('date')), 'month'],
        [Sequelize.fn('SUM', Sequelize.literal('CASE WHEN type = "revenue" AND status = "approved" THEN amount ELSE 0 END')), 'revenue'],
        [Sequelize.fn('SUM', Sequelize.literal('CASE WHEN type = "expense" AND status = "approved" THEN amount ELSE 0 END')), 'expenses']
      ],
      where: {
        date: {
          [Op.gte]: new Date(currentYear, currentMonth - 7, 1) // Last 6 months
        }
      },
      group: ['year', 'month'],
      order: [['year', 'ASC'], ['month', 'ASC']],
      raw: true
    });

    // Department performance
    const departmentPerformance = await Budget.findAll({
      attributes: [
        'department',
        [Sequelize.fn('SUM', Sequelize.col('allocatedAmount')), 'totalAllocated'],
        [Sequelize.fn('SUM', Sequelize.col('utilizedAmount')), 'totalUtilized']
      ],
      group: ['department'],
      order: [[Sequelize.fn('SUM', Sequelize.col('allocatedAmount')), 'DESC']],
      raw: true
    });

    // Top vendors by payment amount
    const topVendors = await Payment.findAll({
      attributes: [
        'vendorId',
        [Sequelize.fn('SUM', Sequelize.col('amount')), 'totalPaid']
      ],
      where: {
        status: 'paid'
      },
      include: [{
        model: Vendor,
        as: 'vendor',
        attributes: ['companyName']
      }],
      group: ['vendorId'],
      order: [[Sequelize.fn('SUM', Sequelize.col('amount')), 'DESC']],
      limit: 5,
      raw: true
    });

    // Financial KPIs
    const kpis = await getFinancialKPIs();

    // Format monthly trends with percentages
    const formattedTrends = monthlyTrends.map(trend => {
      const revenue = parseFloat(trend.revenue) || 0;
      const expenses = parseFloat(trend.expenses) || 0;
      const total = revenue + expenses;
      
      return {
        ...trend,
        revenue,
        expenses,
        net: revenue - expenses,
        revenuePercent: total > 0 ? (revenue / total * 100).toFixed(1) : 0,
        expensesPercent: total > 0 ? (expenses / total * 100).toFixed(1) : 0
      };
    });

    // Format department performance
    const formattedDepartments = departmentPerformance.map(dept => {
      const allocated = parseFloat(dept.totalAllocated) || 0;
      const utilized = parseFloat(dept.totalUtilized) || 0;
      
      return {
        ...dept,
        totalAllocated: allocated,
        totalUtilized: utilized,
        utilizationRate: allocated > 0 ? (utilized / allocated * 100).toFixed(1) : 0,
        balance: allocated - utilized
      };
    });

    res.render("analytics/dashboard", {
      title: "Advanced Analytics",
      monthlyTrends: formattedTrends,
      departmentPerformance: formattedDepartments,
      topVendors,
      kpis,
      currentYear
    });
  } catch (error) {
    console.error("Analytics error:", error);
    req.flash("error_msg", "Error loading analytics data");
    res.redirect("/dashboard");
  }
};

export const financialReports = async (req, res) => {
  try {
    const { period, year } = req.query;
    const currentYear = year || new Date().getFullYear();

    res.render("analytics/financial-reports", {
      title: "Financial Reports",
      period: period || 'annual',
      year: currentYear
    });
  } catch (error) {
    console.error("Financial reports error:", error);
    req.flash("error_msg", "Error generating financial reports");
    res.redirect("/analytics");
  }
};

// Helper functions
async function getFinancialKPIs() {
  const currentYear = new Date().getFullYear();
  
  // Total Revenue
  const totalRevenue = await Transaction.sum('amount', {
    where: {
      type: 'revenue',
      status: 'approved',
      date: {
        [Op.gte]: new Date(currentYear, 0, 1),
        [Op.lte]: new Date(currentYear, 11, 31)
      }
    }
  });

  // Total Expenses
  const totalExpenses = await Transaction.sum('amount', {
    where: {
      type: 'expense',
      status: 'approved',
      date: {
        [Op.gte]: new Date(currentYear, 0, 1),
        [Op.lte]: new Date(currentYear, 11, 31)
      }
    }
  });

  // Budget Utilization Rate
  const budgetData = await Budget.findOne({
    attributes: [
      [Sequelize.fn('SUM', Sequelize.col('allocatedAmount')), 'totalAllocated'],
      [Sequelize.fn('SUM', Sequelize.col('utilizedAmount')), 'totalUtilized']
    ],
    raw: true
  });

  const totalAllocated = parseFloat(budgetData?.totalAllocated) || 0;
  const totalUtilized = parseFloat(budgetData?.totalUtilized) || 0;
  const utilizationRate = totalAllocated > 0 
    ? (totalUtilized / totalAllocated * 100).toFixed(1)
    : 0;

  // Pending Approvals
  const pendingApprovals = await Transaction.count({
    where: { status: 'pending' }
  });

  // Overdue Payments
  const overduePayments = await Payment.count({
    where: { 
      status: 'scheduled',
      dueDate: { [Op.lt]: new Date() }
    }
  });

  return {
    totalRevenue: totalRevenue || 0,
    totalExpenses: totalExpenses || 0,
    netBalance: (totalRevenue || 0) - (totalExpenses || 0),
    budgetUtilization: utilizationRate,
    pendingApprovals,
    overduePayments
  };
}