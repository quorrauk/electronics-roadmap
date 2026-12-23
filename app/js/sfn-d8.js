// Sparkfall, the novel. Deeper prose for Part VIII (chapters 29 to 33),
// and the code track's C7 lessons, added at the ends of chapters 30 and 31
// (after every existing block, so saved positions don't move).
EB.SFN.deepen({
  29: {
    "Thirteen": { pre: `By March the city had changed, though the Directorate pretended it hadn't.

Four thousand bands, then ten thousand: version two, read and checked and built in kitchens and back rooms and school science labs after hours, from the files with J. at the top. People wore them openly now. The Wardens stopped people for them, at first, and then stopped stopping them, because there were too many and because nobody could say what law a little light broke. On the trams, on the bridges, in the queues at the district offices, green and yellow and red glowed on wrists all over Brightwater, and nobody reported anything to anyone.

The Lanterns didn't have a home any more. They had nine. They met when they had to, on the badge net, in the dark, and the rest of the time they lived the way the city lived: carefully, quietly, waiting.

And Juno worked. In the bakery cellar, at a bench Mrs Halloran's nephew built from an old door, she built things for people who asked. A hearing aid for a man in the flats. A night light for a child in Block C. Lights for a dozen shops whose signs had been taken by the Directorate for being unlicensed. She didn't use the gift. She didn't need to. She had the notebook.

Every night, at eleven, the radio said: Lights out, Brightwater. Sleep well.

Every night, more people didn't.` },
    "Props": { post: `Later, when the cake had been eaten and the children were chasing each other round the pews with light blades and drainpipe proton packs, Juno sat on the vestry step with Anvil and watched.

"He hasn't stopped smiling," said Anvil. "Not once. Since you gave it him. Look at him."

Piotr was standing on the altar steps, blade raised, explaining very seriously to a group of smaller children how it worked: the accelerometer, the battery, the state machine. He had most of it right. Juno could hear him say "millis" as if it were a magic word.

"I used to think," said Anvil, "that the best I could do for him was keep him alive. Get him out. Keep him fed. Keep him hidden." She turned her tankard round in her iron fingers. "I never thought about after. I never thought he'd stand on an altar and explain a circuit to a room full of kids." She was quiet a moment. "Atlas taught him to read properly. Did you know that? At the Works. By torchlight. He was twelve and he could barely read, because of the hospital, and Atlas sat with him every night for two months."

"I know."

"I want to tell him," said Anvil. "Atlas. That it worked. That he's standing on an altar explaining things." Her voice went rough. "That's the worst of it. Not that they die. That you can't tell them how it turned out."` },
    "Midnight": { post: `Nobody slept that night.

They sat in the Belfry's crypt, under the nave, among the old tombs and the stacked chairs and the boxes of Mother Lune's spare candles: the Lanterns, what was left of them, and Sami, who sat apart on a stone coffin with his collar flickering and his knees drawn up, and wouldn't take anything but water.

"How do you know?" said Orrin. "The date. Zero Hour."

"Because I'm going to be the one who jams the city while it happens," said Sami. "Every radio, every phone. So nobody can call anyone. So nobody can warn anyone. So nobody knows until it's done." He looked at his hands. "They told me last week. They told me because they wanted to see what I'd do. They do that. They tell you something terrible and then they watch your collar." He touched it. "I didn't do anything. I sat in my room and counted the tiles. And then I heard there was a party."

"Why us?" said Juno.

Sami looked up at her. His eyes were very young and very tired.

"Because you switched me off," he said. "At the Belfry. You found my address and you sent the right command and I went quiet. You didn't hurt me. You didn't hurt anyone. You just found the right word." He shrugged. "I thought: if anyone can find the right word for forty thousand Tags, it's her."` }
  },
  30: {
    "Checking it": { pre: `Wren took the timetable to the bench in the bakery cellar and spread it out under the bulb, every sheet, and read it the way Juno had seen her read code: slowly, line by line, with one finger moving down the margin, her lips moving very slightly.

Nobody spoke. Mrs Halloran brought tea down at one point, and looked at Wren's face, and set the cups down without a word and went back up the stairs.

After an hour Wren sat back. "It's Varga House's format," she said. "The schedule layout, the task names, the way the times are written. I designed that format. Eleven years ago." She touched the page. "If someone forged this, they'd have to have seen the real thing. And if they'd seen the real thing, they wouldn't need to forge it."

"So it's real," said Relay.

"So it looks real," said Wren. "That's different. Looks is what a good forgery does." She turned to Juno. "Do the sums. If the numbers are right, all of them, against the chip, then it's real, because nobody forging it would bother to make the CPU load add up. It's too boring. Only engineers care about boring things."` },
    "The flaw": { post: `They planned until dawn.

It was Wren who drew the map of the mesh: every sentinel in the city, two hundred and six of them, each a node, each one linked to its neighbours and to the master in Varga House. And Relay who marked, from her years of listening, which links were strong and which were weak, which roofs had a clear view of each other and which looked through a tower block. And Juno who did the arithmetic: how many nodes, how many rounds, how many seconds, how many badges.

"Thirteen," she said at last. "Thirteen badges at thirteen sentinels, right at the edges, where the mesh is thinnest. Push the cure in from the outside while the master pushes the update from the middle. They meet. Ours overwrites theirs, because it's newer, because I'll make sure its version number is higher." She looked up. "We need thirteen people on thirteen roofs at midnight on the first of April. And one person in sublevel four."

Nobody asked who the one person was.` }
  },
  31: {
    "The cure": { post: `The hardest part wasn't the code. It was the testing.

You couldn't test it on the city. You got one chance at the city. So Wren built a city on the cellar floor: thirty-one old Tags, scavenged, begged, cut off the wrists of people who'd been released from the Zones and never wanted to see them again, each one wired to a little board pretending to be a sentinel, all of them chattering to each other in the dark under the flour sacks like crickets.

They ran Zero Hour on the cellar floor forty times.

The first time, nine Tags bricked themselves: the update landed half-written when Juno pulled the power, and they never woke up again. The fifth time, the watchdog fired in the middle of a perfectly good download because a sentinel was slow, and the node reset, and started again, and was slow again, and reset again, forever. The eleventh time, everything worked, and Juno didn't believe it, and ran it again, and on the twelfth time it didn't.

On the thirty-eighth time, the thirty-ninth and the fortieth, every Tag on the floor woke up with the new firmware, verified, signed, and did exactly what it was told. Juno sat back on her heels among the flour sacks and looked at them, thirty-one little lights blinking green in the dark, and didn't move for a long time.

"Again," said Wren quietly. "Once more. With the power pulled at the worst possible moment."

They did it once more. It worked.` },
    "Thirteen nodes": { post: `On the last night of March, the Lanterns met for the first time since the Fall, all of them, in one place: the Belfry's crypt, under Mother Lune's chandelier, with the doors locked and Sami up in the lantern tower listening for the sweep.

Thirteen badges on the table. Thirteen names. Thirteen roofs.

Orrin went round the table and looked at each of them in turn through his cracked visor, the way he'd looked at Juno on the first day: from the side, carefully, a man who had spent his whole life afraid of what his eyes could do.

"Some of us won't come back," he said. "I'm not going to pretend otherwise. I've never lied to any of you and I'm not starting tonight." He put his own badge on, over his heart, the brass lantern with the visor scratched on the back. "But everything we've done, every crossing, every band, every child out of every Zone, was so that one day we could stop hiding. That day is tomorrow. If it works, nobody in this city will ever have to hide what they are again."

"And if it doesn't?" said Nell.

"Then we'll have tried," said Orrin. "And somebody will know we did."

Mother Lune, at the end of the table, raised her glass of the dark sweet drink that was older than the Act. "To the ones on the wall," she said. And everyone drank, even Piotr, who wasn't allowed, and pulled a face, and everyone laughed, and then nobody did.` }
  },
  32: {
    "23:58": { pre: `The thirteen went to their roofs at eleven.

Juno heard them check in, one by one, on the badge net, in the dark of a service corridor under Varga House, where she waited with the laptop strapped to her back and Vesper a shadow beside her.

"Harrow Hill. In position." Orrin.

"Gasworks. In position." Anvil. Then, more quietly: "Piotr's with Mags. He's not happy about it."

"Belfry. In position. The bats are very interested in me." Spectra.

"Kettle Lane. Both of us." Relay. Then Wren's voice beside hers: "In position."

One by one, all thirteen. Then a fourteenth, very faint, from the north, from somewhere high: Sami, in the lantern tower of the Belfry, his collar flickering, ready to jam the jammers.

"Everyone's up," said Relay. "Juno. It's you now."

Juno stood in the dark with her back against the cold wall, and listened to the hum of the master node through the concrete, and thought of her father's hands, and of Atlas's glasses, and of a dome in a skip, cold as a house where someone has died.

"Going in," she said.` },
    "00:00:00": { post: `Juno sat with her hand over the key, in the cold white room, with the master node humming in its glass case and Vesper a shadow by the door and, somewhere above her in the dark, the whole city waiting.

She thought about all of them. Lark, with her band on red, and then yellow, and then green. Mr Pettifer and his photograph of a bus. Sol Abiodun in the cab of the 22, touching the little green light his son had wired. Teo Marsh, face down in the river. Vik, {{band_vik ? and a band flashing red against wet brick | and the look on his face in the tunnel, that he might have}}. Mrs Okonjo{{ch12=hospital ? , who still owed her for the eggs, or the other way round | , and Bed 14, stripped}}. Atlas, folding his glasses.

Every one of them had needed one thing, more than anything. Not to be free, exactly. Not to be safe. To be able to choose.

She put her finger on the key.` }
  },
  33: {
    "Null": { pre: `The stairs up from sublevel four went on for ever.

Juno climbed them with Vesper at her side and her laptop under her arm, past floor after floor of white corridors, every door open, every room empty. The Wardens had gone. Half of them had walked out at 00:04, when their own Tags clicked or changed or went dark, and stood in the car park of Varga House looking at their wrists in the dawn, and then wandered away, one by one, home.

At the top of the building there was a corridor with a window at the end. The only window in Varga House. Through it, Juno could see the city: the river, the cathedral, the gasholders, the tower blocks of the Zones, all of it pale gold in the first light.

{{ending=dark ? The sentinels on the roofs were dark. Every one. Their white domes stood against the sky like gravestones. | ending=kind ? On every roof, the sentinels' domes were turning, slowly, all of them, listening: not for Sparks. For trouble. | On every roof, the sentinels stood silent and still. Not dark. Just not hunting any more.}}

Wren was waiting at the door at the end of the corridor. She had come across the city at a run, the moment the update completed. Her face was grey. Her hands were shaking.

"He's in there," she said. "I can feel him in the wires. What's left of him." She looked at Juno. "Come with me. Please. I can't do this on my own."` },
    "Who's still here": { pre: `That spring, the city learned how to be a different city.

It wasn't easy. {{ending=release ? Forty-one thousand people woke up free on the first of April with nobody to tell them what that meant, and some of them were frightened, and some of them were angry, and for a week there were fires on the east side and fights on the bridges, and the Lanterns, who had spent four years hiding people, spent a month instead walking the streets with their bands on green, talking. Just talking. Showing people how to switch a light to red when they wanted to be left alone. | ending=kind ? The Tags stayed on. People hated that, at first, and some of them cut theirs off anyway, and nothing happened. And then, in the second week, a sentinel on a roof in Kettle Lane heard a girl of thirteen burning up in a stairwell during a power cut, and sent an ambulance, and the girl lived, and people stopped cutting their Tags off. | The Static was gone, and the Tags with it, and the city was quieter than it had been in eight years. No one was listening any more. No one was hunting. And in the first power cut, in May, two children in District Eight burned up with nobody to find them, and the city went to their funerals, and Juno went too, and stood at the back, and thought about one byte for the rest of her life.}}

The Directorate didn't fall. Directorates don't. It shrank. It apologised, in a statement nobody believed. It set up an inquiry, which Sergeant Brandt {{brandt=free ? was asked to lead, and did, with terrifying thoroughness | gave evidence to, for three days, in her old grey uniform}}. Varga House was closed. The Quiet Zones were opened, one by one, their fences cut by volunteers with bolt cutters while bands played, actual bands, with trumpets.`, post: `On the last Saturday in October, Lantern Night came back.

The whole city came out, the way it had for three hundred years, in costumes made from paper and wire and light, and walked from the cathedral to the river carrying lanterns on poles. Nobody banned it. Nobody needed to pretend it was licensed. Half a million people, and a lot of them had bands on their wrists, homemade, green, and a lot of them had lanterns that Juno, or someone who'd learned from Juno, had wired.

{{ch12=hospital&hound=free ? Over the cathedral, as the procession set off, a bird went up: a real one, wings as wide as a car, tawny and cream, no lights at all, no strobe, flying in a long crooked circle in full view of everyone, in daylight, in the last of the October sun. Half a million people looked up. Nobody called anyone. | Over the cathedral, as the procession set off, a hundred paper birds went up on poles, lit from inside, and one of them, at the front, was carried by a young man with real wings folded on his back, who had decided that this year, just this once, he would walk.}}

At the river, they burned the heron. Juno watched it from the roof of the third gasholder, which the city had given back to the Lanterns, and which they'd roofed properly now, with glass. Spectra was on one side of her. {{rook=exile ? Rook was on the other, shuffling a deck of cards, and Nell beside him, and Mags, and Felix, and Piotr with his light blade. | Nell was on the other, with her brother's deck box in her lap, and Mags, and Felix, and Piotr with his light blade.}}

"That's the winter coming in," said Juno, as the heron went up. "Now we know where it is."

Nobody asked her what it meant. She thought, for the first time, that she knew.` }
  }
});

// The code track's C7 lessons, where the novel uses their ideas.
(function () {
  const N = EB.SFN;
  const add = (n, lessons) => { const c = N.byN[n]; if (c && !c.blocks.some((b) => b.k === "lesson" && b.id === lessons[0].id)) c.blocks.push(...lessons); };
  add(30, [
    { k: "lesson", track: "code", id: "c7-1", title: "Code the chips · C7 · Interrupts: never miss a click", lead: "The master node's timer is an interrupt. The code track writes one, volatile and all." },
    { k: "lesson", track: "code", id: "c7-2", title: "Code the chips · C7 · Two jobs at once: FreeRTOS tasks", lead: "Brandt's task list, from the inside: tasks, priorities and CPU load on a real ESP32." }
  ]);
  add(31, [
    { k: "lesson", track: "code", id: "c7-4", title: "Code the chips · C7 · Sleep: days on a small battery", lead: "How thirteen badges sleep until 23:59 and still wake on time." },
    { k: "lesson", track: "code", id: "c7-6", title: "Code the chips · C7 · Updates over the air, safely", lead: "Version, password, health check and rollback: everything the cure had to get right." }
  ]);
})();
