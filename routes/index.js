import express from "express";
import {
  loginPage, registerPage, loginUser, registerUser, logoutUser, profilePage
} from "../controllers/authController.js";
import { dashboardPage } from "../controllers/dashboardController.js";
import {
  listBudgets, addBudgetPage, addBudget, viewBudget, editBudgetPage, updateBudget, deleteBudget
} from "../controllers/budgetController.js";
import {
  listTransactions, addTransactionPage, addTransaction, viewTransaction,
  editTransactionPage, updateTransaction, approveTransaction, rejectTransaction, deleteTransaction
} from "../controllers/transactionController.js";
import {
  listReports, generateReportPage, generateFinancialReport, viewReport, deleteReport
} from "../controllers/reportController.js";
import {
  listVendors, addVendorPage, addVendor, viewVendor, editVendorPage, updateVendor
} from "../controllers/vendorController.js";
import {
  listPayments, addPaymentPage, addPayment, processPayment, cancelPayment
} from "../controllers/paymentController.js";

// 🔵 Added analytics controller import
import {
  analyticsDashboard,
  financialReports
} from "../controllers/analyticsController.js";

import {
  listAccounts, addAccountPage, addAccount, editAccountPage, updateAccount, deleteAccount
} from "../controllers/accountController.js";

import {
  listJournals, addJournalPage, addJournal, viewJournal, postJournal
} from "../controllers/journalController.js";

import {
  listFunds, addFundPage, addFund, viewFund, editFundPage, updateFund, deleteFund, fundSummary
} from "../controllers/fundController.js";

import {
  listAuditLogs, viewAuditLog, exportAuditLogs, listDocuments, uploadDocument, deleteDocument
} from "../controllers/auditController.js";

import {
  listCashReceipts, addReceiptPage, createReceipt, listDisbursements, listBankAccounts
} from "../controllers/cashController.js";

import { landingPage } from "../controllers/landingController.js";
import {
  listUsers, addUserPage, addUser, editUserPage, updateUser, deleteUser
} from "../controllers/userController.js";

import { ensureAuth, ensureAdmin, ensureAccountant, ensureApprover } from "../middleware/auth.js";

const router = express.Router();

// Auth routes
router.get("/login", loginPage);
router.post("/login", loginUser);
router.get("/register", registerPage);
router.post("/register", registerUser);
router.get("/logout", logoutUser);
router.get("/profile", ensureAuth, profilePage);

// Landing Page
router.get("/", landingPage);
router.get("/dashboard", ensureAuth, dashboardPage);

// User Management (Admin)
router.get("/users", ensureAuth, ensureAdmin, listUsers);
router.get("/users/add", ensureAuth, ensureAdmin, addUserPage);
router.post("/users/add", ensureAuth, ensureAdmin, addUser);
router.get("/users/edit/:id", ensureAuth, ensureAdmin, editUserPage);
router.post("/users/edit/:id", ensureAuth, ensureAdmin, updateUser);
router.get("/users/delete/:id", ensureAuth, ensureAdmin, deleteUser);

// Budget routes
router.get("/budgets", ensureAuth, listBudgets);
router.get("/budgets/add", ensureAuth, ensureAccountant, addBudgetPage);
router.post("/budgets/add", ensureAuth, ensureAccountant, addBudget);
router.get("/budgets/view/:id", ensureAuth, viewBudget);
router.get("/budgets/edit/:id", ensureAuth, ensureAccountant, editBudgetPage);
router.post("/budgets/edit/:id", ensureAuth, ensureAccountant, updateBudget);
router.get("/budgets/delete/:id", ensureAuth, ensureAdmin, deleteBudget);

// Transaction routes
router.get("/transactions", ensureAuth, listTransactions);
router.get("/transactions/add", ensureAuth, addTransactionPage);
router.post("/transactions/add", ensureAuth, addTransaction);
router.get("/transactions/view/:id", ensureAuth, viewTransaction);
router.get("/transactions/edit/:id", ensureAuth, ensureAccountant, editTransactionPage);
router.post("/transactions/edit/:id", ensureAuth, ensureAccountant, updateTransaction);
router.get("/transactions/approve/:id", ensureAuth, ensureApprover, approveTransaction);
router.get("/transactions/reject/:id", ensureAuth, ensureApprover, rejectTransaction);
router.get("/transactions/delete/:id", ensureAuth, ensureAdmin, deleteTransaction);

// Report routes
router.get("/reports", ensureAuth, listReports);
router.get("/reports/generate", ensureAuth, ensureAccountant, generateReportPage);
router.post("/reports/generate", ensureAuth, ensureAccountant, generateFinancialReport);
router.get("/reports/view/:id", ensureAuth, viewReport);
router.get("/reports/delete/:id", ensureAuth, ensureAdmin, deleteReport);

// Vendor routes
router.get("/vendors", ensureAuth, listVendors);
router.get("/vendors/add", ensureAuth, ensureAccountant, addVendorPage);
router.post("/vendors/add", ensureAuth, ensureAccountant, addVendor);
router.get("/vendors/view/:id", ensureAuth, viewVendor);
router.get("/vendors/edit/:id", ensureAuth, ensureAccountant, editVendorPage);
router.post("/vendors/edit/:id", ensureAuth, ensureAccountant, updateVendor);

// Payment routes
router.get("/payments", ensureAuth, listPayments);
router.get("/payments/add", ensureAuth, ensureAccountant, addPaymentPage);
router.post("/payments/add", ensureAuth, ensureAccountant, addPayment);
router.get("/payments/process/:id", ensureAuth, ensureAccountant, processPayment);
router.get("/payments/cancel/:id", ensureAuth, ensureAccountant, cancelPayment);

// 🔵 Analytics routes (new)
router.get("/analytics", ensureAuth, ensureAccountant, analyticsDashboard);
router.get("/analytics/financial-reports", ensureAuth, ensureAccountant, financialReports);

// 🔵 Chart of Accounts Routes
router.get("/accounts", ensureAuth, ensureAdmin, listAccounts);
router.get("/accounts/add", ensureAuth, ensureAdmin, addAccountPage);
router.post("/accounts/add", ensureAuth, ensureAdmin, addAccount);
router.get("/accounts/edit/:id", ensureAuth, ensureAdmin, editAccountPage);
router.post("/accounts/edit/:id", ensureAuth, ensureAdmin, updateAccount);
router.get("/accounts/delete/:id", ensureAuth, ensureAdmin, deleteAccount);

// 🔵 Journal Entry Routes
router.get("/journals", ensureAuth, ensureAccountant, listJournals);
router.get("/journals/add", ensureAuth, ensureAccountant, addJournalPage);
router.post("/journals/add", ensureAuth, ensureAccountant, addJournal);
router.get("/journals/view/:id", ensureAuth, ensureAccountant, viewJournal);
router.get("/journals/post/:id", ensureAuth, ensureAccountant, postJournal);

// 🔵 Fund Management Routes
router.get("/funds", ensureAuth, listFunds);
router.get("/funds/add", ensureAuth, ensureAccountant, addFundPage);
router.post("/funds/add", ensureAuth, ensureAccountant, addFund);
router.get("/funds/view/:id", ensureAuth, viewFund);
router.get("/funds/edit/:id", ensureAuth, ensureAccountant, editFundPage);
router.post("/funds/edit/:id", ensureAuth, ensureAccountant, updateFund);
router.get("/funds/delete/:id", ensureAuth, ensureAdmin, deleteFund);
router.get("/funds/summary", ensureAuth, fundSummary);

// 🔵 Audit & Compliance Routes
router.get("/audit/logs", ensureAuth, listAuditLogs);
router.get("/audit/logs/view/:id", ensureAuth, viewAuditLog);
router.get("/audit/logs/export", ensureAuth, exportAuditLogs);
router.get("/audit/documents", ensureAuth, listDocuments);
router.post("/audit/documents/upload", ensureAuth, uploadDocument);
router.get("/audit/documents/delete/:id", ensureAuth, ensureAdmin, deleteDocument);

// 💰 Cash Management Routes
router.get("/cash/receipts", ensureAuth, listCashReceipts);
router.get("/cash/receipts/add", ensureAuth, ensureAccountant, addReceiptPage);
router.post("/cash/receipts/add", ensureAuth, ensureAccountant, createReceipt);
router.get("/cash/disbursements", ensureAuth, listDisbursements);
router.get("/cash/bank-accounts", ensureAuth, listBankAccounts);

export default router;
