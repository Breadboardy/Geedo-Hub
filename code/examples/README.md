# Geedo examples

Five small Arduino sketches to start from. Open one in the Arduino IDE
(File > Open, then the `.ino` file), plug Geedo in, tap his button so he is
awake, and press Upload.

| Example | What it does |
|---|---|
| `01_Hello` | Puts a message on his screen |
| `02_Button` | Counts your presses, and shows a dot while you hold |
| `03_Beep` | Press his button and he plays a little tune |
| `04_Eyes` | Two eyes that look around and blink; press for happy eyes |
| `05_Reaction` | A game: press as fast as you can when he says GO! |

## Setting up the Arduino IDE (once)

1. Install the Arduino IDE (version 2) from arduino.cc.
2. **Boards Manager**: search `esp32` and install **esp32 by Espressif
   Systems**, version 3.0 or newer.
3. **Library Manager**: search `Adafruit SSD1306` and install it. When it
   asks about the libraries it needs, choose **Install All**.
4. **Tools > Board**: esp32 > **ESP32C3 Dev Module**.
5. **Tools > USB CDC On Boot**: **Enabled**.
6. **Tools > Port**: Geedo (he shows up as a USB JTAG/serial debug unit).

## His wiring

| Part | Pin | How to use it |
|---|---|---|
| Screen, data (SDA) | GPIO 4 | `Wire.begin(4, 5);` |
| Screen, clock (SCL) | GPIO 5 | |
| Screen | address `0x3C` | SSD1306, 128 x 64 pixels, one colour |
| His button | GPIO 3 | `pinMode(3, INPUT_PULLUP);` - reads `LOW` while pressed |
| His buzzer | GPIO 10 | a passive buzzer: `ledcAttach`, `ledcChangeFrequency`, `ledcWrite` - volume at most 255 of 1023 |
| BOOT button (inside him) | GPIO 9 | only for getting him back if an upload won't go |

Use only these pins. Everything else on his board is his own.

## Five rules

1. **Keep `partitions.csv` in your sketch's folder.** Copy it into every new
   sketch you make. It keeps his memory laid out the way his own firmware
   expects.
2. **Leave Tools > Erase All Flash Before Sketch Upload off, and don't use
   LittleFS or SPIFFS.** His animations, packs and settings live there.
3. **Keep him plugged in** while your code is on him. His own firmware is
   what switches him off before his battery runs flat; your sketch doesn't.
4. **Keep his buzzer quiet.** Use the `note()` from the examples, with a
   volume of 255 or less (out of 1023), and never `tone()` - it plays at
   half power, more than his buzzer is made for.
5. **Be kind to eyes.** Don't flash the whole screen on and off quickly.

## Putting Geedo back

Go to **breadboardy.github.io/Geedo-Hub/flash.html** in Chrome or Edge, plug
him in and press Connect. His own firmware goes back on, and his WiFi,
animations, packs and name are all still there. If his USB doesn't show up,
hold the BOOT button inside him while you plug him in, then try again.
