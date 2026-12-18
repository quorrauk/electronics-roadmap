// MagicMirror² config: ~/MagicMirror/config/config.js on the Raspberry Pi.
// Each entry in "modules" is one box on the mirror: which module, where it goes, and its settings.
let config = {
  address: "0.0.0.0",                 // so you can also open the mirror from your phone (for setup)
  port: 8080,
  ipWhitelist: [],                    // empty = any device on your home network may connect
  language: "en",
  locale: "en-GB",
  timeFormat: 24,
  units: "metric",

  modules: [
    { module: "clock", position: "top_left",
      config: { displaySeconds: false, showWeek: false, dateFormat: "dddd D MMMM" } },

    { module: "weather", position: "top_right",
      config: { weatherProvider: "openmeteo", type: "current",        // Open-Meteo needs no API key
                lat: 51.5072, lon: -0.1276, location: "London" } },   // change to where you live
    { module: "weather", position: "top_right", header: "Next few days",
      config: { weatherProvider: "openmeteo", type: "forecast", maxNumberOfDays: 4,
                lat: 51.5072, lon: -0.1276 } },

    { module: "calendar", header: "Coming up", position: "top_left",
      config: { maximumEntries: 6,
                calendars: [{ symbol: "calendar", url: "PASTE-YOUR-PRIVATE-ICAL-LINK-HERE" }] } },   // Google: Settings -> your calendar -> "Secret address in iCal format"

    { module: "compliments", position: "lower_third",
      config: { compliments: { morning: ["Good morning!", "Go and make something today."],
                               evening: ["Nice work today.", "Time to wind down."],
                               anytime: ["Looking sharp."] } } },

    // Home Assistant sensors (install: cd ~/MagicMirror/modules && git clone https://github.com/wonderslug/MMM-HomeAssistantDisplay)
    { module: "MMM-HomeAssistantDisplay", position: "bottom_left",
      config: { host: "homeassistant.local", port: 8123, token: "PASTE-A-LONG-LIVED-TOKEN",
                title: "Home", useTLS: false,
                sections: [{ triggerEntities: ["sensor.living_room_sensor_temperature"],
                             displayTemplate: "Living room {{ states('sensor.living_room_sensor_temperature') }} °C" }] } }
  ]
};

if (typeof module !== "undefined") { module.exports = config; }
