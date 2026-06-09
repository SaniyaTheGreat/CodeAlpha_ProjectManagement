exports.isLoggedIn = (req, res, next) => {
  if (req.session.userId) return next();
  req.flash('error', 'Please login to continue.');
  res.redirect('/auth/login');
};
