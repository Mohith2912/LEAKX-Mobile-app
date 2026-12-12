# 05 — Monitoring, Usage Dashboard (Flow 14), Analytics & Breakdown (Flow 16)

---

## 1. Usage Dashboard (`node-id=1290-10496` -> `node-id=1311-814`, Scrollable)
| Top View | Scrolled View |
| :---: | :---: |
| ![Usage Top](./images/01a-usage-dashboard-top-1311-814.png) | ![Usage Scrolled](./images/01b-usage-dashboard-scrolled-1311-814.png) |

- **Figma Frame Name:** `Frame 195`
- **Layout (Top to Bottom):**
  1. **Teal Header (`#0D9488`):**
     - Top bar: LEAKX logo, `Welcome back AADHI`, bell & gear icons.
     - Embedded translucent card **`Current Gas Level`** (`Active` badge):
       * Horizontal orange-to-teal progress bar at **`42%`**
       * `~8.4 kg remaining` · `Est. 12 days left`
  2. **3-Column KPI Cards Row:**
     - `Last Month`: **`15.9 kg`** (`December`)
     - `This Month`: **`7.2 kg`** (`January (MTD)`)
     - `Total Usage`: **`175.3 kg`** (`This year`)
  3. **`Monthly Gas Usage` Card (`2025 Overview`, pill `View All >` -> `1288-9666`):**
     - 12 vertical bars (`Jan`–`Dec`, y-axis `0`–`20`), `Jul` highlighted in dark teal.
  4. **`Usage Distribution` Card (`By consumption level`):**
     - Donut chart paired with legend:
       * `Low Usage 35%` *(green)*
       * `Medium Usage 45%` *(blue)*
       * `High Usage 20%` *(red)*
  5. **`Monthly Summary` (`2025`):**
     - `Jan January` — `14.2 kg` (`↑ vs prev`)
     - `Feb February` — `12.8 kg` (`↓ vs prev`)
     - `Mar March` — `11.5 kg` (`↓ vs prev`)
     - `Apr April` — `13.1 kg` (`↑ vs prev`)
     - `May May` — `15.4 kg` (`↑ vs prev`)
     - `Jun June` — `16.2 kg` (`↑ vs prev`)
     - Footer link: `View all months >`

---

## 2. Flow 14 — Monthly Details (`node-id=1275-8979`)
![Monthly Details Jan](./images/02-monthly-details-jan-1275-8979.png)
- **Figma Starting Point:** `starting-point-node-id=1275:8979`
- **Figma Frame Name:** `jan`
- **Layout (Top to Bottom):**
  1. **Blue Gradient Header:**
     - `<` back button + `Monthly Details` / `January 2025` with `<` / `>` month switcher arrows.
     - 3 translucent KPI pills: `14.2 kg` (`Total`), `0.46 kg` (`Daily Avg`), `42%` (`Remaining`).
  2. **`Daily Usage Chart` Card:** Smooth blue area-line curve (y-axis `0`–`1`, x-axis Days `1`–`20`).
  3. **2-Column Peak/Low Cards:**
     - Left: `↑ Highest Day`: `Day 21` (`0.8 kg` red)
     - Right: `↓ Lowest Day`: `Day 9` (`0.3 kg` green)
  4. **`AI Insights` Card (numbered `1`–`3`):**
     - `1.` `Your usage in January was above average.`
     - `2.` `Peak consumption occurred in the middle of the month.`
     - `3.` `Reducing morning cooking time could save ~0.8 kg/month.`
  5. **`Gas Remaining` Card:**
     - Left: Orange segmented donut reading `42% Remaining`.
     - Right: `Cylinder: 20 kg`, `Used: 11.6 kg`, `Left: ~8.4 kg`, orange badge `Est. 12 days left`.

---

## 3. Flow 16 — Analytics (`1319-1105`, `1323-1384`, `1348-1152`)
| Monthly (`1319-1105`) | Weekly (`1323-1384`) | Yearly (`1348-1152`) |
| :---: | :---: | :---: |
| ![Analytics Monthly](./images/03a-analytics-monthly-1319-1105.png) | ![Analytics Weekly](./images/03b-analytics-weekly-1323-1384.png) | ![Analytics Yearly](./images/03c-analytics-yearly-1348-1152.png) |

- **Figma Starting Point:** `starting-point-node-id=1319:1105`
- **Tab States:**
  - **`Monthly` (`node-id=1319-1105`, Frame `Frame 196`)**
  - **`Weekly` (`node-id=1323-1384`, Frame `Frame 197`)**
  - **`Yearly` (`node-id=1348-1152`, Frame `Frame 210`)**
- **Layout (Top to Bottom):**
  1. **Vivid Orange Header (`#EA580C`):** `<` back button, title `Analytics`, 3-pill tab bar (`Weekly` | `Monthly` | `Yearly`).
  2. **Primary Consumption Chart Card (varies by active tab):**
     - `Monthly`: **`Monthly Usage 2025`** — smooth orange area chart (`Jan`–`Dec`, y-axis `0`–`20`).
     - `Weekly`: **`Weekly Usage`** — smooth orange area chart (`W1`–`W4`, y-axis `0`–`8`).
     - `Yearly`: **`Yearly Comparison`** — 4 orange vertical bars (`2022`–`2025`, y-axis `0`–`180`).
  3. **`AI Forecast` Chart Card:** Dual-series chart (`Jan`–`Aug`, y-axis `10`–`20`) comparing `Actual` (solid teal curve) vs `Forecast` (dashed orange curve).
  4. **`AI Predictions` Card (3 color-tinted summary rows):**
     - `July Forecast` (`+8% vs last month`): **`17.2 kg`** *(orange)*
     - `Annual Target` (`On track to meet goal`): **`180 kg`** *(blue)*
     - `Efficiency Score` (`Good — room to improve`): **`78/100`** *(green)*
  5. **Bottom Navigation:** `Home`, `Usage`, `Analytics` *(active teal)*, `Reports`, `Profile`.

---

## 4. Monthly Gas Usage Breakdown (`1288-9666`, `1288-9687`, `1288-10114`, Scrollable)
| `Kg` Top (`1288-9666`) | `Kg` Scrolled (`1288-9666`) | `%` (`1288-9687`) | `Days` (`1288-10114`) |
| :---: | :---: | :---: | :---: |
| ![Breakdown Kg](./images/04a-monthly-usage-kg-1288-9666.png) | ![Breakdown Kg Scrolled](./images/04b-monthly-usage-kg-scrolled-1288-9666.png) | ![Breakdown Percent](./images/04c-monthly-usage-percent-1288-9687.png) | ![Breakdown Days](./images/04d-monthly-usage-days-1288-10114.png) |

- **Tab States:**
  - **`Kg` (`node-id=1288-9666`, Frame `Frame 183`)** — y-axis `0–20`
  - **`%` (`node-id=1288-9687`, Frame `Frame 185`)** — y-axis `0–100`
  - **`Days` (`node-id=1288-10114`, Frame `Frame 187`)** — y-axis `0–40`
- **Layout (Top to Bottom):**
  1. **Teal Header:** `<` back, `Monthly Gas Usage`, `< 2025 >` year switcher, unit pills (`Kg` | `%` | `Days`).
  2. **12-Month Color-Coded Bar Chart:**
     - `Mar` highlighted **green** (lowest usage: `11.5 kg`).
     - `Jul` highlighted **red** (peak usage: `18.5 kg`).
     - All other months in **teal**.
  3. **4 Summary Tiles:** `175.3 kg Total`, `14.6 kg/mo Avg`, `18.5 kg Max`, `11.5 kg Min`.
  4. **`Monthly Breakdown` List (12 months with horizontal progress bars & Monthly Details links):**
     - `Jan`: `14.2 kg (72%)`
     - `Feb`: `12.8 kg (64%)`
     - `Mar`: `11.5 kg (58%)`
     - `Apr`: `13.1 kg (66%)`
     - `May`: `15.4 kg (77%)`
     - `Jun`: `16.2 kg (81%)`
     - `Jul`: `18.5 kg (93%)`
     - `Aug`: `17.8 kg (89%)`
     - `Sep`: `14.6 kg (73%)`
     - `Oct`: `13.2 kg (66%)`
     - `Nov`: `12.1 kg (61%)`
     - `Dec`: `15.9 kg (80%)`
