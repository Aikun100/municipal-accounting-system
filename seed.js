import bcrypt from "bcrypt";
import { User } from "./models/User.js";
import { Budget } from "./models/Budget.js";
import { sequelize } from "./models/db.js";

async function seedDatabase() {
  try {
    console.log("🌱 Seeding initial data for Municipal Accounting System...");

    // Create default admin user
    const adminPassword = await bcrypt.hash("admin123", 12);
    await User.create({
      name: "System Administrator",
      email: "admin@bongabong.gov.ph",
      password: adminPassword,
      role: "admin",
      department: "Administration"
    });

    // Create sample accountant
    const accountantPassword = await bcrypt.hash("accountant123", 12);
    await User.create({
      name: "Juan Dela Cruz",
      email: "accountant@bongabong.gov.ph",
      password: accountantPassword,
      role: "accountant",
      department: "Finance"
    });

    // Create sample clerk
    const clerkPassword = await bcrypt.hash("clerk123", 12);
    await User.create({
      name: "Maria Santos",
      email: "clerk@bongabong.gov.ph",
      password: clerkPassword,
      role: "clerk",
      department: "Finance"
    });

    // Create sample budgets for different departments
    const departments = [
      { code: "BGT-2024-001", department: "Mayor's Office", amount: 5000000 },
      { code: "BGT-2024-002", department: "Treasury Office", amount: 3000000 },
      { code: "BGT-2024-003", department: "Health Office", amount: 8000000 },
      { code: "BGT-2024-004", department: "Engineering Office", amount: 12000000 },
      { code: "BGT-2024-005", department: "Education Office", amount: 6000000 },
      { code: "BGT-2024-006", department: "Public Works", amount: 10000000 },
      { code: "BGT-2024-007", department: "Social Welfare", amount: 4000000 }
    ];

    for (const dept of departments) {
      await Budget.create({
        budgetCode: dept.code,
        department: dept.department,
        fiscalYear: 2024,
        allocatedAmount: dept.amount,
        description: `Annual budget for ${dept.department} Fiscal Year 2024`
      });
    }

    console.log("✅ Database seeded successfully!");
    console.log("\n👤 DEFAULT LOGIN CREDENTIALS:");
    console.log("==========================================");
    console.log("Administrator:");
    console.log("  Email: admin@bongabong.gov.ph");
    console.log("  Password: admin123");
    console.log("  Role: Admin (Full access)");
    console.log("");
    console.log("Accountant:");
    console.log("  Email: accountant@bongabong.gov.ph");
    console.log("  Password: accountant123");
    console.log("  Role: Accountant (Budget & Transaction management)");
    console.log("");
    console.log("Clerk:");
    console.log("  Email: clerk@bongabong.gov.ph");
    console.log("  Password: clerk123");
    console.log("  Role: Clerk (Basic transaction entry)");
    console.log("");
    console.log("📊 Sample budgets created for 7 departments");
    console.log("==========================================");

  } catch (error) {
    console.error("❌ Seeding failed:", error);
  } finally {
    await sequelize.close();
    process.exit();
  }
}

// Run seeding
seedDatabase();