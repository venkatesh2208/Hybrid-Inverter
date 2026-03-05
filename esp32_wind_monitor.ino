#include <WiFi.h>
#include <HTTPClient.h>
#include <ArduinoJson.h>
#include "DHT.h"

// WiFi credentials
const char* ssid = "YOUR_WIFI_SSID";
const char* password = "YOUR_WIFI_PASSWORD";

// Firebase or your backend API endpoint
const char* serverUrl = "YOUR_FIREBASE_OR_API_URL";

// Pin definitions
#define DHTPIN 4          // DHT22 temperature/humidity sensor
#define DHTTYPE DHT22
#define ANEMOMETER_PIN 34 // Analog pin for wind speed sensor
#define VOLTAGE_PIN 35    // Analog pin for voltage measurement
#define CURRENT_PIN 32    // Analog pin for current measurement

// PZEM-004T for precise power measurement (optional)
// Connect to Serial2: RX=16, TX=17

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
const float VOLTAGE_MULTIPLIER = 25.0;  // Adjust based on your voltage divider
const float CURRENT_MULTIPLIER = 30.0;  // Adjust for ACS712 sensor
const float WIND_SPEED_FACTOR = 1.2;    // Calibration factor for anemometer
const float CARBON_FACTOR = 0.82;       // kg CO2 per kWh (average for India)

void setup() {
  Serial.begin(115200);
  
  // Initialize DHT sensor
  dht.begin();
  
  // Connect to WiFi
  WiFi.begin(ssid, password);
  Serial.print("Connecting to WiFi");
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  Serial.println("\nWiFi Connected!");
  Serial.print("IP Address: ");
  Serial.println(WiFi.localIP());
  
  // Initialize analog pins
  pinMode(ANEMOMETER_PIN, INPUT);
  pinMode(VOLTAGE_PIN, INPUT);
  pinMode(CURRENT_PIN, INPUT);
}

void loop() {
  // Read sensors
  readSensors();
  
  // Calculate derived values
  calculatePowerAndCarbon();
  
  // Print to serial for debugging
  printData();
  
  // Send data to server
  if (WiFi.status() == WL_CONNECTED) {
    sendDataToServer();
  } else {
    Serial.println("WiFi Disconnected! Reconnecting...");
    WiFi.reconnect();
  }
  
  // Wait 3 seconds before next reading
  delay(3000);
}

void readSensors() {
  // Read temperature and humidity
  humidity = dht.readHumidity();
  temperature = dht.readTemperature();
  
  if (isnan(humidity) || isnan(temperature)) {
    Serial.println("Failed to read from DHT sensor!");
    humidity = 0;
    temperature = 0;
  }
  
  // Read wind speed (analog anemometer)
  // Typical anemometer: 0-5V = 0-32.4 m/s
  int windRaw = analogRead(ANEMOMETER_PIN);
  windSpeed = (windRaw / 4095.0) * 32.4 * WIND_SPEED_FACTOR;
  
  // Read voltage (using voltage divider)
  int voltageRaw = analogRead(VOLTAGE_PIN);
  float voltage = (voltageRaw / 4095.0) * 3.3 * VOLTAGE_MULTIPLIER;
  
  // Read current (using ACS712 or similar)
  int currentRaw = analogRead(CURRENT_PIN);
  float current = ((currentRaw / 4095.0) * 3.3 - 2.5) / 0.066; // For ACS712-30A
  if (current < 0) current = 0;
  
  // Calculate power
  inputPower = voltage * current; // Input from wind turbine
  outputPower = inputPower * 0.92; // Assuming 92% inverter efficiency
}

void calculatePowerAndCarbon() {
  // Calculate cumulative carbon saved (kg)
  // Energy in kWh = Power (W) * Time (hours) / 1000
  float energyKWh = (outputPower / 1000.0) * (3.0 / 3600.0); // 3 seconds interval
  carbonSaved += energyKWh * CARBON_FACTOR;
  co2Reduced = carbonSaved; // For this example, treating them the same
}

void printData() {
  Serial.println("\n=== Wind Turbine Monitoring Data ===");
  Serial.print("Input Power: ");
  Serial.print(inputPower);
  Serial.println(" W");
  
  Serial.print("Output Power: ");
  Serial.print(outputPower);
  Serial.println(" W");
  
  Serial.print("Wind Speed: ");
  Serial.print(windSpeed);
  Serial.println(" m/s");
  
  Serial.print("Temperature: ");
  Serial.print(temperature);
  Serial.println(" °C");
  
  Serial.print("Humidity: ");
  Serial.print(humidity);
  Serial.println(" %");
  
  Serial.print("Carbon Saved: ");
  Serial.print(carbonSaved);
  Serial.println(" kg");
  
  Serial.println("===================================\n");
}

void sendDataToServer() {
  HTTPClient http;
  
  // Create JSON payload
  StaticJsonDocument<512> doc;
  doc["inputPower"] = inputPower;
  doc["outputPower"] = outputPower;
  doc["windSpeed"] = windSpeed;
  doc["temperature"] = temperature;
  doc["humidity"] = humidity;
  doc["carbonSaved"] = carbonSaved;
  doc["co2Reduced"] = co2Reduced;
  doc["timestamp"] = millis();
  
  String jsonString;
  serializeJson(doc, jsonString);
  
  // Send POST request
  http.begin(serverUrl);
  http.addHeader("Content-Type", "application/json");
  
  int httpResponseCode = http.POST(jsonString);
  
  if (httpResponseCode > 0) {
    Serial.print("Data sent successfully. Response code: ");
    Serial.println(httpResponseCode);
  } else {
    Serial.print("Error sending data. Error code: ");
    Serial.println(httpResponseCode);
  }
  
  http.end();
}

/*
 * HARDWARE SETUP GUIDE
 * ====================
 * 
 * ESP32 Connections:
 * 
 * 1. DHT22 (Temperature & Humidity):
 *    - VCC -> 3.3V
 *    - GND -> GND
 *    - DATA -> GPIO 4
 *    - Add 10k pull-up resistor between DATA and VCC
 * 
 * 2. Anemometer (Wind Speed):
 *    - VCC -> 5V (if available) or 3.3V
 *    - GND -> GND
 *    - Signal -> GPIO 34 (ADC1)
 * 
 * 3. Voltage Sensor (25V max recommended):
 *    - Use voltage divider: R1=100kΩ, R2=10kΩ
 *    - Input voltage -> R1 -> (GPIO 35) -> R2 -> GND
 * 
 * 4. Current Sensor (ACS712-30A):
 *    - VCC -> 5V
 *    - GND -> GND
 *    - OUT -> GPIO 32
 *    - Wire turbine output through sensor
 * 
 * 5. Optional PZEM-004T (for precise AC measurements):
 *    - TX -> GPIO 16 (RX2)
 *    - RX -> GPIO 17 (TX2)
 *    - This gives more accurate power measurements
 * 
 * LIBRARIES NEEDED:
 * - DHT sensor library by Adafruit
 * - ArduinoJson by Benoit Blanchon
 * - (Optional) PZEM004Tv30 for PZEM sensor
 * 
 * CALIBRATION:
 * 1. Measure actual voltage and adjust VOLTAGE_MULTIPLIER
 * 2. Measure actual current with multimeter and adjust CURRENT_MULTIPLIER
 * 3. Compare wind speed with known device and adjust WIND_SPEED_FACTOR
 * 
 * COST ESTIMATE (India):
 * - ESP32: ₹350-600
 * - DHT22: ₹200-300
 * - Anemometer: ₹800-1500
 * - ACS712: ₹150-250
 * - PZEM-004T: ₹500-800 (optional but recommended)
 * - Voltage divider resistors: ₹20
 * - Miscellaneous (wires, board): ₹200
 * TOTAL: ₹2,220 - ₹3,670 (without PZEM) or ₹2,720 - ₹4,470 (with PZEM)
 */