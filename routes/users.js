const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const { ensureAuthenticated, forwardAuthenticated } = require('../middleware/auth');
const User = require('../models/User');

// Register Page
router.get('/register', forwardAuthenticated, (req, res) => {
  res.render('register');
});

// Login Page
router.get('/login', forwardAuthenticated, (req, res) => {
  res.render('login');
});

// Register Handle
router.post('/register', async (req, res) => {
  const { name, email, password, password2, phone, address } = req.body;
  let errors = [];

  // Check required fields
  if (!name || !email || !password || !password2 || !phone || !address) {
    errors.push({ msg: 'Please fill in all fields' });
  }

  // Check passwords match
  if (password !== password2) {
    errors.push({ msg: 'Passwords do not match' });
  }

  // Check password length
  if (password.length < 6) {
    errors.push({ msg: 'Password should be at least 6 characters' });
  }

  if (errors.length > 0) {
    res.render('register', {
      errors,
      name,
      email,
      phone,
      address
    });
  } else {
    try {
      // Check if user exists
      const existingUser = await User.findOne({ email: email });
      
      if (existingUser) {
        errors.push({ msg: 'Email is already registered' });
        res.render('register', {
          errors,
          name,
          email,
          phone,
          address
        });
      } else {
        const newUser = new User({
          name,
          email,
          password,
          phone,
          address
        });

        // Hash Password
        const salt = await bcrypt.genSalt(10);
        newUser.password = await bcrypt.hash(password, salt);
        
        // Save user
        await newUser.save();
        
        req.session.successMessage = 'You are now registered and can log in';
        res.redirect('/login');
      }
    } catch (err) {
      console.error(err);
      res.render('register', {
        errors: [{ msg: 'Server error. Please try again.' }],
        name,
        email,
        phone,
        address
      });
    }
  }
});

// Login Handle
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  
  try {
    // Find user by email
    const user = await User.findOne({ email });
    
    if (!user) {
      return res.render('login', {
        errors: [{ msg: 'That email is not registered' }],
        email
      });
    }

    // Match password
    const isMatch = await bcrypt.compare(password, user.password);
    
    if (isMatch) {
      req.session.isAuthenticated = true;
      req.session.user = {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        address: user.address,
        profileImage: user.profileImage
      };
      res.redirect('/');
    } else {
      res.render('login', {
        errors: [{ msg: 'Password incorrect' }],
        email
      });
    }
  } catch (err) {
    console.error(err);
    res.render('login', {
      errors: [{ msg: 'Server error. Please try again.' }],
      email
    });
  }
});

// Profile Page
router.get('/profile', ensureAuthenticated, (req, res) => {
  res.render('profile', {
    user: req.session.user
  });
});

// Update Profile
router.post('/profile/update', ensureAuthenticated, async (req, res) => {
  const { name, phone, address } = req.body;
  
  try {
    const user = await User.findById(req.session.user.id);
    
    if (user) {
      user.name = name;
      user.phone = phone;
      user.address = address;
      
      await user.save();
      
      // Update session
      req.session.user.name = name;
      req.session.user.phone = phone;
      req.session.user.address = address;
      
      req.session.successMessage = 'Profile updated successfully';
      res.redirect('/users/profile');
    } else {
      req.session.errorMessage = 'User not found';
      res.redirect('/users/profile');
    }
  } catch (err) {
    console.error(err);
    req.session.errorMessage = 'Server error. Please try again.';
    res.redirect('/users/profile');
  }
});

// Update Profile Picture
router.post('/profile/update-picture', ensureAuthenticated, async (req, res) => {
  // This would typically handle file upload
  // For now, we'll just update with a filename
  const profileImage = req.body.profileImage || 'default-profile.png';
  
  try {
    const user = await User.findById(req.session.user.id);
    
    if (user) {
      user.profileImage = profileImage;
      await user.save();
      
      // Update session
      req.session.user.profileImage = profileImage;
      
      req.session.successMessage = 'Profile picture updated successfully';
      res.redirect('/users/profile');
    } else {
      req.session.errorMessage = 'User not found';
      res.redirect('/users/profile');
    }
  } catch (err) {
    console.error(err);
    req.session.errorMessage = 'Server error. Please try again.';
    res.redirect('/users/profile');
  }
});

// Logout
router.get('/logout', (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      console.error('Error destroying session:', err);
    }
    res.redirect('/login');
  });
});

module.exports = router;