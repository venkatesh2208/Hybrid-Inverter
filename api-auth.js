// api/auth.js - User Authentication & Registration

// In-memory user database (for production, use a real database like MongoDB/PostgreSQL)
let users = {};

// In-memory sessions
let sessions = {};

module.exports = async (req, res) => {
  // Enable CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  const { action } = req.body || {};

  // REGISTER NEW USER
  if (req.method === 'POST' && action === 'register') {
    try {
      const { username, password, address, city, state, pincode, email } = req.body;

      // Validation
      if (!username || !password || !address) {
        return res.status(400).json({ 
          success: false, 
          error: 'Username, password, and address are required' 
        });
      }

      // Check if user already exists
      if (users[username]) {
        return res.status(400).json({ 
          success: false, 
          error: 'Username already exists' 
        });
      }

      // Create new user
      users[username] = {
        username,
        password, // In production, use bcrypt to hash passwords!
        address,
        city: city || '',
        state: state || '',
        pincode: pincode || '',
        email: email || '',
        createdAt: new Date().toISOString(),
        sensorData: {
          currentData: {
            inputPower: 0,
            outputPower: 0,
            windSpeed: 0,
            temperature: 0,
            humidity: 0,
            carbonSaved: 0,
            co2Reduced: 0,
            timestamp: Date.now()
          },
          historicalData: []
        }
      };

      // Create session
      const sessionToken = generateToken();
      sessions[sessionToken] = {
        username,
        createdAt: Date.now()
      };

      return res.status(200).json({
        success: true,
        message: 'User registered successfully',
        sessionToken,
        user: {
          username,
          address,
          city,
          state,
          pincode,
          email
        }
      });

    } catch (error) {
      return res.status(500).json({ 
        success: false, 
        error: error.message 
      });
    }
  }

  // LOGIN
  if (req.method === 'POST' && action === 'login') {
    try {
      const { username, password } = req.body;

      // Validation
      if (!username || !password) {
        return res.status(400).json({ 
          success: false, 
          error: 'Username and password are required' 
        });
      }

      // Check credentials
      const user = users[username];
      if (!user || user.password !== password) {
        return res.status(401).json({ 
          success: false, 
          error: 'Invalid username or password' 
        });
      }

      // Create session
      const sessionToken = generateToken();
      sessions[sessionToken] = {
        username,
        createdAt: Date.now()
      };

      return res.status(200).json({
        success: true,
        message: 'Login successful',
        sessionToken,
        user: {
          username: user.username,
          address: user.address,
          city: user.city,
          state: user.state,
          pincode: user.pincode,
          email: user.email
        }
      });

    } catch (error) {
      return res.status(500).json({ 
        success: false, 
        error: error.message 
      });
    }
  }

  // LOGOUT
  if (req.method === 'POST' && action === 'logout') {
    try {
      const { sessionToken } = req.body;
      
      if (sessions[sessionToken]) {
        delete sessions[sessionToken];
      }

      return res.status(200).json({
        success: true,
        message: 'Logout successful'
      });

    } catch (error) {
      return res.status(500).json({ 
        success: false, 
        error: error.message 
      });
    }
  }

  // VERIFY SESSION
  if (req.method === 'POST' && action === 'verify') {
    try {
      const { sessionToken } = req.body;
      
      const session = sessions[sessionToken];
      if (!session) {
        return res.status(401).json({
          success: false,
          error: 'Invalid or expired session'
        });
      }

      const user = users[session.username];
      
      return res.status(200).json({
        success: true,
        user: {
          username: user.username,
          address: user.address,
          city: user.city,
          state: user.state,
          pincode: user.pincode,
          email: user.email
        }
      });

    } catch (error) {
      return res.status(500).json({ 
        success: false, 
        error: error.message 
      });
    }
  }

  // GET ALL USERS (for admin/debugging)
  if (req.method === 'GET') {
    const userList = Object.values(users).map(u => ({
      username: u.username,
      address: u.address,
      city: u.city,
      state: u.state
    }));

    return res.status(200).json({
      success: true,
      totalUsers: userList.length,
      users: userList
    });
  }

  return res.status(400).json({ 
    success: false, 
    error: 'Invalid request' 
  });
};

// Helper function to generate session tokens
function generateToken() {
  return 'session_' + Math.random().toString(36).substring(2) + Date.now().toString(36);
}

// Export for use in other files
module.exports.users = users;
module.exports.sessions = sessions;
