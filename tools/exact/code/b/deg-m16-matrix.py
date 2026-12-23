# Solve a circuit with five unknown nodes as one matrix equation, G x V = I.
NODES = ["a", "b", "c", "d", "e"]
SUPPLY = 9.0
K = 1000.0
# (from, to, ohms). "in" is the 9 V supply and "0" is ground.
resistors = [("in", "a", K), ("a", "0", K), ("a", "b", K), ("b", "0", K), ("b", "c", K),
             ("c", "0", K), ("c", "d", K), ("d", "0", K), ("d", "e", K), ("e", "0", K)]

n = len(NODES)
G = [[0.0] * n for _ in range(n)]
I = [0.0] * n
for p, q, ohms in resistors:                      # each resistor adds itself to the matrix
    g = 1 / ohms
    for here, there in ((p, q), (q, p)):
        if here in NODES:
            row = NODES.index(here)
            G[row][row] += g
            if there in NODES:
                G[row][NODES.index(there)] -= g
            elif there == "in":
                I[row] += g * SUPPLY

print("G in millisiemens, and I in milliamps")
for row in range(n):
    print("  ".join(f"{x * 1000:5.1f}" for x in G[row]), "  |", f"{I[row] * 1000:4.1f}")

for col in range(n):                              # Gaussian elimination
    best = max(range(col, n), key=lambda r: abs(G[r][col]))
    G[col], G[best], I[col], I[best] = G[best], G[col], I[best], I[col]
    for r in range(col + 1, n):
        f = G[r][col] / G[col][col]
        for c in range(col, n):
            G[r][c] -= f * G[col][c]
        I[r] -= f * I[col]

V = [0.0] * n                                     # then work back up from the last row
for r in range(n - 1, -1, -1):
    V[r] = (I[r] - sum(G[r][c] * V[c] for c in range(r + 1, n))) / G[r][r]
print()
for name, volts in zip(NODES, V):
    print(f"V({name}) = {volts:.4f} V")
