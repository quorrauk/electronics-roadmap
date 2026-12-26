// Keeps its own copy of the memory, and compares every word after each move.
`timescale 1ns/1ns
module testbench;
  reg clk = 0, reset = 1, start = 0;
  reg [7:0] from = 0, to = 0, length = 0;
  wire [7:0] raddr, waddr;
  wire [15:0] rdata, wdata;
  wire we, busy, done;
  always #5 clk = ~clk;
  memory mem (clk, raddr, rdata, we, waddr, wdata);
  mover dma (clk, reset, start, from, to, length, raddr, rdata, we, waddr, wdata, busy, done);

  reg [15:0] model [0:255];
  integer i, n, right = 0, wrong = 0, clocks, bad;

  task move(input [7:0] f, input [7:0] t, input [7:0] len);
    begin
      for (i = 0; i < len; i = i + 1) model[(t + i) & 255] = model[(f + i) & 255];   // what should happen, word by word
      @(negedge clk); from = f; to = t; length = len; start = 1; clocks = 0;
      @(negedge clk); start = 0;
      while (!done && clocks < 2000) begin @(negedge clk); clocks = clocks + 1; end
      if (clocks == 2000 && wrong < 3) $display("%0d words from %0d to %0d: never finished", len, f, t);
      bad = 0;
      for (i = 0; i < 256; i = i + 1) if (mem.cell_[i] !== model[i]) bad = bad + 1;
      if (bad == 0 && clocks < 2000) right = right + 1;
      else begin wrong = wrong + 1; if (bad && wrong <= 3) $display("%0d words from %0d to %0d: %0d wrong in memory", len, f, t, bad); end
      for (i = 0; i < 256; i = i + 1) mem.cell_[i] = model[i];
    end
  endtask

  initial begin
    $dumpfile("dump.vcd"); $dumpvars;
    for (i = 0; i < 256; i = i + 1) begin model[i] = $random; mem.cell_[i] = model[i]; end
    repeat (3) @(negedge clk); reset = 0;
    move(0, 128, 1); move(10, 200, 5); move(0, 128, 100);
    $display("100 words took %0d clocks", clocks);
    for (n = 0; n < 60; n = n + 1) move($random & 63, 128 + ($random & 63), 1 + ($random & 63));
    $display("%0d right, %0d wrong", right, wrong);
    if (right == 63 && wrong == 0) $display("PASS"); else $display("FAIL");
    $finish;
  end
endmodule
