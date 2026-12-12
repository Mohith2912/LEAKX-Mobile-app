# 06 — Safety Modules: Emergency SOS (Flow 17) & Leak History (Flow 19)

---

## 1. Flow 17 — Emergency SOS (`node-id=1329-2797` -> `node-id=1331-3071`)
![Emergency SOS](./images/01-emergency-sos-1331-3071.png)
- **Figma Starting Point:** `starting-point-node-id=1329:2797`
- **Layout (Top to Bottom):**
  1. **Device Status Bar:** `9:41`
  2. **Solid Red Alert Banner (`#DC2626`):** `<` back button + `⚠ EMERGENCY`.
  3. **Hero SOS Trigger (over `#FFF5F5` blush-red background):**
     - Large pulsing circular red **`SOS`** button with flame icon
     - Red caption underneath: `Tap SOS to alert all emergency contacts`
  4. **`2 × 3` Quick Emergency Action Tiles:**
     - `Call Fire Service` *(red)*
     - `Emergency Contact` *(orange)*
     - `Call Family` *(blue)*
     - `LEAKX Support` *(teal)*
     - `Share Location` *(green)*
     - `Valve Shutoff` *(dark slate)*
  5. **Bottom Alarm Controls (2 outlined red pill buttons):**
     - `Mute Alarm`
     - `× Stop Alarm`

---

## 2. Flow 19 — Leak History (`node-id=1348-820`)
![Leak History](./images/02-leak-history-1348-820.png)
- **Figma Starting Point:** `starting-point-node-id=1348:820`
- **Layout (Top to Bottom):**
  1. **Status Bar & White Header:** `9:41`, `<` back button, title `Leak History`.
  2. **`2 × 2` Pastel Summary KPI Cards:**
     - `4 Total Leaks` *(light red)*
     - `1 Critical Events` *(coral-red)*
     - `3 Auto-shutoffs` *(amber)*
     - `✓ All Resolved` *(mint green)*
  3. **Chronological Incident Cards (4 Events, all displaying a green `RESOLVED` pill at bottom-right):**
     - **Event 1:** `Jul 4, 2026` · `2:34 AM · Duration: 3 min` | Badge: `Warning` | Action: `Auto-shutoff` | Status: `RESOLVED`
     - **Event 2:** `Jun 28, 2026` · `11:18 PM · Duration: < 1 min` | Badge: `Safe` | Action: `None` | Status: `RESOLVED`
     - **Event 3:** `Jun 15, 2026` · `7:42 AM · Duration: 8 min` | Badge: `Danger` | Action: `Emergency shutoff` | Status: `RESOLVED`
     - **Event 4:** `May 30, 2026` · `3:12 PM · Duration: 12 min` | Badge: `Critical` | Action: `Emergency + Evac` | Status: `RESOLVED`
