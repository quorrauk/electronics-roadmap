// A 440 Hz sine on one pin of a Tang Nano 9K. Use it together with your cordic module.
module tone (input wire clk, output wire pin);       // clk: 27 MHz
  reg [31:0] phase;                                  // a full turn is 2^32. 440 x 2^32 / 27,000,000 = 69,992 for each clock
  initial phase = 0;
  always @(posedge clk) phase <= phase + 69992;

  wire signed [15:0] sine, cosine;
  cordic c (clk, phase[31:16], sine, cosine);

  // One-bit sigma-delta: add the level again and again. The carry is the output
  wire [15:0] level = {~sine[15], sine[14:0]};       // -32768..32767 becomes 0..65535
  reg [16:0] sum;
  initial sum = 0;
  always @(posedge clk) sum <= {1'b0, sum[15:0]} + {1'b0, level};
  assign pin = sum[16];
endmodule
