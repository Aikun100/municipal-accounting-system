import { Payment } from "../models/Payment.js";
import { Vendor } from "../models/Vendor.js";
import { Budget } from "../models/Budget.js";
import { Transaction } from "../models/Transaction.js";
import { Op } from "sequelize";

export const listPayments = async (req, res) => {
  try {
    const { status, vendorId, budgetId, dueDate } = req.query;
    
    let whereClause = {};
    if (status) whereClause.status = status;
    if (vendorId) whereClause.vendorId = vendorId;
    if (budgetId) whereClause.budgetId = budgetId;
    
    if (dueDate === 'overdue') {
      whereClause.dueDate = { [Op.lt]: new Date() };
      whereClause.status = { [Op.in]: ['pending', 'scheduled'] };
    }
    
    const payments = await Payment.findAll({ 
      where: whereClause,
      include: [
        { model: Vendor, as: "vendor" },
        { model: Budget, as: "budget" }
      ],
      order: [["dueDate", "ASC"]]
    });
    
    const vendors = await Vendor.findAll({
      where: { status: 'active' },
      order: [['companyName', 'ASC']]
    });
    
    const budgets = await Budget.findAll({
      where: { status: 'active' },
      order: [['department', 'ASC']]
    });

    res.render("payments/list", { 
      title: "Payment Management", 
      payments,
      vendors,
      budgets,
      filters: { status, vendorId, budgetId, dueDate }
    });
  } catch (error) {
    console.error("Payment list error:", error);
    req.flash("error_msg", "Error loading payments");
    res.redirect("/dashboard");
  }
};

export const addPaymentPage = async (req, res) => {
  try {
    const vendors = await Vendor.findAll({
      where: { status: 'active' },
      order: [['companyName', 'ASC']]
    });
    
    const budgets = await Budget.findAll({
      where: { status: 'active' },
      order: [['department', 'ASC']]
    });
    
    // Generate payment code
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const baseCode = `PAY-${year}${month}`;
    
    const paymentCount = await Payment.count({
      where: {
        createdAt: {
          [Op.gte]: new Date(today.getFullYear(), today.getMonth(), 1)
        }
      }
    });
    
    const paymentCode = `${baseCode}-${String(paymentCount + 1).padStart(3, '0')}`;

    res.render("payments/add", { 
      title: "Schedule New Payment",
      vendors,
      budgets,
      paymentCode,
      today: today.toISOString().split('T')[0]
    });
  } catch (error) {
    console.error("Add payment page error:", error);
    req.flash("error_msg", "Error loading payment form");
    res.redirect("/payments");
  }
};

export const addPayment = async (req, res) => {
  const { 
    paymentCode, vendorId, budgetId, amount, description, 
    dueDate, paymentMethod, recurrence 
  } = req.body;
  
  try {
    const payment = await Payment.create({ 
      paymentCode: paymentCode.toUpperCase(),
      vendorId: parseInt(vendorId),
      budgetId: parseInt(budgetId),
      amount: parseFloat(amount),
      description,
      dueDate,
      paymentMethod,
      recurrence,
      status: 'scheduled'
    });
    
    req.flash("success_msg", "Payment scheduled successfully");
    res.redirect("/payments");
  } catch (error) {
    console.error("Add payment error:", error);
    req.flash("error_msg", "Error scheduling payment");
    res.redirect("/payments/add");
  }
};

export const processPayment = async (req, res) => {
  try {
    const payment = await Payment.findByPk(req.params.id, {
      include: ['vendor', 'budget']
    });
    
    if (!payment) {
      req.flash("error_msg", "Payment not found");
      return res.redirect("/payments");
    }
    
    if (payment.status !== 'scheduled') {
      req.flash("error_msg", "Payment cannot be processed in current status");
      return res.redirect("/payments");
    }
    
    // Create transaction record
    await Transaction.create({
      transactionCode: `TRX-${payment.paymentCode}`,
      budgetId: payment.budgetId,
      type: 'expense',
      amount: payment.amount,
      description: `Payment to ${payment.vendor.companyName}: ${payment.description}`,
      date: new Date(),
      status: 'approved',
      approvedBy: req.session.userId,
      payee: payment.vendor.companyName,
      referenceNumber: payment.paymentCode
    });
    
    // Update payment status
    await Payment.update({ 
      status: 'paid',
      paymentDate: new Date(),
      approvedBy: req.session.userId
    }, { where: { id: req.params.id } });
    
    // Update budget utilization
    await updateBudgetUtilization(payment.budgetId, 'expense', parseFloat(payment.amount));
    
    req.flash("success_msg", "Payment processed successfully and transaction recorded");
    res.redirect("/payments");
  } catch (error) {
    console.error("Process payment error:", error);
    req.flash("error_msg", "Error processing payment");
    res.redirect("/payments");
  }
};

export const cancelPayment = async (req, res) => {
  try {
    const payment = await Payment.findByPk(req.params.id);
    
    if (!payment) {
      req.flash("error_msg", "Payment not found");
      return res.redirect("/payments");
    }
    
    if (payment.status === 'paid') {
      req.flash("error_msg", "Cannot cancel already paid payment");
      return res.redirect("/payments");
    }
    
    await Payment.update({ 
      status: 'cancelled',
      approvedBy: req.session.userId
    }, { where: { id: req.params.id } });
    
    req.flash("success_msg", "Payment cancelled successfully");
    res.redirect("/payments");
  } catch (error) {
    console.error("Cancel payment error:", error);
    req.flash("error_msg", "Error cancelling payment");
    res.redirect("/payments");
  }
};

// Helper function to update budget utilization
async function updateBudgetUtilization(budgetId, type, amount) {
  const budget = await Budget.findByPk(budgetId);
  if (budget) {
    let newUtilizedAmount = parseFloat(budget.utilizedAmount);
    
    if (type === 'expense') {
      newUtilizedAmount += amount;
    }
    
    await Budget.update(
      { utilizedAmount: newUtilizedAmount },
      { where: { id: budgetId } }
    );
  }
}