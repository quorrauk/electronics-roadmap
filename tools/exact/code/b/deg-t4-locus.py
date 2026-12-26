# Choose Kp and Kd for a motor from the poles you want. The model: speed = K u, reached with time constant tau.
import cmath, math

K, TAU = 1800 / 255, 0.080

def poles(kp, kd):
    # tau s^2 + (1 + K kd) s + K kp = 0
    a, b, c = TAU, 1 + K * kd, K * kp
    root = cmath.sqrt(b * b - 4 * a * c)
    return (-b + root) / (2 * a), (-b - root) / (2 * a)

def step(kp, kd):
    """Overshoot in %, and seconds until it stays within 3 degrees of 90."""
    x = v = top = settled = 0.0
    for k in range(20000):
        u = max(-255, min(255, kp * (87.5 - x) - kd * v))
        v += (K * u - v) / TAU * 5e-5
        x += v * 5e-5
        top = max(top, x)
        if abs(x - 87.5) > 2.9: settled = k * 5e-5
    return 100 * (top - 87.5) / 87.5, settled

print("Only Kp: watch the poles move")
for kp in (0.1, 0.4, 0.8, 2, 5):
    p = poles(kp, 0)[0]
    over, t = step(kp, 0)
    print(f"  Kp {kp:3}   pole {p.real:6.1f} {p.imag:+6.1f}j   overshoot {over:3.0f}%   settled {t:.2f} s")

# TODO: which Kp and Kd give a natural speed of w = 22 a second and a damping of 0.8?
#       Compare your formula with s^2 + 2 z w s + w^2 = 0.
w, z = 22.0, 0.8
kp = 0.0
kd = 0.0
over, t = step(kp, kd)
print(f"\nMy design: Kp {kp:.2f}, Kd {kd:.3f}   overshoot {over:.0f}%   settled {t:.2f} s")
