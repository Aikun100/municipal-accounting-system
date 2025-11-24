import { Budget } from "../models/Budget.js";
import { Transaction } from "../models/Transaction.js";
import { Op } from "sequelize";

export const listBudgets = async (req, res) => {
  try {
    const { department, year, status } = req.query;

    let whereClause = {};
    if (department) whereClause.department = { [Op.like]: `%${department}%` };
    if (year) whereClause.fiscalYear = year;
    if (status) whereClause.status = status;

    const budgets = await Budget.findAll({
      where: whereClause,
      order: [["fiscalYear", "DESC"], ["department", "ASC"]]
    });

    const departments = await Budget.findAll({
      attributes: ['department'],
      group: ['department'],
      order: [['department', 'ASC']]
    });

    const fiscalYears = await Budget.findAll({
      attributes: ['fiscalYear'],
      group: ['fiscalYear'],
      order: [['fiscalYear', 'DESC']]
    });

    res.render("budgets/list", {
      title: "Budget Management",
      budgets,
      departments: departments.map(d => d.department),
      fiscalYears: fiscalYears.map(y => y.fiscalYear),
      filters: { department, year, status }
    });
  } catch (error) {
    console.error("Budget list error:", error);
    req.flash("error_msg", "Error loading budgets");
    res.redirect("/dashboard");
  }
};

export const addBudgetPage = async (req, res) => {
  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 5 }, (_, i) => currentYear + i);

  res.render("budgets/add", {
    title: "Add New Budget",
    years
  });
};

export const addBudget = async (req, res) => {
  const { budgetCode, department, fiscalYear, allocatedAmount, description, fundSource, expenseClass } = req.body;

  try {
    // Check if budget code already exists
    const existingBudget = await Budget.findOne({ where: { budgetCode } });
    if (existingBudget) {
      req.flash("error_msg", "Budget code already exists");
      return res.redirect("/budgets/add");
    }

    await Budget.create({
      budgetCode: budgetCode.toUpperCase(),
      department,
      fiscalYear: parseInt(fiscalYear),
      allocatedAmount: parseFloat(allocatedAmount),
      description,
      fundSource,
      expenseClass
    });

    req.flash("success_msg", `Budget for ${department} created successfully`);
    res.redirect("/budgets");
  } catch (error) {
    console.error("Add budget error:", error);
    req.flash("error_msg", "Error creating budget");
    res.redirect("/budgets/add");
  }
};

export const viewBudget = async (req, res) => {
  try {
    const budget = await Budget.findByPk(req.params.id, {
      include: [{
        model: Transaction,
        as: "transactions",
        order: [["date", "DESC"]]
      }]
    });

    if (!budget) {
      req.flash("error_msg", "Budget not found");
      return res.redirect("/budgets");
    }

    res.render("budgets/view", {
      title: `Budget: ${budget.budgetCode}`,
      budget
    });
  } catch (error) {
    console.error("View budget error:", error);
    req.flash("error_msg", "Error loading budget details");
    res.redirect("/budgets");
  }
};

export const editBudgetPage = async (req, res) => {
  try {
    const budget = await Budget.findByPk(req.params.id);
    const currentYear = new Date().getFullYear();
    const years = Array.from({ length: 5 }, (_, i) => currentYear + i);

    if (!budget) {
      req.flash("error_msg", "Budget not found");
      return res.redirect("/budgets");
    }

    res.render("budgets/edit", {
      title: "Edit Budget",
      budget,
      years
    });
  } catch (error) {
    console.error("Edit budget page error:", error);
    req.flash("error_msg", "Error loading budget for editing");
    res.redirect("/budgets");
  }
};

export const updateBudget = async (req, res) => {
  const { department, fiscalYear, allocatedAmount, description, status, fundSource, expenseClass } = req.body;

  try {
    await Budget.update({
      department,
      fiscalYear: parseInt(fiscalYear),
      allocatedAmount: parseFloat(allocatedAmount),
      description,
      status,
      fundSource,
      expenseClass
    }, { where: { id: req.params.id } });

    req.flash("success_msg", "Budget updated successfully");
    res.redirect("/budgets");
  } catch (error) {
    console.error("Update budget error:", error);
    req.flash("error_msg", "Error updating budget");
    res.redirect(`/budgets/edit/${req.params.id}`);
  }
};

export const deleteBudget = async (req, res) => {
  try {
    const budget = await Budget.findByPk(req.params.id);
    if (!budget) {
      req.flash("error_msg", "Budget not found");
      return res.redirect("/budgets");
    }

    // Check if budget has transactions
    const transactionCount = await Transaction.count({ where: { budgetId: req.params.id } });
    if (transactionCount > 0) {
      req.flash("error_msg", "Cannot delete budget with existing transactions");
      return res.redirect("/budgets");
    }

    await Budget.destroy({ where: { id: req.params.id } });
    req.flash("success_msg", "Budget deleted successfully");
    res.redirect("/budgets");
  } catch (error) {
    console.error("Delete budget error:", error);
    req.flash("error_msg", "Error deleting budget");
    res.redirect("/budgets");
  }
};