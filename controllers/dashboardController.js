import { Transaction } from "../models/Transaction.js";
import { Budget } from "../models/Budget.js";
import { User } from "../models/User.js";
import { Report } from "../models/Report.js";
import { Vendor } from "../models/Vendor.js";
import { Payment } from "../models/Payment.js";
import { Op } from "sequelize";
import { sequelize } from "../models/db.js";

export const dashboardPage = async (req, res) => {
  const userId = req.session.userId;
  const userName = req.session.userName;
  const userRole = req.session.userRole;
  const userDepartment = req.session.userDepartment;
  
  try {
    // Basic counts
    const totalBudgets = await Budget.count();
    const totalTransactions = await Transaction.count();
    const totalUsers = await User.count({ where: { isActive: true } });
    const activeVendors = await Vendor.count({ where: { status: 'active' } });
    
    // Financial calculations
    const revenueResult = await Transaction.findOne({
      attributes: [
        [sequelize.fn('SUM', sequelize.literal('CASE WHEN type = "revenue" AND status = "approved" THEN amount ELSE 0 END')), 'totalRevenue']
      ],
      raw: true
    });
    
    const expensesResult = await Transaction.findOne({
      attributes: [
        [sequelize.fn('SUM', sequelize.literal('CASE WHEN type = "expense" AND status = "approved" THEN amount ELSE 0 END')), 'totalExpenses']
      ],
      raw: true
    });
    
    const pendingTransactions = await Transaction.count({ 
      where: { status: 'pending' } 
    });
    
    const pendingPayments = await Payment.count({ 
      where: { status: ['pending', 'scheduled'] } 
    });
    
    const recentTransactions = await Transaction.findAll({ 
      limit: 8,
      order: [["createdAt", "DESC"]],
      include: [{ model: Budget, as: "budget" }]
    });
    
    // Budget utilization
    const budgetUtilization = await Budget.findAll({
      attributes: ['department', 'allocatedAmount', 'utilizedAmount'],
      limit: 6,
      order: [['allocatedAmount', 'DESC']]
    }).then(budgets => {
      return budgets.map(budget => {
        const utilizedAmount = parseFloat(budget.utilizedAmount);
        const allocatedAmount = parseFloat(budget.allocatedAmount);
        const utilizationRate = allocatedAmount > 0 ? (utilizedAmount / allocatedAmount) * 100 : 0;
        
        return {
          department: budget.department,
          allocatedAmount,
          utilizedAmount,
          utilizationRate: utilizationRate.toFixed(2),
          balance: allocatedAmount - utilizedAmount
        };
      });
    });
    
    // Recent reports
    const recentReports = await Report.findAll({
      limit: 5,
      order: [["createdAt", "DESC"]]
    });

    const revenue = parseFloat(revenueResult?.totalRevenue || 0);
    const expenses = parseFloat(expensesResult?.totalExpenses || 0);
    const balance = revenue - expenses;

    res.render("dashboard", {
      title: "Dashboard",
      userName,
      userRole,
      userDepartment,
      totalBudgets,
      totalTransactions,
      totalUsers,
      activeVendors,
      pendingTransactions,
      pendingPayments,
      recentTransactions,
      recentReports,
      budgetUtilization,
      revenue,
      expenses,
      balance,
      currentYear: new Date().getFullYear()
    });
  } catch (error) {
    console.error('Dashboard error:', error);
    res.render("dashboard", {
      title: "Dashboard",
      userName,
      userRole,
      userDepartment,
      totalBudgets: 0,
      totalTransactions: 0,
      totalUsers: 0,
      activeVendors: 0,
      pendingTransactions: 0,
      pendingPayments: 0,
      recentTransactions: [],
      recentReports: [],
      budgetUtilization: [],
      revenue: 0,
      expenses: 0,
      balance: 0,
      currentYear: new Date().getFullYear()
    });
  }
};