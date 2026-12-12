# 04 — Core Home Dashboard & Flow 9 (Remote Control)

---

## Screen 1 — Home Dashboard (`node-id=1108-896`, Scrollable)
| Top View | Scrolled View |
| :---: | :---: |
| ![Home Top](./images/01a-home-dashboard-top-1108-896.png) | ![Home Scrolled](./images/01b-home-dashboard-scrolled-1108-896.png) |

- **Figma Frame Name:** `Android Compact - 691`
- **Layout (Top to Bottom):**

### 1. Crimson-Red Gradient Hero Card
- **Top Greeting Row:** Left avatar `A` + `Good Morning, Aadhithya`; Right action icons: Notification Bell *(-> `1117-1137`)* & Settings Gear.
- **Brand Tag:** `LEAKX` / `SMART GAS MONITORING`.
- **Primary Circular Gauge:** Segmented circular green arc gauge with scale markers `0`, `25`, `50`, `75`, `100`; center text `67%`, `Gas Remaining`, green status pill `● Normal`.
- **3 Hero Sub-Metrics Row:**
  - `9.5 kg` (`Remaining`)
  - `25 days` (`Estimated`)
  - `Normal` (`Status`, green text)

### 2. Two-Column Device Telemetry Row (White Cards)
- **Left Card (`Regulator Battery`):** `78%`, green progress bar, `● Good Health`
- **Right Card (`Device Status`):** green indicator dot, `Connected`, `Wi-Fi: Strong`, `Temp: 28°C`

### 3. Global Search Input *(no prototype target)*
- Search bar placeholder: `Search features, settings, history…` with right microphone icon. *(Note: Top-right `Settings` gear icon also has no prototype target; top-right Bell navigates to `1117-1137`.)*

### 4. Quick Actions (`3 × 3` Pastel Icon Tile Grid)
| Row | Col 1 | Col 2 | Col 3 |
| :---: | :--- | :--- | :--- |
| **1** | `Remote Control` *(blue power -> `1190-954`)* | `Night Mode` *(purple crescent -> `1202-1597`)* | `Shopping` *(pink bag -> `1521-2088`)* |
| **2** | `Monitoring` *(mint pulse -> `1311-814`)* | `Reports` *(yellow doc -> `1331-4033`)* | `Notifications` *(sky bell -> `1117-1137`)* |
| **3** | `Leak History` *(peach warning -> `1348-820`)* | `Emergency` *(rose flame -> `1331-3071`)* | `Support` *(teal headset -> `1329-2640`)* |

### 5. AI Insight Banner (Bottom of Scroll)
- Purple-indigo gradient card: **`AI Insight`** — `Your gas usage this week is 12% lower than usual. Estimated refill needed around July 29.`

### 6. Bottom Navigation Bar
- 5 tabs: **`Home`** *(active blue pill)*, `Usage`, `Analytics`, `Shop`, `Profile`.

---

## Screen 2 — Flow 9: Remote Control (`Frame 170`..`174`) & All Confirmation Modals
- **Figma Starting Point (Flow 9):** `starting-point-node-id=1129:2969`

### Remote Control Screens (`node-id=1190-954`, `1190-1085`, `1190-1216`, `1190-1347`, `1190-1478`) — Top to Bottom
![Remote Control](./images/02-remote-control-1190-954.png)
1. **Royal Blue Hero Header (`Frame 170` `1190-954`):**
   - Top bar: `<` back button + title `Remote Control`
   - Large frosted square power toggle button
   - 3D red LPG cylinder with attached smart regulator (`image 138`)
   - Subtitle: `Smart Regulator`
   - Status line: `● Active — Gas Flowing`
2. **`DEVICE STATUS` Card (White):**
   - `Gas Flow`: `0.42 kg/hr`
   - `Valve`: `Open`
   - `Wi-Fi`: `Strong (-65 dBm)`
   - `Battery`: `78%`
   - `Temp`: `28°C`
3. **`CONTROLS` Grid (`3 × 2` Action Tiles):**
   - `Turn ON` *(green)*
   - `Turn OFF` *(red power icon; dark/pressed tile on `1190-954`)*
   - `Restart` *(blue)*
   - `Emergency Shutoff` *(red triangle)*
   - `Child Lock` *(purple padlock)*
   - `Valve Lock` *(amber shield)*

### All 5 Confirmation Modals & Post-Action Screen States
Every control tile triggers a bottom-sheet modal over a dimmed Remote Control frame, reusing the same copy (`Confirm Action` / `Turn ON the gas valve?` / `Cancel`) with an action-colored `Confirm` CTA:

| Action Triggered | Modal Frame Name | Modal Node ID | `Confirm` Button Color | Transition Node | Target Remote Control Frame (Highlighted Tile) | Modal Capture |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Turn ON** | `tern on` | `1129-2969` | Red | `1126-5499` | `1190-954` (`Frame 170`) | ![Modal Turn ON](./images/02a-modal-turn-on-1129-2969.png) |
| **Restart** | `restart` | `1126-4204` | Blue | `1129-3109` | `1190-1085` (`Frame 171`, `Restart`) | ![Modal Restart](./images/02b-modal-restart-1126-4204.png) |
| **Emergency Shutoff** | `ES` | `1126-4344` | Red | `1126-6955` | `1190-1216` (`Frame 172`, `Emergency Shutoff`) | ![Modal ES](./images/02c-modal-emergency-shutoff-1126-4344.png) |
| **Child Lock** | `CL` | `1126-4484` | Purple | `1126-7086` | `1190-1347` (`Frame 173`, `Child Lock`) | ![Modal CL](./images/02d-modal-child-lock-1126-4484.png) |
| **Valve Lock** | `VL` | `1126-4624` | Amber / Orange | `1126-7216` | `1190-1478` (`Frame 174`, `Valve Lock`) | ![Modal VL](./images/02e-modal-valve-lock-1126-4624.png) |
