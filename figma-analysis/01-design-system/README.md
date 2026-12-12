# 01 — Design System, Visual Language & Cross-Screen Consistency

## 1. Visual Themes & Surfaces

The Figma prototype splits visually into **two distinct visual modes** plus **module-specific gradient headers**:

### A. Dark / Midnight Mode (Onboarding, Auth, Pairing & Night Mode)
- **Splash Screen (`1117-1248`):** Near-black solid background (`#070A10`) with centered cyan-teal stylized `X` liquid/gas droplet mark (`image 127`).
- **Auth & Pairing (`1151-1126` .. `1170-3223`):**
  - **Background:** Deep navy-to-midnight vertical/radial gradient (`#060B18` – `#0B162C`) with radial glow halos around hero icons/logos.
  - **Cards / Inputs:** Translucent dark glass containers with `1px` muted border and subtle inner contrast.
  - **Primary CTA Gradient:** Bright blue-to-cyan gradient (`#2563EB` → `#06B6D4`), pill radius (`Get Started →`, `Sign In`, `Next →`, `Send OTP`, `Verify OTP`, `Reset Password`, `Scan Fingerprint`, `Continue →`, `Connect & Continue`).
  - **Concentric Ring Motifs:** Glowing circular icon rings on Onboarding (`Emerald`, `Blue`, `Purple`, `Amber`, `Dark X`, `Red`), Biometric Fingerprint, and Night Mode crescent.
- **Night Mode (`1202-1597` & `1211-*`):** Deep dark slate/indigo theme with purple (`#7C3AED` / violet) schedule accents and emerald `ACTIVE` / `DONE` status badges.

### B. Light Mode (Operational Core App Screens)
- **Canvas Background:** Cool crisp off-white (`#F8FAFC` / `#FFFFFF`), changing to soft blush-red (`#FFF5F5`) exclusively on **Emergency SOS** (`1331-3071`).
- **Cards:** White (`#FFFFFF`) elevated/bordered cards (`1px` subtle border + soft shadow), pastel tinted icon tiles/stat cards (`Red`, `Amber`, `Blue`, `Green/Teal`, `Purple`, `Pink`, `Peach`).
- **Module-Specific Colored Top Headers:**
  - **Home Hero Gauge Card (`1108-896`):** Bold crimson-red gradient hero panel.
  - **Remote Control (`1190-954`), Notifications (`1117-1137`), Monthly Details (`1275-8979`):** Deep / royal blue gradient headers.
  - **Reports (`1331-4033`):** Solid royal blue (`#1D4ED8`) header.
  - **Usage (`1311-814`), Monthly Gas Usage Breakdown (`1288-9666`), Profile (`1323-2142`):** Teal (`#0D9488`) headers.
  - **Analytics (`1319-1105`):** Vivid orange (`#EA580C`) header.
  - **Emergency SOS (`1331-3071`):** Solid red (`#DC2626`) alert banner.
  - **Leak History (`1348-820`), Support (`1329-2640`), Shop (`1521-2088`):** Clean white top headers (Shop uses orange gradient promo/flash-sale sections and deep dark-indigo membership card).

---

## 2. Typography & Iconography
- **Headings:** Bold sans-serif hierarchy; white on dark/colored headers, dark slate on light cards.
- **Data / Metrics:** Bold tabular KPI readouts (`67%`, `9.5 kg`, `25 days`, `14.2 kg`, `175.3 kg`, `₹1499`, `04 : 23 : 45`).
- **Secondary / Micro Copy:** Uppercase tracked field labels on Auth/Wi-Fi (`EMAIL OR MOBILE NUMBER`, `PASSWORD`, `WI-FI PASSWORD`, `NEW PASSWORD`, `CONFIRM PASSWORD`, `START`, `END`, `SELECTED TIME`, `QUICK PRESETS`, `ABOUT THIS PRODUCT`, `SPECIFICATIONS`, `DEVICE STATUS`, `CONTROLS`).
- **Logo Assets Referenced:** `image 127` (Splash `X`), `image 128` (Sign In `X`), `image 129`–`133` (Welcome & Onboarding 5 `X` logo), `image 138` (3D red LPG cylinder with smart regulator on Remote Control).

---

## 3. Bottom Navigation Bar & Observed Inconsistencies
Most main screens render a persistent **5-tab bottom navigation bar**:
1. Slot 1: `Home` (on Home/Usage/Analytics/Reports) or `Dashboard` (on Profile/Product Detail)
2. Slot 2: `Usage`
3. Slot 3: `Analytics`
4. Slot 4: **Varies across screens:**
   - `Shop` on Home Dashboard (`1108-896`)
   - `Shopping` on Product Detail (`1478-7202`)
   - `Reports` on Usage (`1311-814`), Analytics (`1319-1105`), Reports (`1331-4033`), and Profile (`1323-2142`)
5. Slot 5: `Profile`

### Prototype Copy & Consistency Observations (As-Built in Figma)
1. **Inconsistent User Greeting / Profile Data:**
   - Home / Account Created / Shop greet **`Aadhithya`** / **`AADHI`** (`aadhi@email.com`).
   - Profile (`1323-2142`) displays Avatar `AA`, Name **`AADHI`**, Email `aadhi@email.com`, yet `Personal Information -> Full Name` says **`Ahmad Raza`**.
   - Wi-Fi Setup lists `AndroidAP_Rahul`.
2. **Temporal / Date Inconsistencies Across Screens:**
   - Usage / Monthly Details / Reports / Analytics reference **2025** (`January 2025`, `Annual Report 2025`, `July 29`).
   - Leak History (`1348-820`), Support History (`1329-2640`), Night Mode History (`1202-1597`), and Product Delivery (`1478-7202`) reference **May–July 2026**.
   - Device IDs (`LX-001-2024`) and Order ID (`#LX2024-7821`) reference **2024**.
3. **Cylinder Size & Remaining Gas Mismatch:**
   - Home Dashboard (`1108-896`): **`67%`** / **`9.5 kg`** remaining / **`25 days`** estimated / Battery **`78%`**.
   - Usage Dashboard (`1311-814`) & Monthly Details (`1275-8979`): **`42%`** remaining / **`~8.4 kg`** left (`Cylinder: 20 kg`, `Used: 11.6 kg`) / **`Est. 12 days left`**.
4. **Remote Control Valve State vs Banner:**
   - On `1190-954`, top hero reads `● Active — Gas Flowing` & `Valve: Open`, while `Turn OFF` button shows dark pressed state (`tern on` frame is named with a typo for `Turn ON` modal).
5. **Minor Placeholder / Truncation / Copy-Paste Strings in Figma:**
   - Onboarding Slide 5 (`1484-3523`) body text has literal surrounding quotes `"Shop genuine LEAKX..."` and uppercase title `LEAKX SHOPPING` (unlike Title Case on Slides 1–4, 6).
   - Remote Control confirmation modals (`tern on`, `restart`, `ES`, `CL`, `VL`) all share the same body string `Turn ON the gas valve?` regardless of which action triggered them, only changing the `Confirm` button fill color (`Red` for Turn ON / ES, `Blue` for Restart, `Purple` for Child Lock, `Amber/Orange` for Valve Lock).
   - Shop Flash Sale lists lowercase/truncated titles `smart regulator with cy` and `smart gas regulator`, plus Brand Spotlight typo `SMAT · LEAKX`.
   - Active bottom nav pill highlights `Profile` or `Home` inconsistently in a couple Usage/Analytics frames.
6. **Unwired UI Elements (No Prototype Link in Figma):**
   - `Continue as Guest` (`1151-1126`), `Create Account`, `Terms & Conditions`, `Privacy Policy` (`1378-2`), Home `Settings` gear icon & `Search` bar (`1108-896`), Shop `Cart`, `Wishlist`, `View all ->` (`1521-2088`), and Profile `Edit Profile` & top-right edit icon (`1323-2142`).
