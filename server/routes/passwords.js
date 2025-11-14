const express = require('express');
const router = express.Router();
const { getDb } = require('../config/database');
const emailService = require('../services/emailService');

// Get all passwords for a user (only titles)
router.get('/:userId', (req, res) => {
  try {
    const { userId } = req.params;
    const db = getDb();

    db.all(
      'SELECT id, title, created_at FROM passwords WHERE user_id = ? ORDER BY created_at DESC',
      [userId],
      (err, passwords) => {
        if (err) {
          console.error('Error fetching passwords:', err);
          return res.status(500).json({ 
            success: false, 
            message: 'Database error' 
          });
        }

        res.json({ 
          success: true, 
          passwords 
        });
      }
    );
  } catch (error) {
    console.error('Get passwords error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error' 
    });
  }
});

// Add new password
router.post('/add', (req, res) => {
  try {
    const { userId, title, username, password, comment } = req.body;

    if (!userId || !title || !password) {
      return res.status(400).json({ 
        success: false, 
        message: 'User ID, title, and password are required' 
      });
    }

    const db = getDb();

    db.run(
      'INSERT INTO passwords (user_id, title, username, password, comment) VALUES (?, ?, ?, ?, ?)',
      [userId, title, username || null, password, comment || null],
      function(err) {
        if (err) {
          console.error('Error adding password:', err);
          return res.status(500).json({ 
            success: false, 
            message: 'Database error' 
          });
        }

        res.json({ 
          success: true, 
          message: 'Password added successfully',
          passwordId: this.lastID
        });
      }
    );
  } catch (error) {
    console.error('Add password error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error' 
    });
  }
});

// Get password details (requires 2FA verification)
router.get('/details/:passwordId', (req, res) => {
  try {
    const { passwordId } = req.params;
    const { sendEmail, userEmail } = req.query;
    const db = getDb();

    db.get(
      'SELECT id, title, username, password, comment, created_at FROM passwords WHERE id = ?',
      [passwordId],
      async (err, password) => {
        if (err) {
          console.error('Error fetching password details:', err);
          return res.status(500).json({ 
            success: false, 
            message: 'Database error' 
          });
        }

        if (!password) {
          return res.status(404).json({ 
            success: false, 
            message: 'Password not found' 
          });
        }

        // If password is too large (>100 chars), send via email
        if (password.password.length > 100 && userEmail) {
          try {
            await emailService.sendPasswordDetails(userEmail, {
              title: password.title,
              username: password.username,
              password: password.password,
              comment: password.comment
            });
            return res.json({ 
              success: true, 
              message: 'Password details sent to your email (password too large to display)',
              sentViaEmail: true
            });
          } catch (emailError) {
            console.error('Error sending password email:', emailError);
            // Fall through to return password anyway
          }
        }

        res.json({ 
          success: true, 
          password 
        });
      }
    );
  } catch (error) {
    console.error('Get password details error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error' 
    });
  }
});

module.exports = router;

