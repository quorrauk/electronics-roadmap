// An LED block that a processor sees as four words of memory.
`timescale 1ns/1ns
module led_block (
  input wire clk, input wire reset,
  input wire sel, input wire write, input wire [7:0] address, input wire [31:0] wdata,
  output reg [31:0] rdata, output wire ready, output wire led
);
  // 00 CONTROL (bit 0: on)   04 BRIGHT (0 to 255)   08 ROUNDS (read only)   0C NAME (read only)
  reg on;
  reg [7:0] bright, count;
  reg [31:0] rounds;
  assign ready = 1;                                  // it answers in the same clock, so nobody has to wait

  always @(posedge clk)
    if (reset) begin on <= 0; bright <= 0; end
    else if (sel && write)
      case (address)
        // TODO 1: 00 sets on from bit 0 of wdata, and 04 sets bright from its lowest eight bits
        default: ;
      endcase

  always @*
    case (address)
      8'h00: rdata = {31'b0, on};
      // TODO 2: 04 gives bright, filled up with zeros. 08 gives rounds. 0C gives the four letters "LED1"
      default: rdata = 0;
    endcase

  always @(posedge clk)                              // counts 0 to 254, over and over
    if (reset) begin count <= 0; rounds <= 0; end
    else if (count == 254) begin count <= 0; rounds <= rounds + 1; end
    else count <= count + 1;

  // TODO 3: the LED is lit if the block is on and count is below bright
  assign led = 0;
endmodule
