// Getting a signal, and a whole number, from one clock into another.
`timescale 1ns/1ps
module sync2 (input wire clk, input wire in, output wire out);        // for one single bit
  // TODO 1: two flip-flops in a row, a and then b, and out is b. Use the module shaky_ff twice
  shaky_ff only (clk, in, out);
endmodule

module crossing (                                    // a counter runs on clk_a, and clk_b wants to know its value
  input wire clk_a, input wire clk_b,
  output reg [3:0] count, output wire [3:0] seen
);
  initial count = 0;
  always @(posedge clk_a) count <= count + 1;

  reg [3:0] sent;
  wire [3:0] arrived;
  initial sent = 0;
  // TODO 2: send Gray code: the number, exclusive-or the number shifted right by one
  always @(posedge clk_a) sent <= count;
  sync2 s0 (clk_b, sent[0], arrived[0]);
  sync2 s1 (clk_b, sent[1], arrived[1]);
  sync2 s2 (clk_b, sent[2], arrived[2]);
  sync2 s3 (clk_b, sent[3], arrived[3]);
  // TODO 3: turn it back: the top bit stays, and each lower bit is arrived[i] ^ seen[i + 1]
  assign seen = arrived;
endmodule
