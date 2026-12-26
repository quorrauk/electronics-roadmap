// A serial port: a sender and a receiver. 1 start bit (0), 8 data bits, lowest first, 1 stop bit (1).
`timescale 1ns/1ns
module uart_tx #(parameter CLOCKS = 16) (
  input wire clk, input wire reset, input wire start, input wire [7:0] data,
  output reg line, output wire busy
);
  reg [15:0] wait_count;
  reg [3:0] bits_left;
  reg [8:0] shift;
  assign busy = (bits_left != 0);
  always @(posedge clk)
    if (reset) begin line <= 1; bits_left <= 0; wait_count <= 0; shift <= 0; end
    else if (!busy) begin
      if (start) begin line <= 0; shift <= {1'b1, data}; bits_left <= 10; wait_count <= CLOCKS - 1; end
    end
    else if (wait_count != 0) wait_count <= wait_count - 1;
    else begin
      wait_count <= CLOCKS - 1;
      bits_left <= bits_left - 1;
      line <= (bits_left == 1) ? 1'b1 : shift[0];
      shift <= {1'b1, shift[8:1]};
    end
endmodule

module uart_rx #(parameter CLOCKS = 16) (
  input wire clk, input wire reset, input wire line,
  output reg [7:0] data, output reg ready
);
  reg a, b;                                   // two flip-flops: the line changes whenever it likes
  always @(posedge clk) begin a <= line; b <= a; end
  reg [15:0] wait_count;
  reg [3:0] bits_seen;
  reg running;
  always @(posedge clk) begin
    ready <= 0;
    if (reset) begin running <= 0; data <= 0; bits_seen <= 0; wait_count <= 0; end
    else if (!running) begin
      if (!b) begin running <= 1; bits_seen <= 0; wait_count <= CLOCKS / 2 - 1; end   // to the middle of the start bit
    end
    else if (wait_count != 0) wait_count <= wait_count - 1;
    else begin
      wait_count <= CLOCKS - 1;
      bits_seen <= bits_seen + 1;
      if (bits_seen == 0) begin if (b) running <= 0; end                // only a glitch
      else if (bits_seen <= 8) data <= {b, data[7:1]};
      else begin running <= 0; ready <= b; end                          // the stop bit must be 1
    end
  end
endmodule
