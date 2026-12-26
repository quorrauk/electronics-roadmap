// The test machine in the factory: shifts patterns in and results out, and breaks each wire once to see if it notices.
`timescale 1ns/1ns
module testbench;
  reg clk = 0, test = 0, scan_in = 0;
  reg [3:0] in = 0;
  wire scan_out, carry;
  wire [3:0] sum;
  chip dut (clk, test, scan_in, scan_out, in, sum, carry);
  always #5 clk = ~clk;

  integer i, n, node, value, found = 0, total = 0, normal_ok, patterns;
  reg [8:0] load, got, want;
  reg caught;

  function [8:0] expected(input [8:0] state, input [3:0] x);           // what a good chip holds one clock later
    reg [4:0] r;
    begin r = state[3:0] + state[7:4]; expected = {r[4], r[3:0], x}; end
  endfunction

  task try(input [8:0] pattern, input [3:0] x);      // shift in, one normal clock, shift out
    begin
      test = 1;
      for (i = 8; i >= 0; i = i - 1) begin scan_in = pattern[i]; @(negedge clk); end
      test = 0; in = x; @(negedge clk);
      test = 1;
      for (i = 8; i >= 0; i = i - 1) begin got[i] = scan_out; scan_in = 0; @(negedge clk); end
      want = expected(pattern, x);
      if (got !== want) caught = 1;
    end
  endtask

  task all_patterns(input integer many);
    begin
      caught = 0;
      for (n = 0; n < many && !caught; n = n + 1)
        case (n)
          0: try(9'h000, 4'h0);  1: try(9'h0FF, 4'hF);  2: try(9'h05A, 4'h5);  3: try(9'h0A5, 4'hA);
          4: try(9'h00F, 4'h3);  5: try(9'h0F0, 4'hC);  6: try(9'h01F, 4'h9);  7: try(9'h0F1, 4'h6);
        endcase
    end
  endtask

  task break_and_test(input integer many);           // each of 20 wires, once stuck at 0 and once at 1
    begin
      found = 0; total = 0;
      for (node = 0; node < 20; node = node + 1) for (value = 0; value < 2; value = value + 1) begin
        case ({node[4:0], value[0]})
          {5'd0,1'b0}: force dut.p[0]=0; {5'd0,1'b1}: force dut.p[0]=1; {5'd1,1'b0}: force dut.p[1]=0; {5'd1,1'b1}: force dut.p[1]=1;
          {5'd2,1'b0}: force dut.p[2]=0; {5'd2,1'b1}: force dut.p[2]=1; {5'd3,1'b0}: force dut.p[3]=0; {5'd3,1'b1}: force dut.p[3]=1;
          {5'd4,1'b0}: force dut.g[0]=0; {5'd4,1'b1}: force dut.g[0]=1; {5'd5,1'b0}: force dut.g[1]=0; {5'd5,1'b1}: force dut.g[1]=1;
          {5'd6,1'b0}: force dut.g[2]=0; {5'd6,1'b1}: force dut.g[2]=1; {5'd7,1'b0}: force dut.g[3]=0; {5'd7,1'b1}: force dut.g[3]=1;
          {5'd8,1'b0}: force dut.t[0]=0; {5'd8,1'b1}: force dut.t[0]=1; {5'd9,1'b0}: force dut.t[1]=0; {5'd9,1'b1}: force dut.t[1]=1;
          {5'd10,1'b0}: force dut.t[2]=0; {5'd10,1'b1}: force dut.t[2]=1; {5'd11,1'b0}: force dut.t[3]=0; {5'd11,1'b1}: force dut.t[3]=1;
          {5'd12,1'b0}: force dut.next[0]=0; {5'd12,1'b1}: force dut.next[0]=1; {5'd13,1'b0}: force dut.next[1]=0; {5'd13,1'b1}: force dut.next[1]=1;
          {5'd14,1'b0}: force dut.next[2]=0; {5'd14,1'b1}: force dut.next[2]=1; {5'd15,1'b0}: force dut.next[3]=0; {5'd15,1'b1}: force dut.next[3]=1;
          {5'd16,1'b0}: force dut.c[1]=0; {5'd16,1'b1}: force dut.c[1]=1; {5'd17,1'b0}: force dut.c[2]=0; {5'd17,1'b1}: force dut.c[2]=1;
          {5'd18,1'b0}: force dut.c[3]=0; {5'd18,1'b1}: force dut.c[3]=1; {5'd19,1'b0}: force dut.c[4]=0; {5'd19,1'b1}: force dut.c[4]=1;
        endcase
        all_patterns(many);
        total = total + 1; if (caught) found = found + 1; else if (many == 8) $display("  missed: wire %0d stuck at %0d", node, value);
        release dut.p; release dut.g; release dut.t; release dut.next;
        release dut.c[1]; release dut.c[2]; release dut.c[3]; release dut.c[4];
      end
    end
  endtask

  initial begin
    $dumpfile("dump.vcd"); $dumpvars;
    repeat (2) @(negedge clk);
    all_patterns(8); normal_ok = !caught;
    if (normal_ok) $display("A good chip passes all 8 patterns"); else $display("Even a good chip fails: got %b, wanted %b", got, want);
    if (normal_ok) for (patterns = 1; patterns <= 8; patterns = patterns * 2) begin
      break_and_test(patterns); $display("%0d pattern(s) catch %0d of %0d faults", patterns, found, total);
    end
    if (normal_ok && found == total - 1)      // one of the faults changes nothing at all, so no test can find it
      $display("PASS"); else $display("FAIL");
    $finish;
  end
endmodule
