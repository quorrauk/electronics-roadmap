# A single-cycle CPU, wired exactly like the Logisim build. Program words are 3 hex digits:
# the first is the opcode, the other two are the operand.
OPS = {"NOP": 0, "LDA": 1, "ADD": 2, "SUB": 3, "STA": 4, "LDI": 5, "JMP": 6, "JZ": 8, "OUT": 14, "HLT": 15}

# The control ROM: one word of nine signals for each opcode.
ALOAD, SRC_ALU, SRC_IMM, SUB, RAMWE, OUTLOAD, JMP, JZ, HLT = (1 << i for i in range(9))
CONTROL = [0] * 16
CONTROL[OPS["LDA"]] = ALOAD
CONTROL[OPS["ADD"]] = ALOAD | SRC_ALU
CONTROL[OPS["SUB"]] = ALOAD | SRC_ALU | SUB
CONTROL[OPS["STA"]] = RAMWE
CONTROL[OPS["LDI"]] = ALOAD | SRC_IMM
CONTROL[OPS["JMP"]] = JMP
CONTROL[OPS["JZ"]] = JZ
CONTROL[OPS["OUT"]] = OUTLOAD
CONTROL[OPS["HLT"]] = HLT

PROGRAM = """
        LDI 3        ; the number
        STA 14
        LDI 4        ; how many times
        STA 15
        LDI 1
        STA 13
        LDI 0        ; the total
        STA 12
loop:   LDA 12
        ADD 14
        STA 12
        LDA 15
        SUB 13
        STA 15
        JZ done
        JMP loop
done:   LDA 12
        OUT
        HLT
"""

def assemble(text):
    lines, labels = [], {}
    for line in text.splitlines():
        line = line.split(";")[0].strip()
        if ":" in line:
            name, line = line.split(":")
            labels[name.strip()] = len(lines)
            line = line.strip()
        if line:
            lines.append(line.split())
    words = []
    for parts in lines:
        operand = parts[1] if len(parts) > 1 else "0"
        value = labels[operand] if operand in labels else int(operand)
        words.append(OPS[parts[0]] << 8 | value & 255)
    return words

def run(rom, limit=2000, show=12):
    pc = a = 0
    ram, out = [0] * 256, []
    for tick in range(limit):
        word = rom[pc] if pc < len(rom) else 0
        opcode, operand = word >> 8, word & 255
        c = CONTROL[opcode]
        b = ram[operand] ^ (255 if c & SUB else 0)        # XOR gates flip it for SUB
        alu = (a + b + bool(c & SUB)) & 255               # and carry in adds the 1
        if tick < show:
            print(f"tick {tick:2d}  pc {pc:02x}  word {word:03x}  control {c:03x}  a {a:3d}")
        jump = c & JMP or (c & JZ and a == 0)
        # everything below happens together, on the clock edge
        next_pc = pc if c & HLT else operand if jump else (pc + 1) & 255
        if c & RAMWE: ram[operand] = a
        if c & OUTLOAD: out.append(a)
        if c & ALOAD: a = operand if c & SRC_IMM else alu if c & SRC_ALU else ram[operand]
        pc = next_pc
        if c & HLT:
            break
    return out, tick + 1

rom = assemble(PROGRAM)
print("Program ROM:", " ".join(f"{w:03x}" for w in rom))
print("Control ROM:", " ".join(f"{w:03x}" for w in CONTROL))
print()
out, ticks = run(rom)
print("...")
print(f"Output: {out}  after {ticks} clock ticks")
