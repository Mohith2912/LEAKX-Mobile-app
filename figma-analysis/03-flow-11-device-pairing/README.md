# 03 — Flow 11: Device Pairing, Wi-Fi Setup & Account Completion

- **Figma Starting Point:** `starting-point-node-id=1165:1615`
- **Theme:** Dark navy-to-midnight gradient (`#060B18`–`#0B162C`), dark glass cards, cyan/blue gradient CTAs, emerald green `Paired ✓` / `Strong` / `Online ●` status pills.

---

## Screen 1 — Available Devices (`node-id=1165-1615` -> `1165-1783`)
![Available Devices](./images/01-available-devices-1165-1615.png)
- **Top to Bottom:**
  1. **Header:** `Available Devices` / `Select your LEAKX device to connect`.
  2. **Detected BLE Device Cards (each with Bluetooth badge, Model Name, Serial ID + Signal %, and right pill button):**
     - **Card 1:** `LEAKX Pro Regulator` · `LX-001-2024 · Signal 95%` — blue `Connect` pill
     - **Card 2:** `LEAKX Smart Valve` · `LX-002-2024 · Signal 72%` — blue `Connect` pill
     - **Card 3:** `LEAKX Sensor Hub` · `LX-003-2024 · Signal 48%` — green `Paired ✓` pill
  3. **Bottom Action:** Outlined pill button `⟳ Scan Again`.
- **Interaction:** Tapping `Connect` transitions via intermediate connecting state `1167-2273` to Wi-Fi Setup (`1170-2325`).

---

## Screen 2 — Wi-Fi Setup (`node-id=1170-2325` & Selected State `node-id=1170-2457`)
| Unselected (`1170-2325`) | Selected (`1170-2457`) |
| :---: | :---: |
| ![Wi-Fi Setup](./images/02a-wifi-setup-1170-2325.png) | ![Wi-Fi Selected](./images/02b-wifi-selected-1170-2457.png) |

- **Top to Bottom:**
  1. **Header:** Centered Wi-Fi icon, `Wi-Fi Setup`, subtitle `Select your Wi-Fi network to keep your regulator always connected`.
  2. **Network List (3 rows):**
     - `HomeWiFi_5G` — green `Strong` badge *(In `1170-2457`, selecting this row highlights it with a blue border + checkmark and expands an inline password field: `WI-FI PASSWORD` -> `Enter password`)*
     - `AndroidAP_Rahul`
     - `LEAKX_Setup_001`
  3. **Bottom CTA:** `Connect & Continue` *(dimmed/disabled in `1170-2325`; full bright blue-cyan gradient in `1170-2457` -> navigates to Device Paired `1170-2606`)*.

---

## Screen 3 — Device Paired! (`node-id=1170-2606`)
![Device Paired](./images/03-device-paired-1170-2606.png)
- **Top to Bottom:**
  1. **Success Hero:** Glowing emerald checkmark circle.
  2. **Copy:** `Device Paired!` / `LEAKX Pro Regulator is now connected and registered to your account`.
  3. **Summary Key-Value Card:**
     - `Device`: `LEAKX Pro Regulator`
     - `Device ID`: `LX-001-2024`
     - `Wi-Fi`: `HomeWiFi_5G`
     - `Status`: `Online ●` *(green)*
  4. **Bottom CTA:** `Continue to Dashboard →` *(navigates to `1170-3223`)*.

---

## Screen 4 — Account Created! (`node-id=1170-3223`)
![Account Created](./images/04-account-created-1170-3223.png)
- **Top to Bottom:**
  1. **Hero Graphic:** Glowing `X LEAKX` emblem paired with a green checkmark badge.
  2. **Headline:** `Account Created!`
  3. **Personalized Welcome (blue accent):** `Welcome to LEAKX, AADHITHYA`
  4. **Subtitle:** `Your smart gas safety system is fully active. Your home is protected 24/7.`
  5. **Primary CTA:** `Go to Dashboard →` *(navigates to Home Dashboard `1108-896`)*.
