// api/data.js - User-specific sensor data management

// Import user database from auth module
// In production, use a shared database
let users = {};
let sessions = {};

module.exports = async (req, res) => {
  // Enable CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  // Helper function to verify session
  const verifySession = (sessionToken) => {
    const session = sessions[sessionToken];
    if (!session) return null;
    
    // Check if session is still valid (24 hours)
    const sessionAge = Date.now() - session.createdAt;
    if (sessionAge > 24 * 60 * 60 * 1000) {
      delete sessions[sessionToken];
      return null;
    }
    
    return session;
  };

  // POST: Receive data from ESP8266
  if (req.method === 'POST') {
    try {
      const { sessionToken, username, data } = req.body;

      // Verify authentication
      let targetUsername;
      
      if (sessionToken) {
        const session = verifySession(sessionToken);
        if (!session) {
          return res.status(401).json({ 
            success: false, 
            error: 'Invalid or expired session' 
          });
        }
        targetUsername = session.username;
      } else if (username) {
        // Allow ESP8266 to send data using username (for simplicity)
        // In production, use API keys instead
        targetUsername = username;
      } else {
        return res.status(401).json({ 
          success: false, 
          error: 'Authentication required' 
        });
      }

      // Check if user exists
      if (!users[targetUsername]) {
        return res.status(404).json({ 
          success: false, 
          error: 'User not found' 
        });
      }

      // Update user's sensor data
      const sensorData = data || req.body;
      
      users[targetUsername].sensorData.currentData = {
        inputPower: parseFloat(sensorData.inputPower) || 0,
        outputPower: parseFloat(sensorData.outputPower) || 0,
        windSpeed: parseFloat(sensorData.windSpeed) || 0,
        temperature: parseFloat(sensorData.temperature) || 0,
        humidity: parseFloat(sensorData.humidity) || 0,
        carbonSaved: parseFloat(sensorData.carbonSaved) || 0,
        co2Reduced: parseFloat(sensorData.co2Reduced) || 0,
        timestamp: Date.now()
      };

      // Add to historical data
      users[targetUsername].sensorData.historicalData.push({
        time: new Date().toLocaleTimeString('en-US', { 
          hour: '2-digit', 
          minute: '2-digit',
          hour12: false
        }),
        inputPower: users[targetUsername].sensorData.currentData.inputPower,
        outputPower: users[targetUsername].sensorData.currentData.outputPower,
        windSpeed: users[targetUsername].sensorData.currentData.windSpeed,
        temperature: users[targetUsername].sensorData.currentData.temperature,
        humidity: users[targetUsername].sensorData.currentData.humidity,
        timestamp: Date.now()
      });

      // Keep only last 100 entries per user
      if (users[targetUsername].sensorData.historicalData.length > 100) {
        users[targetUsername].sensorData.historicalData = 
          users[targetUsername].sensorData.historicalData.slice(-100);
      }

      return res.status(200).json({ 
        success: true, 
        message: 'Data received successfully',
        username: targetUsername,
        dataPoints: users[targetUsername].sensorData.historicalData.length
      });

    } catch (error) {
      console.error('Error processing data:', error);
      return res.status(400).json({ 
        success: false, 
        error: error.message 
      });
    }
  }

  // GET: Retrieve user's sensor data
  if (req.method === 'GET') {
    try {
      // Get session token from query parameter or header
      const sessionToken = req.query.sessionToken || 
                          req.headers.authorization?.replace('Bearer ', '');

      if (!sessionToken) {
        return res.status(401).json({
          success: false,
          error: 'Session token required'
        });
      }

      // Verify session
      const session = verifySession(sessionToken);
      if (!session) {
        return res.status(401).json({
          success: false,
          error: 'Invalid or expired session'
        });
      }

      const user = users[session.username];
      if (!user) {
        return res.status(404).json({
          success: false,
          error: 'User not found'
        });
      }

      // Return user's data
      return res.status(200).json({
        success: true,
        data: user.sensorData,
        location: {
          address: user.address,
          city: user.city,
          state: user.state,
          pincode: user.pincode
        },
        serverTime: new Date().toISOString()
      });

    } catch (error) {
      return res.status(500).json({ 
        success: false, 
        error: error.message 
      });
    }
  }

  return res.status(405).json({ 
    error: 'Method not allowed',
    allowedMethods: ['GET', 'POST']
  });
};

// Share the same data structures
module.exports.users = users;
module.exports.sessions = sessions;
