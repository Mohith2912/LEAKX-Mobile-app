# 00 — Figma Prototype Overview & Complete Screen Map

- **File Title:** `Untitled`
- **File Key:** `1rtS28P8zEU2B4vx0YgYxf`
- **Page ID:** `0:1`
- **Device Frame Spec:** `Android Compact` (`412 × 917`)
- **Total Sidebar Flows:** 8 (`Flow 8`, `Flow 9`, `Flow 11`, `Flow 14`, `Flow 16`, `Flow 17`, `Flow 18`, `Flow 19`; all carrying `"No description"` in Figma sidebar metadata)

---

## Complete Node & Frame Inventory (Top to Bottom by User Journey)

| Order | Flow / Area | Screen / State Name | Frame Name (Figma) | Node ID |
| :---: | :--- | :--- | :--- | :--- |
| 1 | Flow 8 | Splash Screen | `Android Compact - 694` | `1117-1248` (start `1117:1247`, anim `2133-2`) |
| 2 | Flow 8 | Welcome / Landing | `sign` | `1151-1126` |
| 3 | Flow 8 | Onboarding 1 — Leak Protection | `Authentication Module Design` | `1484-3383` |
| 4 | Flow 8 | Onboarding 2 — Real-time Monitoring | `Authentication Module Design` | `1484-3418` |
| 5 | Flow 8 | Onboarding 3 — Remote Control | `Authentication Module Design` | `1484-3453` |
| 6 | Flow 8 | Onboarding 4 — AI Analytics | `Authentication Module Design` | `1484-3488` |
| 7 | Flow 8 | Onboarding 5 — LEAKX SHOPPING | `Authentication Module Design` | `1484-3523` |
| 8 | Flow 8 | Onboarding 6 — Emergency SOS | `Authentication Module Design` | `1484-3558` |
| 9 | Flow 8 | Sign In | `Frame 213` | `1378-2` |
| 9a | Flow 8 | Sign in with Google (Account Chooser) | `Container` | `1248-822` |
| 9b | Flow 8 | Continue with Apple -> Verify OTP | `Container` | `1159-1814` -> `1159-1960` |
| 10 | Flow 8 | Forgot Password — Method Picker | `Android Compact - 702` | `1185-1052` |
| 11 | Flow 8 | Forgot Password — Enter Contact | — | `1173-3329` |
| 12 | Flow 8 | Verify OTP | — | `1173-3550` -> `1173-3605` |
| 13 | Flow 8 | Create New Password | `Frame 225` | `1392-4` |
| 14 | Flow 8 | Biometric Login | — | `1159-1886` -> `1165-1052` |
| 15 | Flow 8 | App Permissions | — | `1490-3732`, `1490-3786`, `1490-3840`, `1504-6` |
| 16 | Flow 11 | Available Devices (BLE Scan) | — | `1165-1615` -> `1165-1783` (`1167-2273`) |
| 17 | Flow 11 | Wi-Fi Setup (Unselected & Selected) | — | `1170-2325`, `1170-2457` |
| 18 | Flow 11 | Device Paired! | — | `1170-2606` |
| 19 | Flow 11 | Account Created! | — | `1170-3223` |
| 20 | Core | Home Dashboard | `Android Compact - 691` | `1108-896` |
| 21 | Flow 9 | Remote Control (`Default` / `Restart` / `ES` / `CL` / `VL` States) | `Frame 170`..`Frame 174` | `1190-954`, `1190-1085`, `1190-1216`, `1190-1347`, `1190-1478` |
| 22 | Flow 9 | Confirm Action Modals (`Turn ON`, `Restart`, `ES`, `CL`, `VL`) | `tern on`, `restart`, `ES`, `CL`, `VL` | `1129-2969`, `1126-4204`, `1126-4344`, `1126-4484`, `1126-4624` (confirm transitions: `1126-5499`, `1129-3109`, `1126-6955`, `1126-7086`, `1126-7216`) |
| 23 | Core | Notifications | `Android Compact - 692` | `1117-1137` |
| 24 | Core | Usage Dashboard | `Frame 195` | `1290-10496` -> `1311-814` |
| 25 | Flow 14 | Monthly Details (January 2025) | `jan` | `1275-8979` |
| 26 | Flow 16 | Monthly Gas Usage Breakdown (`Kg`/`%`/`Days`) | `Frame 183`, `Frame 185`, `Frame 187` | `1288-9666`, `1288-9687`, `1288-10114` |
| 27 | Flow 16 | Analytics (`Monthly` / `Weekly` / `Yearly`) | `Frame 196`, `Frame 197`, `Frame 210` | `1319-1105`, `1323-1384`, `1348-1152` |
| 28 | Flow 18 | Reports (Monthly & Yearly 2025) | `Frame 201` | `1331-4033` |
| 29 | Flow 17 | Emergency SOS | — | `1329-2797` -> `1331-3071` |
| 30 | Flow 19 | Leak History | — | `1348-820` |
| 31 | Core | Support & Services | — | `1329-2640` |
| 32 | Core | Night Mode | — | `1202-1597` |
| 33 | Core | Night Mode — Set Start Time Picker | — | `1211-1299` (`10:00 PM`), `1211-1436` (`8:00 PM`), `1211-1572` (`9:00 PM`) |
| 34 | Core | Profile | `Android Compact - 736` | `1323-2142` |
| 35 | Core | LEAKX Shop Marketplace | `Frame 234` | `1521-2088` |
| 36 | Core | Product Detail (`Best Seller` & `New`) | — | `1478-7202`, `1478-1823` |

---

## End-to-End Navigation Architecture (Observed Prototype Links)

```text
[1117-1248 Splash] ──(auto via 2133-2)──> [1151-1126 Welcome to LEAKX]
   ├── Get Started ──> [1484-3383..3558 Onboarding 1..6] ──> [1378-2 Sign In]
   └── Sign In ──────> [1378-2 Sign In]
                          ├── Forgot Password? ──> [1185-1052 Method Picker]
                          │      ├── Verify OTP ──> [1173-3329] -> [1173-3550..3605]
                          │      ├── Biometric ───> [1159-1886] -> [1165-1052]
                          │      └── Reset Pass ──> [1392-4] ──> loops to [1378-2]
                          └── Biometric Login ──> [1159-1886] -> [1490-3732..1504-6 Permissions]
                                                    └── Continue ──> [1165-1615 Device Pairing]
                                                                       ├── Wi-Fi [1170-2325..2457]
                                                                       ├── Paired [1170-2606]
                                                                       └── Account Created [1170-3223]
                                                                             └──> [1108-896 Home Dashboard]

[1108-896 Home Dashboard]
   ├── Bell / Notifications tile ────> [1117-1137 Notifications]
   ├── Remote Control tile ──────────> [1190-954 Remote Control] <── [1129-2969 Confirm Modal]
   ├── Night Mode tile ──────────────> [1202-1597 Night Mode] ──> [1211-1299/1436/1572 Start Time]
   ├── Shopping tile / Shop nav ─────> [1521-2088 Shop] ──> [1478-7202 / 1478-1823 Product Detail]
   ├── Monitoring tile / Usage nav ──> [1311-814 Usage Dashboard] ──> [1288-9666 Monthly Breakdown] ──> [1275-8979 Jan Details]
   ├── Analytics nav ────────────────> [1319-1105 Monthly / 1323-1384 Weekly / 1348-1152 Yearly]
   ├── Reports tile / nav ───────────> [1331-4033 Reports]
   ├── Leak History tile ────────────> [1348-820 Leak History]
   ├── Emergency tile ───────────────> [1331-3071 Emergency SOS]
   ├── Support tile ─────────────────> [1329-2640 Support & Services]
   └── Profile nav ──────────────────> [1323-2142 Profile]
```
