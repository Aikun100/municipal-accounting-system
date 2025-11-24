// Ensure user is logged in
export const ensureAuth = (req, res, next) => {
  if (req.session.userId) return next();
  req.flash("error_msg", "Please login to access this page.");
  res.redirect("/login");
};

// Ensure user has admin role
export const ensureAdmin = (req, res, next) => {
  if (req.session.userRole === 'admin') return next();
  req.flash("error_msg", "Administrator access required.");
  res.redirect("/dashboard");
};

// Ensure user has accountant or admin role
export const ensureAccountant = (req, res, next) => {
  if (['admin', 'accountant'].includes(req.session.userRole)) return next();
  req.flash("error_msg", "Accountant access required.");
  res.redirect("/dashboard");
};

// Ensure user can approve transactions
export const ensureApprover = (req, res, next) => {
  if (['admin', 'accountant'].includes(req.session.userRole)) return next();
  req.flash("error_msg", "Approval privileges required.");
  res.redirect("/dashboard");
};

// Department-based access control
export const ensureDepartmentAccess = (requiredDepartment) => {
  return (req, res, next) => {
    if (req.session.userRole === 'admin') return next();
    if (req.session.userDepartment === requiredDepartment) return next();
    req.flash("error_msg", "Access restricted to specific department.");
    res.redirect("/dashboard");
  };
};