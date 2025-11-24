import { Transaction } from "../models/Transaction.js";
import { Budget } from "../models/Budget.js";
import { Op } from "sequelize";

export const listTransactions = async (req, res) => {
  try {
    const { type, status, budgetId, startDate, endDate } = req.query;

    let whereClause = {};
    if (type) whereClause.type = type;
    if (status) whereClause.status = status;
    if (budgetId) whereClause.budgetId = budgetId;

    if (startDate && endDate) {
      whereClause.date = {
        [Op.between]: [startDate, endDate]
      };
    }

    const transactions = await Transaction.findAll({
      where: whereClause,
      include: [{ model: Budget, as: "budget" }],
      order: [["date", "DESC"], ["createdAt", "DESC"]]
    });

    const budgets = await Budget.findAll({
      where: { status: 'active' },
      order: [['department', 'ASC']]
    });

    res.render("transactions/list", {
      title: "Transaction Management",
      transactions,
      budgets,
      filters: { type, status, budgetId, startDate, endDate }
    });
  } catch (error) {
    console.error("Transaction list error:", error);
    req.flash("error_msg", "Error loading transactions");
    res.redirect("/dashboard");
  }
};

export const addTransactionPage = async (req, res) => {
  try {
    const budgets = await Budget.findAll({
      where: { status: 'active' },
      order: [['department', 'ASC']]
    });

    // Generate transaction code
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    const baseCode = `TRX-${year}${month}${day}`;

    // Count today's transactions for sequence
    const todayStart = new Date(today.setHours(0, 0, 0, 0));
    const todayEnd = new Date(today.setHours(23, 59, 59, 999));
    const todayCount = await Transaction.count({
      where: {
        createdAt: {
          [Op.between]: [todayStart, todayEnd]
        }
      }
    });

    const transactionCode = `${baseCode}-${String(todayCount + 1).padStart(3, '0')}`;

    res.render("transactions/add", {
      title: "Record New Transaction",
      budgets,
      transactionCode,
      today: today.toISOString().split('T')[0]
    });
  } catch (error) {
    console.error("Add transaction page error:", error);
    req.flash("error_msg", "Error loading transaction form");
    res.redirect("/transactions");
  }
};

export const addTransaction = async (req, res) => {
  const {
    transactionCode,
    budgetId,
    type,
    amount,
    description,
    date,
    referenceNumber,
    obrNumber,
    dvNumber,
    payee
  } = req.body;

  try {
    // Check if transaction code already exists
    const existingTransaction = await Transaction.findOne({ where: { transactionCode } });
    if (existingTransaction) {
      req.flash("error_msg", "Transaction code already exists");
      return res.redirect("/transactions/add");
    }

    const budget = await Budget.findByPk(budgetId);
    if (!budget) {
      req.flash("error_msg", "Budget not found");
      return res.redirect("/transactions/add");
    }

    // Validate budget balance for expenses
    if (type === 'expense') {
      const currentBalance = parseFloat(budget.allocatedAmount) - parseFloat(budget.utilizedAmount);
      if (parseFloat(amount) > currentBalance) {
        req.flash("error_msg", "Insufficient budget balance");
        return res.redirect("/transactions/add");
      }
    }

    const transaction = await Transaction.create({
      transactionCode: transactionCode.toUpperCase(),
      budgetId: parseInt(budgetId),
      type,
      amount: parseFloat(amount),
      description,
      date,
      referenceNumber,
      obrNumber,
      dvNumber,
      payee,
      status: type === 'revenue' ? 'approved' : 'pending' // Auto-approve revenue
    });

    // Update budget utilized amount if approved
    if (transaction.status === 'approved') {
      await updateBudgetUtilization(budgetId, type, parseFloat(amount));
    }

    req.flash("success_msg", "Transaction recorded successfully");
    res.redirect("/transactions");
  } catch (error) {
    console.error("Add transaction error:", error);
    req.flash("error_msg", "Error recording transaction");
    res.redirect("/transactions/add");
  }
};

export const viewTransaction = async (req, res) => {
  try {
    const transaction = await Transaction.findByPk(req.params.id, {
      include: [{ model: Budget, as: "budget" }]
    });

    if (!transaction) {
      req.flash("error_msg", "Transaction not found");
      return res.redirect("/transactions");
    }

    res.render("transactions/view", {
      title: `Transaction: ${transaction.transactionCode}`,
      transaction
    });
  } catch (error) {
    console.error("View transaction error:", error);
    req.flash("error_msg", "Error loading transaction details");
    res.redirect("/transactions");
  }
};

export const editTransactionPage = async (req, res) => {
  try {
    const transaction = await Transaction.findByPk(req.params.id);
    const budgets = await Budget.findAll({
      where: { status: 'active' },
      order: [['department', 'ASC']]
    });

    if (!transaction) {
      req.flash("error_msg", "Transaction not found");
      return res.redirect("/transactions");
    }

    res.render("transactions/edit", {
      title: "Edit Transaction",
      transaction,
      budgets
    });
  } catch (error) {
    console.error("Edit transaction page error:", error);
    req.flash("error_msg", "Error loading transaction for editing");
    res.redirect("/transactions");
  }
};

export const updateTransaction = async (req, res) => {
  const {
    budgetId,
    type,
    amount,
    description,
    date,
    referenceNumber,
    obrNumber,
    dvNumber,
    payee
  } = req.body;

  try {
    const oldTransaction = await Transaction.findByPk(req.params.id);

    await Transaction.update({
      budgetId: parseInt(budgetId),
      type,
      amount: parseFloat(amount),
      description,
      date,
      referenceNumber,
      obrNumber,
      dvNumber,
      payee
    }, { where: { id: req.params.id } });

    // Update budget utilization if amount or type changed
    if (oldTransaction.amount !== parseFloat(amount) || oldTransaction.type !== type) {
      // Revert old amount
      await updateBudgetUtilization(oldTransaction.budgetId, oldTransaction.type, -parseFloat(oldTransaction.amount));
      // Apply new amount
      await updateBudgetUtilization(budgetId, type, parseFloat(amount));
    }

    req.flash("success_msg", "Transaction updated successfully");
    res.redirect("/transactions");
  } catch (error) {
    console.error("Update transaction error:", error);
    req.flash("error_msg", "Error updating transaction");
    res.redirect(`/transactions/edit/${req.params.id}`);
  }
};

export const approveTransaction = async (req, res) => {
  try {
    const transaction = await Transaction.findByPk(req.params.id);
    if (!transaction) {
      req.flash("error_msg", "Transaction not found");
      return res.redirect("/transactions");
    }

    if (transaction.status === 'approved') {
      req.flash("error_msg", "Transaction already approved");
      return res.redirect("/transactions");
    }

    await Transaction.update({
      status: 'approved',
      approvedBy: req.session.userId
    }, { where: { id: req.params.id } });

    // Update budget utilization
    await updateBudgetUtilization(transaction.budgetId, transaction.type, parseFloat(transaction.amount));

    req.flash("success_msg", "Transaction approved successfully");
    res.redirect("/transactions");
  } catch (error) {
    console.error("Approve transaction error:", error);
    req.flash("error_msg", "Error approving transaction");
    res.redirect("/transactions");
  }
};

export const rejectTransaction = async (req, res) => {
  try {
    const transaction = await Transaction.findByPk(req.params.id);
    if (!transaction) {
      req.flash("error_msg", "Transaction not found");
      return res.redirect("/transactions");
    }

    await Transaction.update({
      status: 'rejected',
      approvedBy: req.session.userId
    }, { where: { id: req.params.id } });

    req.flash("success_msg", "Transaction rejected");
    res.redirect("/transactions");
  } catch (error) {
    console.error("Reject transaction error:", error);
    req.flash("error_msg", "Error rejecting transaction");
    res.redirect("/transactions");
  }
};

export const deleteTransaction = async (req, res) => {
  try {
    const transaction = await Transaction.findByPk(req.params.id);
    if (!transaction) {
      req.flash("error_msg", "Transaction not found");
      return res.redirect("/transactions");
    }

    // Revert budget utilization if transaction was approved
    if (transaction.status === 'approved') {
      await updateBudgetUtilization(transaction.budgetId, transaction.type, -parseFloat(transaction.amount));
    }

    await Transaction.destroy({ where: { id: req.params.id } });
    req.flash("success_msg", "Transaction deleted successfully");
    res.redirect("/transactions");
  } catch (error) {
    console.error("Delete transaction error:", error);
    req.flash("error_msg", "Error deleting transaction");
    res.redirect("/transactions");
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
    // Revenue doesn't affect utilization

    await Budget.update(
      { utilizedAmount: newUtilizedAmount },
      { where: { id: budgetId } }
    );
  }
}