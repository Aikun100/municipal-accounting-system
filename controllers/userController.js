import { User } from "../models/User.js";
import bcrypt from "bcrypt";

export const listUsers = async (req, res) => {
    try {
        const users = await User.findAll({ order: [["name", "ASC"]] });
        res.render("users/list", {
            title: "User Management",
            users
        });
    } catch (error) {
        console.error(error);
        req.flash("error_msg", "Error loading users");
        res.redirect("/dashboard");
    }
};

export const addUserPage = (req, res) => {
    res.render("users/add", { title: "Add New User" });
};

export const addUser = async (req, res) => {
    const { name, email, password, role, department } = req.body;
    try {
        const existingUser = await User.findOne({ where: { email } });
        if (existingUser) {
            req.flash("error_msg", "Email already registered");
            return res.redirect("/users/add");
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        await User.create({
            name,
            email,
            password: hashedPassword,
            role,
            department
        });

        req.flash("success_msg", "User created successfully");
        res.redirect("/users");
    } catch (error) {
        console.error(error);
        req.flash("error_msg", "Error creating user");
        res.redirect("/users/add");
    }
};

export const editUserPage = async (req, res) => {
    try {
        const user = await User.findByPk(req.params.id);
        if (!user) {
            req.flash("error_msg", "User not found");
            return res.redirect("/users");
        }
        res.render("users/edit", { title: "Edit User", userToEdit: user });
    } catch (error) {
        console.error(error);
        req.flash("error_msg", "Error loading user");
        res.redirect("/users");
    }
};

export const updateUser = async (req, res) => {
    const { name, email, role, department, password, isActive } = req.body;
    try {
        const user = await User.findByPk(req.params.id);
        if (!user) {
            req.flash("error_msg", "User not found");
            return res.redirect("/users");
        }

        const updates = {
            name,
            email,
            role,
            department,
            isActive: isActive === 'on'
        };

        if (password) {
            updates.password = await bcrypt.hash(password, 10);
        }

        await user.update(updates);
        req.flash("success_msg", "User updated successfully");
        res.redirect("/users");
    } catch (error) {
        console.error(error);
        req.flash("error_msg", "Error updating user");
        res.redirect(`/users/edit/${req.params.id}`);
    }
};

export const deleteUser = async (req, res) => {
    try {
        if (req.params.id == req.session.userId) {
            req.flash("error_msg", "Cannot delete your own account");
            return res.redirect("/users");
        }

        await User.destroy({ where: { id: req.params.id } });
        req.flash("success_msg", "User deleted successfully");
        res.redirect("/users");
    } catch (error) {
        console.error(error);
        req.flash("error_msg", "Error deleting user");
        res.redirect("/users");
    }
};
