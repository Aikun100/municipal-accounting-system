export const landingPage = (req, res) => {
    if (req.session.userId) {
        return res.redirect("/dashboard");
    }
    res.render("landing", {
        title: "Welcome",
        layout: false // Use a custom layout or no layout for full page design
    });
};
