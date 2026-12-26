// A small chip that can be tested from outside: an adder that adds up, with a scan chain through its flip-flops.
`timescale 1ns/1ns
module scan_flop (                                   // a flip-flop with a side door
  input wire clk, input wire test, input wire d, input wire from_chain, output reg q
);
  // TODO 1: at each clock, q takes from_chain while test is 1, and otherwise d
  always @(posedge clk) q <= d;
endmodule

module chip (
  input wire clk, input wire test, input wire scan_in, output wire scan_out,
  input wire [3:0] in, output wire [3:0] sum, output wire carry
);
  wire [3:0] a, s;                                   // a: the input, one clock later. s: the running sum
  wire [4:0] c;
  wire [3:0] p, g, t, next;
  assign c[0] = 1'b0;
  genvar i;
  generate for (i = 0; i < 4; i = i + 1) begin : bit_
    xor x1 (p[i], a[i], s[i]);
    and a1 (g[i], a[i], s[i]);
    and a2 (t[i], p[i], c[i]);
    or  o1 (c[i + 1], g[i], t[i]);
    xor x2 (next[i], p[i], c[i]);
  end endgenerate

  wire k;                                            // the flip-flop that keeps the carry
  // TODO 2: join them into one chain: scan_in -> a[0], a[0] -> a[1] ... a[3] -> s[0] ... s[3] -> k -> scan_out
  wire [8:0] chain = 9'b0;
  scan_flop fa [3:0] (clk, test, in, chain[3:0], a);
  scan_flop fs [3:0] (clk, test, next, chain[7:4], s);
  scan_flop fk (clk, test, c[4], chain[8], k);
  assign scan_out = k;
  assign sum = s;
  assign carry = k;
endmodule
