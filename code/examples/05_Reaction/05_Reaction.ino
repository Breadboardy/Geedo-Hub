// Geedo example 5: Reaction
//
// A game: wait for GO!, then press his button as fast as you can. He tells
// you how many milliseconds you took, and remembers your best (until he is
// switched off). Press too soon and it doesn't count.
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
const int BUZZER_PIN = 10;

const uint32_t VOLUME = 100;      // out of 1023; never more than 255

Adafruit_SSD1306 screen(128, 64, &Wire, -1);

enum State { READY, WAITING, GO, RESULT };
State state = READY;
unsigned long goAt = 0;           // when GO! appears
unsigned long best = 0;           // your best time, 0 for none yet
bool wasDown = false;
unsigned long changedAt = 0;

// True once each time the button goes down (and not again until it is let go).
bool pressed() {
  bool down = digitalRead(BUTTON_PIN) == LOW;
  if (down != wasDown && millis() - changedAt > 30) {
    wasDown = down;
    changedAt = millis();
    return down;
  }
  return false;
}

void note(uint32_t hz, uint32_t ms) {
  uint32_t volume = VOLUME > 255 ? 255 : VOLUME;
  ledcChangeFrequency(BUZZER_PIN, hz, 10);
  ledcWrite(BUZZER_PIN, volume);
  delay(ms);
  ledcWrite(BUZZER_PIN, 0);
}

void centered(const char* text, int y, int size) {
  int width = (int)strlen(text) * 6 * size;
  screen.setTextSize(size);
  screen.setCursor((128 - width) / 2, y);
  screen.print(text);
}

void show(const char* big, const char* small) {
  screen.clearDisplay();
  screen.setTextColor(SSD1306_WHITE);
  centered(big, 14, strlen(big) <= 5 ? 3 : 2);
  centered(small, 48, 1);
  screen.display();
}

void ready() {
  state = READY;
  char line[32];
  if (best) snprintf(line, sizeof line, "best: %lu ms", best);
  else      snprintf(line, sizeof line, "press to start");
  show("Ready?", line);
}

void setup() {
  Wire.begin(SCREEN_SDA, SCREEN_SCL);
  screen.begin(SSD1306_SWITCHCAPVCC, SCREEN_ADDRESS);
  pinMode(BUTTON_PIN, INPUT_PULLUP);
  ledcAttach(BUZZER_PIN, 2000, 10);
  ledcWrite(BUZZER_PIN, 0);
  randomSeed(esp_random());
  ready();
}

void loop() {
  bool press = pressed();
  unsigned long now = millis();

  switch (state) {
    case READY:
      if (press) {
        state = WAITING;
        goAt = now + random(1500, 4500);   // somewhere between 1.5 and 4.5 seconds
        show("Wait...", "for GO!");
      }
      break;

    case WAITING:
      if (press) {                         // too soon!
        note(400, 250);
        show("Oops!", "too soon! try again");
        state = RESULT;
      } else if (now >= goAt) {
        show("GO!", "");
        goAt = millis();                   // count from the moment GO! is up
        note(1568, 60);
        state = GO;
      }
      break;

    case GO:
      if (press) {
        unsigned long took = now - goAt;
        bool record = best == 0 || took < best;
        if (record) best = took;
        char big[24], small[32];
        snprintf(big, sizeof big, "%lu ms", took);
        if (record) snprintf(small, sizeof small, "a new best!");
        else        snprintf(small, sizeof small, "best: %lu ms", best);
        show(big, small);
        if (record) { note(1319, 80); note(2093, 160); }
        state = RESULT;
      }
      break;

    case RESULT:
      if (press) ready();
      break;
  }
  delay(1);
}
