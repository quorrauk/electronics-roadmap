// Multiplies two 16-bit numbers with a single adder, one bit a clock.
`timescale 1ns/1ns
module multiplier (
  input wire clk, input wire reset, input wire start,
  input wire [15:0] a, input wire [15:0] b,
  output reg [31:0] product, output reg busy, output reg done
);
  reg [15:0] times;                                  // a, held for the whole time
  reg [4:0] left;                                    // steps still to do

  // The lower half of product starts as b. Its lowest bit says if a is added to the upper half.
  // Then all of it moves one place to the right: b leaves, and the result comes in from the top.
  // TODO 1: the upper half of product, plus times if product[0] is 1. It needs 17 bits, for the carry
  wire [16:0] sum = 0;

  always @(posedge clk) begin
    done <= 0;
    if (reset) begin busy <= 0; product <= 0; left <= 0; times <= 0; end
    else if (!busy) begin
      if (start) begin times <= a; product <= {16'b0, b}; left <= 16; busy <= 1; end
    end
    else begin
      // TODO 2: put sum in front of the 15 upper bits of the lower half, 32 bits in all
      product <= product;
      left <= left - 1;
      if (left == 1) begin busy <= 0; done <= 1; end
    end
  end
endmodule
