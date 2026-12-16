// Video and course picks for each Degree path level. Shown on the guide page as "Watch and read".
(function () {
  const yt = (q) => "https://www.youtube.com/results?search_query=" + encodeURIComponent(q);
  const C = {
    khan: ["Khan Academy (free maths and EE)", "https://www.khanacademy.org/science/electrical-engineering"],
    b3: ["3Blue1Brown (YouTube)", "https://www.youtube.com/@3blue1brown"],
    mit: ["MIT 6.002 Circuits and Electronics (free course)", "https://ocw.mit.edu/courses/6-002-circuits-and-electronics-spring-2007/"],
    aac: ["All About Circuits textbook", "https://www.allaboutcircuits.com/textbook/"],
    neso: ["Neso Academy (YouTube, university-style playlists)", "https://www.youtube.com/@nesoacademy"],
    afro: ["Afrotechmods (YouTube, beginner components)", "https://www.youtube.com/@Afrotechmods"],
    w2aew: ["w2aew (YouTube, scopes, transistors, RF)", "https://www.youtube.com/@w2aew"],
    eater: ["Ben Eater (YouTube, build a computer on breadboards)", "https://www.youtube.com/@BenEater"],
    n2t: ["Nand2Tetris (free course)", "https://www.nand2tetris.org/"],
    nandland: ["Nandland (YouTube, FPGA for beginners)", "https://www.youtube.com/@Nandland"],
    brunton: ["Steve Brunton (YouTube, control and Fourier)", "https://www.youtube.com/@Eigensteve"],
    matlab: ["MATLAB 'Understanding PID Control' series", yt("MATLAB Understanding PID Control Brian Douglas")],
    spiess: ["Andreas Spiess (YouTube, ESP32, LoRa, antennas)", "https://www.youtube.com/@AndreasSpiess"],
    great: ["GreatScott! (YouTube, practical builds and power)", "https://www.youtube.com/@greatscottlab"],
    sorber: ["Jacob Sorber (YouTube, C programming)", "https://www.youtube.com/@JacobSorber"],
    hymel: ["Shawn Hymel 'Introduction to RTOS' series", yt("Shawn Hymel Introduction to RTOS FreeRTOS")],
    phil: ["Phil's Lab (YouTube, KiCad and hardware design)", "https://www.youtube.com/@PhilsLab"],
    feranec: ["Robert Feranec (YouTube, PCB layout)", "https://www.youtube.com/@RobertFeranec"],
    hartley: ["Rick Hartley 'proper grounding' talk", yt("Rick Hartley how to achieve proper grounding")],
    eev: ["EEVblog (YouTube, practical engineering)", "https://www.youtube.com/@EEVblog"],
    boom: ["ElectroBOOM (YouTube, fun theory and safety)", "https://www.youtube.com/@ElectroBOOM"],
    mcw: ["Paul McWhorter (YouTube)", "https://www.youtube.com/@paulmcwhorter"],
    ltspice: ["LTspice beginner videos", yt("LTspice tutorial for beginners")]
  };
  const W = {
    "deg-m1": ["khan", ["Video: rearranging formulas", yt("rearranging formulas engineering")]],
    "deg-m2": ["b3", "khan", ["Video: sine waves explained", yt("sine wave amplitude frequency phase explained")]],
    "deg-m3": ["afro", ["Video: RC time constant", yt("RC time constant explained")], ["Video: decibels explained", yt("decibels explained electronics")]],
    "deg-m4": ["b3", "khan", ["Video: complex numbers for AC circuits", yt("complex numbers AC circuits phasors")]],
    "deg-c1": ["mit", "neso", ["Video: nodal analysis", yt("nodal analysis step by step")]],
    "deg-c2": ["mit", "neso", ["Video: Thevenin's theorem", yt("Thevenin theorem explained")]],
    "deg-c3": ["mit", "afro", ["Video: RC filters", yt("RC low pass filter explained")]],
    "deg-c4": ["mit", "ltspice", ["Video: LC resonance", yt("LC resonance explained")]],
    "deg-a1": ["aac", "afro", "boom", ["Video: bridge rectifier", yt("bridge rectifier smoothing capacitor explained")]],
    "deg-a2": ["w2aew", "mit", ["Video: common emitter amplifier", yt("common emitter amplifier design")]],
    "deg-a3": ["afro", "w2aew", ["Video: op-amps", yt("op amp basics golden rules")]],
    "deg-a4": ["w2aew", ["Video: Wien bridge oscillator", yt("Wien bridge oscillator explained")]],
    "deg-d1": ["eater", "n2t", "neso"],
    "deg-d2": ["eater", "neso"],
    "deg-d3": ["eater", "neso", ["Video: finite state machines", yt("finite state machine design digital")]],
    "deg-d4": ["nandland", ["Video: Tang Nano 9K getting started", yt("Tang Nano 9K getting started")]],
    "deg-s1": ["brunton", ["Video: Nyquist and aliasing", yt("Nyquist aliasing explained")]],
    "deg-s2": ["b3", "brunton", ["Video: FFT explained", yt("FFT explained")]],
    "deg-s3": ["mcw", ["Video: moving average and low-pass in code", yt("arduino low pass filter exponential moving average")]],
    "deg-s4": ["matlab", "brunton"],
    "deg-p1": ["great", "mcw", ["Video: H-bridge explained", yt("H bridge explained")]],
    "deg-p2": ["great", "eev", ["Video: buck converter explained", yt("buck converter explained")]],
    "deg-p3": ["spiess", "w2aew"],
    "deg-p4": ["spiess", ["Video: LoRa range test", yt("Andreas Spiess LoRa range")]],
    "deg-e1": ["sorber", ["Video: bit manipulation in C", yt("bit manipulation C embedded")]],
    "deg-e2": ["spiess", ["Video: ESP32 interrupts and timers", yt("ESP32 interrupts timers arduino")]],
    "deg-e3": ["hymel"],
    "deg-e4": ["eev", ["Video: logic analyser and PulseView", yt("PulseView logic analyzer tutorial I2C")]],
    "deg-b1": ["phil", "hartley", "feranec"],
    "deg-b2": ["phil", "feranec", ["Video: USB differential pair in KiCad", yt("KiCad USB differential pair routing")]],
    "deg-b3": ["hartley", "phil", ["Video: decoupling capacitors", yt("decoupling capacitor placement PCB")]],
    "deg-b4": ["phil", "eev", ["Video: PCB test jig pogo pins", yt("PCB test jig pogo pins")]],
    "deg-x1": ["eev", ["Video: how to read a datasheet", yt("how to read a datasheet electronics")]],
    "deg-x2": ["w2aew", "eev"],
    "deg-x3": ["boom", ["UKCA marking guidance (GOV.UK)", "https://www.gov.uk/guidance/using-the-ukca-marking"]],
    "deg-x4": ["phil", "great"]
  };
  PROJECTS.forEach((p) => {
    if (!W[p.id]) return;
    p.links = W[p.id].map((x) => { const [label, url] = typeof x === "string" ? C[x] : x; return { label, url }; });
  });
})();
