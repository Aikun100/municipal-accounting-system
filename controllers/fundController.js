import { Fund } from "../models/Fund.js";
import { Budget } from "../models/Budget.js";
import { Transaction } from "../models/Transaction.js";
import { Op } from "sequelize";

// List all funds
export const listFunds = async (req, res) => {
    try {
        const { fiscalYear, fundType, status } = req.query;

        let whereClause = {};
        if (fiscalYear) whereClause.fiscalYear = fiscalYear;
        if (fundType) whereClause.fundType = fundType;
        if (status === 'active') whereClause.isActive = true;
        if (status === 'inactive') whereClause.isActive = false;

        const funds = await Fund.findAll({
            where: whereClause,
            order: [['fiscalYear', 'DESC'], ['fundCode', 'ASC']]
        });

        // Get unique fiscal years for filter
        const fiscalYears = await Fund.findAll({
            attributes: ['fiscalYear'],
            group: ['fiscalYear'],
            order: [['fiscalYear', 'DESC']]
        });

        res.render("funds/list", {
            title: "Fund Management",
            funds,
            fiscalYears: fiscalYears.map(f => f.fiscalYear),
            filters: { fiscalYear, fundType, status }
        });
    } catch (error) {
        console.error("Fund list error:", error);
        req.flash("error_msg", "Error loading funds");
        res.redirect("/dashboard");
    }
};

// Add fund page
export const addFundPage = (req, res) => {
    const currentYear = new Date().getFullYear();
    const years = Array.from({ length: 5 }, (_, i) => currentYear + i);

    res.render("funds/add", {
        title: "Create New Fund",
        years
    });
};

// Create new fund
export const addFund = async (req, res) => {
    const { fundCode, fundName, fundType, description, fiscalYear, authorizedBy } = req.body;

    try {
        // Check if fund code already exists
        const existingFund = await Fund.findOne({ where: { fundCode: fundCode.toUpperCase() } });
        if (existingFund) {
            req.flash("error_msg", "Fund code already exists");
            return res.redirect("/funds/add");
        }

        await Fund.create({
            fundCode: fundCode.toUpperCase(),
            fundName,
            fundType,
            description,
            fiscalYear: parseInt(fiscalYear),
            authorizedBy,
            currentBalance: 0,
            totalRevenue: 0,
            totalExpenditure: 0,
            isActive: true
        });

        req.flash("success_msg", `Fund ${fundCode} created successfully`);
        res.redirect("/funds");
    } catch (error) {
        console.error("Add fund error:", error);
        req.flash("error_msg", "Error creating fund");
        res.redirect("/funds/add");
    }
};

// View fund details
export const viewFund = async (req, res) => {
    try {
        const fund = await Fund.findByPk(req.params.id);

        if (!fund) {
            req.flash("error_msg", "Fund not found");
            return res.redirect("/funds");
        }

        // Get budgets allocated to this fund
        const budgets = await Budget.findAll({
            where: { fundSource: fund.fundType },
            order: [['department', 'ASC']]
        });

        // Get transactions for this fund
        const transactions = await Transaction.findAll({
            include: [{
                model: Budget,
                as: 'budget',
                where: { fundSource: fund.fundType }
            }],
            order: [['date', 'DESC']],
            limit: 20
        });

        res.render("funds/view", {
            title: `Fund: ${fund.fundCode}`,
            fund,
            budgets,
            transactions
        });
    } catch (error) {
        console.error("View fund error:", error);
        req.flash("error_msg", "Error loading fund details");
        res.redirect("/funds");
    }
};

// Edit fund page
export const editFundPage = async (req, res) => {
    try {
        const fund = await Fund.findByPk(req.params.id);
        const currentYear = new Date().getFullYear();
        const years = Array.from({ length: 5 }, (_, i) => currentYear + i);

        if (!fund) {
            req.flash("error_msg", "Fund not found");
            return res.redirect("/funds");
        }

        res.render("funds/edit", {
            title: "Edit Fund",
            fund,
            years
        });
    } catch (error) {
        console.error("Edit fund page error:", error);
        req.flash("error_msg", "Error loading fund for editing");
        res.redirect("/funds");
    }
};

// Update fund
export const updateFund = async (req, res) => {
    const { fundName, fundType, description, fiscalYear, authorizedBy, isActive } = req.body;

    try {
        await Fund.update({
            fundName,
            fundType,
            description,
            fiscalYear: parseInt(fiscalYear),
            authorizedBy,
            isActive: isActive === 'on'
        }, { where: { id: req.params.id } });

        req.flash("success_msg", "Fund updated successfully");
        res.redirect("/funds");
    } catch (error) {
        console.error("Update fund error:", error);
        req.flash("error_msg", "Error updating fund");
        res.redirect(`/funds/edit/${req.params.id}`);
    }
};

// Delete fund
export const deleteFund = async (req, res) => {
    try {
        const fund = await Fund.findByPk(req.params.id);
        if (!fund) {
            req.flash("error_msg", "Fund not found");
            return res.redirect("/funds");
        }

        // Check if fund has any budgets or transactions
        const budgetCount = await Budget.count({ where: { fundSource: fund.fundType } });
        if (budgetCount > 0) {
            req.flash("error_msg", "Cannot delete fund with existing budgets");
            return res.redirect("/funds");
        }

        await Fund.destroy({ where: { id: req.params.id } });
        req.flash("success_msg", "Fund deleted successfully");
        res.redirect("/funds");
    } catch (error) {
        console.error("Delete fund error:", error);
        req.flash("error_msg", "Error deleting fund");
        res.redirect("/funds");
    }
};

// Fund summary report
export const fundSummary = async (req, res) => {
    try {
        const { fiscalYear } = req.query;
        const year = fiscalYear || new Date().getFullYear();

        const funds = await Fund.findAll({
            where: { fiscalYear: year, isActive: true },
            order: [['fundCode', 'ASC']]
        });

        // Calculate totals
        const summary = {
            totalRevenue: funds.reduce((sum, f) => sum + parseFloat(f.totalRevenue), 0),
            totalExpenditure: funds.reduce((sum, f) => sum + parseFloat(f.totalExpenditure), 0),
            totalBalance: funds.reduce((sum, f) => sum + parseFloat(f.currentBalance), 0),
            fundCount: funds.length
        };

        res.render("funds/summary", {
            title: "Fund Summary Report",
            funds,
            summary,
            fiscalYear: year
        });
    } catch (error) {
        console.error("Fund summary error:", error);
        req.flash("error_msg", "Error generating fund summary");
        res.redirect("/funds");
    }
};
