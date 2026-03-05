# Wind Turbine Monitoring System - Complete Setup Guide

## 🎯 Project Overview

A **completely FREE** real-time wind turbine monitoring system with:
- ⚡ Input/Output Power monitoring
- 🌬️ Wind speed tracking
- 🌡️ Temperature & humidity sensors
- 🌱 Carbon emission & CO₂ reduction calculations
- 📊 Beautiful real-time dashboard
- 📱 Mobile responsive design

**Total Cost: ₹2,220 - ₹4,470** (hardware only, all software is FREE!)

---

## 📦 Hardware Components (Available in India)

### Required Components:

1. **ESP32 Development Board** - ₹350-600
   - Buy from: Robu.in, Amazon.in, ElectronicComp.com
   - Model: ESP32-WROOM-32

2. **DHT22 Temperature & Humidity Sensor** - ₹200-300
   - Alternative: BME280 (₹250-400) for better accuracy
   - Buy from: Robu.in, Amazon.in

3. **Wind Speed Sensor (Anemometer)** - ₹800-1500
   - Voltage output type (0-5V or 0-3.3V)
   - Buy from: Amazon.in, RoboticsDNA.in

4. **Current Sensor: ACS712-30A** - ₹150-250
   - For DC current measurement
   - Buy from: Robu.in, ElectronicComp.com

5. **Voltage Divider Components** - ₹20
   - Resistors: 100kΩ and 10kΩ
   - For voltage measurement protection

### Optional but Recommended:

6. **PZEM-004T AC Power Meter** - ₹500-800
   - More accurate power measurements
   - Measures voltage, current, power, energy
   - Buy from: Amazon.in, Robu.in

### Additional Items:
- Breadboard or PCB - ₹100-200
- Jumper wires - ₹50-100
- Power supply (5V 2A) - ₹150-300
- Enclosure box (weatherproof) - ₹200-500

---

## 🔌 Wiring Diagram

```
ESP32 Pin Connections:
┌─────────────────────────────────────────────────┐
│ DHT22 Sensor:                                   │
│   VCC (Red)    -> ESP32 3.3V                   │
│   DATA (Yellow)-> ESP32 GPIO 4                 │
│   GND (Black)  -> ESP32 GND                    │
│   Note: Add 10kΩ pull-up resistor              │
│         between DATA and VCC                    │
├─────────────────────────────────────────────────┤
│ Anemometer:                                     │
│   VCC (Red)    -> ESP32 5V or 3.3V            │
│   Signal (Yel) -> ESP32 GPIO 34 (ADC)         │
│   GND (Black)  -> ESP32 GND                    │
├─────────────────────────────────────────────────┤
│ Voltage Divider (for voltage sensing):         │
│   Turbine+ -> 100kΩ -> GPIO 35 -> 10kΩ -> GND │
├─────────────────────────────────────────────────┤
│ ACS712 Current Sensor:                         │
│   VCC -> ESP32 5V                              │
│   GND -> ESP32 GND                             │
│   OUT -> ESP32 GPIO 32                         │
│   Turbine wire passes through sensor           │
├─────────────────────────────────────────────────┤
│ PZEM-004T (Optional):                          │
│   TX  -> ESP32 GPIO 16 (RX2)                   │
│   RX  -> ESP32 GPIO 17 (TX2)                   │
│   VCC -> ESP32 5V                              │
│   GND -> ESP32 GND                             │
└─────────────────────────────────────────────────┘
```

---

## 💻 Software Setup

### Step 1: Install Arduino IDE
1. Download from: https://www.arduino.cc/en/software
2. Install ESP32 board support:
   - File → Preferences
   - Add to "Additional Board Manager URLs":
     `https://dl.espressif.com/dl/package_esp32_index.json`
   - Tools → Board → Board Manager → Search "ESP32" → Install

### Step 2: Install Required Libraries
In Arduino IDE: Sketch → Include Library → Manage Libraries

Install these libraries:
- **DHT sensor library** by Adafruit
- **Adafruit Unified Sensor** by Adafruit
- **ArduinoJson** by Benoit Blanchon
- **PZEM004Tv30** by Mandulaj (if using PZEM sensor)

### Step 3: Configure ESP32 Code
1. Open `esp32_wind_monitor.ino`
2. Update WiFi credentials:
   ```cpp
   const char* ssid = "YOUR_WIFI_NAME";
   const char* password = "YOUR_WIFI_PASSWORD";
   ```
3. Update server URL (we'll set this up next)
4. Upload to ESP32 board

---

## 🌐 Backend Setup (FREE on Vercel)

### Option 1: Vercel Serverless (Recommended - FREE)

1. **Create Vercel Account**
   - Go to https://vercel.com
   - Sign up with GitHub (free)

2. **Install Vercel CLI** (optional)
   ```bash
   npm install -g vercel
   ```

3. **Create Project Structure**
   ```
   wind-turbine-api/
   ├── api/
   │   └── data.js
   ├── vercel.json
   └── package.json
   ```

4. **Create `vercel.json`**
   ```json
   {
     "version": 2,
     "builds": [
       {
         "src": "api/**/*.js",
         "use": "@vercel/node"
       }
     ]
   }
   ```

5. **Deploy**
   ```bash
   cd wind-turbine-api
   vercel
   ```

6. **Your API endpoint will be:**
   `https://your-project.vercel.app/api/data`

### Option 2: Firebase (Alternative - FREE)

1. Create Firebase project at https://firebase.google.com
2. Use Realtime Database
3. Update ESP32 code to use Firebase REST API
4. Firebase free tier: 1GB storage, 10GB/month transfer

---

## 🎨 Frontend Deployment (FREE)

### Deploy Dashboard to Vercel/Netlify

1. **Push to GitHub**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin YOUR_GITHUB_REPO
   git push -u origin main
   ```

2. **Deploy on Vercel**
   - Go to https://vercel.com
   - Import GitHub repository
   - Vercel auto-detects React
   - Click "Deploy"
   - Your dashboard will be live at: `https://your-project.vercel.app`

3. **Alternative: Netlify**
   - Go to https://netlify.com
   - Drag and drop your build folder
   - Or connect GitHub repo
   - Free custom domain: `your-project.netlify.app`

---

## 🔧 Update Frontend to Use Your API

In `wind-turbine-dashboard.jsx`, replace the simulation code with real API calls:

```javascript
useEffect(() => {
  const fetchData = async () => {
    try {
      const response = await fetch('https://your-project.vercel.app/api/data');
      const result = await response.json();
      
      if (result.success) {
        setCurrentData(result.data.currentData);
        setHistoricalData(result.data.historicalData);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    }
  };

  // Fetch data every 3 seconds
  const interval = setInterval(fetchData, 3000);
  fetchData(); // Initial fetch

  return () => clearInterval(interval);
}, []);
```

---

## 📊 Carbon Emission Calculations

### Formulas Used:

1. **Energy Generated (kWh)**
   ```
   Energy = (Power in Watts × Time in Hours) / 1000
   ```

2. **Carbon Saved (kg CO₂)**
   ```
   Carbon Saved = Energy (kWh) × 0.82 kg CO₂/kWh
   ```
   - 0.82 kg CO₂/kWh is the average grid emission factor in India
   - Varies by state: Coal-heavy states ~0.9, Renewable-heavy ~0.6

3. **Trees Equivalent**
   ```
   Trees = Carbon Saved (kg) / 21 kg per tree per year
   ```

4. **Car Miles Equivalent**
   ```
   Miles = Carbon Saved (kg) / 0.404 kg per mile
   ```

---

## 🚀 Testing Your Setup

### 1. Test ESP32 Sensors
```bash
# Open Arduino Serial Monitor (115200 baud)
# You should see:
=== Wind Turbine Monitoring Data ===
Input Power: 1250.5 W
Output Power: 1150.5 W
Wind Speed: 12.3 m/s
Temperature: 26.5 °C
Humidity: 65.2 %
===================================
```

### 2. Test API
```bash
# Send test data
curl -X POST https://your-project.vercel.app/api/data \
  -H "Content-Type: application/json" \
  -d '{
    "inputPower": 1250,
    "outputPower": 1150,
    "windSpeed": 12.3,
    "temperature": 26.5,
    "humidity": 65
  }'

# Retrieve data
curl https://your-project.vercel.app/api/data
```

### 3. Test Dashboard
Open your dashboard URL in browser and verify real-time updates.

---

## 📱 Mobile App (Optional - FREE)

Convert your web app to mobile app using:

1. **Progressive Web App (PWA)**
   - Add manifest.json
   - Add service worker
   - Installable on Android/iOS

2. **Capacitor by Ionic** (FREE)
   ```bash
   npm install @capacitor/core @capacitor/cli
   npx cap init
   npx cap add android
   npx cap add ios
   ```

---

## 🛡️ Security Considerations

1. **API Security**
   - Add API key authentication
   - Use environment variables for secrets
   - Rate limit requests

2. **ESP32 Security**
   - Store WiFi credentials in SPIFFS
   - Use HTTPS for API calls
   - Implement OTA updates

---

## 📈 Scaling & Features

### Free Tier Limits:
- **Vercel**: 100GB bandwidth/month, unlimited requests
- **Firebase**: 1GB storage, 10GB/month, 50K reads/day
- **Netlify**: 100GB bandwidth/month

### Future Enhancements:
- [ ] SMS/Email alerts for low power
- [ ] Historical data export (CSV)
- [ ] Predictive maintenance using ML
- [ ] Multiple turbine support
- [ ] Mobile app
- [ ] Voice control (Google Assistant/Alexa)
- [ ] Solar panel integration

---

## 🔍 Troubleshooting

### ESP32 not connecting to WiFi
- Check SSID and password
- Verify WiFi is 2.4GHz (not 5GHz)
- Check signal strength

### Sensor readings are wrong
- Verify wiring connections
- Check voltage levels (3.3V vs 5V)
- Calibrate sensors with known values

### API not receiving data
- Check CORS settings
- Verify API endpoint URL
- Monitor network requests in browser

### Dashboard not updating
- Check browser console for errors
- Verify API is running
- Check fetch interval timing

---

## 📞 Support Resources

- **ESP32 Documentation**: https://docs.espressif.com
- **Vercel Documentation**: https://vercel.com/docs
- **React Documentation**: https://react.dev
- **Arduino Forum**: https://forum.arduino.cc

---

## 💰 Cost Breakdown

| Component | Cost (₹) | Source |
|-----------|----------|--------|
| ESP32 | 350-600 | Robu.in, Amazon.in |
| DHT22 | 200-300 | Robu.in |
| Anemometer | 800-1500 | Amazon.in |
| ACS712 | 150-250 | ElectronicComp.com |
| Resistors | 20 | Local electronics store |
| Wires & Misc | 200-300 | - |
| **TOTAL** | **₹1,720-2,970** | Without PZEM |
| + PZEM-004T | +₹500-800 | Optional |
| **TOTAL** | **₹2,220-3,770** | With PZEM |

**Software/Hosting: ₹0 (100% FREE!)**

---

## ✅ Checklist

- [ ] Hardware purchased
- [ ] ESP32 wired and tested
- [ ] Arduino IDE installed
- [ ] Libraries installed
- [ ] Code uploaded to ESP32
- [ ] Vercel account created
- [ ] API deployed
- [ ] Dashboard deployed
- [ ] Real-time data flowing
- [ ] Mobile responsive tested

---

## 🎉 You're Done!

Your wind turbine monitoring system is now live and completely free to operate!

**Dashboard URL**: `https://your-project.vercel.app`
**API URL**: `https://your-project.vercel.app/api/data`

Share your dashboard URL with anyone to show your renewable energy impact! 🌱⚡

---

**Questions or need help?** Feel free to ask!
