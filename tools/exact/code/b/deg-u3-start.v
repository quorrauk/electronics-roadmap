// A data mover (DMA): copies a block of memory while the processor does something else.
`timescale 1ns/1ns
module memory (                                      // 256 words. One side reads, the other writes
  input wire clk,
  input wire [7:0] raddr, output reg [15:0] rdata,
  input wire we, input wire [7:0] waddr, input wire [15:0] wdata
);
  reg [15:0] cell_ [0:255];
  always @(posedge clk) begin
    rdata <= cell_[raddr];                           // the answer comes one clock after the question
    if (we) cell_[waddr] <= wdata;
  end
endmodule

module mover (
  input wire clk, input wire reset, input wire start,
  input wire [7:0] from, input wire [7:0] to, input wire [7:0] length,
  output reg [7:0] raddr, input wire [15:0] rdata,
  output reg we, output reg [7:0] waddr, output wire [15:0] wdata,
  output wire busy, output reg done
);
  reg [7:0] to_read, to_write;                       // how many are still to be asked for, and to be written
  reg [7:0] next_to;
  reg asked;                                         // a question went out in the last clock
  assign busy = (to_write != 0);
  assign wdata = rdata;

  always @(posedge clk) begin
    done <= 0; we <= 0; asked <= 0;
    if (reset) begin to_read <= 0; to_write <= 0; raddr <= 0; waddr <= 0; next_to <= 0; end
    else if (!busy) begin
      if (start && length != 0) begin raddr <= from; next_to <= to; to_read <= length - 1; to_write <= length; asked <= 1; end
    end
    else begin
      // TODO 1: if there's still something to read, ask for the next address, count to_read down, and set asked
      // TODO 2: if asked is 1, the answer will be there in the next clock. So write then: set we, waddr and the next next_to
      if (we) begin to_write <= to_write - 1; if (to_write == 1) done <= 1; end
    end
  end
endmodule
