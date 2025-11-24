import { Report } from "../models/Report.js";
import { Transaction } from "../models/Transaction.js";
import { Budget } from "../models/Budget.js";
import { Op } from "sequelize";

export const listReports = async (req, res) => {
  try {
    const reports = await Report.findAll({
      order: [["createdAt", "DESC"]]
    });

    res.render("reports/list", { 
      title: "Financial Reports", 
      reports
    });
  } catch (error) {
    console.error("Report list error:", error);
    req.flash("error_msg", "Error loading reports");
    res.redirect("/dashboard");
  }
};

export const generateReportPage = (req, res) => {
  const currentYear = new Date().getFullYear();
  const years = Array.from({length: 5}, (_, i) => currentYear - i);
  const months = [
    { value: '01', name: 'January' }, { value: '02', name: 'February' },
    { value: '03', name: 'March' }, { value: '04', name: 'April' },
    { value: '05', name: 'May' }, { value: '06', name: 'June' },
    { value: '07', name: 'July' }, { value: '08', name: 'August' },
    { value: '09', name: 'September' }, { value: '10', name: 'October' },
    { value: '11', name: 'November' }, { value: '12', name: 'December' }
  ];
  
  const quarters = [
    { value: 'Q1', name: 'First Quarter (Jan-Mar)' },
    { value: 'Q2', name: 'Second Quarter (Apr-Jun)' },
    { value: 'Q3', name: 'Third Quarter (Jul-Sep)' },
    { value: 'Q4', name: 'Fourth Quarter (Oct-Dec)' }
  ];

  res.render("reports/generate", { 
    title: "Generate Financial Report",
    years,
    months,
    quarters,
    currentYear
  });
};

export const generateFinancialReport = async (req, res) => {
  const { reportType, periodType, year, month, quarter, customName } = req.body;
  
  try {
    let startDate, endDate, periodLabel;
    
    // Calculate date range based on period type
    switch (periodType) {
      case 'monthly':
        startDate = new Date(year, month - 1, 1);
        endDate = new Date(year, month, 0);
        periodLabel = `${new Date(year, month - 1).toLocaleString('default', { month: 'long' })} ${year}`;
        break;
      case 'quarterly':
        const quarterStartMonth = (parseInt(quarter.replace('Q', '')) - 1) * 3;
        startDate = new Date(year, quarterStartMonth, 1);
        endDate = new Date(year, quarterStartMonth + 3, 0);
        periodLabel = `${quarter} ${year}`;
        break;
      case 'yearly':
        startDate = new Date(year, 0, 1);
        endDate = new Date(year, 11, 31);
        periodLabel = `Year ${year}`;
        break;
      case 'custom':
        periodLabel = customName || 'Custom Period';
        break;
    }

    // Fetch data for the report
    const transactions = await Transaction.findAll({
      where: {
        date: {
          [Op.between]: [startDate, endDate]
        },
        status: 'approved'
      },
      include: [{ model: Budget, as: "budget" }],
      order: [["date", "ASC"]]
    });

    const budgets = await Budget.findAll({
      where: { fiscalYear: year },
      order: [['department', 'ASC']]
    });

    // Calculate financial summary
    const revenue = transactions
      .filter(t => t.type === 'revenue')
      .reduce((sum, t) => sum + parseFloat(t.amount), 0);
    
    const expenses = transactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + parseFloat(t.amount), 0);
    
    const netBalance = revenue - expenses;

    // Budget utilization analysis
    const budgetAnalysis = budgets.map(budget => {
      const budgetTransactions = transactions.filter(t => t.budgetId === budget.id);
      const budgetExpenses = budgetTransactions
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + parseFloat(t.amount), 0);
      
      const utilizationRate = (budgetExpenses / parseFloat(budget.allocatedAmount)) * 100;
      
      return {
        department: budget.department,
        budgetCode: budget.budgetCode,
        allocated: parseFloat(budget.allocatedAmount),
        utilized: budgetExpenses,
        utilizationRate: utilizationRate.toFixed(2),
        balance: parseFloat(budget.allocatedAmount) - budgetExpenses
      };
    });

    // Top expenses
    const topExpenses = transactions
      .filter(t => t.type === 'expense')
      .sort((a, b) => parseFloat(b.amount) - parseFloat(a.amount))
      .slice(0, 10);

    // Revenue sources
    const revenueByDepartment = transactions
      .filter(t => t.type === 'revenue')
      .reduce((acc, t) => {
        const dept = t.budget.department;
        acc[dept] = (acc[dept] || 0) + parseFloat(t.amount);
        return acc;
      }, {});

    const reportData = {
      period: periodLabel,
      dateRange: { start: startDate, end: endDate },
      summary: {
        totalRevenue: revenue,
        totalExpenses: expenses,
        netBalance: netBalance,
        transactionCount: transactions.length
      },
      budgetAnalysis,
      topExpenses,
      revenueByDepartment,
      transactions: transactions.map(t => ({
        code: t.transactionCode,
        date: t.date,
        type: t.type,
        amount: parseFloat(t.amount),
        description: t.description,
        department: t.budget.department,
        payee: t.payee
      }))
    };

    // Save report to database
    const report = await Report.create({
      title: `${reportType} Report - ${periodLabel}`,
      type: reportType,
      period: periodLabel,
      generatedBy: req.session.userId,
      data: reportData,
      parameters: { reportType, periodType, year, month, quarter, customName }
    });

    req.flash("success_msg", `Financial report for ${periodLabel} generated successfully`);
    res.redirect("/reports");
  } catch (error) {
    console.error("Generate report error:", error);
    req.flash("error_msg", "Error generating financial report");
    res.redirect("/reports/generate");
  }
};

export const viewReport = async (req, res) => {
  try {
    const report = await Report.findByPk(req.params.id);
    
    if (!report) {
      req.flash("error_msg", "Report not found");
      return res.redirect("/reports");
    }
    
    res.render("reports/view", { 
      title: `Report: ${report.title}`,
      report
    });
  } catch (error) {
    console.error("View report error:", error);
    req.flash("error_msg", "Error loading report");
    res.redirect("/reports");
  }
};

export const deleteReport = async (req, res) => {
  try {
    await Report.destroy({ where: { id: req.params.id } });
    req.flash("success_msg", "Report deleted successfully");
    res.redirect("/reports");
  } catch (error) {
    console.error("Delete report error:", error);
    req.flash("error_msg", "Error deleting report");
    res.redirect("/reports");
  }
};