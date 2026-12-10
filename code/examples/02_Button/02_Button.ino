// Geedo example 2: Button
//
// Counts how many times you press his button, and shows a dot while you
// hold it down.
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

int presses = 0;
bool wasDown = false;
unsigned long changedAt = 0;

// Writes text across the middle of the screen.
void centered(const char* text, int y, int size) {
  int width = (int)strlen(text) * 6 * size;
  screen.setTextSize(size);
  screen.setCursor((128 - width) / 2, y);
  screen.print(text);
}

void draw(bool down) {
  screen.clearDisplay();
  screen.setTextColor(SSD1306_WHITE);

  char number[12];
  snprintf(number, sizeof number, "%d", presses);
  centered(number, 6, 4);
  centered(presses == 1 ? "press" : "presses", 42, 1);

  if (down) screen.fillCircle(64, 58, 4, SSD1306_WHITE);
  else      screen.drawCircle(64, 58, 4, SSD1306_WHITE);
  screen.display();
}

void setup() {
  Wire.begin(SCREEN_SDA, SCREEN_SCL);
  screen.begin(SSD1306_SWITCHCAPVCC, SCREEN_ADDRESS);
  pinMode(BUTTON_PIN, INPUT_PULLUP);
  Serial.begin(115200);
  draw(false);
}

void loop() {
  bool down = digitalRead(BUTTON_PIN) == LOW;

  // A button bounces for a few milliseconds when it moves: only believe a
  // change that comes at least 30 ms after the last one.
  if (down != wasDown && millis() - changedAt > 30) {
    wasDown = down;
    changedAt = millis();
    if (down) {
      presses++;
      Serial.printf("pressed! %d so far\n", presses);   // see it in Tools > Serial Monitor
    }
    draw(down);
  }
}
