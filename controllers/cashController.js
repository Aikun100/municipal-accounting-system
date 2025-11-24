import { CashReceipt } from '../models/CashReceipt.js';
import { Fund } from '../models/Fund.js';

// List all cash receipts
export const listCashReceipts = async (req, res) => {
    try {
        const receipts = await CashReceipt.findAll({
            order: [['receiptDate', 'DESC'], ['orNumber', 'DESC']],
            limit: 100
        });

        res.render('cash/receipts', {
            title: 'Cash Receipts (OR)',
            receipts,
            session: req.session
        });
    } catch (error) {
        console.error('Error fetching cash receipts:', error);
        req.flash('error_msg', 'Error loading cash receipts');
        res.redirect('/dashboard');
    }
};

// Show add receipt form
export const addReceiptPage = async (req, res) => {
    try {
        const funds = await Fund.findAll({ where: { isActive: true } });
        const currentYear = new Date().getFullYear();

        res.render('cash/add-receipt', {
            title: 'New Cash Receipt',
            funds,
            currentYear,
            session: req.session
        });
    } catch (error) {
        console.error('Error loading add receipt page:', error);
        req.flash('error_msg', 'Error loading form');
        res.redirect('/cash/receipts');
    }
};

// Create new cash receipt
export const createReceipt = async (req, res) => {
    try {
        const {
            orNumber,
            receiptDate,
            payerName,
            payerAddress,
            payerTIN,
            amount,
            paymentType,
            checkNumber,
            checkDate,
            bankName,
            particulars,
            fundId,
            accountCode,
            fiscalYear,
            remarks
        } = req.body;

        // Check if OR number already exists
        const existing = await CashReceipt.findOne({ where: { orNumber } });
        if (existing) {
            req.flash('error_msg', 'OR Number already exists');
            return res.redirect('/cash/receipts/add');
        }

        await CashReceipt.create({
            orNumber,
            receiptDate,
            payerName,
            payerAddress,
            payerTIN,
            amount: parseFloat(amount),
            paymentType,
            checkNumber,
            checkDate,
            bankName,
            particulars,
            fundId: fundId || null,
            accountCode,
            fiscalYear: parseInt(fiscalYear),
            preparedBy: req.session.userId,
            preparedByName: req.session.userName
        });

        req.flash('success_msg', `Cash Receipt ${orNumber} created successfully`);
        res.redirect('/cash/receipts');
    } catch (error) {
        console.error('Error creating cash receipt:', error);
        req.flash('error_msg', 'Error creating cash receipt');
        res.redirect('/cash/receipts/add');
    }
};

// List all disbursements
export const listDisbursements = async (req, res) => {
    try {
        const { CashDisbursement } = await import('../models/CashDisbursement.js');
        const disbursements = await CashDisbursement.findAll({
            order: [['dvDate', 'DESC'], ['dvNumber', 'DESC']],
            limit: 100
        });

        res.render('cash/disbursements', {
            title: 'Cash Disbursements (DV)',
            disbursements,
            session: req.session
        });
    } catch (error) {
        console.error('Error fetching disbursements:', error);
        req.flash('error_msg', 'Error loading disbursements');
        res.redirect('/dashboard');
    }
};

// List all bank accounts
export const listBankAccounts = async (req, res) => {
    try {
        const { BankAccount } = await import('../models/BankAccount.js');
        const accounts = await BankAccount.findAll({
            order: [['isActive', 'DESC'], ['bankName', 'ASC']]
        });

        res.render('cash/bank-accounts', {
            title: 'Bank Accounts',
            accounts,
            session: req.session
        });
    } catch (error) {
        console.error('Error fetching bank accounts:', error);
        req.flash('error_msg', 'Error loading bank accounts');
        res.redirect('/dashboard');
    }
};
