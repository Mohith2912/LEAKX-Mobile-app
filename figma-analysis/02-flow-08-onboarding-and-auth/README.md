# 02 — Flow 8: Splash, Welcome, Onboarding & Authentication

- **Figma Starting Point:** `starting-point-node-id=1117:1247`
- **Theme:** Dark navy-to-midnight gradient (`#060B18`–`#0B162C`), cyan/blue gradient CTAs (`#2563EB` → `#06B6D4`), subtle `1px` bordered dark glass cards.

---

## Screen 1 — Splash Screen (`node-id=1117-1248`)
- **Figma Frame Name:** `Android Compact - 694`
- **Layout (Top to Bottom):**
  - Pure black/near-black canvas (`#070A10`).
  - Centered cyan-teal stylized `X` logo with liquid/gas droplet accents (`image 127`).
- **Transitions:** Advances via animation frame `2133-2` -> auto-transitions immediately to Welcome (`1151-1126`). *(Note: No standalone static capture — Figma's prototype WASM timer advances `1117-1248 -> 1151-1126` automatically faster than screenshot capture.)*

---

## Screen 2 — Welcome / Landing (`node-id=1151-1126`)
![Welcome to LEAKX](./images/02-welcome-1151-1126.png)
- **Figma Frame Name:** `sign`
- **Layout (Top to Bottom):**
  1. **Hero Graphic:** Centered large cyan stylized `X` logo (`image 129`–`133`) over dark radial glow on `#060B18`–`#0A1328`.
  2. **Headline (white, bold):** `Welcome to LEAKX`
  3. **Body Copy (muted slate):** `Protect your home with intelligent gas leak detection, real-time monitoring, automatic gas shut-off, AI-powered safety insights, and smart remote control.`
  4. **Primary CTA (blue → cyan pill):** `Get Started →` *(navigates to Onboarding Slide 1 `1484-3383`)*
  5. **Secondary CTA (outlined dark pill):** `Sign In` *(navigates to Sign In `1378-2`)*
  6. **Footer Link:** `Continue as Guest` `(Limited Features)`

---

## Screens 3–8 — Onboarding Carousel (`Authentication Module Design`)
- **Shared Chrome:**
  - Top-right: `Skip` link
  - Center: Glowing icon inside concentric circular rings + white bold title + gray subtitle
  - Pagination: 6 dots (active dot highlighted blue)
  - Bottom action bar: Square dark `<` back button (left) + wide blue → cyan gradient `Next →` CTA (right)

| Slide | Node ID | Image | Icon & Accent | Title (Verbatim) | Body Copy (Verbatim) |
| :---: | :--- | :--- | :--- | :--- | :--- |
| 1 | `1484-3383` | ![Onboarding 1](./images/03-onboarding-1-leak-protection-1484-3383.png) | Emerald shield | `Leak Protection` | `AI-powered leak detection instantly closes the regulator to prevent accidents before they happen.` |
| 2 | `1484-3418` | ![Onboarding 2](./images/04-onboarding-2-realtime-monitoring-1484-3418.png) | Blue pulse/heartbeat waveform | `Real-time Monitoring` | `Monitor LPG levels, battery status, and regulator health in real time with live sensor data.` |
| 3 | `1484-3453` | ![Onboarding 3](./images/05-onboarding-3-remote-control-1484-3453.png) | Purple signal-bars | `Remote Control` | `Turn your gas regulator ON or OFF securely from anywhere in the world via the LEAKX app.` |
| 4 | `1484-3488` | ![Onboarding 4](./images/06-onboarding-4-ai-analytics-1484-3488.png) | Amber/gold bar-chart | `AI Analytics` | `Track gas consumption, predict refill dates, and receive personalized safety recommendations.` |
| 5 | `1484-3523` | ![Onboarding 5](./images/07-onboarding-5-shopping-1484-3523.png) | Subtle dark `X` logo (`image 129`) | `LEAKX SHOPPING` | `"Shop genuine LEAKX smart gas safety devices, accessories, and replacement parts with secure ordering and fast delivery."` |
| 6 | `1484-3558` | ![Onboarding 6](./images/08-onboarding-6-emergency-sos-1484-3558.png) | Red warning-triangle | `Emergency SOS` | `Receive instant alerts, emergency assistance, and one-tap SOS during gas leak events.` |

- **Transition from Slide 6 (`1484-3558`):** `Next →` advances to Sign In (`1378-2`).

---

## Screen 9 — Sign In (`node-id=1378-2`)
![Sign In](./images/09-signin-1378-2.png)
- **Figma Frame Name:** `Frame 213`
- **Layout (Top to Bottom):**
  1. **Brand Header:** Cyan `X` logo (`image 128`) + cyan `LEAKX` wordmark.
  2. **Header Copy:** Title `Welcome Back` · Subtitle `Sign in to your LEAKX account`.
  3. **Auth Glass Card:**
     - Field 1: Label `EMAIL OR MOBILE NUMBER` -> `[✉] you@example.com`
     - Field 2: Label `PASSWORD` -> `[🔒] ••••••••` + right eye visibility toggle
     - Row: Left checkbox `Remember me` | Right blue link `Forgot Password?` *(-> `1185-1052`)*
     - Button: Full-width gradient `Sign In`
  4. **Divider:** `or continue with`
  5. **Social Login Buttons (full-width dark):**
     - `[G] Continue with Google` *(-> `1248-822`)*
     - `[] Continue with Apple` *(-> `1159-1814` -> `1159-1960`)*
  6. **Quick Biometric Card (centered square):** Blue fingerprint icon + `Biometric Login` *(-> `1159-1886`)*
  7. **Footer:** `Don't have an account? Create Account` and `Terms & Conditions · Privacy Policy` *(no prototype targets wired)*

### 9a. Sign in with Google (`node-id=1248-822`, Frame: `Container`)
![Google Sign In](./images/09a-google-signin-1248-822.png)
- **Theme:** Dark navy
- **Layout (Top to Bottom):**
  1. Top header: `<` back button + `Sign in with Google`
  2. Title: `Choose an account` / `to continue to LeakX`
  3. Account Option 1: Avatar `A` · `Aadhithya S` (`aadhithya.s@gmail.com`)
  4. Account Option 2: Avatar `A` · `Aadhithya Work` (`aadhithya.work@gmail.com`)
  5. Dashed secondary option card: `Use another account`
  6. Footer disclosure: `To continue, Google will share your name, email address, and profile picture with LeakX. Privacy Policy · Terms of Service`

### 9b. Continue with Apple -> Verify OTP (`1159-1814` -> `node-id=1159-1960`, Frame: `Container`)
![Apple Verify OTP](./images/09b-apple-otp-1159-1960.png)
- **Theme:** Dark navy
- **Layout (Top to Bottom):**
  1. Top-left `<` back button
  2. Centered glowing shield icon
  3. Title & copy: `Verify OTP` / `Enter the 6-digit code sent to` `+91 98765 43210`
  4. 6 OTP digit boxes (`1`, `1`, `2`, `1`, `2`, `2`), gradient button `Verify OTP`, footer `Resend OTP in 0:53`.

---

## Screens 10–13 — Password Recovery Flow

### 10. Forgot Password — Method Selection (`node-id=1185-1052`, Frame: `Android Compact - 702`)
![Forgot Password Methods](./images/10-forgot-password-methods-1185-1052.png)
- **Top:** Circular `<` back button.
- **Hero:** Centered open-lock outline icon + `Forgot Password`.
- **3 Horizontal Square Option Cards:**
  1. Blue shield icon: `Verify OTP` *(-> `1173-3329`)*
  2. Blue fingerprint icon: `Biometric Login` *(-> `1159-1886`)*
  3. Teal padlock icon: `Create New Password` *(-> `1392-4`)*

### 11. Forgot Password — Enter Contact (`node-id=1173-3329`)
![Forgot Password Contact](./images/11-forgot-password-contact-1173-3329.png)
- **Top:** `<` back button; centered amber envelope icon inside rounded square.
- **Copy:** `Forgot Password` / `Enter your email or mobile to receive a verification code`.
- **Card:** Label `EMAIL OR MOBILE NUMBER` (`you@example.com`) + gradient CTA `Send OTP` *(-> `1173-3550` -> `1173-3605`)*.

### 12. Verify OTP (`node-id=1173-3550` -> `node-id=1173-3605`)
![Verify OTP](./images/12-verify-otp-1173-3605.png)
- **Top:** `<` back button; glowing blue shield icon.
- **Copy:** `Verify OTP` / `Enter the 6-digit code sent to` `+91 98765 43210`.
- **Card:**
  - 6 individual OTP digit boxes displaying `1` `1` `2` `1` `2` `2`
  - Gradient CTA `Verify OTP`
  - Countdown link `Resend OTP in 0:53`

### 13. Create New Password (`node-id=1392-4`, Frame: `Frame 225`)
![Create New Password](./images/13-create-new-password-1392-4.png)
- **Top:** `<` back button; glowing emerald padlock icon.
- **Copy:** `Create New Password` / `Your new password must be different from previous passwords`.
- **Card:**
  - `NEW PASSWORD` (`••••••••`)
  - `CONFIRM PASSWORD` (`••••••••`)
  - 4-segment password strength indicator (3 amber segments lit) + amber label `Medium strength — add symbols to strengthen`
  - Gradient CTA `Reset Password` *(loops back to Sign In `1378-2`)*

---

## Screen 14 — Biometric Login (`node-id=1159-1886` -> `1165-1052`)
![Biometric Login](./images/14-biometric-login-1159-1886.png)
- **Top:** `<` back button; `Biometric Login` / `Use your fingerprint or Face ID for quick and secure access`.
- **Center Graphic:** Concentric glowing circles framing a blue fingerprint sensor icon + prompt `Touch the sensor to authenticate`.
- **Bottom:** Gradient CTA `Scan Fingerprint` + text action `Skip for now`.
- **Transitions:** Via intermediate frame `1165-1052` -> App Permissions (`1490-3732`).

---

## Screen 15 — App Permissions (`1490-3732` -> `1490-3786` -> `1490-3840` -> `1504-6`)
| Initial State (`1490-3732`) | Granted State (`1504-6`) |
| :---: | :---: |
| ![Permissions Initial](./images/15a-app-permissions-initial-1490-3732.png) | ![Permissions Granted](./images/15b-app-permissions-granted-1504-6.png) |

- **Top:** Shield icon, title `App Permissions`, subtitle `Enable permissions for full LEAKX safety features`.
- **3 Permission Cards (interactive progressive `Allow` toggle across nodes):**
  1. `Location Access` — `Device discovery & regional gas supplier data` — `Allow` pill
  2. `Bluetooth` — `Required to detect and pair your LEAKX regulator` — `Allow` pill
  3. `Notifications` — `Instant safety alerts and gas leak warnings` — `Allow` pill
  *(Icon/pill accents shift from blue/purple/amber in `1490-3732` sequentially to green granted states across `1490-3786` -> `1490-3840` -> `1504-6`.)*
- **Bottom CTA:** Gradient button `Continue →` *(navigates to Flow 11 Device Pairing `1165-1615`)*.
