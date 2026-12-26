// A testbench that marks the serial link by itself. You write the three TODOs.
`timescale 1ns/1ns
module testbench;
  reg clk = 0, reset = 1, start = 0;
  reg [7:0] sent;
  wire line, busy, ready;
  wire [7:0] got;
  always #5 clk = ~clk;
  uart_tx #(.CLOCKS(16)) tx (clk, reset, start, sent, line, busy);
  uart_rx #(.CLOCKS(16)) rx (clk, reset, line, got, ready);

  integer n, right = 0, wrong = 0;

  task send_and_check(input [7:0] value);
    begin
      @(negedge clk); sent = value; start = 1;
      @(negedge clk); start = 0;
      // TODO 1: wait until ready is 1. TODO 2: compare got with value, and count right or wrong.
      wait (!busy);
      repeat (4) @(negedge clk);
    end
  endtask

  initial begin
    $dumpfile("dump.vcd"); $dumpvars;
    repeat (4) @(negedge clk);
    reset = 0;
    send_and_check(8'h55);
    // TODO 3: the edge cases 00 and FF, and then 200 random bytes ($random).
    $display("%0d right, %0d wrong", right, wrong);
    if (right == 203 && wrong == 0) $display("PASS"); else $display("FAIL");
    $finish;
  end
  initial begin #2000000 $display("FAIL: nothing arrived in time"); $finish; end
endmodule
