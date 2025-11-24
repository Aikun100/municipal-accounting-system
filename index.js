/*
MIT License - XianFire Municipal Accounting System
*/

// Suppress specific deprecation warnings
process.removeAllListeners('warning');
process.on('warning', (warning) => {
  if (warning.name !== 'DeprecationWarning' || !warning.message.includes('util.isArray')) {
    console.warn(warning.name, warning.message);
  }
});

import express from "express";
import path from "path";
import session from "express-session";
import flash from "connect-flash";
import fs from "fs";
import hbs from "hbs";
import { fileURLToPath } from "url";
import { dirname } from "path";
import router from "./routes/index.js";

// Import Sequelize + Models
import { sequelize } from "./models/db.js";
import "./models/User.js";
import "./models/Budget.js";
import "./models/Transaction.js";
import "./models/Report.js";
import "./models/Vendor.js";
import "./models/Payment.js";
import "./models/Account.js";
import "./models/JournalEntry.js";
import "./models/Fund.js";
import "./models/AuditLog.js";
import "./models/Document.js";
import "./models/CashReceipt.js";
import "./models/CashDisbursement.js";
import "./models/BankAccount.js";

// System paths
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(process.cwd(), "public")));

// Session
app.use(
  session({
    secret: process.env.SESSION_SECRET || "municipal-accounting-secret-2024",
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: 'auto',
      httpOnly: true,
      sameSite: 'lax',
      maxAge: 24 * 60 * 60 * 1000 // 24h
    }
  })
);

// Force HTTPS in production
app.use((req, res, next) => {
  if (req.headers['x-forwarded-proto'] !== 'https' && process.env.NODE_ENV === 'production') {
    return res.redirect(`https://${req.headers.host}${req.url}`);
  }
  next();
});

// Flash messages
app.use(flash());

// 🔵 Global Variables Middleware
app.use((req, res, next) => {
  res.locals.success_msg = req.flash("success_msg");
  res.locals.error_msg = req.flash("error_msg");
  res.locals.userRole = req.session.userRole || null;
  res.locals.userId = req.session.userId || null;
  res.locals.userDepartment = req.session.userDepartment || null;
  next();
});

// ==================================================
// 🔵 GLOBAL HANDLEBARS HELPERS
// ==================================================

// 👉 Newly added helpers
hbs.registerHelper("getMonthName", function (monthNumber) {
  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];
  return months[monthNumber - 1] || 'Unknown';
});

hbs.registerHelper("range", function (start, end) {
  const result = [];
  for (let i = start; i <= end; i++) result.push(i);
  return result;
});

hbs.registerHelper("isBetween", function (value, min, max) {
  return value >= min && value <= max;
});

// 👉 Payment calculation helper (NEW - FIXES THE ERROR)
hbs.registerHelper("sumPayments", function (payments) {
  if (!payments || !Array.isArray(payments)) return 0;
  return payments.reduce((total, payment) => {
    return total + (parseFloat(payment.amount) || 0);
  }, 0);
});

// 👉 Existing helpers
hbs.registerHelper("eq", (a, b) => a === b);

hbs.registerHelper("ifEquals", function (a, b, options) {
  return a === b ? options.fn(this) : options.inverse(this);
});

hbs.registerHelper("ifNotEquals", function (a, b, options) {
  return a !== b ? options.fn(this) : options.inverse(this);
});

hbs.registerHelper("or", function (a, b) {
  return a || b;
});

hbs.registerHelper("and", function (a, b) {
  return a && b;
});

hbs.registerHelper("formatDate", function (date) {
  if (!date) return "";
  const d = new Date(date);
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric"
  });
});

hbs.registerHelper("formatCurrency", function (amount) {
  if (!amount) return "₱0.00";
  return `₱${parseFloat(amount).toLocaleString('en-PH', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })}`;
});

hbs.registerHelper("gte", function (a, b) {
  return a >= b;
});

hbs.registerHelper("gt", function (a, b) {
  return a > b;
});

hbs.registerHelper("reduce", function (array, property, operation) {
  if (!array || !Array.isArray(array)) return 0;
  if (operation === 'sum') {
    return array.reduce((total, item) => total + parseFloat(item[property] || 0), 0);
  }
  return 0;
});

hbs.registerHelper("budgetWidth", function (utilizationRate) {
  return (utilizationRate >= 100) ? "100%" : utilizationRate + "%";
});

hbs.registerHelper("statusBadge", function (status) {
  const statusMap = {
    'pending': 'bg-yellow-100 text-yellow-800',
    'approved': 'bg-green-100 text-green-800',
    'rejected': 'bg-red-100 text-red-800',
    'scheduled': 'bg-blue-100 text-blue-800',
    'paid': 'bg-green-100 text-green-800',
    'overdue': 'bg-red-100 text-red-800',
    'cancelled': 'bg-gray-100 text-gray-800'
  };
  return statusMap[status] || 'bg-gray-100 text-gray-800';
});

hbs.registerHelper("typeBadge", function (type) {
  return type === 'revenue'
    ? 'bg-green-100 text-green-800'
    : 'bg-red-100 text-red-800';
});

hbs.registerHelper("toUpper", (str) => str ? str.toUpperCase() : "");
hbs.registerHelper("toLower", (str) => str ? str.toLowerCase() : "");

// ==================================================
// 🔵 HANDLEBARS ENGINE (.xian)
// ==================================================

app.engine("xian", async (filePath, options, callback) => {
  try {
    const originalPartialsDir = hbs.partialsDir;
    hbs.partialsDir = path.join(__dirname, "views");

    const result = await new Promise((resolve, reject) => {
      hbs.__express(filePath, options, (err, html) => {
        if (err) return reject(err);
        resolve(html);
      });
    });

    hbs.partialsDir = originalPartialsDir;
    callback(null, result);
  } catch (err) {
    callback(err);
  }
});

app.set("views", path.join(__dirname, "views"));
app.set("view engine", "xian");

// ==================================================
// 🔵 REGISTER PARTIALS
// ==================================================
const partialsDir = path.join(__dirname, "views/partials");

if (fs.existsSync(partialsDir)) {
  fs.readdir(partialsDir, (err, files) => {
    if (err) return console.error("❌ Could not read partials:", err);

    files
      .filter((file) => file.endsWith(".xian"))
      .forEach((file) => {
        const partialName = file.replace(".xian", "");
        const fullPath = path.join(partialsDir, file);
        fs.readFile(fullPath, "utf8", (err, content) => {
          if (err) return console.error(`❌ Failed to read partial: ${file}`, err);
          hbs.registerPartial(partialName, content);
        });
      });
  });
}

// ==================================================
// 🔵 DATABASE SYNC
// ==================================================
(async () => {
  try {
    await sequelize.query('SET FOREIGN_KEY_CHECKS = 0');
    await sequelize.sync({ alter: true });
    await sequelize.query('SET FOREIGN_KEY_CHECKS = 1');

    console.log("✅ Municipal Accounting System tables synchronized successfully!");
  } catch (err) {
    console.error("❌ Database sync error:", err);
  }
})();

// ==================================================
// 🔵 ROUTES
// ==================================================
app.use("/", router);

// Server
if (!process.env.ELECTRON) {
  app.listen(PORT, () =>
    console.log(`🏢 Municipal Accounting System running at http://localhost:${PORT}`)
  );
}

export default app;