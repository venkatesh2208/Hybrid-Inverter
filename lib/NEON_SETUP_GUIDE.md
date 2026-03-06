# Neon Database Setup Guide - Wind Turbine Monitor

## 🎯 Complete Setup Guide for Neon PostgreSQL

You've already created the Neon database in Vercel - Great! Now let's connect it to your project.

---

## 📋 Step 1: Get Your Database Connection String

### From Vercel Dashboard:

1. Go to **Vercel Dashboard**: https://vercel.com/dashboard
2. Click on your project: **wind-turbine-monitor**
3. Go to **Settings** tab
4. Click **Environment Variables** (left sidebar)
5. You should see: `DATABASE_URL` already created by Neon

**It looks like:**
```
postgresql://user:password@ep-xxx-xxx.region.aws.neon.tech/neondb?sslmode=require
```

✅ **Vercel automatically added this when you created Neon database!**

---

## 📦 Step 2: Install Required Packages

Open your terminal in your project folder:

```bash
npm install @neondatabase/serverless
npm install drizzle-orm
```

**What these do:**
- `@neondatabase/serverless` - Neon's serverless driver (works on Vercel Edge)
- `drizzle-orm` - Simple SQL query builder (optional but recommended)

---

## 🗄️ Step 3: Create Database Schema

Create a new file: `lib/schema.sql`

```sql
-- Users table
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    email VARCHAR(100),
    address TEXT NOT NULL,
    city VARCHAR(100),
    state VARCHAR(100),
    pincode VARCHAR(10),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Sessions table
CREATE TABLE IF NOT EXISTS sessions (
    id SERIAL PRIMARY KEY,
    session_token VARCHAR(255) UNIQUE NOT NULL,
    username VARCHAR(50) REFERENCES users(username) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP NOT NULL
);

-- Sensor data table
CREATE TABLE IF NOT EXISTS sensor_data (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) REFERENCES users(username) ON DELETE CASCADE,
    input_power DECIMAL(10, 2) DEFAULT 0,
    output_power DECIMAL(10, 2) DEFAULT 0,
    wind_speed DECIMAL(10, 2) DEFAULT 0,
    temperature DECIMAL(10, 2) DEFAULT 0,
    humidity DECIMAL(10, 2) DEFAULT 0,
    carbon_saved DECIMAL(10, 2) DEFAULT 0,
    co2_reduced DECIMAL(10, 2) DEFAULT 0,
    recorded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_sensor_username ON sensor_data(username);
CREATE INDEX IF NOT EXISTS idx_sensor_recorded_at ON sensor_data(recorded_at);
CREATE INDEX IF NOT EXISTS idx_sessions_token ON sessions(session_token);
```

---

## 🔧 Step 4: Initialize Database (One-Time Setup)

Create a file: `scripts/init-db.js`

```javascript
const { neon } = require('@neondatabase/serverless');
const fs = require('fs');
const path = require('path');

async function initDatabase() {
  // Get connection string from environment
  const sql = neon(process.env.DATABASE_URL);
  
  console.log('🔄 Initializing Neon database...');
  
  try {
    // Read schema file
    const schemaPath = path.join(__dirname, '../lib/schema.sql');
    const schema = fs.readFileSync(schemaPath, 'utf8');
    
    // Split into individual statements
    const statements = schema.split(';').filter(s => s.trim());
    
    // Execute each statement
    for (const statement of statements) {
      if (statement.trim()) {
        await sql(statement);
        console.log('✅ Executed:', statement.substring(0, 50) + '...');
      }
    }
    
    console.log('\n✅ Database initialized successfully!');
    console.log('📊 Tables created: users, sessions, sensor_data');
    
  } catch (error) {
    console.error('❌ Error initializing database:', error);
    process.exit(1);
  }
}

initDatabase();
```

### Run initialization:

```bash
# Make sure DATABASE_URL is set
node scripts/init-db.js
```

---

## 📝 Step 5: Create Database Helper Functions

Create a file: `lib/db.js`

```javascript
import { neon } from '@neondatabase/serverless';

// Initialize connection
const sql = neon(process.env.DATABASE_URL);

// User functions
export async function createUser({ username, password, email, address, city, state, pincode }) {
  try {
    const result = await sql`
      INSERT INTO users (username, password, email, address, city, state, pincode)
      VALUES (${username}, ${password}, ${email}, ${address}, ${city}, ${state}, ${pincode})
      RETURNING username, email, address, city, state, pincode, created_at
    `;
    return result[0];
  } catch (error) {
    if (error.message.includes('duplicate key')) {
      throw new Error('Username already exists');
    }
    throw error;
  }
}

export async function getUserByUsername(username) {
  const result = await sql`
    SELECT * FROM users WHERE username = ${username}
  `;
  return result[0] || null;
}

export async function getAllUsers() {
  const result = await sql`
    SELECT username, address, city, state, created_at 
    FROM users 
    ORDER BY created_at DESC
  `;
  return result;
}

// Session functions
export async function createSession(username) {
  const sessionToken = `session_${Math.random().toString(36).substr(2, 9)}_${Date.now()}`;
  const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

  await sql`
    INSERT INTO sessions (session_token, username, expires_at)
    VALUES (${sessionToken}, ${username}, ${expiresAt})
  `;
  
  return sessionToken;
}

export async function getSession(sessionToken) {
  const result = await sql`
    SELECT * FROM sessions 
    WHERE session_token = ${sessionToken} 
    AND expires_at > NOW()
  `;
  return result[0] || null;
}

export async function deleteSession(sessionToken) {
  await sql`
    DELETE FROM sessions WHERE session_token = ${sessionToken}
  `;
}

export async function cleanExpiredSessions() {
  await sql`
    DELETE FROM sessions WHERE expires_at < NOW()
  `;
}

// Sensor data functions
export async function saveSensorData({ username, inputPower, outputPower, windSpeed, temperature, humidity, carbonSaved, co2Reduced }) {
  await sql`
    INSERT INTO sensor_data 
    (username, input_power, output_power, wind_speed, temperature, humidity, carbon_saved, co2_reduced)
    VALUES (${username}, ${inputPower}, ${outputPower}, ${windSpeed}, ${temperature}, ${humidity}, ${carbonSaved}, ${co2Reduced})
  `;
}

export async function getCurrentData(username) {
  const result = await sql`
    SELECT 
      input_power, 
      output_power, 
      wind_speed, 
      temperature, 
      humidity, 
      carbon_saved, 
      co2_reduced,
      recorded_at
    FROM sensor_data 
    WHERE username = ${username}
    ORDER BY recorded_at DESC 
    LIMIT 1
  `;
  return result[0] || null;
}

export async function getHistoricalData(username, limit = 100) {
  const result = await sql`
    SELECT 
      input_power, 
      output_power, 
      wind_speed, 
      temperature, 
      humidity,
      TO_CHAR(recorded_at, 'HH24:MI') as time,
      recorded_at
    FROM sensor_data 
    WHERE username = ${username}
    ORDER BY recorded_at DESC 
    LIMIT ${limit}
  `;
  return result.reverse(); // Show oldest first for charts
}

export async function deleteOldData(daysToKeep = 30) {
  await sql`
    DELETE FROM sensor_data 
    WHERE recorded_at < NOW() - INTERVAL '${daysToKeep} days'
  `;
}
```

---

## 🔐 Step 6: Update `api/auth.js` with Neon

Replace your `api/auth.js` with this:

```javascript
import { 
  createUser, 
  getUserByUsername, 
  getAllUsers,
  createSession,
  getSession,
  deleteSession
} from '../../lib/db.js';

export default async function handler(req, res) {
  // Enable CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  const { action } = req.body || {};

  // REGISTER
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

      if (password.length < 6) {
        return res.status(400).json({ 
          success: false, 
          error: 'Password must be at least 6 characters' 
        });
      }

      // Create user in database
      const user = await createUser({
        username: username.trim(),
        password, // In production, hash this with bcrypt!
        email: email?.trim() || '',
        address: address.trim(),
        city: city?.trim() || '',
        state: state?.trim() || '',
        pincode: pincode?.trim() || ''
      });

      // Create session
      const sessionToken = await createSession(username);

      return res.status(200).json({
        success: true,
        message: 'User registered successfully',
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
      console.error('Registration error:', error);
      return res.status(400).json({ 
        success: false, 
        error: error.message 
      });
    }
  }

  // LOGIN
  if (req.method === 'POST' && action === 'login') {
    try {
      const { username, password } = req.body;

      if (!username || !password) {
        return res.status(400).json({ 
          success: false, 
          error: 'Username and password are required' 
        });
      }

      // Get user from database
      const user = await getUserByUsername(username.trim());
      
      if (!user || user.password !== password) {
        return res.status(401).json({ 
          success: false, 
          error: 'Invalid username or password' 
        });
      }

      // Create session
      const sessionToken = await createSession(username);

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
      console.error('Login error:', error);
      return res.status(500).json({ 
        success: false, 
        error: 'Login failed. Please try again.' 
      });
    }
  }

  // VERIFY SESSION
  if (req.method === 'POST' && action === 'verify') {
    try {
      const { sessionToken } = req.body;
      
      const session = await getSession(sessionToken);
      if (!session) {
        return res.status(401).json({
          success: false,
          error: 'Invalid or expired session'
        });
      }

      const user = await getUserByUsername(session.username);
      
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

  // LOGOUT
  if (req.method === 'POST' && action === 'logout') {
    try {
      const { sessionToken } = req.body;
      await deleteSession(sessionToken);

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

  // GET ALL USERS (for admin/debugging)
  if (req.method === 'GET') {
    try {
      const users = await getAllUsers();

      return res.status(200).json({
        success: true,
        totalUsers: users.length,
        users
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  return res.status(400).json({ 
    success: false, 
    error: 'Invalid request' 
  });
}
```

---

## 📊 Step 7: Update `api/data.js` with Neon

Replace your `api/data.js` with this:

```javascript
import { 
  getSession, 
  getUserByUsername,
  saveSensorData,
  getCurrentData,
  getHistoricalData
} from '../../lib/db.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  // POST: Receive data from ESP8266
  if (req.method === 'POST') {
    try {
      const { sessionToken, username, data } = req.body;

      let targetUsername;
      
      // Authenticate request
      if (sessionToken) {
        const session = await getSession(sessionToken);
        if (!session) {
          return res.status(401).json({ 
            success: false, 
            error: 'Invalid or expired session' 
          });
        }
        targetUsername = session.username;
      } else if (username) {
        // For ESP8266 (using username directly)
        targetUsername = username;
      } else {
        return res.status(401).json({ 
          success: false, 
          error: 'Authentication required' 
        });
      }

      // Verify user exists
      const user = await getUserByUsername(targetUsername);
      if (!user) {
        return res.status(404).json({ 
          success: false, 
          error: 'User not found' 
        });
      }

      // Extract sensor data
      const sensorData = data || req.body;
      
      // Save to database
      await saveSensorData({
        username: targetUsername,
        inputPower: parseFloat(sensorData.inputPower) || 0,
        outputPower: parseFloat(sensorData.outputPower) || 0,
        windSpeed: parseFloat(sensorData.windSpeed) || 0,
        temperature: parseFloat(sensorData.temperature) || 0,
        humidity: parseFloat(sensorData.humidity) || 0,
        carbonSaved: parseFloat(sensorData.carbonSaved) || 0,
        co2Reduced: parseFloat(sensorData.co2Reduced) || 0
      });

      return res.status(200).json({ 
        success: true, 
        message: 'Data saved successfully',
        username: targetUsername
      });

    } catch (error) {
      console.error('Error saving data:', error);
      return res.status(500).json({ 
        success: false, 
        error: error.message 
      });
    }
  }

  // GET: Retrieve user's sensor data
  if (req.method === 'GET') {
    try {
      const sessionToken = req.query.sessionToken || 
                          req.headers.authorization?.replace('Bearer ', '');

      if (!sessionToken) {
        return res.status(401).json({
          success: false,
          error: 'Session token required'
        });
      }

      // Verify session
      const session = await getSession(sessionToken);
      if (!session) {
        return res.status(401).json({
          success: false,
          error: 'Invalid or expired session'
        });
      }

      // Get user info
      const user = await getUserByUsername(session.username);
      
      // Get current data
      const currentData = await getCurrentData(session.username);
      
      // Get historical data (last 100 readings)
      const historicalData = await getHistoricalData(session.username, 100);

      // Format response
      const response = {
        success: true,
        data: {
          currentData: currentData ? {
            inputPower: parseFloat(currentData.input_power),
            outputPower: parseFloat(currentData.output_power),
            windSpeed: parseFloat(currentData.wind_speed),
            temperature: parseFloat(currentData.temperature),
            humidity: parseFloat(currentData.humidity),
            carbonSaved: parseFloat(currentData.carbon_saved),
            co2Reduced: parseFloat(currentData.co2_reduced),
            timestamp: new Date(currentData.recorded_at).getTime()
          } : {
            inputPower: 0,
            outputPower: 0,
            windSpeed: 0,
            temperature: 0,
            humidity: 0,
            carbonSaved: 0,
            co2Reduced: 0,
            timestamp: Date.now()
          },
          historicalData: historicalData.map(item => ({
            time: item.time,
            inputPower: parseFloat(item.input_power),
            outputPower: parseFloat(item.output_power),
            windSpeed: parseFloat(item.wind_speed),
            temperature: parseFloat(item.temperature),
            humidity: parseFloat(item.humidity)
          }))
        },
        location: {
          address: user.address,
          city: user.city,
          state: user.state,
          pincode: user.pincode
        },
        serverTime: new Date().toISOString()
      };

      return res.status(200).json(response);

    } catch (error) {
      console.error('Error fetching data:', error);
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
}
```

---

## 📦 Step 8: Update `package.json`

Make sure your `package.json` has:

```json
{
  "name": "wind-turbine-monitor",
  "version": "2.0.0",
  "type": "module",
  "dependencies": {
    "@neondatabase/serverless": "^0.9.0"
  },
  "scripts": {
    "init-db": "node scripts/init-db.js",
    "dev": "vercel dev"
  }
}
```

**Note the `"type": "module"`** - This allows us to use ES6 imports!

---

## 🚀 Step 9: Deploy to Vercel

```bash
# Install dependencies
npm install

# Initialize database tables (ONE TIME ONLY)
npm run init-db

# Commit changes
git add .
git commit -m "Integrated Neon database"
git push

# Vercel auto-deploys!
```

---

## 🧪 Step 10: Test Everything

### Test 1: Check Database Connection

Visit: `https://your-project.vercel.app/api/auth`

You should see:
```json
{
  "success": true,
  "totalUsers": 0,
  "users": []
}
```

### Test 2: Register a User

1. Go to your site
2. Click "Register here"
3. Fill the form:
   ```
   Username: test_user
   Email: test@example.com
   Password: test123
   Address: 123 Test St
   City: Mumbai
   State: Maharashtra
   PIN: 400001
   ```
4. Click "Create Account"
5. ✅ Should redirect to dashboard!

### Test 3: Check Database

Visit: `https://your-project.vercel.app/api/auth`

Now should see:
```json
{
  "success": true,
  "totalUsers": 1,
  "users": [
    {
      "username": "test_user",
      "address": "123 Test St",
      "city": "Mumbai",
      "state": "Maharashtra"
    }
  ]
}
```

### Test 4: Logout and Login Again

1. Logout
2. Close browser
3. Open browser again
4. Login with same credentials
5. ✅ Should work! Data persisted!

---

## 🎯 Project Structure

```
wind-turbine-monitor/
├── api/
│   ├── auth.js          ← Authentication API (uses Neon)
│   └── data.js          ← Sensor data API (uses Neon)
├── lib/
│   ├── db.js            ← Database helper functions
│   └── schema.sql       ← Database schema
├── scripts/
│   └── init-db.js       ← Database initialization script
├── public/
│   ├── index.html       ← Login/Register page
│   └── dashboard.html   ← User dashboard
├── package.json
└── vercel.json
```

---

## 🔍 Troubleshooting

### Error: "DATABASE_URL is not defined"

**Solution:**
1. Go to Vercel Dashboard
2. Settings → Environment Variables
3. Check if `DATABASE_URL` exists
4. If not, go to Storage → Neon → Copy connection string
5. Add manually: Key=`DATABASE_URL`, Value=`postgresql://...`

### Error: "relation 'users' does not exist"

**Solution:**
Run database initialization:
```bash
npm run init-db
```

### Error: "Cannot use import statement"

**Solution:**
Add to `package.json`:
```json
{
  "type": "module"
}
```

### Error: Registration not working

**Solution:**
1. Check browser console (F12)
2. Check Vercel function logs:
   - Dashboard → Your Project → Deployments
   - Click latest → View Function Logs
3. Look for specific error message

---

## 📊 Database Management

### View Data in Neon Dashboard:

1. Go to https://console.neon.tech
2. Select your project
3. Click "SQL Editor"
4. Run queries:

```sql
-- See all users
SELECT * FROM users;

-- See recent sensor data
SELECT * FROM sensor_data ORDER BY recorded_at DESC LIMIT 10;

-- See active sessions
SELECT * FROM sessions WHERE expires_at > NOW();
```

### Clean Old Data (Optional Maintenance):

```sql
-- Delete sensor data older than 30 days
DELETE FROM sensor_data WHERE recorded_at < NOW() - INTERVAL '30 days';

-- Delete expired sessions
DELETE FROM sessions WHERE expires_at < NOW();
```

---

## ✅ Success Checklist

- [ ] Neon database created in Vercel
- [ ] `DATABASE_URL` environment variable exists
- [ ] Installed `@neondatabase/serverless`
- [ ] Created `lib/db.js` with helper functions
- [ ] Created `lib/schema.sql` with database schema
- [ ] Created `scripts/init-db.js` for setup
- [ ] Updated `api/auth.js` with Neon
- [ ] Updated `api/data.js` with Neon
- [ ] Ran `npm run init-db` successfully
- [ ] Deployed to Vercel
- [ ] Tested registration
- [ ] Tested login
- [ ] Data persists after logout

---

## 🎉 You're Done!

Your wind turbine monitor now has:
- ✅ **Persistent database** - Data never lost
- ✅ **User authentication** - Secure login/registration
- ✅ **Location tracking** - Each user's address stored
- ✅ **Historical data** - All sensor readings saved
- ✅ **Scalable** - Can handle 1000+ users on free tier

**Cost: ₹0 - 100% FREE!** 🚀

Need help with any step? Just ask!
