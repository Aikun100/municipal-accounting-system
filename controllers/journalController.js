import JournalEntry, { JournalItem } from "../models/JournalEntry.js";
import Account from "../models/Account.js";
import { sequelize } from "../models/db.js";

export const listJournals = async (req, res) => {
    try {
        const journals = await JournalEntry.findAll({
            order: [['date', 'DESC']],
            include: [{ model: JournalItem, include: [Account] }]
        });
        res.render("journals/list", {
            title: "Journal Entries",
            journals: journals.map(j => j.toJSON())
        });
    } catch (err) {
        console.error(err);
        req.flash("error_msg", "Could not load journals");
        res.redirect("/dashboard");
    }
};

export const addJournalPage = async (req, res) => {
    try {
        const accounts = await Account.findAll({ order: [['code', 'ASC']] });
        res.render("journals/add", {
            title: "New Journal Entry",
            accounts: accounts.map(a => a.toJSON())
        });
    } catch (err) {
        console.error(err);
        res.redirect("/journals");
    }
};

export const addJournal = async (req, res) => {
    const t = await sequelize.transaction();
    try {
        const { date, description, reference, items } = req.body;
        // items should be an array of { accountId, debit, credit }
        // If coming from a form, it might be separate arrays, need to parse.
        // Assuming JSON payload or parsed form data.

        // Simple validation
        let totalDebit = 0;
        let totalCredit = 0;
        const journalItems = [];

        // Handle form data structure (assuming items is an array of objects or parallel arrays)
        // For simplicity, let's assume the frontend sends a JSON string or we parse parallel arrays
        // Here I'll assume `items` is a JSON string if it comes from a hidden input, or we handle parallel arrays.
        // Let's assume parallel arrays: accountId[], debit[], credit[]

        const accountIds = req.body.accountId;
        const debits = req.body.debit;
        const credits = req.body.credit;

        if (!Array.isArray(accountIds)) {
            throw new Error("Invalid items data");
        }

        for (let i = 0; i < accountIds.length; i++) {
            const d = parseFloat(debits[i]) || 0;
            const c = parseFloat(credits[i]) || 0;
            totalDebit += d;
            totalCredit += c;
            journalItems.push({
                accountId: accountIds[i],
                debit: d,
                credit: c
            });
        }

        if (Math.abs(totalDebit - totalCredit) > 0.01) {
            throw new Error("Debits and Credits must balance");
        }

        const journal = await JournalEntry.create({
            date,
            description,
            reference,
            total_amount: totalDebit,
            status: 'Draft',
            createdBy: req.session.userId
        }, { transaction: t });

        for (const item of journalItems) {
            await JournalItem.create({
                journalId: journal.id,
                ...item
            }, { transaction: t });
        }

        await t.commit();
        req.flash("success_msg", "Journal Entry created successfully");
        res.redirect("/journals");

    } catch (err) {
        await t.rollback();
        console.error(err);
        req.flash("error_msg", err.message || "Error creating journal entry");
        res.redirect("/journals/add");
    }
};

export const viewJournal = async (req, res) => {
    try {
        const journal = await JournalEntry.findByPk(req.params.id, {
            include: [{ model: JournalItem, include: [Account] }]
        });
        if (!journal) return res.redirect("/journals");
        res.render("journals/view", { title: "View Journal", journal: journal.toJSON() });
    } catch (err) {
        console.error(err);
        res.redirect("/journals");
    }
};

export const postJournal = async (req, res) => {
    const t = await sequelize.transaction();
    try {
        const journal = await JournalEntry.findByPk(req.params.id, {
            include: [JournalItem]
        });

        if (!journal || journal.status === 'Posted') {
            throw new Error("Invalid journal or already posted");
        }

        // Update account balances
        for (const item of journal.JournalItems) {
            const account = await Account.findByPk(item.accountId, { transaction: t });
            // Logic depends on account type.
            // Asset/Expense: Debit increases, Credit decreases
            // Liability/Equity/Revenue: Credit increases, Debit decreases

            let change = 0;
            const isDebitNormal = ['Asset', 'Expense'].includes(account.type);

            if (isDebitNormal) {
                change = parseFloat(item.debit) - parseFloat(item.credit);
            } else {
                change = parseFloat(item.credit) - parseFloat(item.debit);
            }

            account.balance = parseFloat(account.balance) + change;
            await account.save({ transaction: t });
        }

        journal.status = 'Posted';
        await journal.save({ transaction: t });

        await t.commit();
        req.flash("success_msg", "Journal Posted Successfully");
        res.redirect("/journals");

    } catch (err) {
        await t.rollback();
        console.error(err);
        req.flash("error_msg", err.message);
        res.redirect("/journals");
    }
};
