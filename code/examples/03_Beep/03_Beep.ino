// Geedo example 3: Beep
//
// Press his button and he plays a little tune.
//
// His buzzer is small. Use the note() below to play it, keep VOLUME at 255
// or less, and don't use tone(): it plays at half power the whole time,
// which is more than his buzzer is made for.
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

// How loud, out of 1023. 100 is a friendly chirp. Never more than 255.
const uint32_t VOLUME = 100;

Adafruit_SSD1306 screen(128, 64, &Wire, -1);

// Plays one note: `hz` is how high (0 is a rest), `ms` how long.
void note(uint32_t hz, uint32_t ms) {
  if (hz > 0) {
    uint32_t volume = VOLUME > 255 ? 255 : VOLUME;
    ledcChangeFrequency(BUZZER_PIN, hz, 10);
    ledcWrite(BUZZER_PIN, volume);
  }
  delay(ms);
  ledcWrite(BUZZER_PIN, 0);
  delay(25);                      // a tiny gap, so two notes don't run together
}

// Some notes, in hertz.
const uint32_t C6 = 1047, E6 = 1319, G6 = 1568, C7 = 2093;

void tune() {
  note(C6, 110);
  note(E6, 110);
  note(G6, 110);
  note(0, 60);
  note(E6, 90);
  note(G6, 90);
  note(C7, 320);
}

void draw(const char* words) {
  screen.clearDisplay();
  screen.setTextColor(SSD1306_WHITE);
  // a musical note: two heads, two stems and a beam
  screen.fillCircle(52, 40, 5, SSD1306_WHITE);
  screen.fillCircle(74, 36, 5, SSD1306_WHITE);
  screen.fillRect(56, 14, 2, 27, SSD1306_WHITE);
  screen.fillRect(78, 10, 2, 27, SSD1306_WHITE);
  screen.fillRect(56, 10, 24, 4, SSD1306_WHITE);
  screen.setTextSize(1);
  screen.setCursor((128 - (int)strlen(words) * 6) / 2, 54);
  screen.print(words);
  screen.display();
}

void setup() {
  Wire.begin(SCREEN_SDA, SCREEN_SCL);
  screen.begin(SSD1306_SWITCHCAPVCC, SCREEN_ADDRESS);
  pinMode(BUTTON_PIN, INPUT_PULLUP);
  ledcAttach(BUZZER_PIN, 2000, 10);   // the buzzer pin makes tones; 10 bits = volume 0..1023
  ledcWrite(BUZZER_PIN, 0);           // silent to start
  draw("Press me!");
}

void loop() {
  if (digitalRead(BUTTON_PIN) == LOW) {
    draw("La la la!");
    tune();
    while (digitalRead(BUTTON_PIN) == LOW) delay(10);   // wait for the finger to lift
    delay(30);
    draw("Press me!");
  }
}
