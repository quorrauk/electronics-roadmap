# When does a link start to fail? Sends bits through noise and counts the wrong ones.
import math, random

random.seed(6)
def wrong_rate(db, bits=60000):
    """+1 or -1 volt with noise. db: bit energy over noise density (Eb/N0)."""
    sigma = math.sqrt(0.5 / 10 ** (db / 10))
    return sum(1 + random.gauss(0, sigma) < 0 for _ in range(bits)) / bits

def theory(db):
    return 0.5 * math.erfc(math.sqrt(10 ** (db / 10)))

print("Eb/N0   counted    theory")
for db in range(0, 11, 2):
    print(f"{db:3} dB  {wrong_rate(db):8.5f}  {theory(db):8.5f}  " + "#" * int(60 + 10 * math.log10(theory(db))))

print("\nA 2.4 GHz link: 10 mW, two small antennas (2 dB each), 1 MHz wide, a receiver that adds 6 dB of noise")
floor = -174 + 10 * math.log10(1e6) + 6                 # dBm
print(f"Noise floor {floor:.0f} dBm")
for metres in (1, 10, 100, 300, 1000, 3000, 10000):
    loss = 20 * math.log10(metres) + 20 * math.log10(2.4e9) - 147.55
    got = 10 + 2 + 2 - loss
    snr = got - floor
    print(f"{metres:6} m   arrives {got:5.0f} dBm   {snr:4.0f} dB over the noise   {theory(min(snr, 14)) * 100:9.4f} % of bits wrong")
