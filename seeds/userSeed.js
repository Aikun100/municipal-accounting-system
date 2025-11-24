import bcrypt from "bcrypt";
import { User } from "../models/User.js";
import { sequelize } from "../models/db.js";

const seedUsers = async () => {
    try {
        // Connect to database
        await sequelize.authenticate();
        console.log("✅ Database connected");

        // Sync models
        await sequelize.sync({ alter: true });
        console.log("✅ Models synced");

        // Check if users already exist
        const existingUsers = await User.findAll();
        if (existingUsers.length > 0) {
            console.log(`\n⚠️  ${existingUsers.length} users already exist:\n`);
            console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
            existingUsers.forEach((user, index) => {
                console.log(`${index + 1}. ${user.name}`);
                console.log(`   Email: ${user.email}`);
                console.log(`   Role: ${user.role}`);
                console.log(`   Department: ${user.department || 'N/A'}`);
                console.log(`   Status: ${user.isActive ? '✅ Active' : '❌ Inactive'}`);
                console.log("");
            });
            console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
            console.log("\n💡 To add new seed users, run: npm run seed:users force");
            console.log("⚠️  This will DELETE all existing users and create new ones!\n");

            // Check for force flag
            if (process.argv.includes('force')) {
                console.log("🔥 Force flag detected. Deleting all users...");
                await User.destroy({ where: {}, truncate: true });
                console.log("✅ All users deleted. Creating new users...\n");
            } else {
                process.exit(0);
            }
        }

        // Create users with different roles
        const users = [
            {
                name: "Admin User",
                email: "admin@bongabong.gov.ph",
                password: await bcrypt.hash("admin123", 10),
                role: "admin",
                department: "IT Department",
                isActive: true
            },
            {
                name: "Maria Santos",
                email: "accountant@bongabong.gov.ph",
                password: await bcrypt.hash("accountant123", 10),
                role: "accountant",
                department: "Accounting Office",
                isActive: true
            },
            {
                name: "Juan Dela Cruz",
                email: "clerk@bongabong.gov.ph",
                password: await bcrypt.hash("clerk123", 10),
                role: "clerk",
                department: "Accounting Office",
                isActive: true
            },
            {
                name: "Ana Reyes",
                email: "treasurer@bongabong.gov.ph",
                password: await bcrypt.hash("treasurer123", 10),
                role: "accountant",
                department: "Treasury Office",
                isActive: true
            },
            {
                name: "Pedro Garcia",
                email: "budget@bongabong.gov.ph",
                password: await bcrypt.hash("budget123", 10),
                role: "accountant",
                department: "Budget Office",
                isActive: true
            }
        ];

        // Insert users
        await User.bulkCreate(users);

        console.log("\n🎉 Users seeded successfully!\n");
        console.log("📋 Login Credentials:");
        console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
        console.log("👑 ADMIN:");
        console.log("   Email: admin@bongabong.gov.ph");
        console.log("   Password: admin123");
        console.log("");
        console.log("💼 ACCOUNTANT:");
        console.log("   Email: accountant@bongabong.gov.ph");
        console.log("   Password: accountant123");
        console.log("");
        console.log("📝 CLERK:");
        console.log("   Email: clerk@bongabong.gov.ph");
        console.log("   Password: clerk123");
        console.log("");
        console.log("💰 TREASURER:");
        console.log("   Email: treasurer@bongabong.gov.ph");
        console.log("   Password: treasurer123");
        console.log("");
        console.log("📊 BUDGET OFFICER:");
        console.log("   Email: budget@bongabong.gov.ph");
        console.log("   Password: budget123");
        console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");

        process.exit(0);
    } catch (error) {
        console.error("❌ Seed error:", error);
        process.exit(1);
    }
};

seedUsers();
