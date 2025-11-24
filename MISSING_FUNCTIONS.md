# 🔧 Missing Functions - Implementation Guide

## 📌 Overview
This document lists all missing CRUD functions that need to be implemented to complete the Municipal Accounting System.

---

## ⚠️ PRIORITY 1: Cash Management Module

### **File:** `controllers/cashController.js`

The following functions need to be added:

### 1️⃣ Cash Receipts (OR) - Missing Functions

```javascript
// View individual cash receipt
export const viewReceipt = async (req, res) => {
    try {
        const receipt = await CashReceipt.findByPk(req.params.id);
        
        if (!receipt) {
            req.flash('error_msg', 'Cash receipt not found');
            return res.redirect('/cash/receipts');
        }
        
        res.render('cash/view-receipt', {
            title: `Cash Receipt: ${receipt.orNumber}`,
            receipt,
            session: req.session
        });
    } catch (error) {
        console.error('Error viewing cash receipt:', error);
        req.flash('error_msg', 'Error loading cash receipt');
        res.redirect('/cash/receipts');
    }
};

// Edit receipt page
export const editReceiptPage = async (req, res) => {
    try {
        const receipt = await CashReceipt.findByPk(req.params.id);
        const funds = await Fund.findAll({ where: { isActive: true } });
        
        if (!receipt) {
            req.flash('error_msg', 'Cash receipt not found');
            return res.redirect('/cash/receipts');
        }
        
        res.render('cash/edit-receipt', {
            title: 'Edit Cash Receipt',
            receipt,
            funds,
            session: req.session
        });
    } catch (error) {
        console.error('Error loading edit receipt page:', error);
        req.flash('error_msg', 'Error loading form');
        res.redirect('/cash/receipts');
    }
};

// Update cash receipt
export const updateReceipt = async (req, res) => {
    try {
        const {
            receiptDate, payerName, payerAddress, payerTIN,
            amount, paymentType, checkNumber, checkDate,
            bankName, particulars, fundId, accountCode,
            fiscalYear, remarks
        } = req.body;
        
        await CashReceipt.update({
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
            remarks
        }, { where: { id: req.params.id } });
        
        req.flash('success_msg', 'Cash receipt updated successfully');
        res.redirect('/cash/receipts');
    } catch (error) {
        console.error('Error updating cash receipt:', error);
        req.flash('error_msg', 'Error updating cash receipt');
        res.redirect(`/cash/receipts/edit/${req.params.id}`);
    }
};

// Delete cash receipt
export const deleteReceipt = async (req, res) => {
    try {
        const receipt = await CashReceipt.findByPk(req.params.id);
        
        if (!receipt) {
            req.flash('error_msg', 'Cash receipt not found');
            return res.redirect('/cash/receipts');
        }
        
        await CashReceipt.destroy({ where: { id: req.params.id } });
        req.flash('success_msg', 'Cash receipt deleted successfully');
        res.redirect('/cash/receipts');
    } catch (error) {
        console.error('Error deleting cash receipt:', error);
        req.flash('error_msg', 'Error deleting cash receipt');
        res.redirect('/cash/receipts');
    }
};
```

---

### 2️⃣ Cash Disbursements (DV) - Missing Functions

```javascript
// Add disbursement page
export const addDisbursementPage = async (req, res) => {
    try {
        const { CashDisbursement } = await import('../models/CashDisbursement.js');
        const funds = await Fund.findAll({ where: { isActive: true } });
        const currentYear = new Date().getFullYear();
        
        res.render('cash/add-disbursement', {
            title: 'New Cash Disbursement',
            funds,
            currentYear,
            session: req.session
        });
    } catch (error) {
        console.error('Error loading add disbursement page:', error);
        req.flash('error_msg', 'Error loading form');
        res.redirect('/cash/disbursements');
    }
};

// Create new disbursement
export const createDisbursement = async (req, res) => {
    try {
        const { CashDisbursement } = await import('../models/CashDisbursement.js');
        const {
            dvNumber, dvDate, payee, payeeAddress, payeeTIN,
            amount, purpose, fundId, accountCode, fiscalYear,
            checkNumber, checkDate, bankName, remarks
        } = req.body;
        
        // Check if DV number already exists
        const existing = await CashDisbursement.findOne({ where: { dvNumber } });
        if (existing) {
            req.flash('error_msg', 'DV Number already exists');
            return res.redirect('/cash/disbursements/add');
        }
        
        await CashDisbursement.create({
            dvNumber,
            dvDate,
            payee,
            payeeAddress,
            payeeTIN,
            amount: parseFloat(amount),
            purpose,
            fundId: fundId || null,
            accountCode,
            fiscalYear: parseInt(fiscalYear),
            checkNumber,
            checkDate,
            bankName,
            remarks,
            preparedBy: req.session.userId,
            preparedByName: req.session.userName,
            status: 'pending'
        });
        
        req.flash('success_msg', `Cash Disbursement ${dvNumber} created successfully`);
        res.redirect('/cash/disbursements');
    } catch (error) {
        console.error('Error creating cash disbursement:', error);
        req.flash('error_msg', 'Error creating cash disbursement');
        res.redirect('/cash/disbursements/add');
    }
};

// View disbursement
export const viewDisbursement = async (req, res) => {
    try {
        const { CashDisbursement } = await import('../models/CashDisbursement.js');
        const disbursement = await CashDisbursement.findByPk(req.params.id);
        
        if (!disbursement) {
            req.flash('error_msg', 'Cash disbursement not found');
            return res.redirect('/cash/disbursements');
        }
        
        res.render('cash/view-disbursement', {
            title: `Cash Disbursement: ${disbursement.dvNumber}`,
            disbursement,
            session: req.session
        });
    } catch (error) {
        console.error('Error viewing cash disbursement:', error);
        req.flash('error_msg', 'Error loading cash disbursement');
        res.redirect('/cash/disbursements');
    }
};

// Edit disbursement page
export const editDisbursementPage = async (req, res) => {
    try {
        const { CashDisbursement } = await import('../models/CashDisbursement.js');
        const disbursement = await CashDisbursement.findByPk(req.params.id);
        const funds = await Fund.findAll({ where: { isActive: true } });
        
        if (!disbursement) {
            req.flash('error_msg', 'Cash disbursement not found');
            return res.redirect('/cash/disbursements');
        }
        
        res.render('cash/edit-disbursement', {
            title: 'Edit Cash Disbursement',
            disbursement,
            funds,
            session: req.session
        });
    } catch (error) {
        console.error('Error loading edit disbursement page:', error);
        req.flash('error_msg', 'Error loading form');
        res.redirect('/cash/disbursements');
    }
};

// Update disbursement
export const updateDisbursement = async (req, res) => {
    try {
        const { CashDisbursement } = await import('../models/CashDisbursement.js');
        const {
            dvDate, payee, payeeAddress, payeeTIN,
            amount, purpose, fundId, accountCode, fiscalYear,
            checkNumber, checkDate, bankName, remarks, status
        } = req.body;
        
        await CashDisbursement.update({
            dvDate,
            payee,
            payeeAddress,
            payeeTIN,
            amount: parseFloat(amount),
            purpose,
            fundId: fundId || null,
            accountCode,
            fiscalYear: parseInt(fiscalYear),
            checkNumber,
            checkDate,
            bankName,
            remarks,
            status
        }, { where: { id: req.params.id } });
        
        req.flash('success_msg', 'Cash disbursement updated successfully');
        res.redirect('/cash/disbursements');
    } catch (error) {
        console.error('Error updating cash disbursement:', error);
        req.flash('error_msg', 'Error updating cash disbursement');
        res.redirect(`/cash/disbursements/edit/${req.params.id}`);
    }
};

// Delete disbursement
export const deleteDisbursement = async (req, res) => {
    try {
        const { CashDisbursement } = await import('../models/CashDisbursement.js');
        const disbursement = await CashDisbursement.findByPk(req.params.id);
        
        if (!disbursement) {
            req.flash('error_msg', 'Cash disbursement not found');
            return res.redirect('/cash/disbursements');
        }
        
        if (disbursement.status === 'approved') {
            req.flash('error_msg', 'Cannot delete approved disbursement');
            return res.redirect('/cash/disbursements');
        }
        
        await CashDisbursement.destroy({ where: { id: req.params.id } });
        req.flash('success_msg', 'Cash disbursement deleted successfully');
        res.redirect('/cash/disbursements');
    } catch (error) {
        console.error('Error deleting cash disbursement:', error);
        req.flash('error_msg', 'Error deleting cash disbursement');
        res.redirect('/cash/disbursements');
    }
};
```

---

### 3️⃣ Bank Accounts - Missing Functions

```javascript
// Add bank account page
export const addBankAccountPage = (req, res) => {
    res.render('cash/add-bank-account', {
        title: 'Add Bank Account',
        session: req.session
    });
};

// Create bank account
export const createBankAccount = async (req, res) => {
    try {
        const { BankAccount } = await import('../models/BankAccount.js');
        const {
            accountNumber, bankName, accountType, accountName,
            branch, currentBalance, isActive
        } = req.body;
        
        // Check if account number already exists
        const existing = await BankAccount.findOne({ where: { accountNumber } });
        if (existing) {
            req.flash('error_msg', 'Account number already exists');
            return res.redirect('/cash/bank-accounts/add');
        }
        
        await BankAccount.create({
            accountNumber,
            bankName,
            accountType,
            accountName,
            branch,
            currentBalance: parseFloat(currentBalance) || 0,
            isActive: isActive === 'on'
        });
        
        req.flash('success_msg', 'Bank account added successfully');
        res.redirect('/cash/bank-accounts');
    } catch (error) {
        console.error('Error creating bank account:', error);
        req.flash('error_msg', 'Error creating bank account');
        res.redirect('/cash/bank-accounts/add');
    }
};

// View bank account
export const viewBankAccount = async (req, res) => {
    try {
        const { BankAccount } = await import('../models/BankAccount.js');
        const account = await BankAccount.findByPk(req.params.id);
        
        if (!account) {
            req.flash('error_msg', 'Bank account not found');
            return res.redirect('/cash/bank-accounts');
        }
        
        res.render('cash/view-bank-account', {
            title: `Bank Account: ${account.accountNumber}`,
            account,
            session: req.session
        });
    } catch (error) {
        console.error('Error viewing bank account:', error);
        req.flash('error_msg', 'Error loading bank account');
        res.redirect('/cash/bank-accounts');
    }
};

// Edit bank account page
export const editBankAccountPage = async (req, res) => {
    try {
        const { BankAccount } = await import('../models/BankAccount.js');
        const account = await BankAccount.findByPk(req.params.id);
        
        if (!account) {
            req.flash('error_msg', 'Bank account not found');
            return res.redirect('/cash/bank-accounts');
        }
        
        res.render('cash/edit-bank-account', {
            title: 'Edit Bank Account',
            account,
            session: req.session
        });
    } catch (error) {
        console.error('Error loading edit bank account page:', error);
        req.flash('error_msg', 'Error loading form');
        res.redirect('/cash/bank-accounts');
    }
};

// Update bank account
export const updateBankAccount = async (req, res) => {
    try {
        const { BankAccount } = await import('../models/BankAccount.js');
        const {
            bankName, accountType, accountName,
            branch, currentBalance, isActive
        } = req.body;
        
        await BankAccount.update({
            bankName,
            accountType,
            accountName,
            branch,
            currentBalance: parseFloat(currentBalance),
            isActive: isActive === 'on'
        }, { where: { id: req.params.id } });
        
        req.flash('success_msg', 'Bank account updated successfully');
        res.redirect('/cash/bank-accounts');
    } catch (error) {
        console.error('Error updating bank account:', error);
        req.flash('error_msg', 'Error updating bank account');
        res.redirect(`/cash/bank-accounts/edit/${req.params.id}`);
    }
};

// Delete bank account
export const deleteBankAccount = async (req, res) => {
    try {
        const { BankAccount } = await import('../models/BankAccount.js');
        const account = await BankAccount.findByPk(req.params.id);
        
        if (!account) {
            req.flash('error_msg', 'Bank account not found');
            return res.redirect('/cash/bank-accounts');
        }
        
        await BankAccount.destroy({ where: { id: req.params.id } });
        req.flash('success_msg', 'Bank account deleted successfully');
        res.redirect('/cash/bank-accounts');
    } catch (error) {
        console.error('Error deleting bank account:', error);
        req.flash('error_msg', 'Error deleting bank account');
        res.redirect('/cash/bank-accounts');
    }
};
```

---

## ⚠️ PRIORITY 2: Vendor Management

### **File:** `controllers/vendorController.js`

```javascript
// Delete vendor
export const deleteVendor = async (req, res) => {
    try {
        const vendor = await Vendor.findByPk(req.params.id);
        
        if (!vendor) {
            req.flash("error_msg", "Vendor not found");
            return res.redirect("/vendors");
        }
        
        // Check if vendor has any payments
        const paymentCount = await Payment.count({ where: { vendorId: req.params.id } });
        if (paymentCount > 0) {
            req.flash("error_msg", "Cannot delete vendor with existing payments");
            return res.redirect("/vendors");
        }
        
        await Vendor.destroy({ where: { id: req.params.id } });
        req.flash("success_msg", "Vendor deleted successfully");
        res.redirect("/vendors");
    } catch (error) {
        console.error("Delete vendor error:", error);
        req.flash("error_msg", "Error deleting vendor");
        res.redirect("/vendors");
    }
};
```

---

## 📋 Required Route Updates

### **File:** `routes/index.js`

Add these routes after the existing cash management routes:

```javascript
// Cash Receipts - Additional routes
router.get("/cash/receipts/view/:id", ensureAuth, viewReceipt);
router.get("/cash/receipts/edit/:id", ensureAuth, ensureAccountant, editReceiptPage);
router.post("/cash/receipts/edit/:id", ensureAuth, ensureAccountant, updateReceipt);
router.get("/cash/receipts/delete/:id", ensureAuth, ensureAdmin, deleteReceipt);

// Cash Disbursements - Full CRUD routes
router.get("/cash/disbursements/add", ensureAuth, ensureAccountant, addDisbursementPage);
router.post("/cash/disbursements/add", ensureAuth, ensureAccountant, createDisbursement);
router.get("/cash/disbursements/view/:id", ensureAuth, viewDisbursement);
router.get("/cash/disbursements/edit/:id", ensureAuth, ensureAccountant, editDisbursementPage);
router.post("/cash/disbursements/edit/:id", ensureAuth, ensureAccountant, updateDisbursement);
router.get("/cash/disbursements/delete/:id", ensureAuth, ensureAdmin, deleteDisbursement);

// Bank Accounts - Full CRUD routes
router.get("/cash/bank-accounts/add", ensureAuth, ensureAdmin, addBankAccountPage);
router.post("/cash/bank-accounts/add", ensureAuth, ensureAdmin, createBankAccount);
router.get("/cash/bank-accounts/view/:id", ensureAuth, viewBankAccount);
router.get("/cash/bank-accounts/edit/:id", ensureAuth, ensureAdmin, editBankAccountPage);
router.post("/cash/bank-accounts/edit/:id", ensureAuth, ensureAdmin, updateBankAccount);
router.get("/cash/bank-accounts/delete/:id", ensureAuth, ensureAdmin, deleteBankAccount);

// Vendor - Delete route
router.get("/vendors/delete/:id", ensureAuth, ensureAdmin, deleteVendor);
```

Update the imports in `routes/index.js`:

```javascript
import {
  listCashReceipts, addReceiptPage, createReceipt, 
  viewReceipt, editReceiptPage, updateReceipt, deleteReceipt,
  listDisbursements, addDisbursementPage, createDisbursement,
  viewDisbursement, editDisbursementPage, updateDisbursement, deleteDisbursement,
  listBankAccounts, addBankAccountPage, createBankAccount,
  viewBankAccount, editBankAccountPage, updateBankAccount, deleteBankAccount
} from "../controllers/cashController.js";

import {
  listVendors, addVendorPage, addVendor, viewVendor, 
  editVendorPage, updateVendor, deleteVendor
} from "../controllers/vendorController.js";
```

---

## 🎨 Required View Files

Create these view files in the `views/cash/` directory:

1. ✅ `receipts.xian` (exists)
2. ✅ `add-receipt.xian` (exists)
3. ❌ `view-receipt.xian` (needs to be created)
4. ❌ `edit-receipt.xian` (needs to be created)
5. ✅ `disbursements.xian` (exists)
6. ❌ `add-disbursement.xian` (needs to be created)
7. ❌ `view-disbursement.xian` (needs to be created)
8. ❌ `edit-disbursement.xian` (needs to be created)
9. ✅ `bank-accounts.xian` (exists)
10. ❌ `add-bank-account.xian` (needs to be created)
11. ❌ `view-bank-account.xian` (needs to be created)
12. ❌ `edit-bank-account.xian` (needs to be created)

---

## ✅ Implementation Checklist

### Cash Receipts
- [ ] Add `viewReceipt` function
- [ ] Add `editReceiptPage` function
- [ ] Add `updateReceipt` function
- [ ] Add `deleteReceipt` function
- [ ] Create `view-receipt.xian` view
- [ ] Create `edit-receipt.xian` view
- [ ] Add routes to `routes/index.js`

### Cash Disbursements
- [ ] Add `addDisbursementPage` function
- [ ] Add `createDisbursement` function
- [ ] Add `viewDisbursement` function
- [ ] Add `editDisbursementPage` function
- [ ] Add `updateDisbursement` function
- [ ] Add `deleteDisbursement` function
- [ ] Create `add-disbursement.xian` view
- [ ] Create `view-disbursement.xian` view
- [ ] Create `edit-disbursement.xian` view
- [ ] Add routes to `routes/index.js`

### Bank Accounts
- [ ] Add `addBankAccountPage` function
- [ ] Add `createBankAccount` function
- [ ] Add `viewBankAccount` function
- [ ] Add `editBankAccountPage` function
- [ ] Add `updateBankAccount` function
- [ ] Add `deleteBankAccount` function
- [ ] Create `add-bank-account.xian` view
- [ ] Create `view-bank-account.xian` view
- [ ] Create `edit-bank-account.xian` view
- [ ] Add routes to `routes/index.js`

### Vendor Management
- [ ] Add `deleteVendor` function
- [ ] Add route to `routes/index.js`

---

## 🚀 Next Steps

1. **Copy the functions** from this document into `controllers/cashController.js`
2. **Add the delete function** to `controllers/vendorController.js`
3. **Update the routes** in `routes/index.js`
4. **Create the missing view files** in `views/cash/`
5. **Test all new functionality**
6. **Update the system documentation**

---

**Document Created:** November 24, 2025  
**Status:** Ready for Implementation
