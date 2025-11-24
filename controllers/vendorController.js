import { Vendor } from "../models/Vendor.js";
import { Payment } from "../models/Payment.js";
import { Op } from "sequelize";

export const listVendors = async (req, res) => {
  try {
    const { category, status, search } = req.query;
    
    let whereClause = {};
    if (category) whereClause.category = category;
    if (status) whereClause.status = status;
    if (search) {
      whereClause[Op.or] = [
        { companyName: { [Op.like]: `%${search}%` } },
        { vendorCode: { [Op.like]: `%${search}%` } },
        { contactPerson: { [Op.like]: `%${search}%` } }
      ];
    }
    
    const vendors = await Vendor.findAll({ 
      where: whereClause,
      order: [["companyName", "ASC"]],
      include: [{
        model: Payment,
        as: "payments",
        attributes: ['id', 'amount', 'status', 'paymentDate']
      }]
    });

    res.render("vendors/list", { 
      title: "Vendor Management", 
      vendors,
      filters: { category, status, search }
    });
  } catch (error) {
    console.error("Vendor list error:", error);
    req.flash("error_msg", "Error loading vendors");
    res.redirect("/dashboard");
  }
};

export const addVendorPage = (req, res) => {
  res.render("vendors/add", { title: "Add New Vendor" });
};

export const addVendor = async (req, res) => {
  const { 
    vendorCode, companyName, contactPerson, email, phone, 
    address, taxId, bankAccount, bankName, category,
    contractStart, contractEnd 
  } = req.body;
  
  try {
    // Check if vendor code already exists
    const existingVendor = await Vendor.findOne({ where: { vendorCode } });
    if (existingVendor) {
      req.flash("error_msg", "Vendor code already exists");
      return res.redirect("/vendors/add");
    }
    
    await Vendor.create({ 
      vendorCode: vendorCode.toUpperCase(),
      companyName,
      contactPerson,
      email,
      phone,
      address,
      taxId,
      bankAccount,
      bankName,
      category,
      contractStart: contractStart || null,
      contractEnd: contractEnd || null
    });
    
    req.flash("success_msg", `Vendor ${companyName} registered successfully`);
    res.redirect("/vendors");
  } catch (error) {
    console.error("Add vendor error:", error);
    req.flash("error_msg", "Error registering vendor");
    res.redirect("/vendors/add");
  }
};

export const viewVendor = async (req, res) => {
  try {
    const vendor = await Vendor.findByPk(req.params.id, {
      include: [{
        model: Payment,
        as: "payments",
        include: ['budget'],
        order: [["dueDate", "DESC"]]
      }]
    });
    
    if (!vendor) {
      req.flash("error_msg", "Vendor not found");
      return res.redirect("/vendors");
    }
    
    // Calculate vendor statistics
    const totalPayments = await Payment.sum('amount', { 
      where: { vendorId: vendor.id, status: 'paid' } 
    });
    
    const pendingPayments = await Payment.sum('amount', { 
      where: { vendorId: vendor.id, status: ['pending', 'scheduled'] } 
    });

    res.render("vendors/view", { 
      title: `Vendor: ${vendor.companyName}`,
      vendor,
      totalPayments: totalPayments || 0,
      pendingPayments: pendingPayments || 0
    });
  } catch (error) {
    console.error("View vendor error:", error);
    req.flash("error_msg", "Error loading vendor details");
    res.redirect("/vendors");
  }
};

export const editVendorPage = async (req, res) => {
  try {
    const vendor = await Vendor.findByPk(req.params.id);
    
    if (!vendor) {
      req.flash("error_msg", "Vendor not found");
      return res.redirect("/vendors");
    }
    
    res.render("vendors/edit", { 
      title: "Edit Vendor",
      vendor
    });
  } catch (error) {
    console.error("Edit vendor page error:", error);
    req.flash("error_msg", "Error loading vendor for editing");
    res.redirect("/vendors");
  }
};

export const updateVendor = async (req, res) => {
  const { 
    companyName, contactPerson, email, phone, address, 
    taxId, bankAccount, bankName, category, status,
    contractStart, contractEnd 
  } = req.body;
  
  try {
    await Vendor.update({ 
      companyName,
      contactPerson,
      email,
      phone,
      address,
      taxId,
      bankAccount,
      bankName,
      category,
      status,
      contractStart: contractStart || null,
      contractEnd: contractEnd || null
    }, { where: { id: req.params.id } });
    
    req.flash("success_msg", "Vendor updated successfully");
    res.redirect("/vendors");
  } catch (error) {
    console.error("Update vendor error:", error);
    req.flash("error_msg", "Error updating vendor");
    res.redirect(`/vendors/edit/${req.params.id}`);
  }
};