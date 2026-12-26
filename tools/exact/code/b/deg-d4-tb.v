// Runs the traffic light and prints every change, with the time in ticks.
`timescale 1ns/1ns
module testbench;
  reg clk = 0, reset = 1;
  wire red, amber, green;
  traffic #(.DIVIDE(4)) dut (clk, reset, red, amber, green);
  always #5 clk = ~clk;                       // one clock every 10 ns, so one tick every 40 ns

  integer changes = 0, bad = 0;
  reg [2:0] was;
  always @(negedge clk) if (!reset && {red, amber, green} !== was) begin
    $display("tick %2d   red %b  amber %b  green %b", ($time - 20) / 40, red, amber, green);
    was = {red, amber, green};
    changes = changes + 1;
    if (green && (red || amber)) bad = bad + 1;
  end

  initial begin
    $dumpfile("dump.vcd"); $dumpvars;         // for the picture
    #20 reset = 0;
    #(40 * 30);
    if (changes == 9 && bad == 0) $display("PASS");
    else $display("FAIL: %0d changes in 30 ticks, expected 9. Unsafe: %0d", changes, bad);
    $finish;
  end
endmodule
