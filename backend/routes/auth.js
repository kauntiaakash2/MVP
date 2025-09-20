const express = require('express');
const { auth, db } = require('../config/firebase');
const { verifyToken } = require('../middleware/auth');

const router = express.Router();

/**
 * POST /auth/login
 * Verify Firebase token and return user role
 */
router.post('/login', verifyToken, async (req, res) => {
  try {
    const { uid, email } = req.user;
    
    // Get user data from Firestore
    const userDoc = await db.collection('users').doc(uid).get();
    
    if (!userDoc.exists) {
      return res.status(404).json({
        success: false,
        message: 'User profile not found'
      });
    }
    
    const userData = userDoc.data();
    
    res.json({
      success: true,
      user: {
        uid,
        email,
        role: userData.role,
        name: userData.name,
        batch: userData.batch,
        branch: userData.branch,
        classId: userData.classId
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

/**
 * POST /auth/verify
 * Just verify token without database lookup
 */
router.post('/verify', verifyToken, (req, res) => {
  res.json({
    success: true,
    user: req.user
  });
});

/**
 * GET /auth/profile
 * Get current user's profile
 */
router.get('/profile', verifyToken, async (req, res) => {
  try {
    const userDoc = await db.collection('users').doc(req.user.uid).get();
    
    if (!userDoc.exists) {
      return res.status(404).json({
        success: false,
        message: 'User profile not found'
      });
    }
    
    const userData = userDoc.data();
    
    res.json({
      success: true,
      user: userData
    });
  } catch (error) {
    console.error('Profile fetch error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch user profile'
    });
  }
});

/**
 * PUT /auth/profile
 * Update current user's profile
 */
router.put('/profile', verifyToken, async (req, res) => {
  try {
    const { name, batch, branch, classId } = req.body;
    
    const updateData = {};
    if (name) updateData.name = name;
    if (batch) updateData.batch = batch;
    if (branch) updateData.branch = branch;
    if (classId) updateData.classId = classId;
    
    await db.collection('users').doc(req.user.uid).update(updateData);
    
    res.json({
      success: true,
      message: 'Profile updated successfully'
    });
  } catch (error) {
    console.error('Profile update error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update profile'
    });
  }
});

module.exports = router;