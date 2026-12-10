// Geedo example 4: Eyes
//
// Two eyes that look around and blink by themselves. Press his button and
// they go happy for a moment.
//
// Things to try: make the eyes bigger, change how often they blink, or
// draw a new face for when the button is pressed.
//
// Board: ESP32C3 Dev Module, with USB CDC On Boot: Enabled.
// Library: Adafruit SSD1306 (from the Library Manager).
// Keep partitions.csv in this folder - it keeps his animations safe.

#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>

// Geedo's wiring
const int SCREEN_SDA = 4;
const int SCREEN_SCL = 5;
const int SCREEN_ADDRESS = 0x3C;
const int BUTTON_PIN = 3;         // reads LOW while the button is pressed

Adafruit_SSD1306 screen(128, 64, &Wire, -1);

const int EYE_W = 26;             // how wide each eye is
const int EYE_H = 34;             // how tall, wide open
const int EYE_GAP = 40;           // from the middle of one eye to the middle of the other

float lookX = 0, lookY = 0;       // where the eyes are looking now...
float wantX = 0, wantY = 0;       // ...and where they are heading
unsigned long nextLook = 0;
unsigned long blinkAt = 0;        // when the next blink starts
unsigned long happyUntil = 0;

// One eye, its middle at (cx, cy), `open` from 0 (shut) to 1 (wide open).
void eye(int cx, int cy, float open) {
  int h = (int)(EYE_H * open);
  if (h < 3) h = 3;
  int r = h / 2 < 8 ? h / 2 : 8;  // rounded corners, never rounder than the eye
  screen.fillRoundRect(cx - EYE_W / 2, cy - h / 2, EYE_W, h, r, SSD1306_WHITE);
}

// One happy eye: an upside-down U, like a smile turned over.
void happyEye(int cx, int cy) {
  screen.fillCircle(cx, cy + 4, 14, SSD1306_WHITE);
  screen.fillCircle(cx, cy + 12, 14, SSD1306_BLACK);
}

// How open the eyes are: wide, except for a quick close-and-open when blinking.
float openness(unsigned long now) {
  if (now < blinkAt) return 1;
  unsigned long t = now - blinkAt;
  if (t < 70)  return 1 - t / 70.0;            // closing
  if (t < 140) return (t - 70) / 70.0;         // opening
  blinkAt = now + random(1800, 5000);          // done: the next one in 2 to 5 seconds
  return 1;
}

void setup() {
  Wire.begin(SCREEN_SDA, SCREEN_SCL);
  screen.begin(SSD1306_SWITCHCAPVCC, SCREEN_ADDRESS);
  pinMode(BUTTON_PIN, INPUT_PULLUP);
  randomSeed(esp_random());
  blinkAt = millis() + 1500;
}

void loop() {
  unsigned long now = millis();

  if (digitalRead(BUTTON_PIN) == LOW) happyUntil = now + 1200;

  // Every so often, pick somewhere new to look.
  if (now >= nextLook) {
    wantX = random(-18, 19);
    wantY = random(-6, 7);
    nextLook = now + random(800, 2600);
  }
  // Glide a fifth of the way there each frame: quick at first, then gentle.
  lookX += (wantX - lookX) * 0.2;
  lookY += (wantY - lookY) * 0.2;

  screen.clearDisplay();
  int cx = 64 + (int)lookX, cy = 32 + (int)lookY;
  if (now < happyUntil) {
    happyEye(cx - EYE_GAP / 2, cy);
    happyEye(cx + EYE_GAP / 2, cy);
  } else {
    float open = openness(now);
    eye(cx - EYE_GAP / 2, cy, open);
    eye(cx + EYE_GAP / 2, cy, open);
  }
  screen.display();

  delay(30);                      // about 30 pictures a second
}
