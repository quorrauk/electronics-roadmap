// Tries the corners and 500 random pairs, and counts the clocks.
`timescale 1ns/1ns
module testbench;
  reg clk = 0, reset = 1, start = 0;
  reg [15:0] a, b;
  wire [31:0] product;
  wire busy, done;
  always #5 clk = ~clk;
  multiplier m (clk, reset, start, a, b, product, busy, done);

  integer n, right = 0, wrong = 0, clocks;
  reg [31:0] want;

  task try(input [15:0] x, input [15:0] y);
    begin
      @(negedge clk); a = x; b = y; want = x * y; start = 1; clocks = 0;
      @(negedge clk); start = 0; a = $random; b = $random;       // the inputs may change once it has started
      while (!done && clocks < 100) begin @(negedge clk); clocks = clocks + 1; end
      if (product === want) right = right + 1;
      else begin wrong = wrong + 1; if (wrong <= 5) $display("%0d x %0d: got %0d, wanted %0d", x, y, product, want); end
    end
  endtask

  initial begin
    $dumpfile("dump.vcd"); $dumpvars;
    repeat (3) @(negedge clk); reset = 0;
    try(13, 11); try(0, 1234); try(1234, 0); try(1, 65535); try(65535, 65535); try(32768, 2);
    for (n = 0; n < 500; n = n + 1) try($random, $random);
    $display("%0d right, %0d wrong, %0d clocks each", right, wrong, clocks);
    if (right == 506 && wrong == 0) $display("PASS"); else $display("FAIL");
    $finish;
  end
endmodule
