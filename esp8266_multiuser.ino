#include <ESP8266WiFi.h>
#include <ESP8266HTTPClient.h>
#include <WiFiClient.h>
#include <ArduinoJson.h>
#include "DHT.h"

// WiFi credentials
const char* ssid = "YOUR_WIFI_SSID";
const char* password = "YOUR_WIFI_PASSWORD";

// Your Vercel API endpoint
const char* serverUrl = "YOUR_VERCEL_URL/api/data";

// YOUR USERNAME (from registration)
const char* username = "YOUR_USERNAME";  // ← IMPORTANT: Change this to your registered username!

// Pin definitions for ESP8266
#define DHTPIN D4         // DHT22 sensor
#define DHTTYPE DHT22
#define ANEMOMETER_PIN A0 // Analog pin for wind speed

DHT dht(DHTPIN, DHTTYPE);

// Variables
float inputPower = 0;
float outputPower = 0;
float windSpeed = 0;
float temperature = 0;
float humidity = 0;
float carbonSaved = 0;
float co2Reduced = 0;

// Calibration constants
const float VOLTAGE_MULTIPLIER = 25.0;
const float CURRENT_MULTIPLIER = 30.0;
const float WIND_SPEED_FACTOR = 1.2;
const float CARBON_FACTOR = 0.82; // kg CO2 per kWh

void setup() {
  Serial.begin(115200);
  delay(10);
  
  Serial.println("\n\n═══════════════════════════════════════");
  Serial.println("   ESP8266 Wind Turbine Monitor");
  Serial.println("   Multi-User System with Login");
  Serial.println("═══════════════════════════════════════\n");
  
  // Display username
  Serial.print("Username: ");
  Serial.println(username);
  Serial.println();
  
  // Initialize DHT sensor
  dht.begin();
  
  // Connect to WiFi
  WiFi.mode(WIFI_STA);
  WiFi.begin(ssid, password);
  
  Serial.print("Connecting to WiFi");
  int attempts = 0;
  while (WiFi.status() != WL_CONNECTED && attempts < 20) {
    delay(500);
    Serial.print(".");
    attempts++;
  }
  
  if (WiFi.status() == WL_CONNECTED) {
    Serial.println("\n✓ WiFi Connected!");
    Serial.print("IP Address: ");
    Serial.println(WiFi.localIP());
    Serial.print("Signal Strength: ");
    Serial.print(WiFi.RSSI());
    Serial.println(" dBm\n");
  } else {
    Serial.println("\n✗ WiFi Connection Failed!");
    Serial.println("Check your credentials and try again.\n");
  }
  
  pinMode(ANEMOMETER_PIN, INPUT);
}

void loop() {
  readSensors();
  calculatePowerAndCarbon();
  printData();
  
  if (WiFi.status() == WL_CONNECTED) {
    sendDataToServer();
  } else {
    Serial.println("⚠ WiFi Disconnected! Reconnecting...");
    WiFi.reconnect();
  }
  
  delay(3000); // Send data every 3 seconds
}

void readSensors() {
  // Read temperature and humidity
  humidity = dht.readHumidity();
  temperature = dht.readTemperature();
  
  if (isnan(humidity) || isnan(temperature)) {
    Serial.println("⚠ Failed to read from DHT sensor!");
    if (humidity == 0) humidity = 50;
    if (temperature == 0) temperature = 25;
  }
  
  // Read wind speed from anemometer
  int analogValue = analogRead(A0);
  windSpeed = (analogValue / 1023.0) * 32.4 * WIND_SPEED_FACTOR;
  
  // Read voltage and current (if connected)
  // For this example, using simulated values
  // Replace with actual sensor readings using PZEM or analog sensors
  float voltage = 12.0 + (random(0, 100) / 100.0); // Simulated
  float current = 5.0 + (random(0, 100) / 100.0);   // Simulated
  
  inputPower = voltage * current;
  outputPower = inputPower * 0.92; // 92% inverter efficiency
}

void calculatePowerAndCarbon() {
  // Calculate cumulative carbon saved (kg)
  float energyKWh = (outputPower / 1000.0) * (3.0 / 3600.0);
  carbonSaved += energyKWh * CARBON_FACTOR;
  co2Reduced = carbonSaved;
}

void printData() {
  Serial.println("\n╔═══════════════════════════════════════╗");
  Serial.println("║   Wind Turbine Monitoring Data       ║");
  Serial.println("╠═══════════════════════════════════════╣");
  
  Serial.print("║ User:            ");
  Serial.println(username);
  
  Serial.print("║ Input Power:     ");
  Serial.print(inputPower, 1);
  Serial.println(" W");
  
  Serial.print("║ Output Power:    ");
  Serial.print(outputPower, 1);
  Serial.println(" W");
  
  Serial.print("║ Wind Speed:      ");
  Serial.print(windSpeed, 1);
  Serial.println(" m/s");
  
  Serial.print("║ Temperature:     ");
  Serial.print(temperature, 1);
  Serial.println(" °C");
  
  Serial.print("║ Humidity:        ");
  Serial.print(humidity, 1);
  Serial.println(" %");
  
  Serial.print("║ Carbon Saved:    ");
  Serial.print(carbonSaved, 2);
  Serial.println(" kg");
  
  Serial.println("╚═══════════════════════════════════════╝\n");
}

void sendDataToServer() {
  WiFiClient client;
  HTTPClient http;
  
  // Create JSON payload with username for authentication
  StaticJsonDocument<512> doc;
  doc["username"] = username;  // ← Send username to identify user
  doc["inputPower"] = inputPower;
  doc["outputPower"] = outputPower;
  doc["windSpeed"] = windSpeed;
  doc["temperature"] = temperature;
  doc["humidity"] = humidity;
  doc["carbonSaved"] = carbonSaved;
  doc["co2Reduced"] = co2Reduced;
  doc["timestamp"] = millis();
  doc["device"] = "ESP8266";
  
  String jsonString;
  serializeJson(doc, jsonString);
  
  // Send POST request
  http.begin(client, serverUrl);
  http.addHeader("Content-Type", "application/json");
  
  int httpResponseCode = http.POST(jsonString);
  
  if (httpResponseCode > 0) {
    Serial.print("✓ Data sent to server for user: ");
    Serial.println(username);
    Serial.print("  Response code: ");
    Serial.println(httpResponseCode);
    
    if (httpResponseCode == 200) {
      String response = http.getString();
      Serial.print("  Server response: ");
      Serial.println(response);
    }
  } else {
    Serial.print("✗ Error sending data. Code: ");
    Serial.println(httpResponseCode);
    Serial.print("  Error: ");
    Serial.println(http.errorToString(httpResponseCode));
  }
  
  http.end();
}

/*
 * ═══════════════════════════════════════════════════════════
 * MULTI-USER SYSTEM SETUP GUIDE
 * ═══════════════════════════════════════════════════════════
 * 
 * STEP 1: Register on the Website
 * --------------------------------
 * 1. Go to your Vercel URL: https://your-project.vercel.app
 * 2. Click "Register here"
 * 3. Fill in:
 *    - Username (example: "john_home")
 *    - Email
 *    - Password
 *    - Home Address (where your turbine is installed)
 *    - City, State, PIN code
 * 4. Click "Create Account"
 * 5. Remember your username!
 * 
 * 
 * STEP 2: Configure ESP8266
 * --------------------------
 * 1. Update WiFi credentials above:
 *    const char* ssid = "YOUR_WIFI_NAME";
 *    const char* password = "YOUR_WIFI_PASSWORD";
 * 
 * 2. Update Vercel URL:
 *    const char* serverUrl = "https://your-project.vercel.app/api/data";
 * 
 * 3. Update username (from Step 1):
 *    const char* username = "john_home";  ← Your registered username
 * 
 * 4. Upload to ESP8266
 * 
 * 
 * STEP 3: View Your Dashboard
 * ----------------------------
 * 1. Login to website with your username/password
 * 2. You'll see ONLY YOUR turbine data
 * 3. Your location (address) will be displayed
 * 4. Real-time updates every 3 seconds
 * 
 * 
 * ═══════════════════════════════════════════════════════════
 * HOW IT WORKS
 * ═══════════════════════════════════════════════════════════
 * 
 * 1. Each user has their own account with address
 * 2. ESP8266 sends data with username
 * 3. Server stores data separately for each user
 * 4. Dashboard shows only YOUR data based on login
 * 5. Multiple turbines at different locations supported!
 * 
 * 
 * ═══════════════════════════════════════════════════════════
 * EXAMPLE: Multiple Turbines
 * ═══════════════════════════════════════════════════════════
 * 
 * User: "john_home"
 * Address: "123 Main St, Mumbai, Maharashtra - 400001"
 * ESP8266 sends data → Stored under "john_home"
 * 
 * User: "farm_turbine"
 * Address: "Village Road, Pune, Maharashtra - 411001"
 * ESP8266 sends data → Stored under "farm_turbine"
 * 
 * Each user logs in and sees ONLY their turbine's data!
 * 
 * 
 * ═══════════════════════════════════════════════════════════
 * SECURITY NOTES
 * ═══════════════════════════════════════════════════════════
 * 
 * ⚠ For production systems:
 * 1. Use HTTPS (Vercel provides this automatically)
 * 2. Store username/password in SPIFFS or EEPROM
 * 3. Use API keys instead of username
 * 4. Hash passwords (current system stores plain text)
 * 5. Add rate limiting
 * 
 * Current system is simplified for ease of use.
 * It's perfect for personal/educational projects!
 * 
 * 
 * ═══════════════════════════════════════════════════════════
 * TROUBLESHOOTING
 * ═══════════════════════════════════════════════════════════
 * 
 * Problem: "User not found" error
 * Solution: 
 * - Make sure you registered on the website first
 * - Check that username in code matches registration
 * - Username is case-sensitive!
 * 
 * Problem: Dashboard shows no data
 * Solution:
 * - Check Serial Monitor for successful data transmission
 * - Verify WiFi connection
 * - Ensure Vercel URL is correct with /api/data
 * - Login with correct username/password
 * 
 * Problem: Dashboard shows other user's data
 * Solution:
 * - Make sure you're logged in (check username in top-right)
 * - Each ESP8266 should have unique username
 * - Logout and login again
 * 
 */
