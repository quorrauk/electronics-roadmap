// Two clocks that know nothing of each other, and a flip-flop that gets confused.
`timescale 1ns/1ps
module shaky_ff (input wire clk, input wire d, output reg q);
  // If d changes just around the clock edge, q hangs in between (x) for a while, and then falls to either side
  realtime changed;
  real hang;
  integer seed;
  initial begin q = 0; changed = -100; seed = 7; end
  always @(d) changed = $realtime;
  always @(posedge clk) begin
    #0.05;                                           // the hold time
    if ($realtime - changed < 0.25) begin
      testbench.shaken = testbench.shaken + 1;
      q <= 1'bx;
      hang = 0.2 + $dist_exponential(seed, 400) / 1000.0;             // mostly short, rarely long
      #(hang > 9 ? 9 : hang) q <= $random;
    end
    else q <= d;
  end
endmodule

module testbench;
  integer shaken = 0, reads = 0, unsettled = 0, jumps = 0;
  reg clk_a = 0, clk_b = 0;
  always #6.85 clk_a = ~clk_a;                       // 73 MHz
  always #5 clk_b = ~clk_b;                          // 100 MHz, so clk_b looks more often than the counter moves
  wire [3:0] count, seen;
  crossing c (clk_a, clk_b, count, seen);

  reg [3:0] last = 0, step;
  always @(posedge clk_b) if ($realtime > 200) begin
    #1;                                              // the logic behind it needs the other 9 of the 10 ns
    reads = reads + 1;
    if (^seen === 1'bx) unsettled = unsettled + 1;
    else begin
      step = seen - last;                          // the counter goes up by 0 or 1 between two looks
      if (step > 1 && reads > 1) begin jumps = jumps + 1; if (jumps <= 3) $display("  jumped from %0d to %0d", last, seen); end
      last = seen;
    end
  end

  initial begin
    $dumpfile("dump.vcd"); $dumpvars;
    #2000 $dumpoff;                                  // the first 2 microseconds are enough to look at
    #998000;
    $display("%0d readings. %0d flip-flops were caught in between", reads, shaken);
    $display("%0d readings were not settled, and %0d jumped", unsettled, jumps);
    if (shaken > 100 && unsettled == 0 && jumps == 0) $display("PASS"); else $display("FAIL");
    $finish;
  end
endmodule
