// Compares 4096 angles with the exact sine and cosine.
`timescale 1ns/1ns
module testbench;
  reg clk = 0;
  reg [15:0] angle = 0;
  wire signed [15:0] sine, cosine;
  always #5 clk = ~clk;
  cordic c (clk, angle, sine, cosine);

  localparam LATE = 17;                              // one clock to begin, and 16 steps
  integer n, off, worst = 0, checked = 0;
  real turn;

  function integer distance(input integer a, input real b);
    distance = (a > b) ? $rtoi(a - b + 0.999) : $rtoi(b - a + 0.999);
  endfunction

  initial begin
    $dumpfile("dump.vcd"); $dumpvars;
    for (n = 0; n < 4096 + LATE; n = n + 1) begin
      @(negedge clk);
      if (n >= LATE) begin                           // what comes out now went in 17 clocks ago
        turn = 6.283185307 * (n - LATE) / 4096.0;
        off = distance(sine, 32760 * $sin(turn)); if (off > worst) worst = off;
        off = distance(cosine, 32760 * $cos(turn)); if (off > worst) worst = off;
        checked = checked + 1;
        if ((n - LATE) % 512 == 0) $display("%4d degrees: sine %6d  cosine %6d", (n - LATE) * 360 / 4096, sine, cosine);
      end
      angle = n * 16;
    end
    $display("%0d angles in %0d clocks. Worst error: %0d of 32760", checked, n, worst);
    if (checked == 4096 && worst <= 4) $display("PASS"); else $display("FAIL");
    $finish;
  end
endmodule
