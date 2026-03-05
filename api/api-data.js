// api/data.js - Vercel Serverless Function
// This can be deployed for FREE on Vercel

let sensorData = {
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
};

module.exports = async (req, res) => {
  // Enable CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  // POST: Receive data from ESP32
  if (req.method === 'POST') {
    try {
      const data = req.body;
      
      // Update current data
      sensorData.currentData = {
        ...data,
        timestamp: Date.now()
      };

      // Add to historical data (keep last 100 entries)
      sensorData.historicalData.push({
        time: new Date().toLocaleTimeString('en-US', { 
          hour: '2-digit', 
          minute: '2-digit' 
        }),
        inputPower: data.inputPower,
        outputPower: data.outputPower,
        windSpeed: data.windSpeed,
        temperature: data.temperature,
        humidity: data.humidity
      });

      // Keep only last 100 entries
      if (sensorData.historicalData.length > 100) {
        sensorData.historicalData = sensorData.historicalData.slice(-100);
      }

      return res.status(200).json({ 
        success: true, 
        message: 'Data received successfully' 
      });
    } catch (error) {
      return res.status(400).json({ 
        success: false, 
        error: error.message 
      });
    }
  }

  // GET: Send data to frontend
  if (req.method === 'GET') {
    return res.status(200).json({
      success: true,
      data: sensorData
    });
  }

  return res.status(405).json({ error: 'Method not allowed' });
};

// package.json for Vercel deployment
const packageJson = {
  "name": "wind-turbine-api",
  "version": "1.0.0",
  "description": "Wind Turbine Monitoring API",
  "main": "api/data.js",
  "scripts": {
    "start": "node server.js",
    "dev": "nodemon server.js"
  },
  "dependencies": {
    "express": "^4.18.2",
    "cors": "^2.8.5"
  }
};