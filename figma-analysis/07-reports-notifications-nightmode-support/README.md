# 07 — Reports (Flow 18), Notifications, Night Mode & Support

---

## 1. Flow 18 — Reports (`node-id=1331-4033`, Scrollable)
| Top View | Scrolled View (Yearly Export) |
| :---: | :---: |
| ![Reports Top](./images/01a-reports-top-1331-4033.png) | ![Reports Scrolled](./images/01b-reports-scrolled-1331-4033.png) |

- **Figma Starting Point:** `starting-point-node-id=1331:4033`
- **Figma Frame Name:** `Frame 201`
- **Layout (Top to Bottom):**
  1. **Solid Royal-Blue Header (`#1D4ED8`):**
     - Top nav: `<` back button, `Reports`, `>` forward button
     - Translucent blue summary card: `Total Reports Generated` **`24`** `Since January 2025`
  2. **`Monthly Reports` List (All 12 Months of 2025):**
     - Each row displays: document icon, `<Month> 2025 Report`, total kg consumed, plus Download & Share circular icon buttons:
       * `January 2025 Report` — `14.2 kg`
       * `February 2025 Report` — `12.8 kg`
       * `March 2025 Report` — `11.5 kg`
       * `April 2025 Report` — `13.1 kg`
       * `May 2025 Report` — `15.4 kg`
       * `June 2025 Report` — `16.2 kg`
       * `July 2025 Report` — `18.5 kg`
       * `August 2025 Report` — `17.8 kg`
       * `September 2025 Report` — `14.6 kg`
       * `October 2025 Report` — `13.2 kg`
       * `November 2025 Report` — `12.1 kg`
       * `December 2025 Report` — `15.9 kg`
  3. **`Yearly Report` Section (Scrolled):**
     - `Annual Report 2025` (`Total: 175.3 kg • 12 months`)
     - Action buttons: Solid blue `Export PDF` | Solid green `Export Excel` | Outlined blue `Share Report`
  4. **Bottom Navigation:** `Home`, `Usage`, `Analytics`, `Reports` *(active teal)*, `Profile`.

---

## 2. Notifications (`node-id=1117-1137`)
![Notifications](./images/02-notifications-1117-1137.png)
- **Figma Frame Name:** `Android Compact - 692`
- **Layout (Top to Bottom):**
  1. **Blue Header:** `<` back button, `Notifications`, subtitle `6 unread notifications`.
  2. **Pinned Red Critical Banner:**
     - Title: `Gas Leak Detected!`
     - Body: `Auto-shutoff activated. Check regulator immediately.`
     - Inline buttons: `Emergency Call` *(white pill)* | `Shutoff Valve` *(translucent pill)*
  3. **Notification Feed Cards (all with `×` dismiss icon):**
     1. `Gas Leak Detected!` — `High concentration detected near regulator. Auto-shutoff activated.` (`2 min ago`)
     2. `Gas Level Low` — `Only 18% gas remaining. Estimated 4 days left.` (`1 hr ago`)
     3. `Battery Low — 12%` — `Smart regulator battery needs charging.` (`3 hrs ago`)
     4. `Firmware Update Available` — `Version 2.4.1 — improved leak detection accuracy.` (`Yesterday`)
     5. `Night Mode Active` — `Gas valve closed automatically at 10:00 PM.` (`Yesterday`)
     6. `Flash Sale — 40% Off!` — `Smart Regulator Pro on sale for 24 hrs only.` (`2 days ago`)

---

## 3. Night Mode (`node-id=1202-1597`, Dark Theme, Scrollable) & Start Time Picker
### Main Night Mode Screen (`node-id=1202-1597`) — Top to Bottom
| Top View | Scrolled View | Set Start Time (`1211-1299`) |
| :---: | :---: | :---: |
| ![Night Mode Top](./images/03a-night-mode-top-1202-1597.png) | ![Night Mode Scrolled](./images/03b-night-mode-scrolled-1202-1597.png) | ![Set Start Time](./images/03c-night-mode-set-time-1211-1299.png) |

1. **Header:** `<` back button, `Night Mode`, glowing purple crescent circle, title `Night Mode` / `Automatic gas valve control while you sleep`.
2. **Master Toggle Card:** `Enable Night Mode` (`Active — valve OFF during schedule`) + purple switch ON.
3. **Purple `Schedule Settings` Card (`ACTIVE` green badge):**
   - Left block: `START` **`10:00 PM`** (`Valve turns OFF · Tap to edit` -> `1211-1299`)
   - Arrow: `→`
   - Right block: `END` **`6:00 AM`** (`Valve turns ON · Tap to edit`)
   - Status pill: `Gas valve OFF from 10:00 PM to 6:00 AM`
4. **Quick Override Button:** `⟳ Restart Gas`
5. **`Last Night — Gas Usage` Card (`0 kg Used` green pill):**
   - Area chart `10 PM`–`6 AM` (y-axis `0`–`0.1`)
   - Caption: `Zero gas consumed during scheduled night window ✓`
6. **`Night Analytics` Grid (Scrolled):**
   - `Cost Saved`: `₹256`
   - `Avg Duration`: `8h 3m`
   - `Gas Saved`: `3.2 kg`
   - `Total Sessions`: `28`
7. **`Usage History` List (Scrolled):** 5 night session cards (`Jul 3` – `Jul 7, 2026`), showing `0.11`–`0.15 kg saved` and green `DONE` badges.

### Set Start Time Modal/Screen (`1211-1299`, `1211-1436`, `1211-1572`)
- **States Inspected:** `1211-1299` (`10:00 PM`), `1211-1436` (`8:00 PM`), `1211-1572` (`9:00 PM`)
- **Layout (Top to Bottom):**
  1. `<` back button, `🌙 Set Start Time`, subtitle `Gas valve will turn OFF at this time`.
  2. Scroll-wheel hour/minute/AM-PM picker labeled `SCROLL TO SET TIME`.
  3. Purple gradient `SELECTED TIME` readout card (`10:00 PM` / `8:00 PM` / `9:00 PM`).
  4. `QUICK PRESETS` pills: `8:00 PM`, `9:00 PM`, `10:00 PM`, `11:00 PM`.
  5. Bottom purple CTA: `Set Start Time →`.

---

## 4. Support & Services (`node-id=1329-2640`)
![Support & Services](./images/04-support-services-1329-2640.png)
- **Layout (Top to Bottom):**
  1. **White Header:** `<` back button, `Support & Services`.
  2. **`2 × 4` Pastel-Icon Support Grid:**
     - `Live Chat` (`Avg reply: 2 min`) | `WhatsApp` (`Available 24/7`)
     - `Phone Support` (`1800-LEAKX-01`) | `Book Technician` (`Next: Tomorrow`)
     - `Installation Guide` (`PDF + Video`) | `FAQs` (`120+ answers`)
     - `Raise Ticket` (`Track your issue`) | `Feedback` (`Rate experience`)
  3. **`Service History` Section:**
     - `Installation` (`Jun 20, 2026 · Arjun Kumar`) — green `DONE` badge
     - `Annual Maintenance` (`May 5, 2026 · Priya Singh`) — green `DONE` badge
