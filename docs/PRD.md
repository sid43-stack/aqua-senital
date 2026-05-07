# Product Requirements Document (PRD)
## AquaSentinel — AI-Powered IoT Water Quality Monitoring System

**Version:** 1.0  
**Date:** March 2026  
**Status:** Draft  

---

## 1. Overview

### 1.1 Product Summary

AquaSentinel is a real-time water quality monitoring system that combines IoT sensors, machine learning, and a web dashboard to detect and predict water contamination. It is designed for use in smart cities, rural communities, and industrial environments where water safety is critical.

### 1.2 Problem Statement

Waterborne diseases affect over 2 billion people globally. Traditional water testing is slow, costly, and infrequent — meaning contamination events often go undetected until harm is done. There is no affordable, real-time solution for continuous monitoring at scale.

### 1.3 Solution

AquaSentinel deploys low-cost ESP32 sensor nodes that continuously measure water quality parameters. Data is sent to a cloud backend where an AI anomaly detection model analyzes readings and triggers alerts when contamination is detected. A live dashboard gives operators full visibility.

---

## 2. Goals & Success Metrics

| Goal | Metric |
|------|--------|
| Detect contamination in real-time | Alert triggered within 10 seconds of anomaly |
| Provide actionable water safety score | Score updated every 5 seconds |
| Minimize false positives | False positive rate < 5% |
| Easy deployment | Setup time under 30 minutes per sensor node |

---

## 3. Target Users

### Primary Users
- **Municipal water authorities** — monitoring city water supply
- **Industrial facility managers** — monitoring effluent and process water
- **NGOs and rural communities** — affordable water safety monitoring

### Secondary Users
- **Government regulators** — accessing audit reports and historical data
- **Research institutions** — analyzing long-term water quality trends

---

## 4. Features & Requirements

### 4.1 Core Features

#### F1 — Real-Time Sensor Data Collection
- ESP32 nodes collect pH, turbidity, TDS, and temperature readings
- Data transmitted to backend every 5 seconds via HTTP POST
- Multiple sensor nodes supported simultaneously

#### F2 — AI Contamination Detection
- Machine learning model (Isolation Forest + threshold rules) analyzes incoming data
- Generates a **Water Safety Score** from 0 (dangerous) to 100 (safe)
- Flags contamination events with alert type and severity

#### F3 — Alerting System
- Automatic alerts triggered when parameters exceed safe thresholds
- Alerts stored in database and visible on dashboard
- Alert includes: timestamp, sensor location, parameter breached, severity level

#### F4 — Monitoring Dashboard
- Live charts showing all sensor parameters
- Water Safety Score gauge (prominently displayed)
- Alert panel with history
- Data refreshes every 5 seconds automatically

#### F5 — Sensor Simulation (Demo Mode)
- Python simulation script for demo without physical hardware
- Simulates normal readings with periodic contamination spikes
- Allows real-time demonstration of the full detection flow

### 4.2 Safe Water Parameter Ranges

| Parameter | Safe Range | Alert Threshold |
|-----------|------------|-----------------|
| pH | 6.5 – 8.5 | < 6.0 or > 9.0 |
| Turbidity | 0 – 4 NTU | > 4 NTU |
| TDS | 0 – 500 ppm | > 500 ppm |
| Temperature | 10 – 25°C | < 5°C or > 30°C |

---

## 5. Out of Scope (v1.0)

- Mobile app
- SMS / email notifications
- Multi-tenant user management
- Hardware enclosure / weatherproofing specs
- Integration with government water databases

---

## 6. User Stories

| ID | As a... | I want to... | So that... |
|----|---------|--------------|------------|
| US-01 | Water operator | See a live safety score on the dashboard | I can immediately know if the water is safe |
| US-02 | Water operator | Receive a contamination alert | I can take action before harm occurs |
| US-03 | Administrator | View historical sensor data | I can identify recurring patterns |
| US-04 | Developer | Simulate sensor data | I can test the system without hardware |
| US-05 | Regulator | Export alert history | I can audit water quality over time |

---

## 7. Technical Constraints

- Backend must respond to sensor POST requests within 500ms
- Dashboard must work in modern browsers (Chrome, Firefox, Edge)
- System must handle at least 10 concurrent sensor nodes
- All data must be persisted to a database (not just in-memory)

---

## 8. Timeline (Hackathon)

| Phase | Task | Time Estimate |
|-------|------|---------------|
| 1 | Project setup + backend API | 1.5 hours |
| 2 | AI anomaly detection module | 1 hour |
| 3 | React dashboard | 1.5 hours |
| 4 | IoT simulator | 30 minutes |
| 5 | Integration + testing | 30 minutes |
| 6 | Demo preparation | 30 minutes |
| **Total** | | **~5.5 hours** |

---

## 9. Risks

| Risk | Mitigation |
|------|------------|
| No physical hardware available | Use Python sensor simulator for demo |
| ML model overfitting | Use simple threshold rules as fallback |
| Dashboard not connecting to backend | CORS enabled on FastAPI from the start |
| Database issues | Default to SQLite (zero setup required) |