#include <WiFi.h>
#include <HTTPClient.h>

// --- WiFi ---
const char* WIFI_SSID = "YOUR_WIFI_SSID";
const char* WIFI_PASS = "YOUR_WIFI_PASSWORD";

// --- Backend ---
// If you use a phone hotspot or local network, set this to your machine IP, e.g. http://192.168.1.10:8000
const char* API_BASE = "http://192.168.1.10:8000";
const char* DEVICE_ID = "esp32-001";

// --- Pins (update for your sensors) ---
const int PIN_PH = 34;        // ADC1 only pins recommended: 32-39
const int PIN_TURB = 35;
const int PIN_TDS = 32;
const int PIN_TEMP = -1;      // optional

// --- Timing ---
const unsigned long SEND_EVERY_MS = 3000;
unsigned long lastSendMs = 0;

// --- Simple demo calibration (replace with real calibration) ---
float readAnalogVolts(int pin) {
  if (pin < 0) return NAN;
  int raw = analogRead(pin);              // 0..4095
  return (raw / 4095.0f) * 3.3f;
}

float estimatePH(float volts) {
  if (isnan(volts)) return NAN;
  // Placeholder linear mapping: tune with calibration solutions
  // pH ~ 7 at ~2.5V, slope ~ -3.0 pH/V (example)
  return 7.0f + (2.5f - volts) * 3.0f;
}

float estimateTurbidityNTU(float volts) {
  if (isnan(volts)) return NAN;
  // Placeholder mapping (depends heavily on your sensor)
  // Higher volts -> clearer (lower NTU) for many turbidity modules
  float ntu = (3.3f - volts) * 30.0f;
  if (ntu < 0) ntu = 0;
  return ntu;
}

float estimateTDSPPM(float volts) {
  if (isnan(volts)) return NAN;
  // Placeholder mapping; real TDS uses temperature compensation & calibration
  return volts * 500.0f;
}

void connectWiFi() {
  WiFi.mode(WIFI_STA);
  WiFi.begin(WIFI_SSID, WIFI_PASS);
  Serial.print("Connecting WiFi");
  while (WiFi.status() != WL_CONNECTED) {
    delay(400);
    Serial.print(".");
  }
  Serial.println();
  Serial.print("WiFi connected, IP: ");
  Serial.println(WiFi.localIP());
}

bool postSensorData(float ph, float turb, float tds, float tempC) {
  if (WiFi.status() != WL_CONNECTED) return false;

  HTTPClient http;
  String url = String(API_BASE) + "/sensor-data";
  http.begin(url);
  http.addHeader("Content-Type", "application/json");

  // Build JSON manually to avoid extra deps
  String body = "{";
  body += "\"device_id\":\"" + String(DEVICE_ID) + "\"";
  if (!isnan(ph))   body += ",\"ph\":" + String(ph, 2);
  if (!isnan(turb)) body += ",\"turbidity_ntu\":" + String(turb, 2);
  if (!isnan(tds))  body += ",\"tds_ppm\":" + String(tds, 0);
  if (!isnan(tempC)) body += ",\"temperature_c\":" + String(tempC, 1);
  body += "}";

  int code = http.POST(body);
  String resp = http.getString();
  http.end();

  Serial.print("POST ");
  Serial.print(url);
  Serial.print(" -> ");
  Serial.println(code);
  if (code < 200 || code >= 300) {
    Serial.println(resp);
    return false;
  }
  return true;
}

void setup() {
  Serial.begin(115200);
  delay(300);

  analogReadResolution(12);
  // Optional: analogSetAttenuation(ADC_11db); // depends on your voltage range

  connectWiFi();
}

void loop() {
  unsigned long now = millis();
  if (now - lastSendMs < SEND_EVERY_MS) return;
  lastSendMs = now;

  float phV = readAnalogVolts(PIN_PH);
  float turbV = readAnalogVolts(PIN_TURB);
  float tdsV = readAnalogVolts(PIN_TDS);

  float ph = estimatePH(phV);
  float turb = estimateTurbidityNTU(turbV);
  float tds = estimateTDSPPM(tdsV);
  float tempC = NAN; // optional sensor integration

  Serial.print("phV=");
  Serial.print(phV, 3);
  Serial.print(" -> pH=");
  Serial.print(ph, 2);
  Serial.print(" | turbV=");
  Serial.print(turbV, 3);
  Serial.print(" -> NTU=");
  Serial.print(turb, 2);
  Serial.print(" | tdsV=");
  Serial.print(tdsV, 3);
  Serial.print(" -> ppm=");
  Serial.println(tds, 0);

  postSensorData(ph, turb, tds, tempC);
}

