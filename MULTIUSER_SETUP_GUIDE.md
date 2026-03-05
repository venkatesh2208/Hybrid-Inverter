# Multi-User Wind Turbine Monitoring System - Complete Guide

## 🎯 System Overview

A complete multi-user system where:
- ✅ Each user registers with their home address
- ✅ Each user has their own dashboard showing ONLY their turbine data
- ✅ Data is stored separately per user
- ✅ ESP8266 identifies users by username
- ✅ Secure login system
- ✅ 100% FREE hosting on Vercel

---

## 📦 Project Structure

```
wind-turbine-monitor/
├── api/
│   ├── auth.js          ← User registration & login
│   └── data.js          ← User-specific sensor data
├── public/
│   ├── index.html       ← Login/Register page
│   └── dashboard.html   ← User dashboard
├── package.json
├── vercel.json
└── .gitignore
```

---

## 🚀 Deployment Steps

### Step 1: Create Project Files

Create the folder structure above and add these files:

#### 1. `api/auth.js`
Copy the authentication API code (handles login, register, logout)

#### 2. `api/data.js`
Copy the data API code (handles sensor data per user)

#### 3. `public/index.html`
Copy the login/registration page

#### 4. `public/dashboard.html`
Copy the authenticated dashboard

#### 5. `package.json`
```json
{
  "name": "wind-turbine-monitor-multiuser",
  "version": "2.0.0",
  "description": "Multi-user wind turbine monitoring with location-based authentication",
  "main": "api/auth.js",
  "scripts": {
    "dev": "vercel dev",
    "deploy": "vercel --prod"
  },
  "keywords": ["wind-turbine", "iot", "multi-user", "esp8266"],
  "author": "Your Name",
  "license": "MIT"
}
```

#### 6. `vercel.json`
```json
{
  "version": 2,
  "name": "wind-turbine-monitor",
  "builds": [
    {
      "src": "api/**/*.js",
      "use": "@vercel/node"
    },
    {
      "src": "public/**/*",
      "use": "@vercel/static"
    }
  ],
  "routes": [
    {
      "src": "/api/(.*)",
      "dest": "/api/$1"
    },
    {
      "src": "/dashboard.html",
      "dest": "/public/dashboard.html"
    },
    {
      "src": "/",
      "dest": "/public/index.html"
    }
  ]
}
```

#### 7. `.gitignore`
```
node_modules/
.vercel
.env
.DS_Store
```

---

### Step 2: Deploy to Vercel

Follow the Vercel deployment guide (see VERCEL_DEPLOYMENT_GUIDE.md), then:

1. Push all files to GitHub
2. Import project in Vercel
3. Deploy
4. Get your URL: `https://wind-turbine-monitor-xxxx.vercel.app`

---

## 👤 User Registration & Setup

### For Each User:

#### Step 1: Register on Website

1. Go to: `https://your-project.vercel.app`

2. Click **"Register here"**

3. Fill in the form:
   ```
   Username:        john_home          ← Choose unique username
   Email:           john@email.com
   Password:        ********           ← Secure password
   Home Address:    123 Main Street    ← Where turbine is installed
   City:            Mumbai
   State:           Maharashtra
   PIN Code:        400001
   ```

4. Click **"Create Account"**

5. You'll be redirected to your dashboard automatically

6. **Important:** Remember your username! You'll need it for ESP8266.

---

#### Step 2: Configure ESP8266

1. Open Arduino IDE

2. Open `esp8266_multiuser.ino`

3. Update these lines:
   ```cpp
   // WiFi credentials
   const char* ssid = "YOUR_WIFI_NAME";
   const char* password = "YOUR_WIFI_PASSWORD";
   
   // Vercel URL
   const char* serverUrl = "https://your-project.vercel.app/api/data";
   
   // Your registered username
   const char* username = "john_home";  ← YOUR username from registration
   ```

4. Upload to ESP8266

5. Open Serial Monitor (115200 baud)

6. You should see:
   ```
   ✓ WiFi Connected!
   ✓ Data sent to server for user: john_home
   Response code: 200
   ```

---

#### Step 3: View Your Dashboard

1. Go to: `https://your-project.vercel.app`

2. Login with:
   - Username: `john_home`
   - Password: `********`

3. You'll see:
   - Your username in top-right
   - Your address: "123 Main Street, Mumbai, Maharashtra - 400001"
   - Real-time turbine data
   - Live charts updating every 3 seconds

---

## 🏘️ Multiple Users / Locations

### Example Scenario:

**User 1: Home Turbine**
```
Username:    john_home
Address:     123 Main St, Mumbai, MH - 400001
ESP8266:     Configured with username "john_home"
Dashboard:   Shows ONLY john_home's turbine data
```

**User 2: Farm Turbine**
```
Username:    farm_turbine
Address:     Village Rd, Pune, MH - 411001
ESP8266:     Configured with username "farm_turbine"
Dashboard:   Shows ONLY farm_turbine's data
```

**User 3: Office Turbine**
```
Username:    office_power
Address:     Tech Park, Bengaluru, KA - 560001
ESP8266:     Configured with username "office_power"
Dashboard:   Shows ONLY office_power's data
```

Each user:
- Registers separately
- Has unique username
- Configures ESP8266 with their username
- Sees ONLY their turbine data when logged in

---

## 🔒 How Authentication Works

### Registration Flow:
```
User fills form → Server creates account → 
Stores user data with address → 
Creates session token → 
Redirects to dashboard
```

### Login Flow:
```
User enters credentials → Server verifies → 
Creates session token → 
Stores in browser (localStorage) → 
Redirects to dashboard
```

### Data Upload (ESP8266):
```
ESP8266 sends data with username → 
Server finds user account → 
Stores data under that user → 
Returns success
```

### Dashboard Display:
```
User logs in → Gets session token → 
Dashboard fetches data using token → 
Server returns ONLY that user's data → 
Charts update with user-specific data
```

---

## 📊 API Endpoints

### 1. Authentication API (`/api/auth`)

**Register:**
```bash
POST /api/auth
{
  "action": "register",
  "username": "john_home",
  "password": "securepass",
  "email": "john@email.com",
  "address": "123 Main St",
  "city": "Mumbai",
  "state": "Maharashtra",
  "pincode": "400001"
}
```

**Login:**
```bash
POST /api/auth
{
  "action": "login",
  "username": "john_home",
  "password": "securepass"
}
```

**Verify Session:**
```bash
POST /api/auth
{
  "action": "verify",
  "sessionToken": "session_abc123..."
}
```

**Logout:**
```bash
POST /api/auth
{
  "action": "logout",
  "sessionToken": "session_abc123..."
}
```

---

### 2. Data API (`/api/data`)

**Upload Data (from ESP8266):**
```bash
POST /api/data
{
  "username": "john_home",
  "inputPower": 1250.5,
  "outputPower": 1150.3,
  "windSpeed": 12.4,
  "temperature": 26.5,
  "humidity": 65.2,
  "carbonSaved": 145.8,
  "co2Reduced": 892.5
}
```

**Get Data (from Dashboard):**
```bash
GET /api/data?sessionToken=session_abc123...
```

---

## 🧪 Testing the System

### Test 1: Registration

1. Go to your Vercel URL
2. Register with test account
3. Should redirect to dashboard
4. Dashboard should show your address

### Test 2: ESP8266 Upload

1. Configure ESP8266 with test username
2. Upload code
3. Check Serial Monitor for "✓ Data sent"
4. Response code should be 200

### Test 3: Dashboard Display

1. Login with test account
2. Dashboard should load
3. Wait 3 seconds
4. Metrics should update with ESP8266 data
5. Location should show your address

### Test 4: Multiple Users

1. Register User A
2. Configure ESP8266-A with User A's username
3. Register User B
4. Configure ESP8266-B with User B's username
5. Login as User A → See only User A's data
6. Logout, Login as User B → See only User B's data

---

## ⚠️ Important Notes

### Session Management:
- Sessions last 24 hours
- Auto-logout after expiry
- Stored in browser localStorage
- Cleared on logout

### Data Storage:
- Currently in-memory (resets on server restart)
- For production: Use MongoDB/PostgreSQL
- Free options: MongoDB Atlas, Supabase

### Security:
- ⚠️ Passwords stored in plain text (for simplicity)
- For production: Use bcrypt for hashing
- Use HTTPS (Vercel provides automatically)
- Add rate limiting for API calls

### Limitations:
- In-memory storage means data lost on restart
- No password recovery (yet)
- Basic authentication (no 2FA)

---

## 🔧 Troubleshooting

### Problem: Can't register
**Solution:**
- Check network connection
- Try different username
- Check browser console for errors

### Problem: ESP8266 says "User not found"
**Solution:**
- Register on website FIRST
- Ensure username in ESP8266 matches exactly
- Username is case-sensitive!

### Problem: Dashboard shows no data
**Solution:**
- Check ESP8266 Serial Monitor for successful uploads
- Verify sessionToken in browser localStorage
- Try logout and login again
- Check API endpoint URLs

### Problem: Seeing wrong user's data
**Solution:**
- Check username in top-right corner
- Logout and login with correct account
- Clear browser cache and localStorage

### Problem: Data resets after some time
**Solution:**
- This is normal with in-memory storage
- Server restart clears data
- For persistence, add database (see upgrades below)

---

## 🚀 Future Upgrades

### 1. Add Database (Persistent Storage)

**Option A: MongoDB Atlas (FREE)**
```bash
npm install mongodb
```

**Option B: Supabase (FREE)**
```bash
npm install @supabase/supabase-js
```

### 2. Password Security
```bash
npm install bcrypt
```

### 3. Email Notifications
```bash
npm install nodemailer
```

### 4. Data Export
- Add CSV download feature
- Email daily/weekly reports

### 5. Advanced Features
- Multiple turbines per user
- Historical data analytics
- Predictive maintenance
- Mobile app

---

## 📱 Mobile Access

The dashboard is fully responsive and works on:
- ✅ Desktop browsers
- ✅ Mobile phones
- ✅ Tablets

Just login from any device!

---

## 💰 Cost Summary

**Development:**
- FREE (all open-source)

**Hosting:**
- Vercel: FREE forever
- MongoDB Atlas: FREE tier (512MB)
- Supabase: FREE tier (500MB)

**Hardware per Location:**
- ESP8266: ₹200-350
- Sensors: ₹1,200-2,800
- **Total: ₹1,400-3,150 per turbine**

**Operating Costs:**
- ₹0 per month (using free tiers)

---

## 📞 Support

**Common URLs:**
- Vercel Dashboard: https://vercel.com/dashboard
- MongoDB Atlas: https://www.mongodb.com/cloud/atlas
- Supabase: https://supabase.com

**Documentation:**
- Vercel: https://vercel.com/docs
- ESP8266: https://arduino-esp8266.readthedocs.io

---

## ✅ Deployment Checklist

- [ ] Created all project files
- [ ] Pushed to GitHub
- [ ] Deployed to Vercel
- [ ] Tested registration
- [ ] Configured ESP8266 with username
- [ ] Uploaded ESP8266 code
- [ ] Tested login
- [ ] Verified dashboard shows correct data
- [ ] Tested with multiple users (if applicable)
- [ ] Shared URLs with other users

---

## 🎉 You're Done!

Your multi-user wind turbine monitoring system is now live!

Each user can:
1. ✅ Register with their location
2. ✅ Login to see their dashboard
3. ✅ Configure ESP8266 with their username
4. ✅ Monitor their turbine in real-time
5. ✅ View data from anywhere in the world

**Perfect for:**
- Multiple turbines at different locations
- Shared monitoring systems
- Community wind power projects
- Educational institutions
- Research projects

---

**Questions? Need help?** Feel free to ask! 🚀
