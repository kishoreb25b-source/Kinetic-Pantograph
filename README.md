# Kinetic Pantograph

A 2D mechanical puzzle and gear-transmission game built with **HTML5 Canvas**, **CSS**, and **Vanilla JavaScript**.

## Main Features
- **5-Level Mechanical Campaign** with progressive unlocks and `localStorage` best-score tracking
- **Separate Gear Catcher Mode** featuring a rack-and-pinion carriage, articulated claw, and falling balls
- **Native Web Audio API** synthesized sound effects with persistent mute toggle
- **Responsive 960×540 Canvas** with a right-side Controls & Rules panel and a 7-step guided tutorial

## Campaign Levels
1. **Level 1 – Gear Transmission:** Drive a 3-gear spur transmission to 100% charge without overheating.
2. **Level 2 – Mechanical Lift:** Operate a vertical rack-and-pinion lift and claw to catch and deliver 5 balls.
3. **Level 3 – Direction Controller:** Use 90° bevel gears and a diverter to route 3 balls into `LEFT BIN` and 3 into `RIGHT BIN`.
4. **Level 4 – Precision Factory:** Use a 4:1 worm gear carriage to drop 5 fragile objects into the narrow target chute.
5. **Level 5 – Counterweight Bridge Rescue:** Operate a sprocket, chain, pulley, and counterweight to raise/lower a bridge and rescue 4 cargo crates.

## Gear Catcher Mode
Launch **GEAR CATCHER** from the Main Menu or **LEVELS** screen to operate a horizontal rack-and-pinion carriage, Spur/Bevel/Worm gear train, and mechanical claw—deliver 5 falling balls to `DROP BIN` before missing 5.

## Controls
- **A / D** or **Left / Right Arrow:** Rotate input gear / move carriage or lift
- **Q / E** or **Up / Down Arrow:** Switch bevel diverter (Level 3 / Stage 3) or shift gear
- **Space** or **Mouse Click:** Open/close claw or release object
- **PAUSE / MENU:** Pause gameplay or return to the main menu

## How to Run Locally
- **Direct Open:** Double-click `index.html` in your file explorer.
- **Local Server (optional):**
  ```bash
  python -m http.server 8000
  ```
  Then open `http://localhost:8000` in your browser.

## Technology Used
- HTML5 (`<canvas width="960" height="540">`)
- CSS3 (Flexbox & Grid responsive layout)
- Vanilla JavaScript (ES5/ES6+, Web Audio API, `localStorage`)
