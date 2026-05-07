# AquaSentinel IoT (ESP32)

## Setup

- Open `iot/esp32/AquaSentinel.ino` in Arduino IDE or PlatformIO.
- Update:
  - `WIFI_SSID`, `WIFI_PASS`
  - `API_BASE` (use your backend machine’s LAN IP; `localhost` won’t work from ESP32)
  - ADC pins for your sensors

## Notes

- The sensor conversion functions are placeholders; calibrate for your specific modules.
- The firmware posts JSON to `POST /sensor-data` every few seconds.

