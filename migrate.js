import { Sequelize } from "sequelize";
import { sequelize } from "./models/db.js";
import { User } from "./models/User.js";
import { Budget } from "./models/Budget.js";
import { Transaction } from "./models/Transaction.js";
import { Report } from "./models/Report.js";
import { Vendor } from "./models/Vendor.js";
import { Payment } from "./models/Payment.js";
import inquirer from "inquirer";

// Server-level connection (no database selected)
const rootSequelize = new Sequelize("mysql://root:@localhost:3306/");

const { createDb } = await inquirer.prompt([
  {
    type: "confirm",
    name: "createDb",
    message: "Database 'Municipal_Accounting_System' may not exist. Create it?",
    default: true,
  },
]);

if (createDb) {
  await rootSequelize.query("CREATE DATABASE IF NOT EXISTS Municipal_Accounting_System;");
  console.log("✅ Municipal Accounting Database created (if it did not exist)");
}

try {
  await sequelize.authenticate();
  console.log("✅ Connected to MySQL database!");
  
  // Disable foreign key checks for clean sync
  await sequelize.query('SET FOREIGN_KEY_CHECKS = 0');
  
  // Sync all models
  await sequelize.sync({ force: true });
  
  // Re-enable foreign key checks
  await sequelize.query('SET FOREIGN_KEY_CHECKS = 1');
  
  console.log("✅ Municipal Accounting System tables created successfully!");
  console.log("📊 Created tables:");
  console.log("   - Users (admin, accountant, clerk roles)");
  console.log("   - Budgets (departmental budget allocation)");
  console.log("   - Transactions (revenue/expense tracking)");
  console.log("   - Reports (financial reporting)");
  console.log("   - Vendors (supplier management)");
  console.log("   - Payments (payment scheduling & tracking)");
  
} catch (err) {
  console.error("❌ Migration failed:", err);
} finally {
  await rootSequelize.close();
  process.exit();
}