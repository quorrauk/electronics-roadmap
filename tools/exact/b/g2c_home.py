from b.common import *

BUILDS = []

HA_DEMO = '<a href="https://demo.home-assistant.io" target="_blank" rel="noopener">demo.home-assistant.io</a>'
ESPHOME_WEB = '<a href="https://web.esphome.io" target="_blank" rel="noopener">web.esphome.io</a>'

def esphome_flash(name):
    return ('<ol><li>In Home Assistant go to <strong>Settings → Add-ons → Add-on store</strong>, install <strong>ESPHome Device Builder</strong>, start it and tick <strong>Show in sidebar</strong>.</li>'
            '<li>Click <strong>Secrets</strong> (top right) and add your Wi-Fi: <code>wifi_ssid: "your-wifi"</code> and <code>wifi_password: "your-password"</code>.</li>'
            f'<li>Click <strong>+ New device</strong>, give it a name, pick <strong>ESP32</strong> (or C6), then <strong>Skip</strong>. Click <strong>Edit</strong> on the new card and replace everything with the file below (keep the <code>api: encryption: key:</code> line it made for you).</li>'
            f'<li>The first time, plug the board into your <strong>computer</strong> by USB, choose <strong>Install → Manual download → Factory format</strong>, then open {ESPHOME_WEB} in Chrome or Edge, click <strong>Connect</strong> and install the file. After that, updates go over Wi-Fi with <strong>Install → Wirelessly</strong>.</li>'
            '<li>Home Assistant pops up <strong>New device discovered</strong> in <strong>Settings → Devices &amp; services</strong>: click <strong>Configure</strong>.</li></ol>')

# ---------------------------------------------------------------- ha-setup
BUILDS.append(dict(
id='ha-setup', title='Set up Home Assistant', meta='🏠 Home automation · Step 6',
lede='Home Assistant is the free, private hub that every home build in this roadmap reports to. Play with the live demo first, then install it on a Raspberry Pi 5 (or a Home Assistant Green), add your first devices, make an automation, and set up backups so you never lose it.',
does=['Runs your smart home on a box in your house: no cloud needed, nothing leaves home unless you choose.', 'Finds most Wi-Fi devices you already own (TVs, smart plugs, printers, speakers).', 'Runs automations: "when the sun sets, turn the lamp on".', 'Is where your ESPHome sensors, Zigbee devices and props will show up.'],
howto_note='Time: an evening online, a weekend with the hardware. Cost: £70–120 (or free on an old PC).',
sim=dict(kind='steps', steps=[
 ('Explore the live demo', f'<p>Open {HA_DEMO} on your phone or computer. It\'s a real Home Assistant with pretend devices.</p><ol><li>Look at the <strong>Overview</strong> dashboard: each box is a <strong>card</strong> showing an <strong>entity</strong> (one thing a device can do or measure).</li><li>Toggle a light and watch its icon change.</li><li>Open <strong>History</strong> and <strong>Logbook</strong> in the left menu.</li></ol><p class="check">✅ You can explain the difference between a <strong>device</strong> (a smart plug) and its <strong>entities</strong> (the switch, its power reading, its energy total).</p><p class="why">🤔 Everything in Home Assistant is an entity with an ID like <code>light.kitchen</code> or <code>sensor.living_room_temperature</code>. Automations, dashboards and your own code all talk about entities by these IDs.</p>'),
 ('Plan your first automations on paper', '<p>Write three "when … if … then …" sentences for your home, for example:</p>' + ul(['<strong>When</strong> the sun sets, <strong>if</strong> someone is home, <strong>then</strong> turn the lounge lamp on.', '<strong>When</strong> the front door opens, <strong>if</strong> it\'s after 11 pm, <strong>then</strong> send my phone a notification.', '<strong>When</strong> the bathroom humidity goes over 70 %, <strong>then</strong> turn the fan on for 15 minutes.']) + '<p class="check">✅ Each sentence has a <strong>trigger</strong> (when), optional <strong>conditions</strong> (if) and <strong>actions</strong> (then). That\'s exactly how Home Assistant\'s automation editor is laid out.</p>'),
 ('Choose your hardware', table(['Option', 'Cost', 'Good because'], [['Home Assistant Green', '£100', 'Plug in and go, nothing to install, silent. Best if you just want it to work.'], ['Raspberry Pi 5 (4 GB) + official PSU + case + NVMe SSD (or a good 32 GB+ A2 SD card)', '£90–120', 'You learn more, and it doubles as a project computer. The SSD makes it far more reliable than an SD card.'], ['An old laptop or mini PC', 'free–£60', 'Fast and has a built-in battery backup (laptop). Install Home Assistant OS from the "Generic x86-64" image.']]) + '<p class="check">✅ You\'ve picked one and ordered it, plus an Ethernet cable: wired is much more reliable than Wi-Fi for the hub.</p>'),
]),
partA='💻 Part A: Try it online and plan (free)',
parts=[('🍓 Raspberry Pi 5 (4 GB), PSU and case, or a Home Assistant Green', 'A small computer that runs Home Assistant OS all day for a few watts.', 'The hub that everything else talks to.', '1', '£70–120'),
 ('💾 NVMe SSD + M.2 HAT, or a 32 GB A2 microSD card', '', 'Home Assistant writes to its disk a lot; SD cards wear out, SSDs don\'t.', '1', '£10–30'),
 ('🔌 Ethernet cable', '', 'Plug the hub straight into your router.', '1', '£3')],
real=[('Install Home Assistant OS', ol(['Install <strong>Raspberry Pi Imager</strong> on your computer.', 'Choose <strong>Raspberry Pi 5</strong> → <strong>Other specific-purpose OS → Home assistants and home automation → Home Assistant</strong> → your SD card or SSD (in a USB adapter).', 'Write it, put it in the Pi, plug in Ethernet, then power.', 'Wait 5–20 minutes, then on a computer on the same network open <code>http://homeassistant.local:8123</code> (or <code>http://&lt;its IP&gt;:8123</code>; find the IP in your router\'s device list).']) + '<p class="check">✅ The "Preparing Home Assistant" page, then the onboarding screen. (Home Assistant Green: just plug in Ethernet and power, then open the same address.)</p>'),
 ('Onboarding', ol(['Create your owner account (a strong password: this account controls your home).', 'Set your home location on the map: it\'s used for sunrise and sunset and the weather.', 'Choose units (metric, °C) and currency (GBP).', 'It shows <strong>devices found on your network</strong>: add the ones you recognise.']) + '<p class="check">✅ You\'re on your own Overview dashboard with the weather and anything it found.</p>'),
 ('Install the phone app', '<p>Install <strong>Home Assistant</strong> (the Companion app) from the app store, sign in at the same address. Allow notifications and location.</p><p class="check">✅ Your phone appears as a device (<strong>Settings → Devices &amp; services → Mobile App</strong>) with entities like battery level, and <code>notify.mobile_app_&lt;your_phone&gt;</code> exists (check in <strong>Developer tools → Actions</strong>).</p>'),
 ('Your first automation', '<p><strong>Settings → Automations &amp; scenes → Create automation → Create new</strong>. Build sentence one from your list:</p>' + table(['Part', 'Choose'], [['Trigger', 'Sun → Sunset (offset −00:15:00 for 15 minutes before)'], ['Condition', 'Zone → your phone\'s person is in Home'], ['Action', 'Notifications → Send a notification via mobile_app_… → message "Sunset: lights on!" (or Light → Turn on, if you have one)']]) + '<p>Save it, then click <strong>⋮ → Run actions</strong> to test without waiting for sunset.</p><p class="check">✅ The notification arrives on your phone. Click <strong>⋮ → Edit in YAML</strong> to see the same automation as text: that\'s what the editor writes for you.</p>'),
 ('Back it up', '<p><strong>Settings → System → Backups</strong>: set up automatic backups (daily, keep 7) and add a second location, such as Google Drive (the Google Drive integration) or a network folder. Save the <strong>encryption key</strong> it shows somewhere safe (a password manager).</p><p class="check">✅ One backup listed, and you know where the key is. If the SD card dies, you install again and restore in 10 minutes.</p>'),
 ('Keep it tidy', '<p><strong>Settings → Areas, labels &amp; zones</strong>: make an area for each room and put devices in them. Give entities clear names. Update Home Assistant from <strong>Settings → Updates</strong> about once a month, after a backup.</p><p class="check">✅ The dashboard groups things by room. Clear names now save hours later when you have 200 entities.</p>')],
partB='🔧 Part B: Install it at home',
build=[('Give it a proper home', '<p>Put the hub next to your router on a shelf with air round it. If you have one, a small UPS (or a USB power bank with pass-through) keeps it running through power cuts and protects the disk.</p><p class="check">✅ It\'s been running a week without you touching it, and the History page shows unbroken lines.</p>')],
safety=['Don\'t open port 8123 on your router to reach it from outside. Use <strong>Home Assistant Cloud (Nabu Casa)</strong>, Tailscale or a VPN instead.', 'Turn on two-factor authentication for your account (your profile → Security).', 'Keep the backup encryption key safe: without it a backup can\'t be restored.'],
partC='🛠️ Part C: Make it permanent',
more=['Add your <strong>ESPHome room sensors</strong> (the next home step).', 'Add a <strong>Zigbee</strong> dongle for cheap, battery-friendly sensors.', 'Make a <strong>wall dashboard</strong> on an old tablet in kiosk mode.', 'Install the <strong>File editor</strong> or <strong>Studio Code Server</strong> add-on to edit YAML in the browser.', 'Connect your <strong>gesture ring</strong>, <strong>spell gloves</strong> and props to it with webhooks.'],
challenges=['Make an automation that notices if the house has been empty for a day and the heating is still on.', 'Make a dashboard that shows only what\'s on or open right now.'],
))

# ---------------------------------------------------------------- esphome-sensors
BUILDS.append(dict(
id='esphome-sensors', no_upload=True, title='ESPHome room sensors', meta='🏠 Home automation · Step 9',
lede='Build a room sensor that knows the temperature, the humidity and whether anyone is in the room, even sitting perfectly still, and shows it all in Home Assistant. Try the logic in Wokwi first, then flash the real ESP32-C6 with ESPHome: a YAML file instead of code.',
does=['Measures temperature and humidity accurately (SHT40, ±0.2 °C).', 'Detects people with mmWave radar, including someone still at a desk or asleep (a PIR can\'t).', 'Shows everything in Home Assistant, ready for automations like "lights off when the room is empty".', 'Updates over Wi-Fi: no USB after the first install.'],
howto_note='Time: an evening online, a weekend with parts. Cost: £10–20 per room.',
sim=dict(board='xiao', libs=['DHT sensor library'], code='esphome-sensors.ino',
 parts=[('dht', 'wokwi-dht22', {}, 'DHT22 (stands in for the SHT40)'), ('pir', 'wokwi-pir-motion-sensor', {}, 'PIR (stands in for the LD2410 radar)'), ('led', 'wokwi-led', {'color': 'yellow'}, 'Occupied LED'), ('r1', 'wokwi-resistor', {'value': '220'}, '220 Ω resistor')],
 wires=[('dht:VCC', 'xiao:3V3', 'red'), ('dht:GND', 'xiao:GND', 'black'), ('dht:SDA', 'xiao:D0', 'green'), ('pir:VCC', 'xiao:3V3', 'red'), ('pir:GND', 'xiao:GND', 'black'), ('pir:OUT', 'xiao:D1', 'orange'), ('xiao:D2', 'r1:1', 'yellow'), ('r1:2', 'led:A', 'yellow'), ('led:C', 'xiao:GND', 'black')],
 see='The XIAO, a DHT22 temperature sensor, a PIR motion sensor and a yellow LED.',
 tests=[('Read the room', '<p>Press ▶. Click the DHT22 and move its sliders.</p><p class="check">✅ Every 5 seconds the Serial Monitor prints the temperature and humidity you set.</p>'),
  ('Walk in and leave', '<p>Click the PIR and press <strong>Simulate motion</strong>. Wait 10 seconds without touching it.</p><p class="check">✅ "Occupancy: ON" and the LED lights straight away; 10 seconds after the last motion, "Occupancy: OFF". Press it again during the 10 seconds and the timer restarts.</p>')]),
why=[('Occupied isn\'t the same as moving', 'if (digitalRead(PRESENCE)) lastSeen = millis();\nbool nowOccupied = millis() - lastSeen < HOLD_MS;', 'A motion sensor only says "something moved just now". A room is occupied until nothing has been seen for a while. Remembering the <em>last</em> time we saw someone and holding for a few minutes stops the lights going off while you read. The LD2410 radar also sees breathing, so it rarely needs a long hold.'),
 ('Only report changes', 'if (nowOccupied != occupied) { occupied = nowOccupied; ... }', 'Sending "still occupied" every 50 ms would flood Home Assistant. ESPHome works the same way: a binary sensor only sends when it changes.'),
 ('Readings every few seconds, not constantly', 'if (millis() - last > 5000)', 'Temperature changes slowly; reading it more often just adds noise and Wi-Fi traffic. In ESPHome this is <code>update_interval: 30s</code>.'),
 ('YAML instead of code', 'sensor:\n  - platform: sht4x\n    temperature:\n      name: Temperature', 'ESPHome turns this description into C++ and compiles it for you. Each <code>platform</code> is a ready-made driver. You say which pins and what to call it; it writes the reading, the filtering and the Home Assistant link.'),
 ('Calibrating with a filter', 'filters:\n  - offset: -0.4', 'Sensors near a warm board read a little high. Compare with a trusted thermometer after an hour, then add the difference here. Filters run on the board before the value is sent.'),
 ('Tuning the radar from Home Assistant', 'number:\n  - platform: ld2410\n    timeout: ...', 'These appear as sliders in Home Assistant, so you can change how far the radar looks and how long it holds without reflashing.')],
predict='set <code>HOLD_MS</code> to <code>2000</code>. What will happen if you sit still reading? (With a PIR: the room goes "empty" every few seconds. This is exactly why radar is better.)',
parts=[('🧠 ESP32-C6 Super Mini', 'Your board: Wi-Fi 6, Bluetooth and Thread/Zigbee radio, USB-C.', 'ESPHome supports it with the ESP-IDF framework.', '1', 'you have one'),
 ('🌡️ SHT40 breakout (I²C, address 0x44)', 'Accurate temperature and humidity.', 'Much more accurate than a DHT22 or a BME280\'s humidity.', '1', '£4–6'),
 ('📡 HLK-LD2410C mmWave radar', '24 GHz radar that senses movement <em>and</em> stillness (breathing) up to about 5 m. Serial output at 256000 baud, plus a simple OUT pin.', 'Presence that doesn\'t switch off when you sit still.', '1', '£4–6'),
 ('🔌 USB-C power supply (5 V 1 A) and cable', '', '', '1', '£4'),
 ('📦 Small vented case', 'Holes or a slot near the SHT40 so it measures the room, not the board.', '', '1', '£2 (or 3D-print)')],
real=[('Wire the real sensor', table(['From', 'To', 'Why'], [['SHT40 VIN', 'C6 <strong>3V3</strong>', 'power'], ['SHT40 GND', 'C6 <strong>GND</strong>', ''], ['SHT40 SDA', 'C6 <strong>GPIO6</strong>', 'I²C data'], ['SHT40 SCL', 'C6 <strong>GPIO7</strong>', 'I²C clock'], ['LD2410 VCC', 'C6 <strong>5V</strong>', 'the radar wants 5 V'], ['LD2410 GND', 'C6 <strong>GND</strong>', ''], ['LD2410 TX', 'C6 <strong>GPIO17</strong>', 'radar talks → board listens'], ['LD2410 RX', 'C6 <strong>GPIO16</strong>', 'board talks → radar listens']]) + '<p class="hint">💡 TX always goes to RX: one side talks, the other listens. The LD2410\'s serial pins are 3.3 V, so they\'re safe on the C6 even though it\'s powered from 5 V.</p>'),
 ('Flash it with ESPHome', esphome_flash('living-room-sensor') + codebox('⌨️ living-room-sensor.yaml', src('esphome-sensors.yaml')) + '<p class="check">✅ The device page shows Temperature, Humidity, Occupancy, Motion and Still presence, all updating. Sit still at your desk: Occupancy stays ON.</p>'),
 ('Calibrate and tune', '<p>Put a trusted thermometer next to the sensor for an hour and change the <code>offset</code> to the difference. In Home Assistant, set the radar\'s <strong>Max still distance gate</strong> so it doesn\'t see through the wall into the next room (each gate is 0.75 m).</p><p class="check">✅ Within 0.5 °C of the thermometer, and empty-room detection that stays OFF when you\'re next door.</p>'),
 ('Make it do something', '<p>Create an automation: <strong>Trigger:</strong> Occupancy turns off for 5 minutes → <strong>Action:</strong> turn the room\'s lights off. And another: humidity above 70 % → notify you or turn a fan on.</p><p class="check">✅ Leave the room and the lights go off by themselves.</p>')],
build=[('Box it up', '<p>Mount the SHT40 at one end of the case, behind vents, as far from the C6 as the wires allow (the board warms up). Point the radar\'s flat face into the room. Mount it about 1.5 m high, not above a radiator or in direct sun.</p><p class="check">✅ The temperature agrees with your thermometer even after a day: if it reads high, the sensor is too close to the board.</p>')],
safety=['USB-powered and low voltage: nothing here touches mains.', 'Radar sees through thin walls and doors: tune it so it doesn\'t "watch" a neighbour\'s room.'],
more=['Add a <strong>BH1750 light sensor</strong> so lights only come on when it\'s actually dark.', 'Add a <strong>CO₂ sensor</strong> (SCD40) and get told to open a window.', 'Use the C6\'s Thread radio as a <strong>Matter</strong> device instead of Wi-Fi.', 'Design your own sensor board in KiCad (the custom Home Assistant PCB step).'],
challenges=['Count how many minutes a day each room is occupied and show it as a chart.', 'Make the hallway light come on dimmer between midnight and 6 am.'],
))

# ---------------------------------------------------------------- zigbee
BUILDS.append(dict(
id='zigbee', title='Zigbee network & smart switches', meta='🏠 Home automation · Step 12',
lede='Zigbee devices are small, cheap and run for a year or more on a coin cell, because they don\'t use Wi-Fi. Add a Zigbee coordinator to Home Assistant, pair door and motion sensors and smart plugs, build a strong mesh, and bind a switch straight to a light so it works even if the hub is off.',
does=['A Zigbee mesh for your whole home, run by Home Assistant (no brand\'s hub or app needed).', 'Battery sensors on doors, windows and rooms that last a year or more.', 'Smart plugs that also measure power and strengthen the mesh.', 'A wall switch that works even if Home Assistant is down.'],
howto_note='Time: a weekend. Cost: £40–80.',
sim=dict(kind='steps', steps=[
 ('Understand the mesh', '<p>Zigbee devices come in three kinds. Draw your home\'s floor plan and mark where each would go:</p>' + table(['Kind', 'Examples', 'What it does'], [['Coordinator', 'the USB dongle on your hub', 'Starts and runs the network. Only one.'], ['Router', 'anything on mains power: smart plugs, bulbs, wired switches', 'Passes messages on for others, making the network reach further.'], ['End device', 'battery sensors, buttons', 'Sleeps most of the time to save battery; talks through its nearest router.']]) + '<p class="check">✅ Your plan has a router (a smart plug) roughly every 5–8 m, and no battery sensor further than that from a router or the coordinator.</p><p class="why">🤔 <strong>Why a mesh?</strong> Each message can hop from router to router, so a sensor in the garage reaches the hub through the plug in the kitchen. More mains devices = a stronger network.</p>'),
 ('Avoid Wi-Fi clashes', '<p>Zigbee and Wi-Fi share the 2.4 GHz band. Look up the chart "Zigbee and Wi-Fi channel overlap". Check which Wi-Fi channel your router uses (its admin page, or a Wi-Fi analyser app).</p><p class="check">✅ You\'ve chosen a Zigbee channel that avoids your Wi-Fi: Wi-Fi 1 → Zigbee 20 or 25; Wi-Fi 6 → Zigbee 11 or 25; Wi-Fi 11 → Zigbee 11 or 15. (Zigbee channel 15, 20 or 25 is usually safest.)</p>'),
 ('Pick devices that work', '<p>Before you buy, look up each device on <strong>zigbee.blakadder.com</strong> (the Zigbee device compatibility list) and check it works with <strong>ZHA</strong> (Home Assistant\'s built-in Zigbee).</p><p class="check">✅ A shopping list of 1 coordinator, 2 smart plugs (with power monitoring), 1 door sensor, 1 motion sensor and 1 wireless button, all listed as working with ZHA.</p>')]),
partA='💻 Part A: Plan it (free)',
parts=[('📶 Zigbee coordinator: SONOFF ZBDongle-E or -P, or an SLZB-06 (network)', 'A Zigbee radio for your hub.', 'It is the network\'s "coordinator". The SLZB-06 plugs into Ethernet so you can put it in the middle of the house.', '1', '£20–40'),
 ('🔌 USB extension cable (1 m)', '', 'USB 3 ports and the Pi itself make radio noise that ruins Zigbee range. A short extension moves the dongle away.', '1', '£3'),
 ('🔌 2× Zigbee smart plugs with power monitoring', 'Plugs you switch from Home Assistant; they also act as routers.', 'Buy UK-plug, CE/UKCA-marked ones from a known brand.', '2', '£10–15 each'),
 ('🚪 Door/window sensor, 🏃 motion sensor, 🔘 wireless button', 'Battery end devices (coin cell or AAA).', '', '1 each', '£8–15 each')],
real=[('Add the coordinator', ol(['Plug the dongle into the <strong>extension cable</strong>, and that into a <strong>USB 2</strong> port on the hub (black, not blue). Keep it 50 cm from the Pi, SSD and router.', 'Home Assistant shows <strong>New device discovered: Zigbee</strong> in <strong>Settings → Devices &amp; services</strong>. Click <strong>Add</strong> (ZHA).', 'Choose <strong>Create a network</strong>, then in its settings set the channel you chose.']) + '<p class="check">✅ <strong>ZHA</strong> is listed with 1 device: the coordinator.</p>'),
 ('Pair the routers first', '<p>Plug in the smart plugs where your plan says. In ZHA click <strong>Add device</strong>, then put each plug into pairing mode (usually hold its button 5–10 s until it flashes).</p><p class="check">✅ Both plugs appear with a switch, power (W) and energy (kWh) entities. Plug a lamp in and switch it from your phone.</p><p class="why">🤔 Routers first, because battery devices join through the nearest router. Pairing a far sensor before the routers exist gives it a weak path it may keep.</p>'),
 ('Pair the battery devices where they\'ll live', '<p>Take each sensor to its real spot, then pair it (pull the battery tab or press its pin-hole button). Name them clearly: "Front door", "Hall motion".</p><p class="check">✅ Open and close the door: the sensor flips in under a second. Each device\'s page shows its <strong>LQI</strong> (link quality, higher is better: above 100 is good).</p>'),
 ('See the network map', '<p><strong>ZHA → Configure → Visualisation</strong>. It draws the mesh: the coordinator, routers and which sensors talk through which.</p><p class="check">✅ Every sensor connects through a router or the coordinator with a green or yellow line. A red line? Move a plug closer, or add one.</p>'),
 ('Bind a button straight to a plug', '<p>On the wireless button\'s device page, click <strong>⋮ → Manage Zigbee device → Bindings</strong>, choose the smart plug and its <strong>OnOff</strong> cluster, and click <strong>Bind</strong>.</p><p class="check">✅ The button switches the plug even when you unplug the Home Assistant hub. That\'s the most reliable kind of switch: it doesn\'t depend on any computer.</p>'),
 ('Automations with Zigbee', '<p>Make two automations:</p>' + ul(['<strong>Hall motion</strong> detected → hall lamp plug on; no motion for 2 minutes → off.', '<strong>Front door</strong> opened while everyone is away → notify your phone.']) + '<p class="check">✅ Both work. Then try a <strong>blueprint</strong>: Settings → Automations → Blueprints has ready-made ones for buttons ("ZHA remote").</p>')],
partB='🔧 Part B: Build the network',
build=[('Make it robust', '<p>Back up the Zigbee network (<strong>ZHA → Configure → Download backup</strong>): if the dongle dies, you can restore the network onto a new one without re-pairing. Note where each device is and when its battery was changed.</p><p class="check">✅ The backup file is saved with your Home Assistant backups.</p>')],
safety=['Only use smart plugs that are certified for the UK (CE/UKCA marked, from a known brand) and within their rated current: no heaters on small plugs.', 'Never open a smart plug or switch that connects to mains. Wired-in smart switches must be fitted by a qualified electrician (Part P in England and Wales).', 'Coin cells are dangerous if swallowed: keep spares away from children and pets.'],
partC='🛠️ Part C: Look after it',
more=['Build your own Zigbee sensor on the <strong>ESP32-C6</strong> (it has a Zigbee radio) with Espressif\'s Zigbee examples.', 'Try <strong>Zigbee2MQTT</strong> instead of ZHA: more devices supported and more settings.', 'Add <strong>Matter over Thread</strong> devices with the C6 or a Thread border router.', 'Use plug power readings to tell you when the washing machine has finished.'],
challenges=['Find the weakest link in your mesh and fix it without buying anything new.', 'Make a "goodnight" button that switches off every plug except the fridge\'s.'],
))

# ---------------------------------------------------------------- energy-monitor
BUILDS.append(dict(
id='energy-monitor', no_upload=True, title='Whole-home energy monitor', meta='🏠 Home automation · Step 18',
lede='Clip a current sensor round the cable from your electricity meter (without opening anything) and see your whole home\'s power use live in Home Assistant\'s Energy dashboard. Learn the maths online first, then build the real thing with ESPHome.',
does=['Shows how many watts your home is using right now, updated every 10 seconds.', 'Adds it up into kWh per hour, day and month, with cost, in the Energy dashboard.', 'Lets you spot the kettle, the oven and what\'s left on overnight.'],
howto_note='Time: an evening online, 2 weekends with parts. Cost: £40–70.',
sim=dict(board='xiao', libs=[], code='energy-monitor.ino',
 parts=[('knob', 'wokwi-potentiometer', {}, 'Knob (how much is switched on)')],
 wires=[('knob:SIG', 'xiao:D1', 'orange'), ('knob:VCC', 'xiao:3V3', 'red'), ('knob:GND', 'xiao:GND', 'black')],
 names={'knob': 'Knob (online only)'},
 see='The XIAO and one knob: the knob is how many appliances are switched on.',
 tests=[('Switch things on', '<p>Press ▶. Turn the knob slowly from zero to full.</p><p class="check">✅ About 2,000 samples each reading. 0 A with the knob at zero; at about half, around 10 A and 2,200 W (a kettle); at full, 20 A and 4,400 W. The kWh total climbs faster when more is on.</p>')]),
why=[('Mains is a wave, not a steady value', 'peakV * sin(2 * PI * 50 * t)', 'UK mains goes up and down 50 times a second, so the current does too. The clamp\'s output is a small copy of that wave. At any instant it could be anything from −peak to +peak, so one reading tells you nothing.'),
 ('RMS: the "useful" size of a wave', 'sumSq += v * v; ... rmsV = sqrt(sumSq / n);', 'Square every sample (so negatives count too), average, square-root: the Root Mean Square. A 10 A RMS current heats a kettle exactly as much as 10 A of steady DC would. That\'s why mains is quoted as 230 V RMS.'),
 ('Sample whole cycles', 'while (micros() - start < 200000)', '200 ms is exactly 10 cycles at 50 Hz. If you stopped half-way through a cycle, the average would be slightly off. ESPHome\'s <code>sample_duration: 200ms</code> does the same.'),
 ('From clamp volts to amps', 'const float AMPS_PER_VOLT = 30.0;', 'The SCT-013-030 has a resistor built in that turns 30 A in the cable into 1 V out. So amps = volts × 30. A different clamp has a different number, and calibration fixes any error.'),
 ('Watts and kWh', 'watts = amps * VOLTS * 0.95;\nkWh += watts * seconds / 3600 / 1000;', 'Power = voltage × current × power factor (how in step they are; about 0.95 in a home). Energy is power added up over time: 1 kW for 1 hour = 1 kWh, the "unit" on your bill. We assume 230 V; measuring the voltage too (a 9 V AC transformer) makes it more accurate.'),
 ('The real version: centred on 1.65 V', 'return analogReadMilliVolts(CLAMP) / 1000.0 - 1.65;', 'The clamp\'s wave goes negative, but the ESP32 can only read 0–3.3 V. Two equal resistors hold the clamp\'s other end at 1.65 V (the mid-point), so the wave swings round 1.65 V instead of 0. Subtracting 1.65 brings it back.')],
predict='the knob is at 5 A. What does the kettle-and-oven total cost per hour at 25p per kWh? (5 A × 230 V × 0.95 ≈ 1.1 kW → about 27p an hour.)',
parts=[('🧠 ESP32 board (XIAO ESP32-S3 or C6)', '', '', '1', 'you have one'),
 ('🧲 SCT-013-030 split-core current clamp (30 A, voltage output)', 'A transformer that opens and clips round a cable. The current in the cable makes a small voltage in the clamp: no electrical contact.', 'Measures your home\'s current safely from outside the insulation. Get the <strong>voltage-output</strong> version (it has the burden resistor built in). For more than 30 A use the SCT-013-100 with your own 22 Ω burden.', '1', '£8–12'),
 ('🎧 3.5 mm audio socket (breakout)', 'The clamp ends in a 3.5 mm jack.', '', '1', '£1'),
 ('〰️ 2× 10 kΩ resistors and a 10 µF capacitor', 'Make the 1.65 V mid-point.', '', '1 set', '50p'),
 ('📦 Small case and a USB power supply', 'Mounted next to (not inside) your consumer unit.', '', '1', '£6'),
 ('🧰 Or: a ready-made ESPHome energy kit (e.g. an ATM90E32-based board)', 'Measures voltage too and handles several clamps, with proper accuracy.', 'If you want solar, circuits or more accuracy later.', 'optional', '£40–70')],
real=[('Read the safety step first', '<p class="warn">⚠️ The clamp goes <strong>around</strong> the insulated cable (the "meter tail") between your meter and your consumer unit. You never open the meter, the consumer unit or any cover, never touch bare metal, and never disconnect anything. If the tails aren\'t easy to reach outside the boxes, or the insulation looks damaged, stop and ask an electrician to fit the clamp.</p><p class="check">✅ You can see two thick cables (brown = live, blue = neutral) between the meter and the consumer unit, with room to clip something round one of them.</p>'),
 ('Build the interface', table(['From', 'To', 'Why'], [['3V3', '10 kΩ → MID → 10 kΩ → GND', 'makes 1.65 V, half of 3.3 V'], ['MID', '10 µF capacitor → GND', 'keeps the mid-point steady'], ['Jack sleeve (clamp wire 1)', 'MID', 'the clamp\'s wave now swings round 1.65 V'], ['Jack tip (clamp wire 2)', 'XIAO <strong>D0</strong> (GPIO1)', 'the signal to measure']]) + '<p class="check">✅ With the clamp unplugged, a multimeter reads about 1.65 V between D0 and GND.</p>'),
 ('Flash ESPHome', esphome_flash('energy-monitor') + codebox('⌨️ energy-monitor.yaml', src('energy-monitor.yaml'))),
 ('Fit the clamp and calibrate', '<p>Open the clamp, put it round the <strong>brown (live) tail only</strong> (round both cancels out to zero), and click it shut. Switch off everything you can, note the reading, then switch on a kettle (its wattage is on the base: 3 kW ÷ 230 V ≈ 13 A). Put the raw volts and the known amps into <code>calibrate_linear</code> and reinstall.</p><p class="check">✅ About 3,000 W more when the kettle is on, matching your smart meter\'s display within 5–10 %.</p>'),
 ('Add it to the Energy dashboard', '<p><strong>Settings → Dashboards → Energy</strong> → <strong>Add consumption</strong> → choose <strong>Energy today</strong>. Add your tariff price per kWh.</p><p class="check">✅ After an hour, the Energy dashboard shows a bar of kWh used and what it cost.</p>')],
build=[('Mount it neatly', '<p>Put the ESP32 in a small case next to the meter cupboard, powered by a USB supply from a nearby socket. Run the clamp\'s lead tidily; don\'t trap it in the consumer unit\'s cover.</p><p class="check">✅ A week of unbroken data. Find your <strong>base load</strong>: the lowest reading at 4 am is what\'s always on.</p>')],
safety=['Never open the electricity meter, the consumer unit or any cover. The clamp goes round the outside of insulated cables only.', 'If you can\'t reach a tail safely without moving anything, ask an electrician.', 'Use the voltage-output clamp, or always connect a burden resistor before clipping a current-output clamp round a cable: an unloaded current clamp can make dangerous voltages.', 'Everything you build here runs from 5 V USB.'],
more=['Add a clamp on the <strong>solar</strong> inverter cable and see export too.', 'Add a <strong>9 V AC transformer</strong> to measure real voltage and power factor.', 'Make a little <strong>"now using" light</strong>: green under 500 W, amber, red over 3 kW.', 'Get a notification when the washing machine finishes (power drops below 5 W for 2 minutes).'],
challenges=['Work out which appliance uses the most energy in a week, from the data alone.', 'Make an automation that tells you when it\'s cheapest to run the dishwasher on your tariff.'],
))

# ---------------------------------------------------------------- radar-screen
BUILDS.append(dict(
id='radar-screen', title='Room radar screen', meta='🏠 Home automation · side quest after Step 9',
lede='A small round screen that shows where people are in the room, like a radar sweep from a film. The HLK-LD2450 radar tracks up to three people with their position in millimetres. Prototype the screen in Wokwi with made-up people walking about, then plug in the real radar.',
does=['Shows up to three people as coloured dots on a radar fan, 6 m deep.', 'Bigger dot when someone is moving.', 'Counts the people in the room at the top.', 'Prints each person\'s position to the Serial Monitor (ready to send to Home Assistant).'],
howto_note='Time: an evening online, 2–3 weekends with parts. Cost: £20–30.',
sim=dict(board='xiao', libs=['Adafruit GFX Library', 'Adafruit ILI9341'], code='radar-screen.ino',
 parts=[('tft', 'wokwi-ili9341', {}, 'Screen (ILI9341, stands in for the round GC9A01)')],
 wires=[('tft:VCC', 'xiao:3V3', 'red'), ('tft:GND', 'xiao:GND', 'black'), ('tft:CS', 'xiao:D3', 'orange'), ('tft:D/C', 'xiao:D2', 'purple'), ('tft:RST', 'xiao:D1', 'gray'), ('tft:MOSI', 'xiao:D10', 'green'), ('tft:SCK', 'xiao:D8', 'yellow'), ('tft:LED', 'xiao:3V3', 'red')],
 see='The XIAO and a colour screen.',
 tests=[('Watch the room', '<p>Press ▶ (the screen takes a second to start).</p><p class="check">✅ Green rings every metre and the two edges of the radar\'s view. A red dot walks in a loop, a yellow dot sits still on the left, and a cyan dot wanders in and out. The top says how many people there are.</p>')]),
why=[('Reading the radar\'s frames', 'AA FF 03 00 | target 1 | target 2 | target 3 | 55 CC', 'The LD2450 sends 30 bytes about 10 times a second. The code waits for the 4 start bytes, collects 30, then checks the 2 end bytes. If they\'re wrong, a byte was lost: throw it away and wait for the next. This "header, data, footer" pattern is how most sensors that talk over serial work.'),
 ('A strange sign bit', 'int v = raw & 0x7FFF;\nreturn (raw & 0x8000) ? v : -v;', 'Each number is 2 bytes, low byte first. The top bit is the sign, but the LD2450 uses 1 for positive (most things use 1 for negative). The datasheet is the only way to know this: always read it.'),
 ('From millimetres to pixels', 'px = CX + t.x * SCALE;\npy = CY - t.y * SCALE;', 'The radar is at the bottom middle of the screen. x is left/right of the radar, y is straight out in front. SCALE squeezes 6000 mm into the screen\'s height. y is <em>subtracted</em> because screen pixels count downwards.'),
 ('Rub out, then redraw', 'tft.fillCircle(old..., BLACK);\ndrawGrid();\ntft.fillCircle(new..., colour);', 'Clearing the whole screen every frame makes it flicker. Instead, paint over each old dot in black, repair the grid lines, then draw the new dots. Only a few pixels change each frame.'),
 ('Pretend people', 'now[0] = { int(1500 * sin(t * 0.5)), int(2500 + 800 * cos(t * 0.5)), ... }', 'Sine and cosine of the same time make a circle (here an oval). The third person only exists for 12 seconds in every 20, to test what happens when someone leaves.')],
predict='make the screen show 3 m instead of 6 m. Which one number do you change? (<code>RANGE_MM</code> to 3000: SCALE doubles and everything looks twice as far apart.)',
parts=[('🧠 ESP32-C6 Super Mini or XIAO ESP32-S3', '', '', '1', 'you have one'),
 ('📡 HLK-LD2450 24 GHz radar', 'Tracks up to 3 people\'s x/y position and speed, 6 m range, 120° wide. Serial at 256000 baud, 5 V power.', '', '1', '£10–15'),
 ('🟢 1.28" GC9A01 round TFT (240 × 240, SPI)', 'A small round colour screen: perfect for a radar.', '', '1', '£5–8'),
 ('📦 Printed round case and a stand, USB-C supply', '', '', '1', '£3')],
upload_check='Set <code>ONLINE_PROTOTYPE</code> to 0 and install <strong>Adafruit GC9A01A</strong>. The round screen shows the grid; the Serial Monitor prints real positions when you walk in front of the radar.',
wire_note='<p class="hint">💡 The round GC9A01 uses the same wires (it has no MISO or LED pin; its BL/backlight pin goes to 3V3). Then add the radar: LD2450 <strong>5V</strong> → XIAO 5V, <strong>GND</strong> → GND, <strong>TX</strong> → <strong>D7</strong>, <strong>RX</strong> → <strong>D6</strong>.</p>',
real=[('Check it\'s really tracking you', '<p>Stand 2 m straight in front, then step left and right.</p><p class="check">✅ Your dot is near the middle, 2 m up the screen, and moves the right way. Wrong way round? The radar is upside down: either flip it or swap the sign of <code>x</code> in <code>toScreen</code>.</p>')],
build=[('Make the case', '<p>Print a round bezel for the screen (36 mm round window) on a stand, with the radar mounted flat on the front, its antenna (the side with the gold patches) facing the room. Mount it at about chest height, tilted very slightly down.</p><p class="check">✅ It tracks people anywhere in the room, and doesn\'t see you through the wall behind it (the LD2450 is aimed forward only).</p>')],
safety=['Low voltage and USB-powered.', 'A radar that tracks people is personal data: tell people in your home what it does and where it is, and don\'t point it at neighbours.'],
more=['Send positions to <strong>Home Assistant</strong> with ESPHome\'s <code>ld2450</code> component and draw zones: "sofa", "desk", "door".', 'Turn on the desk lamp only when someone is in the desk zone.', 'Draw <strong>trails</strong> that fade, showing the paths people walk.', 'Use it for the <strong>motion tracker</strong> prop or the <strong>robot skull</strong> that watches you.'],
challenges=['Add a sweeping line that rotates round the screen, and only "light up" each dot when the sweep passes it.', 'Detect when someone enters through the door and count people in and out.'],
))

# ---------------------------------------------------------------- gesture-home
BUILDS.append(dict(
id='gesture-home', title='Gesture-controlled home', meta='🏠 Home automation · side quest after Step 19',
lede='Wear a small motion sensor as a ring or wristband, flick your hand left, right, up or down, and Home Assistant switches lights, skips music or opens the blinds. Get the gesture detection right in Wokwi, then connect it to your home with a webhook.',
does=['Recognises four gestures: flick left, right, up and down.', 'Sends each one to Home Assistant, where you choose what it does.', 'Ignores normal arm movement and the "bounce back" after a flick.'],
howto_note='Time: an evening online, 2–3 weekends with parts. Cost: £15–30.',
sim=dict(board='xiao', libs=['Adafruit MPU6050'], code='gesture-home.ino',
 parts=[('imu', 'wokwi-mpu6050', {}, 'MPU6050 motion sensor'), ('led', 'wokwi-led', {'color': 'green'}, 'Gesture LED'), ('r1', 'wokwi-resistor', {'value': '220'}, '220 Ω resistor')],
 wires=[('imu:VCC', 'xiao:3V3', 'red'), ('imu:GND', 'xiao:GND', 'black'), ('imu:SDA', 'xiao:D4', 'blue'), ('imu:SCL', 'xiao:D5', 'yellow'), ('xiao:D2', 'r1:1', 'green'), ('r1:2', 'led:A', 'green'), ('led:C', 'xiao:GND', 'black')],
 see='The XIAO, an MPU6050 and a green LED.',
 tests=[('Flick left and right', '<p>Press ▶. Click the MPU6050 and set <strong>rotation Z</strong> to 300 °/s, then back to 0. Then to −300, then 0.</p><p class="check">✅ "Gesture: left" and the LED blinks; then "Gesture: right". Set it to 80 °/s: nothing happens (that\'s normal arm movement).</p>'),
  ('Flick up and down', '<p>Do the same with <strong>rotation X</strong>.</p><p class="check">✅ "up" and "down". Set Z to 300 and X to 250 at once: you get "left", because Z is bigger.</p>')]),
why=[('Gestures from the gyroscope', 'float yaw = g.gyro.z * 57.3;', 'The gyroscope measures how fast you\'re turning, in radians per second (× 57.3 = degrees per second). A flick is a short burst of fast turning, which is easy to spot. The accelerometer (used for steps) would mix gravity in.'),
 ('A threshold, then the biggest axis wins', 'if (abs(yaw) > FLICK && abs(yaw) > abs(pitch))', 'Only spikes over 200 °/s count. Real flicks are never perfectly in one direction, so whichever axis moved most decides the gesture.'),
 ('Ignoring the bounce-back', 'quietUntil = millis() + QUIET_MS;', 'When you flick left, your hand stops and swings back right. Without a quiet time, every left would be followed by a right. 600 ms is long enough to settle, short enough to do the next gesture.'),
 ('Fast enough to catch it', 'imu.setGyroRange(MPU6050_RANGE_1000_DEG);\ndelay(10);', 'A flick can hit 500 °/s; the default range stops at 250 and would clip it. Reading 100 times a second means a 100 ms flick gives about 10 readings: plenty to catch the peak.'),
 ('Webhooks: the simplest way into Home Assistant', 'http.POST("{\\"gesture\\":\\"left\\"}");', 'A webhook is a secret web address that triggers an automation. No token needed, so the ring can\'t control anything except that one automation. The automation reads <code>trigger.json.gesture</code> and decides what to do.')],
predict='change <code>QUIET_MS</code> to <code>100</code>. What happens with a real flick? (You get the gesture and then its opposite.)',
parts=[('🧠 XIAO ESP32-S3 or ESP32-C6', 'Tiny with Wi-Fi.', '', '1', 'you have one'),
 ('🧭 MPU6050 (or the smaller LSM6DS3 / BMI270) breakout', '', 'The motion sensor. A small breakout fits a ring or band better.', '1', '£2–5'),
 ('🔋 150–250 mAh LiPo, slide switch', '', '', '1', '£5'),
 ('💍 Printed ring or wrist band', '', '', '1', '£2')],
upload_check='Fill in your Wi-Fi and the webhook URL, set <code>ONLINE_PROTOTYPE</code> to 0: "Wi-Fi connected", then flicks print "Home Assistant answered 200".',
wire_note='<p class="hint">💡 Wear the sensor flat on the back of your hand or finger, chip facing up. If gestures come out the wrong way, swap the words in the code rather than turning the sensor.</p>',
real=[('Make the webhook automation', '<p>In Home Assistant, <strong>Settings → Automations → Create new → ⋮ → Edit in YAML</strong>, paste this, change the entity IDs to yours, and save:</p>' + snip('Gesture automation', '''alias: Gesture ring
triggers:
  - trigger: webhook
    webhook_id: gesture-ring-7f3k        # must match the end of HA_URL
    allowed_methods: [POST]
    local_only: true                     # only accept it from your home network
actions:
  - choose:
      - conditions: "{{ trigger.json.gesture == 'left' }}"
        sequence: [{ action: light.toggle, target: { entity_id: light.living_room } }]
      - conditions: "{{ trigger.json.gesture == 'right' }}"
        sequence: [{ action: media_player.media_next_track, target: { entity_id: media_player.speaker } }]
      - conditions: "{{ trigger.json.gesture == 'up' }}"
        sequence: [{ action: light.turn_on, target: { entity_id: light.living_room }, data: { brightness_step_pct: 20 } }]
      - conditions: "{{ trigger.json.gesture == 'down' }}"
        sequence: [{ action: light.turn_on, target: { entity_id: light.living_room }, data: { brightness_step_pct: -20 } }]''') + '<p class="check">✅ Flick left: the living room light toggles. Up and down: brighter and dimmer.</p>'),
 ('Option B: no wearable, use the radar', '<p>Have an LD2450 from the radar screen? A person moving quickly left or right in front of it is a "swipe". Set up ESPHome\'s <code>ld2450</code> component, then make an automation that triggers when Target 1\'s X speed is over 100 cm/s for less than a second.</p><p class="check">✅ Swiping your arm across the room in front of the radar toggles a light, with nothing worn.</p>')],
build=[('Make the ring', '<p>Print a ring band with a 20 × 25 mm flat top. Glue the sensor on top, and the XIAO and battery in a small pod on a wristband, joined by 4 thin silicone wires (or fit everything on a 30 mm wristband). Add a slide switch.</p><p class="check">✅ It works for an evening on a charge. Turn it off when it\'s not in use: Wi-Fi takes most of the power.</p>')],
safety=LIPO + WEARABLE[:1],
more=['Add <strong>double flicks</strong> and <strong>circles</strong> as more gestures.', 'Train real gestures with <strong>machine learning</strong> (the gesture-ML step) for things a threshold can\'t catch.', 'Use <strong>ESP-NOW</strong> to a hub board instead of Wi-Fi for instant response and longer battery life.', 'Pair it with the <strong>spell gloves</strong> for a full "magic" home.'],
challenges=['Add a "lock" gesture (hold your hand upside down for 2 s) so it ignores everything until you unlock it.', 'Measure and print how long each gesture takes from flick to light change.'],
))

# ---------------------------------------------------------------- smart-mirror
BUILDS.append(dict(
id='smart-mirror', title='Smart mirror', meta='🏠 Home automation · side quest after Step 9',
lede='A mirror that shows the time, weather, your calendar and Home Assistant sensors through the glass, and switches its screen off when nobody is in front of it. Run MagicMirror² on your own computer first, then build it with a Raspberry Pi, an old monitor and two-way mirror acrylic.',
does=['Clock, weather, calendar, compliments and Home Assistant readings, glowing through a real mirror.', 'Wakes when someone stands in front of it and sleeps when they leave, using a radar sensor.', 'Change everything by editing one config file.'],
howto_note='Time: an evening online, 2–4 weekends to build. Cost: £60–150.',
sim=dict(kind='steps', steps=[
 ('Install Node.js and MagicMirror² on your computer', '<ol><li>Install <strong>Node.js</strong> (the LTS version) from nodejs.org and <strong>Git</strong> from git-scm.com.</li><li>Open a terminal and run:</li></ol>' + snip('Terminal', '''git clone https://github.com/MagicMirrorOrg/MagicMirror
cd MagicMirror
npm run install-mm
cp config/config.js.sample config/config.js
npm run server''') + '<p>Then open <code>http://localhost:8080</code> in your browser.</p><p class="check">✅ A black page with a clock, a calendar of holidays and compliments in white text. Black is what makes the mirror work: black areas stay mirror, white text shines through.</p>'),
 ('Make it yours', '<p>Replace <code>config/config.js</code> with this. Change the latitude and longitude to where you live (search "my latitude longitude"). Save and refresh the browser.</p>' + codebox('⌨️ config/config.js', src('smart-mirror.js')) + '<p class="check">✅ Your clock in 24-hour UK format, today\'s weather and a 4-day forecast for your town. The Home Assistant box shows an error until you add a token in Part B: that\'s fine.</p><p class="why">🤔 Each item in <code>modules</code> is one box. <code>position</code> is one of a fixed set of regions (top_left, top_right, lower_third, bottom_left…). Delete a module and it disappears; add one from the 3rd-party list on the MagicMirror wiki.</p>'),
 ('Add your calendar', '<p>Google Calendar: <strong>Settings → your calendar → Integrate calendar → Secret address in iCal format</strong>. Paste it as the calendar <code>url</code>.</p><p class="check">✅ Your next 6 events appear. Treat that link like a password: anyone with it can read your calendar.</p>')]),
partA='💻 Part A: Run it on your computer (free)',
parts=[('🍓 Raspberry Pi 4 (2 GB+) or Pi 5, PSU, microSD', 'Runs the mirror software all day.', '', '1', '£45–70'),
 ('🖥️ An old monitor (HDMI) or a bare laptop panel with an HDMI driver board', 'Brighter is better: the mirror coating blocks about 70 % of the light. White text on black looks best.', '', '1', 'free–£40'),
 ('🪞 Two-way mirror acrylic (3 mm) or glass, cut to the monitor size', 'Partly silvered: reflects most light but lets bright light from behind shine through.', 'Acrylic is light and safe; glass looks flatter and sharper.', '1', '£20–50'),
 ('📡 HLK-LD2410C radar (or a PIR sensor)', 'Senses someone in front of the mirror.', 'Turns the screen off when nobody\'s there: saves power and the panel.', '1', '£5'),
 ('🪵 Wooden frame (picture frame or simple box), black card, brackets', '', '', '1', '£10–30')],
real=[('Install it on the Pi', ol(['With Raspberry Pi Imager, write <strong>Raspberry Pi OS (64-bit, with desktop)</strong>. In its settings, set your Wi-Fi, a username and enable SSH.', 'Boot the Pi with the monitor attached. Open a terminal and run the same commands as Part A, but finish with <code>npm run start</code> (full screen) instead of <code>server</code>.', 'Copy your <code>config.js</code> across.', 'Make it start on boot: <code>sudo npm install -g pm2</code>, then <code>pm2 start npm --name mm -- start</code>, <code>pm2 save</code> and <code>pm2 startup</code> (run the line it prints).']) + '<p class="check">✅ Reboot: the mirror comes up full screen by itself, with no mouse pointer or desktop showing.</p>'),
 ('Connect Home Assistant', '<p>In Home Assistant, your profile → <strong>Security → Long-lived access tokens → Create</strong>. Paste it into the <code>token</code> in config.js. Install the module on the Pi with <code>cd ~/MagicMirror/modules &amp;&amp; git clone https://github.com/wonderslug/MMM-HomeAssistantDisplay</code> then <code>cd MMM-HomeAssistantDisplay &amp;&amp; npm install</code>. Change the sensor entity to one of yours and restart (<code>pm2 restart mm</code>).</p><p class="check">✅ "Living room 21.3 °C" (or your sensor) in the bottom left, updating when it changes.</p>'),
 ('Wake when someone is there', '<p>Wire the LD2410\'s <strong>OUT</strong> pin to the Pi\'s <strong>GPIO17</strong> (pin 11), VCC to 5 V (pin 2), GND to GND (pin 6). Save this as <code>~/presence.py</code> and add it to pm2 (<code>pm2 start python3 --name presence -- ~/presence.py</code>):</p>' + snip('presence.py', '''# Turns the screen on when the radar sees someone, off 2 minutes after they leave.
import subprocess, time
from gpiozero import DigitalInputDevice

radar = DigitalInputDevice(17)        # LD2410 OUT: high while someone is there
HOLD = 120                            # seconds to stay on after they leave
last_seen, screen_on = time.time(), True

def screen(on):
    # Raspberry Pi OS Bookworm (Wayland): wlr-randr switches the HDMI output
    subprocess.run(["wlr-randr", "--output", "HDMI-A-1", "--on" if on else "--off"])

while True:
    if radar.value:
        last_seen = time.time()
    want = time.time() - last_seen < HOLD
    if want != screen_on:
        screen(want)
        screen_on = want
    time.sleep(0.5)''') + '<p class="check">✅ Walk away for 2 minutes: the screen goes black (the mirror is just a mirror). Walk up: it wakes in under a second. (If <code>wlr-randr</code> says no such output, run it with no options to see the real output name.)</p>')],
partB='🔧 Part B: Make it work on a Pi',
build=[('Build the frame', '<ol><li>Take the monitor out of its stand (and its plastic case, if you\'re confident; otherwise build the frame round the case).</li><li>Make a frame with a 10–15 mm lip at the front. Lay the two-way mirror in, <strong>shiny side to the room</strong>.</li><li>Cover the back of the mirror with black card <em>except</em> where the screen goes, so the edges stay a perfect mirror.</li><li>Lay the monitor face-down on the mirror, and hold it with brackets. Leave gaps at the top and bottom of the back for air to flow.</li><li>Mount the Pi and radar inside the frame, radar looking through a small hole at the bottom (radar works through wood and plastic, so it can hide behind a thin panel).</li></ol><p class="check">✅ Off, it looks like a normal mirror. On, the text floats in the glass with no visible screen edge.</p>'),
 ('Hang it safely', '<p>Use two proper mirror hangers or a French cleat screwed into studs or with wall plugs rated for at least twice the weight. Run one power cable down the wall (a cable cover keeps it tidy).</p><p class="check">✅ It doesn\'t move when you push the corners.</p>')],
safety=['The monitor\'s power supply is mains: leave its case and its power brick closed, and use its normal plug. Only the Pi\'s USB supply and the 5 V radar are touched by your wiring.', 'Leave ventilation gaps: a monitor in a closed box overheats.', 'A big mirror is heavy: fix it to the wall properly, and use acrylic if children are around.'],
more=['Add <strong>voice control</strong> with the local assistant (Step 30).', 'Show <strong>who\'s home</strong> and the bin day.', 'Use a camera and <strong>face recognition</strong> to show each person their own calendar (keep it all on the Pi).', 'Make the mirror\'s text <strong>dim at night</strong> with a light sensor.'],
challenges=['Show tomorrow\'s first calendar event in big letters only after 9 pm.', 'Make the screen turn on with the bathroom light (from Home Assistant) instead of the radar.'],
))

# ---------------------------------------------------------------- terrarium
BUILDS.append(dict(
id='terrarium', title='Smart glowing terrarium', meta='🏠 Home automation · side quest after Step 9',
lede='A terrarium that looks after its plants: it mists when the air gets dry, runs grow lights on a 12-hour day, turns them off if it overheats, and glows softly blue-green at night. Watch a whole day pass in two minutes in Wokwi, then build it in a glass jar or tank.',
does=['Keeps humidity between 70 and 80 % with an ultrasonic mister.', 'Grow lights on 08:00–20:00 by the real clock (UK time, with summer time).', 'Cuts the lights if it gets over 30 °C.', 'A slow "breathing" night glow.', 'Fails safe: if the sensor stops answering, the mister stays off.'],
howto_note='Time: an evening online, 2 weekends with parts. Cost: £25–45.',
sim=dict(board='xiao', libs=['Adafruit NeoPixel', 'DHT sensor library'], code='terrarium.ino',
 parts=[('dht', 'wokwi-dht22', {}, 'DHT22 (stands in for the SHT40)'), ('mist', 'wokwi-led', {'color': 'blue'}, 'Blue LED (stands in for the mister)'), ('grow', 'wokwi-led', {'color': 'white'}, 'White LED (stands in for the grow lights)'), ('r1', 'wokwi-resistor', {'value': '220'}, '220 Ω resistor'), ('r2', 'wokwi-resistor', {'value': '220'}, '220 Ω resistor'), ('ring', 'wokwi-led-ring', {'pixels': '12'}, 'Night-glow LEDs (WS2812 ring)')],
 wires=[('dht:VCC', 'xiao:3V3', 'red'), ('dht:GND', 'xiao:GND', 'black'), ('dht:SDA', 'xiao:D0', 'green'), ('xiao:D1', 'r1:1', 'blue'), ('r1:2', 'mist:A', 'blue'), ('mist:C', 'xiao:GND', 'black'), ('xiao:D2', 'r2:1', 'white'), ('r2:2', 'grow:A', 'white'), ('grow:C', 'xiao:GND', 'black'), ('ring:DIN', 'xiao:D3', 'green'), ('ring:VCC', 'xiao:5V', 'red'), ('ring:GND', 'xiao:GND', 'black')],
 see='The XIAO, a DHT22, a blue LED (the mister), a white LED (the grow lights) and an LED ring (the night glow).',
 tests=[('Watch a day go by', '<p>Press ▶. A "day" passes every 2 minutes: the Serial Monitor shows the hour.</p><p class="check">✅ From 08:00 to 19:00 the white LED is on and the ring is dark. From 20:00 the white LED goes off and the ring breathes blue-green.</p>'),
  ('Make it dry, then humid', '<p>Click the DHT22 and drag humidity down to 60 %. Then up to 75 %, then 82 %.</p><p class="check">✅ At 60 % the blue LED (mister) comes on. At 75 % it <em>stays on</em> (the gap). At 82 % it goes off. Leave it at 60 %: after 30 seconds it stops anyway (the safety limit), then starts again.</p>'),
  ('Make it hot', '<p>During the "day", drag the temperature to 32 °C.</p><p class="check">✅ The grow lights go off until you bring it back under 30 °C.</p>')]),
why=[('A gap between on and off', 'else if (!misting && hum < HUM_LOW) misting = true;\nelse if (misting && hum >= HUM_HIGH) misting = false;', 'If the mister switched at exactly 75 %, it would flick on and off every few seconds as the reading wobbles round 75. Switching on at 70 and off at 80 is called <strong>hysteresis</strong>; your central heating thermostat does the same.'),
 ('Fail safe', 'if (!ok) misting = false;\nif (misting && millis() - mistStarted > MIST_MAX_S * 1000UL) misting = false;', 'Ask "what happens when it breaks?". If the sensor wire falls off, the humidity reads as nothing, and "below 70" could mist forever and flood the tank. So a failed reading means OFF, and no single misting runs longer than 30 seconds.'),
 ('Real time from the internet', 'configTzTime("GMT0BST,M3.5.0/1,M10.5.0", "pool.ntp.org");', 'The ESP32 asks an internet time server (NTP) for the time. The odd string is the UK time zone rule: GMT, switching to BST at 1 am on the last Sunday of March (M3.5.0/1) and back on the last Sunday of October. Online, a fast pretend clock lets you watch a day in 2 minutes.'),
 ('Breathing light', 'float breathe = (sin(millis() / 2000.0) + 1) / 2;', 'A sine wave goes from −1 to +1; adding 1 and halving makes it 0 to 1. Multiplying the colour by it makes a slow, natural fade up and down, like breathing.'),
 ('A MOSFET switches the mister', 'digitalWrite(MIST, misting);', 'The mister and grow lights need more current than a pin can give. The pin drives a <strong>logic-level MOSFET</strong>, which switches the bigger 5 V current on and off: the pin only "presses the switch".')],
predict='change <code>HUM_HIGH</code> to <code>71</code>. What will the mister do? (Short bursts very often, because the gap is so small.)',
parts=[('🧠 ESP32-C6 Super Mini (or your XIAO)', '', '', '1', 'you have one'),
 ('🌡️ SHT40 breakout', 'Accurate humidity, and it recovers well from being damp.', 'A DHT22 can get stuck reading 99 % after misting.', '1', '£4–6'),
 ('💨 5 V USB ultrasonic mist module (with its driver board)', 'A vibrating disc that turns water into cool mist.', 'Pick one with a separate driver board you can power from 5 V, not a self-contained USB gadget with a button.', '1', '£3–6'),
 ('⚡ 2× logic-level N-MOSFET modules (e.g. AO3400 or IRLZ44N boards)', 'Switches for the mister and the grow lights, controlled by a 3.3 V pin.', '', '2', '£2'),
 ('🌱 5 V grow LED strip (red/blue or full-spectrum white, 20–30 cm)', '', '', '1', '£5'),
 ('🌈 WS2812B strip or ring (8–12 LEDs)', 'The night glow.', '', '1', '£3'),
 ('🔌 5 V 2–3 A USB-C supply', 'Enough for mister + lights + board.', '', '1', '£6'),
 ('🫙 Glass tank or large jar, plants that love humidity (ferns, fittonia, moss)', '', '', '1', '£10–20')],
upload_check='Install <strong>Adafruit SHT4x</strong>, fill in your Wi-Fi, set <code>ONLINE_PROTOTYPE</code> to 0: the real hour and humidity print every 2 seconds.',
wire_note='<p class="hint">💡 For real, the blue and white LEDs become MOSFET modules: <strong>D1</strong> → mister MOSFET\'s signal (IN/SIG), <strong>D2</strong> → grow lights MOSFET\'s signal. Each MOSFET switches the <strong>negative</strong> wire of its load: load + to 5 V, load − to the MOSFET\'s OUT−, MOSFET GND to GND. The SHT40 goes on <strong>SDA</strong> (D4) and <strong>SCL</strong> (D5) instead of the DHT22.</p>',
real=[('Test the mister', '<p>Fill the mister\'s little water tank or float, then dry the SHT40 by blowing on it gently (breath is humid: humidity will go <em>up</em>). Put it in a dry room and watch.</p><p class="check">✅ When humidity drops under 70 %, the mister runs until it reaches 80 % (or 30 s). If it runs dry, unplug it: ultrasonic discs crack when run without water.</p>')],
build=[('Build it into the tank', '<ol><li>Grow lights inside the lid, pointing down. Night-glow LEDs round the base or behind the plants.</li><li>The mister in a small water reservoir (a jam jar in a corner), or the disc in a float.</li><li>The SHT40 on a short lead, half-way up, away from the mister\'s direct mist.</li><li>The ESP32 and MOSFETs <strong>outside</strong> the tank in a small box: electronics hate humidity.</li></ol><p class="check">✅ A week later the plants look happy, and the History in Home Assistant (if you add it) shows humidity in a neat band between 70 and 80 %.</p>')],
safety=['Keep all electronics outside the humid tank; only the sensor, LEDs and mister (all 5 V) go in.', 'Never let the ultrasonic mister run dry.', 'Use a proper 5 V supply with a UK plug; nothing touches mains.'],
more=['Add it to <strong>Home Assistant</strong> with ESPHome and get told when the water is low (add a float switch).', 'Add a <strong>soil moisture</strong> sensor for the pots.', 'Make the night glow a <strong>slow sunset</strong> fading from orange to blue.', 'Add a tiny <strong>fan</strong> on a timer so the air doesn\'t go stale (plants rot without moving air).'],
challenges=['Make the grow lights fade up slowly over 20 minutes at sunrise.', 'Make the mister run less at night (plants need less humidity when the lights are off).'],
))
