const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const { getDb } = require('../config/database');
const emailService = require('../services/emailService');

// Register new user
router.post('/register', async (req, res) => {
  try {
    const { email, username, password } = req.body;

    // Validation
    if (!email || !username || !password) {
      return res.status(400).json({ 
        success: false, 
        message: 'Email, username, and password are required' 
      });
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ 
        success: false, 
        message: 'Invalid email format' 
      });
    }

    const db = getDb();

    // Check if email or username already exists
    db.get(
      'SELECT * FROM users WHERE email = ? OR username = ?',
      [email, username],
      async (err, row) => {
        if (err) {
          return res.status(500).json({ 
            success: false, 
            message: 'Database error' 
          });
        }

        if (row) {
          return res.status(400).json({ 
            success: false, 
            message: 'Email or username already exists' 
          });
        }

        try {
          // Hash password
          const hashedPassword = await bcrypt.hash(password, 10);

          // Insert new user
          db.run(
            'INSERT INTO users (email, username, password) VALUES (?, ?, ?)',
            [email, username, hashedPassword],
            function(err) {
              if (err) {
                return res.status(500).json({ 
                  success: false, 
                  message: 'Error creating user' 
                });
              }

              res.status(201).json({ 
                success: true, 
                message: 'Registration successful!',
                userId: this.lastID
              });
            }
          );
        } catch (hashError) {
          console.error('Password hashing error:', hashError);
          return res.status(500).json({ 
            success: false, 
            message: 'Error processing password' 
          });
        }
      }
    );
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error during registration' 
    });
  }
});

// Generate master key (1st layer authentication)
router.post('/generate-master-key', async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ 
        success: false, 
        message: 'Email is required' 
      });
    }

    const db = getDb();

    // Check if email exists in database
    db.get(
      'SELECT * FROM users WHERE email = ?',
      [email],
      async (err, row) => {
        if (err) {
          return res.status(500).json({ 
            success: false, 
            message: 'Database error' 
          });
        }

        if (!row) {
          return res.status(404).json({ 
            success: false, 
            message: 'Email not registered' 
          });
        }

        // Generate random master key credentials
        const crypto = require('crypto');
        const masterUsername = crypto.randomBytes(8).toString('hex');
        const masterPassword = crypto.randomBytes(12).toString('hex');

        try {
          // Check if master key already exists for this email
          db.get(
            'SELECT * FROM master_keys WHERE email = ?',
            [email],
            async (err, existingKey) => {
              if (err) {
                console.error('Error checking master key:', err);
                return res.status(500).json({ 
                  success: false, 
                  message: 'Database error' 
                });
              }

              const saveMasterKey = async () => {
                return new Promise((resolve, reject) => {
                  if (existingKey) {
                    // Update existing master key
                    db.run(
                      `UPDATE master_keys 
                       SET master_username = ?, master_password = ?, created_at = CURRENT_TIMESTAMP
                       WHERE email = ?`,
                      [masterUsername, masterPassword, email],
                      (err) => {
                        if (err) reject(err);
                        else resolve();
                      }
                    );
                  } else {
                    // Insert new master key
                    db.run(
                      'INSERT INTO master_keys (user_id, email, master_username, master_password) VALUES (?, ?, ?, ?)',
                      [row.id, email, masterUsername, masterPassword],
                      (err) => {
                        if (err) reject(err);
                        else resolve();
                      }
                    );
                  }
                });
              };

              try {
                await saveMasterKey();

                // Send email with master key
                await emailService.sendMasterKey(email, masterUsername, masterPassword);

                res.json({ 
                  success: true, 
                  message: 'Master key has been sent to your email address' 
                });
              } catch (emailError) {
                console.error('Email sending error:', emailError);
                console.error('Error details:', emailError.message);
                
                // Fallback: Display credentials in console if email fails
                console.log('\n========================================');
                console.log('⚠️ EMAIL FAILED - MASTER KEY CREDENTIALS');
                console.log('========================================');
                console.log('Email:', email);
                console.log('Master Username:', masterUsername);
                console.log('Master Password:', masterPassword);
                console.log('========================================\n');
                
                // Still return success but with a different message
                res.json({ 
                  success: true, 
                  message: 'Master key generated! Check the server console for credentials (email service unavailable).' 
                });
              }
            }
          );
        } catch (error) {
          console.error('Error in master key generation:', error);
          res.status(500).json({ 
            success: false, 
            message: 'Server error during master key generation' 
          });
        }
      }
    );
  } catch (error) {
    console.error('Master key generation error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error during master key generation' 
    });
  }
});

// Verify master key (authentication)
router.post('/verify-master-key', async (req, res) => {
  try {
    const { email, masterUsername, masterPassword } = req.body;

    if (!email || !masterUsername || !masterPassword) {
      return res.status(400).json({ 
        success: false, 
        message: 'Email, master username, and master password are required' 
      });
    }

    const db = getDb();

    // Check if master key exists and matches
    db.get(
      'SELECT * FROM master_keys WHERE email = ?',
      [email],
      (err, masterKey) => {
        if (err) {
          return res.status(500).json({ 
            success: false, 
            message: 'Database error' 
          });
        }

        if (!masterKey) {
          return res.status(404).json({ 
            success: false, 
            message: 'Master key not found. Please generate a new master key.' 
          });
        }

        // Verify credentials match
        if (masterKey.master_username === masterUsername && 
            masterKey.master_password === masterPassword) {
          // Get user info
          db.get(
            'SELECT id, email, username FROM users WHERE id = ?',
            [masterKey.user_id],
            (err, user) => {
              if (err || !user) {
                res.json({ 
                  success: true, 
                  message: 'Master key authentication successful!',
                  userId: masterKey.user_id
                });
              } else {
                res.json({ 
                  success: true, 
                  message: 'Master key authentication successful!',
                  userId: user.id,
                  email: user.email,
                  username: user.username
                });
              }
            }
          );
        } else {
          res.status(401).json({ 
            success: false, 
            message: 'Invalid master key credentials' 
          });
        }
      }
    );
  } catch (error) {
    console.error('Master key verification error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error during master key verification' 
    });
  }
});

// Verify registration credentials (2nd factor authentication)
router.post('/verify-credentials', async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ 
        success: false, 
        message: 'Username and password are required' 
      });
    }

    const db = getDb();

    // Find user by username
    db.get(
      'SELECT * FROM users WHERE username = ?',
      [username],
      async (err, user) => {
        if (err) {
          return res.status(500).json({ 
            success: false, 
            message: 'Database error' 
          });
        }

        if (!user) {
          return res.status(401).json({ 
            success: false, 
            message: 'Invalid username or password' 
          });
        }

        try {
          // Verify password using bcrypt
          const isPasswordValid = await bcrypt.compare(password, user.password);

          if (isPasswordValid) {
            res.json({ 
              success: true, 
              message: 'Second factor authentication successful!' 
            });
          } else {
            res.status(401).json({ 
              success: false, 
              message: 'Invalid username or password' 
            });
          }
        } catch (compareError) {
          console.error('Password comparison error:', compareError);
          res.status(500).json({ 
            success: false, 
            message: 'Error verifying credentials' 
          });
        }
      }
    );
  } catch (error) {
    console.error('Credentials verification error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error during credentials verification' 
    });
  }
});

// Save PIN (after registration)
router.post('/save-pin', async (req, res) => {
  try {
    const { userId, pin } = req.body;

    if (!userId || !pin) {
      return res.status(400).json({ 
        success: false, 
        message: 'User ID and PIN are required' 
      });
    }

    // Validate PIN is 5 digits
    if (!/^\d{5}$/.test(pin)) {
      return res.status(400).json({ 
        success: false, 
        message: 'PIN must be exactly 5 digits' 
      });
    }

    const db = getDb();

    // Update user's PIN
    db.run(
      'UPDATE users SET pin = ? WHERE id = ?',
      [pin, userId],
      function(err) {
        if (err) {
          console.error('Error saving PIN:', err);
          return res.status(500).json({ 
            success: false, 
            message: 'Database error' 
          });
        }

        if (this.changes === 0) {
          return res.status(404).json({ 
            success: false, 
            message: 'User not found' 
          });
        }

        res.json({ 
          success: true, 
          message: 'PIN saved successfully!' 
        });
      }
    );
  } catch (error) {
    console.error('Save PIN error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error during PIN save' 
    });
  }
});

// Verify PIN (3rd factor authentication)
router.post('/verify-pin', async (req, res) => {
  try {
    const { username, pin } = req.body;

    if (!username || !pin) {
      return res.status(400).json({ 
        success: false, 
        message: 'Username and PIN are required' 
      });
    }

    // Validate PIN is 5 digits
    if (!/^\d{5}$/.test(pin)) {
      return res.status(400).json({ 
        success: false, 
        message: 'PIN must be exactly 5 digits' 
      });
    }

    const db = getDb();

    // Find user by username and verify PIN
    db.get(
      'SELECT * FROM users WHERE username = ?',
      [username],
      (err, user) => {
        if (err) {
          return res.status(500).json({ 
            success: false, 
            message: 'Database error' 
          });
        }

        if (!user) {
          return res.status(404).json({ 
            success: false, 
            message: 'User not found' 
          });
        }

        if (!user.pin) {
          return res.status(400).json({ 
            success: false, 
            message: 'PIN not set. Please complete registration.' 
          });
        }

        // Verify PIN matches
        if (user.pin === pin) {
          res.json({ 
            success: true, 
            message: 'Third factor authentication successful!',
            userId: user.id,
            email: user.email,
            username: user.username
          });
        } else {
          res.status(401).json({ 
            success: false, 
            message: 'Invalid PIN' 
          });
        }
      }
    );
  } catch (error) {
    console.error('PIN verification error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error during PIN verification' 
    });
  }
});

module.exports = router;

