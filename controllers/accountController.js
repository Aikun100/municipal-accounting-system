import Account from "../models/Account.js";

export const listAccounts = async (req, res) => {
    try {
        const accounts = await Account.findAll({ order: [['code', 'ASC']] });
        res.render("accounts/list", {
            title: "Chart of Accounts",
            accounts: accounts.map(a => a.toJSON())
        });
    } catch (err) {
        console.error(err);
        req.flash("error_msg", "Could not load accounts");
        res.redirect("/dashboard");
    }
};

export const addAccountPage = (req, res) => {
    res.render("accounts/add", { title: "Add New Account" });
};

export const addAccount = async (req, res) => {
    try {
        const { code, name, type, description } = req.body;
        await Account.create({ code, name, type, description });
        req.flash("success_msg", "Account created successfully");
        res.redirect("/accounts");
    } catch (err) {
        console.error(err);
        req.flash("error_msg", "Error creating account");
        res.redirect("/accounts/add");
    }
};

export const editAccountPage = async (req, res) => {
    try {
        const account = await Account.findByPk(req.params.id);
        if (!account) {
            req.flash("error_msg", "Account not found");
            return res.redirect("/accounts");
        }
        res.render("accounts/edit", {
            title: "Edit Account",
            account: account.toJSON()
        });
    } catch (err) {
        console.error(err);
        res.redirect("/accounts");
    }
};

export const updateAccount = async (req, res) => {
    try {
        const { code, name, type, description } = req.body;
        await Account.update({ code, name, type, description }, {
            where: { id: req.params.id }
        });
        req.flash("success_msg", "Account updated successfully");
        res.redirect("/accounts");
    } catch (err) {
        console.error(err);
        req.flash("error_msg", "Error updating account");
        res.redirect("/accounts");
    }
};

export const deleteAccount = async (req, res) => {
    try {
        await Account.destroy({ where: { id: req.params.id } });
        req.flash("success_msg", "Account deleted successfully");
        res.redirect("/accounts");
    } catch (err) {
        console.error(err);
        req.flash("error_msg", "Error deleting account");
        res.redirect("/accounts");
    }
};
