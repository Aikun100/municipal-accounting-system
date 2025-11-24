import bcrypt from "bcrypt";
import { User } from "../models/User.js";

export const loginPage = (req, res) => {
  res.render("auth/login", { title: "Login - Municipal Accounting" });
};

export const registerPage = (req, res) => {
  res.render("auth/register", { title: "Register - Municipal Accounting" });
};

export const loginUser = async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await User.findOne({ where: { email, isActive: true } });
    if (!user) {
      req.flash("error_msg", "Invalid credentials or account inactive");
      return res.redirect("/login");
    }
    
    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      req.flash("error_msg", "Invalid credentials");
      return res.redirect("/login");
    }
    
    req.session.userId = user.id;
    req.session.userName = user.name;
    req.session.userRole = user.role;
    req.session.userDepartment = user.department;
    
    req.flash("success_msg", `Welcome back, ${user.name}!`);
    res.redirect("/dashboard");
  } catch (err) {
    console.error("Login error:", err);
    req.flash("error_msg", "Login error occurred");
    res.redirect("/login");
  }
};

export const registerUser = async (req, res) => {
  const { name, email, password, role, department } = req.body;
  try {
    const existing = await User.findOne({ where: { email } });
    if (existing) {
      req.flash("error_msg", "Email already registered");
      return res.redirect("/register");
    }
    
    const hashed = await bcrypt.hash(password, 12);
    const user = await User.create({ 
      name, 
      email, 
      password: hashed, 
      role: role || "clerk",
      department 
    });
    
    req.session.userId = user.id;
    req.session.userName = user.name;
    req.session.userRole = user.role;
    req.session.userDepartment = user.department;
    
    req.flash("success_msg", "Registration successful! Welcome to Municipal Accounting System.");
    res.redirect("/dashboard");
  } catch (err) {
    console.error("Registration error:", err);
    req.flash("error_msg", "Registration error occurred");
    res.redirect("/register");
  }
};

export const logoutUser = (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      console.error("Logout error:", err);
    }
    res.redirect("/login");
  });
};

export const profilePage = async (req, res) => {
  try {
    const user = await User.findByPk(req.session.userId);
    res.render("auth/profile", { title: "My Profile", user });
  } catch (error) {
    console.error("Profile error:", error);
    req.flash("error_msg", "Error loading profile");
    res.redirect("/dashboard");
  }
};