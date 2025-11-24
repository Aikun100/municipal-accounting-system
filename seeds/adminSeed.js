import bcrypt from "bcrypt";
import { User } from "../models/User.js";
import { sequelize } from "../models/db.js";

const seedAdmin = async () => {
    try {
        // Connect to database
        await sequelize.authenticate();
        console.log("✅ Database connected");

        // Sync models
        await sequelize.sync({ alter: true });
        console.log("✅ Models synced\n");

        // Check if admin already exists
        const existingAdmin = await User.findOne({ where: { email: "admin@bongabong.gov.ph" } });

        if (existingAdmin) {
            console.log("⚠️  Admin user already exists:");
            console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
            console.log(`Name: ${existingAdmin.name}`);
            console.log(`Email: ${existingAdmin.email}`);
            console.log(`Role: ${existingAdmin.role}`);
            console.log(`Department: ${existingAdmin.department || 'N/A'}`);
            console.log(`Status: ${existingAdmin.isActive ? '✅ Active' : '❌ Inactive'}`);
            console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
            console.log("\n💡 To replace admin, run: npm run seed:admin force\n");

            // Check for force flag
            if (process.argv.includes('force')) {
                console.log("🔥 Force flag detected. Deleting existing admin...");
                await User.destroy({ where: { email: "admin@bongabong.gov.ph" } });
                console.log("✅ Admin deleted. Creating new admin...\n");
            } else {
                process.exit(0);
            }
        }

        // Create admin user
        const admin = await User.create({
            name: "System Administrator",
            email: "admin@bongabong.gov.ph",
            password: await bcrypt.hash("admin123", 10),
            role: "admin",
            department: "IT Department",
            isActive: true
        });

        console.log("🎉 Admin user created successfully!\n");
        console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
        console.log("👑 ADMIN CREDENTIALS:");
        console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
        console.log(`Name: ${admin.name}`);
        console.log(`Email: ${admin.email}`);
        console.log(`Password: admin123`);
        console.log(`Role: ${admin.role}`);
        console.log(`Department: ${admin.department}`);
        console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
        console.log("\n✅ You can now login with these credentials!\n");

        process.exit(0);
    } catch (error) {
        console.error("❌ Seed error:", error);
        process.exit(1);
    }
};

seedAdmin();
