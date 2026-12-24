# Embedded 3D Cylindrical Motion & Stand Simulator

The **3D Cylindrical Motion & Stand Simulator** lives directly inside the **LEAKX Mobile App** under **Remote Control → Cylinder Stand → Stand Positioning** (and via the **Cylinder Stand Positioning `3D Live`** card on the Remote Control hub).

## Architecture

```mermaid
flowchart TD
  RC["RemoteControlScreen.tsx (Stand Positioning)"]
  API["/api/devices/control (STAND_MOVE, STAND_POWER)"]
  RC -->|"X, Y, Power, Gas %, Valve"| VP["CylinderStand3DViewport.tsx (Native Three.js)"]
  RC <--> API
  VP --> BASE["buildBaseAndOverlays.ts (Polar Stage + Trails + Coords)"]
  VP --> STAND["buildSmartStand.ts (Deck, 4 Hex Nuts, Double Rails, 4 Orange Casters)"]
  STAND --> LPG["buildLpgAndRegulator.ts (14.2 kg LPG + Live OLED Smart Regulator)"]
  VP --> RIG["buildActuatorRig.ts (R-Theta-Z Actuator + Independent Piston)"]
  VP --> KIN["src/kinematics/cylindrical.ts (Forward Kinematics + Limits + Clearance)"]
```

## Features Inside the Mobile App

- **Exact Smart Cylinder Stand**: Matte-black circular load-cell deck, 4 chrome corner hex nuts & washers, double gloss-black tubular guard rail rings with 4 paired vertical struts, and **4 bright orange swivel caster wheels** that dynamically steer and spin along the travel vector.
- **Red 14.2 kg LPG Cylinder + LEAKX Smart Regulator**: Lathe-profiled red steel tank with slotted foot ring, central weld seam, curved white flame `LPG` decal, top collar ring, and a live blue OLED `CanvasTexture` displaying real `gasRemainingPercent`, `valveState`, `batteryPercent`, and `estimatedDays`.
- **Direct Remote Console Sync**: Every tap on `↑ ← ⌖ → ↓` or `WASD` / Arrow keypress calls `/api/devices/control` and moves the actual 3D Smart Cylinder Stand across the concentric dashed polar arena with a live orange trajectory trail.
- **Three Rig Views**: `LEAKX Stand` (default close-up), `Stand + Rig` (both together), and `R-θ-Z Rig` (focused on the industrial cylindrical actuator & piston).
- **Independent Piston Actuation**: `Extend`, `Retract`, `Auto` reciprocation, `Pause/Resume`, speed slider, and manual extension slider along the cylinder's longitudinal axis, fully decoupled from `R`, `θ`, and `Z`.
- **CAD Display Tools**: `Wire`, `X-Ray`, `Section` cutaway (exposing the internal brass piston head + Viton O-rings), `Coords` vector overlay, `Trail`, `Explode` slider, camera presets (`ISO`, `F`, `S`, `T`, `Reset`), PNG screenshot export, and fullscreen mode.

## Physical Constraints & Honesty Notice

- **Caster Stand Vertical Constraint**: The wheeled Smart Cylinder Stand rolls strictly on the planar floor (`Y = 0`). Vertical `Z` displacement is physically implemented on the linear guide column supporting the cylindrical actuator.
- **Deterministic Kinematics**: This simulator performs deterministic forward kinematics, travel-limit clamping, and bounding-circle clearance warnings. It is **not** a validated FEA structural or hydraulic fluid-dynamics solver.
