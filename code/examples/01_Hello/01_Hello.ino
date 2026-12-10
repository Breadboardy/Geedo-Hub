// Geedo example 1: Hello
//
// Puts a message on his screen. Change the words, upload again, and see.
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

Adafruit_SSD1306 screen(128, 64, &Wire, -1);

void setup() {
  Wire.begin(SCREEN_SDA, SCREEN_SCL);
  screen.begin(SSD1306_SWITCHCAPVCC, SCREEN_ADDRESS);

  screen.clearDisplay();
  screen.setTextColor(SSD1306_WHITE);

  screen.setTextSize(3);          // big letters: 18 pixels wide each
  screen.setCursor(10, 8);
  screen.print("Hello!");

  screen.setTextSize(1);          // small letters: 6 pixels wide each
  screen.setCursor(1, 44);
  screen.print("I'm running your code");

  screen.display();               // nothing shows until you call this
}

void loop() {
  // Nothing to do: the message stays up.
}
