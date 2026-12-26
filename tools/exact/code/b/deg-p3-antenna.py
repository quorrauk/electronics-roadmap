# Antennas in numbers: how long, how strong, how far.
import math

LIGHT = 299.792458                          # metres per microsecond, so LIGHT / MHz = metres

def quarter_wave(mhz):                      # length of the wire in mm. A real wire acts about 5% longer
    # TODO 1: a quarter of the wavelength (LIGHT / mhz), times 0.95, in mm.
    return 0.0

def dbm(milliwatts):
    return 10 * math.log10(milliwatts)

def path_loss(metres, mhz):                 # free space, in dB
    # TODO 2: 20 log10 of (4 pi x distance / wavelength). The wavelength is LIGHT / mhz.
    return 0.0

print("Quarter-wave wires:")
for name, mhz in (("433 MHz remote", 433.9), ("LoRa 868 MHz", 868), ("GPS", 1575.4), ("Wi-Fi 2.4 GHz", 2442), ("Wi-Fi 5 GHz", 5500)):
    print(f"  {name:16} {quarter_wave(mhz):6.1f} mm")

print("\nPower:")
for mw in (100, 1, 0.001, 1e-9):
    print(f"  {mw:g} mW = {dbm(mw):.0f} dBm")

print("\nA router sends 100 mW (20 dBm). Your antenna adds nothing. What arrives in free space?")
for m in (1, 2, 4, 8, 16, 32, 64):
    print(f"  {m:3} m: {dbm(100) - path_loss(m, 2442):6.1f} dBm")
