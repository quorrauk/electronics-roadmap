from b.common import *
from b.g5a_scifi import M

BUILDS = []

def a(url, text): return f'<a href="{url}" target="_blank" rel="noopener">{text}</a>'
MANUAL = a('https://www.rotorama.com/assets/docs/7b248e6f3ae112ca0858915cb653d929/41620-1/manual-aquila16-fpv-kit-en_6aaa8e81ddf72.pdf', 'Aquila16 manual')
CAA_IDS = a('https://www.caa.co.uk/drones/open-category/drone-code/getting-what-you-need-to-fly-legally/', 'the CAA\'s ID rules')
CAA_FPV = a('https://www.caa.co.uk/drones/open-category/moving-on-to-more-advanced-flying/first-person-view-fpv/', 'CAA rules for flying by goggles')
CAA_WHERE = a('https://www.caa.co.uk/drones/open-category/getting-started-with-drones-and-model-aircraft/drone-code/where-you-can-fly-points-3-to-9/', 'where you can fly')
OFCOM = a('https://www.ofcom.org.uk/__data/assets/pdf_file/0028/84970/ir-2030.pdf', 'Ofcom\'s licence-free limit')
def done(t): return f'<p class="check"><strong>✅ Done when:</strong> {t}</p>'
def tip(t): return f'<p class="hint">💡 {t}</p>'

# ---------------------------------------------------------------- goggles-flight
# Stage 2 of the scout drone: a ready-made kit. The "Your design" step is questions only. Keep it that way.
# Kit facts come from the maker's manual and UK shop pages, read 23 December 2026.
BUILDS.append(dict(
id='goggles-flight', title='First flights through goggles', meta=M + '19',
lede='See what a drone sees. You fly a small ready-made drone indoors: first by looking at it, then through goggles that show its camera live. There is nothing to solder. The skill is checking everything before the propellers go on, and always knowing how the flight will end.',
does=['Live video from the drone in your goggles.', 'Your hands steer. Head steering waits for the next stage, on a drone you build.', 'Flies indoors, so weather and most of the flying rules don\'t get in the way.', 'Teaches the bench checks and battery care that every later stage needs.'],
howto_note='Time: an evening of checks, then short flights over a few weeks. Cost: £180–300 for a full kit. This is stage 2 of the <a href="build-scout-drone.html">scout drone</a>. Do the <a href="build-head-tracker.html">simulator stage</a> first: crashes there are free.',
partA='💻 Part A: Before you spend anything',
sim=dict(kind='steps', steps=[
 ('Check you\'re ready', '<p>In the simulator, with your hands only: hover, circle a room and land ten times in a row. Then do it again in the mode where the drone levels itself but <strong>you</strong> hold the height.</p>' + tip('Holding the height yourself is the hard part. It is also what saves the drone if its own height sensor gets confused.') + done('Ten good landings in a row, twice.')),
 ('Pick the kit', '<p>You need a drone, a controller, goggles, batteries and a charger that all work together. A full kit saves you matching them. This page uses the <strong>BETAFPV Aquila16</strong> kit as its example. For any other kit, check the same things:</p>' + table(['Check', 'Aquila16', 'Why'], [
   ['Ready-to-fly weight', '72.5 g', 'Under 100 g, the ID rules are lightest'],
   ['Guards round the propellers', 'Yes', 'Protects fingers, walls and pets'],
   ['A self-levelling mode', 'Yes, and one that also holds height and position', 'You can let go of the sticks and think'],
   ['Video type', 'Analogue, 5.8 GHz', 'Low delay and cheap, but grainy'],
   ['Lowest video power', '25 mW', 'The UK licence-free limit'],
   ['What it does if it loses the controller', 'Hovers, then lands (the maker\'s claim)', 'You need to know this before you fly'],
   ['Flight time', 'About 8 minutes', 'Two batteries is a short session']])
   + '<p>On 23 December 2026 two UK shops listed it at about £183, both out of stock, and a third had it in stock at £299.99 with extra batteries. Newer versions exist with sharper digital video. A review measured more delay on the newer one, so compare before you choose.</p>' + done('You have filled in this table for the kit you want, from its own manual or shop page.')),
 ('Read the rules that apply to you', '<p>The UK drone rules don\'t cover flying indoors. Outdoors they always apply, whatever the drone weighs.</p>' + ul([
   f'<strong>Goggles need a second person.</strong> Outdoors, someone must stand next to you, talk with you and keep the drone in sight the whole time. You are still responsible. See the {CAA_FPV}.',
   f'<strong>IDs:</strong> under 100 g, a Flyer ID is recommended and an Operator ID is optional. From 100 g with a camera you need both. See {CAA_IDS}. The Flyer ID test is free, so take it anyway.',
   f'<strong>Places:</strong> stay below 120 m, out of airport zones and never over crowds. See {CAA_WHERE}.',
   f'<strong>Video power:</strong> {OFCOM} at 5.8 GHz is 25 mW.'])
   + tip('Rules change. These were checked on 23 December 2026, so open the links before your first outdoor flight.') + done('You can say who your second person is, and what their job is.')),
 ('✏️ Your design: how does every flight end?', '<p>Write your answers down before the kit arrives. There are no answers here.</p>' + ol([
   '<strong>When do you land?</strong> The battery lasts about 8 minutes, and the maker says to stop by 3.5 V. What will tell you it is time, and how much do you keep in hand?',
   '<strong>What does your spotter say?</strong> They see things you can\'t. Which few words do you agree on, and what do you do when you hear each one?',
   '<strong>What could you add?</strong> The drone is 72.5 g ready to fly, and the <a href="build-scout-drone.html">scout camera</a> with its own small battery is about 10 g. What does that do to the weight, the flight time and the rules? How would you find out if it can lift it?'])
   + done('You have a one-page flight plan. Show it to Claude and ask "here\'s my plan, what do you think?". You\'ll get what works and some questions, and an answer only if you ask.'))]),
parts=[('🚁 A small ready-to-fly drone kit with goggles', 'Drone, controller, goggles, two batteries and a charger that already work together.', 'You learn to fly and check a drone before you try to build one.', '1', '£180–300'),
 ('🔋 Spare batteries for that exact drone', 'Small lithium cells with the right plug.', 'Each gives about 8 minutes. The Aquila16 uses its own shape, so others won\'t fit.', '1–2', 'check the kit first'),
 ('🧯 Fire-resistant battery bag or metal box', 'Somewhere safe to keep and charge lithium cells.', 'If a cell fails, the fire has less to spread to.', '1', '£5–10'),
 ('👓 Safety glasses', 'Light clear glasses.', 'For you while the propellers are on and the goggles are off, and for your spotter.', '2', '£3–5 each'),
 ('💾 microSD card (optional)', 'Storage for the goggles\' recorder.', 'Watch your flights back. That is where most of the learning is.', '1', '£5')],
buy_note='Finish the simulator stage before you buy. Prices apart from the kit are rough guesses.',
partB='🔧 Part B: On the bench, propellers off',
partB_note='The switch names and menus here are the Aquila16\'s. Use your own kit\'s manual if it is different.',
real=[('Take the propellers off', '<p>Do this before a battery goes anywhere near it. Use the removal tool in the kit and note which propeller came from which corner: two turn one way and two the other.</p>' + done('Four bare motors, and a sketch or photo showing where each propeller goes.')),
 ('Charge everything, and stay with it', ol(['Use only the charger that came with the kit. These cells charge to 4.35 V, which is higher than usual, and a different charger may be wrong for them.', 'Charge on a hard surface, away from anything that burns. A full charge takes about an hour.', 'Stay in the room. Unplug when the light turns green.', 'Charge the controller and the goggles from an ordinary 5 V USB socket, switched off.']) + done('Each battery reads about 4.3 V on the kit\'s tester.')),
 ('Turn the video power down', f'<p><strong>Don\'t skip this.</strong> According to the {MANUAL} the kit is set to 350 mW when it leaves the factory. {OFCOM} is 25 mW.</p>' + ol(['Turn on the controller, then connect the drone\'s battery on a flat surface. Wait for the solid blue lights.', 'Turn on the goggles. Hold <strong>S</strong> for 2–3 seconds to find the drone\'s picture.', 'Open the drone\'s on-screen menu as the manual shows. Go to <strong>CONFIG → POWER</strong> and choose <strong>25 mW</strong>.', 'Choose <strong>SAVE</strong>, unplug the battery, plug it in again and look at the setting once more.']) + tip('Unplug the battery when you aren\'t using it. The video part gets hot with no air moving over it.') + done('After a restart the menu still says 25 mW, and you can see your room in the goggles.')),
 ('Learn the off switch', '<p>Switch <strong>SA</strong> arms the drone (up) and stops the motors (down). With the propellers still off, set the throttle low, arm it, and stop it. Do it until your finger finds SA without looking. Then do it with the goggles on.</p>' + done('You can stop the motors within a second, eyes covered, ten times out of ten.')),
 ('Lose the signal on purpose', '<p>Propellers still off. Arm it, raise the throttle a little, then turn the controller off. Watch the motors and the goggles, and time what happens.</p><p>The maker says the drone hovers and then lands by itself. With no propellers it can\'t really hover, so this test only shows that it <em>notices</em>. You\'ll test the rest later, low down.</p>' + done('The goggles show <code>RX LOSS</code>, and you have written down what the motors did and how long it took. If they never stop, unplug the battery and don\'t fly until you know why.'))],
partC='🛠️ Part C: Fly',
partC_note='One battery at a time, with a rest between them. Stop while it is still going well.',
build=[('Set up the room', ol(['Pick the biggest room you have. Clear at least 1 m on every side of where you\'ll fly.', 'Shut pets and children out. Tie back hair and loose sleeves. Glasses on.', 'Avoid mirrors, water and very plain or shiny floors: the drone holds its place by watching the floor.', 'Fit the propellers, matching your sketch. Spin each one by hand to check that nothing rubs.']) + done('Your spotter has read your flight plan and knows the words you agreed.')),
 ('Fly by looking at it', '<p>Goggles off. Use Normal mode (switch <strong>SB</strong> down) and slow speed (<strong>SC</strong> down). Stand behind the drone so its left is your left.</p>' + ol(['Take off to about knee height, hover and land. Do that five times.', 'Fly a slow square, then land on a sheet of paper.', 'Now the signal test: hover at knee height over a rug or a cushion and turn the controller off.']) + done('It lands by itself in the signal test, and you know how far it drifted first. If it doesn\'t, stop here and look into it.')),
 ('Fly through the goggles', '<p>Sit down for the first one: it is easy to lose your balance. Your spotter stands next to you and watches the drone, not the screen.</p>' + ol(['Put the goggles on while the drone is on the floor. Find the off switch.', 'Hover for 30 seconds. Land.', 'Turn slowly on the spot and look round the room. Land.', 'Fly to a doorway, stop, and come back.', 'If the picture goes, lift the goggles and land by eye. If anything touches a propeller, switch SA down at once.']) + done('You can fly one lap of the room through the goggles and land where you meant to, three times in a row.')),
 ('Look after it', ol(['Let the battery cool before you charge it.', 'After every crash, check the battery for dents and swelling, and each propeller for nicks.', 'If you won\'t fly for a few days, leave the batteries at about 3.8 V, not full.', 'Write one line per battery: how long it flew, what went wrong, and what you\'ll try next.']) + done('Your log has ten batteries in it.')),
 ('Going outside (optional)', '<p>Pick a still day and a wide open field. This drone is very light, so even a gentle wind will push it about. Your second person is now a legal requirement, not just a good idea.</p>' + done('You have opened the rules above again, checked the place on a drone map app, and your spotter can see the drone the whole time.'))],
safety=['Propellers come off for every bench job with a battery connected. No exceptions.', 'Never catch the drone, and never reach for it until the motors have stopped.',
 'Use only the kit\'s charger and stay with it while it charges. Never charge a cell that is swollen, dented or smells sweet. Take it to a battery recycling point.',
 'Land at the low-battery warning. Flying on ruins the battery, and it may come down by itself.', 'Stop if you feel sick. Take the goggles off and look at something far away.', 'Never fly by goggles outdoors on your own.'],
more=['Record a flight and count how many times you moved a stick when you didn\'t need to.', 'Try <strong>Sport</strong> mode, where you hold the height yourself.', 'Lay out a course with chairs and paper hoops, and time yourself.', 'Next stage: a tiny drone on a XIAO ESP32-S3, where your <a href="build-head-tracker.html">head steering</a> goes on for real.'],
challenges=['Fly a lap with your spotter giving directions and the goggles recorder covering your view of the clock: guess the battery voltage before you land, then measure it.', 'Work out the drone\'s average current from the battery size and your logged flight times.'],
))
