# What does your gadget really cost the planet, and your purse? Change the numbers in capitals to those of your own.
PRICE = 0.33                                      # £ for each kWh. Look at your bill
GRID = 0.15                                       # kg of CO2 for each kWh from the socket. A rough British figure
SUPPLY = 0.75                                     # how much of the socket's power gets through the plug-in supply

# a lamp with Wi-Fi: (what it's doing, watts, hours a day)
MODES = [("lit", 6.0, 3.0), ("dark, but on the Wi-Fi", 0.6, 21.0)]
# what making it cost, in kg of CO2. Rough guesses, good to a factor of two
MADE = {"chips and board": 3.0, "plastic case, 300 g": 1.2, "plug-in supply": 2.0, "LEDs and heat sink": 1.5, "shipping and packing": 0.6}
YEARS = 3                                         # until it breaks or bores you

def kwh_a_year(modes):
    # TODO 1: for each mode watts * hours * 365 / 1000, added up. Then divide by SUPPLY
    return 1.0
def each_year(made, use, years):                  # kg of CO2 for each year that it serves
    # TODO 2: the making spread over the years, plus the use of one year
    return 0.0

E = kwh_a_year(MODES); made = sum(MADE.values())
print(f"Uses {E:.1f} kWh a year: £{E * PRICE:.2f} and {E * GRID:.1f} kg of CO2")
for name, w, h in MODES: print(f"  {name:24} {100 * w * h / sum(a * b for _, a, b in MODES):3.0f}% of it")
print(f"Making it: {made:.1f} kg of CO2")
print(f"Over {YEARS} years, that's {each_year(made, E * GRID, YEARS):.1f} kg for each year")

print("\nWhat helps most?")
sleepy = [MODES[0], ("asleep, wakes each second", 0.05, 21.0)]; bright = [("lit", 4.5, 3.0), MODES[1]]
for name, m, mod, y in (("as it is", made, MODES, YEARS), ("better LEDs (4.5 W)", made, bright, YEARS), ("sleeps when dark (0.05 W)", made, sleepy, YEARS),
                        ("lasts 9 years, with one repair", made + 0.8, MODES, 9), ("both of the last two", made + 0.8, sleepy, 9)):
    print(f"  {name:32} {each_year(m, kwh_a_year(mod) * GRID, y):4.1f} kg a year, £{kwh_a_year(mod) * PRICE:.2f} a year")

print("\nThe old one still works. Is a new, thriftier one better for the planet?")
# TODO 3: after how many years has the new one saved as much as its making cost? made / (what it saves in a year)
wait = 0.0
print(f"  Only after {wait:.0f} years. So keep the old one, and teach it to sleep with a new program")
