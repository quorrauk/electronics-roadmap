// Plays the processor: writes and reads over the bus, and checks what the LED does.
`timescale 1ns/1ns
module testbench;
  reg clk = 0, reset = 1, sel = 0, write = 0;
  reg [7:0] address = 0;
  reg [31:0] wdata = 0;
  wire [31:0] rdata;
  wire ready, led;
  always #5 clk = ~clk;
  led_block block (clk, reset, sel, write, address, wdata, rdata, ready, led);

  integer right = 0, wrong = 0, lit, i;
  reg [31:0] got, earlier;

  task bus_write(input [7:0] a, input [31:0] v);
    begin
      @(negedge clk); sel = 1; write = 1; address = a; wdata = v;
      @(negedge clk); while (!ready) @(negedge clk);
      sel = 0; write = 0;
    end
  endtask
  task bus_read(input [7:0] a);
    begin
      @(negedge clk); sel = 1; write = 0; address = a;
      #1 while (!ready) @(negedge clk);
      got = rdata; @(negedge clk); sel = 0;
    end
  endtask
  task check(input [31:0] want, input [8*24-1:0] what);
    if (got === want) begin right = right + 1; $display("  ok     %0s = %0d", what, got); end
    else begin wrong = wrong + 1; $display("  WRONG  %0s: got %0d, wanted %0d", what, got, want); end
  endtask
  task count_light;                                  // how many of 255 clocks is it lit?
    begin lit = 0; for (i = 0; i < 255; i = i + 1) begin @(negedge clk); if (led === 1) lit = lit + 1; end got = lit; end
  endtask

  initial begin
    $dumpfile("dump.vcd"); $dumpvars;
    repeat (3) @(negedge clk); reset = 0;
    bus_read(8'h0C); check("LED1", "the name");
    bus_write(8'h04, 64); bus_read(8'h04); check(64, "brightness reads back");
    count_light; check(0, "light while off");
    bus_write(8'h00, 1); count_light; check(64, "light at 64");
    bus_write(8'h04, 255); count_light; check(255, "light at 255");
    bus_write(8'h04, 0); count_light; check(0, "light at 0");
    bus_write(8'h04, 32'hFFFFFF10); bus_read(8'h04); check(16, "only eight bits count");
    bus_read(8'h08); earlier = got;
    bus_write(8'h08, 0); repeat (510) @(negedge clk); bus_read(8'h08);
    got = got - earlier; check(2, "rounds in 510 clocks");
    bus_write(8'h40, 99); bus_read(8'h04); check(16, "after a stray write");
    $display("%0d right, %0d wrong", right, wrong);
    if (right == 9 && wrong == 0) $display("PASS"); else $display("FAIL");
    $finish;
  end
endmodule
