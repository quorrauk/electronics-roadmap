// CORDIC: sine and cosine from shifts and adds, without a single multiplication.
`timescale 1ns/1ns
module cordic (                                      // 16 steps, all at work at once: one result every clock
  input wire clk, input wire [15:0] angle,           // 65536 is a full turn
  output wire signed [15:0] sine, output wire signed [15:0] cosine
);
  // atan(1), atan(1/2), atan(1/4) ... as parts of a turn, with four extra bits
  function signed [19:0] turn_of(input integer i);
    case (i)
      0: turn_of = 131072; 1: turn_of = 77376; 2: turn_of = 40884; 3: turn_of = 20753; 4: turn_of = 10417;
      5: turn_of = 5213;   6: turn_of = 2607;  7: turn_of = 1304;  8: turn_of = 652;   9: turn_of = 326;
      10: turn_of = 163;   11: turn_of = 81;   12: turn_of = 41;   13: turn_of = 20;   14: turn_of = 10;
      default: turn_of = 5;
    endcase
  endfunction

  reg signed [20:0] x [0:16], y [0:16];               // one bit more than the result needs, so nothing runs over
  reg signed [19:0] z [0:16];
  localparam signed [20:0] SHORT = 318298;           // 32760 x 16 x 0.607: all the turns make the arrow 1.647 times longer

  always @(posedge clk) begin                        // the first and last quarter as they are, the other two turned by half a turn
    x[0] <= (angle[15] ^ angle[14]) ? -SHORT : SHORT;
    y[0] <= 0;
    z[0] <= {(angle[15] ^ angle[14]) ? angle - 16'h8000 : angle, 4'b0};
  end

  genvar i;
  generate for (i = 0; i < 16; i = i + 1) begin : step
    always @(posedge clk)
      if (z[i] >= 0) begin                           // still some way to go: turn left
        // TODO 1: x loses y shifted right by i. y gains x shifted right by i. z loses turn_of(i). Shift with >>>
        x[i+1] <= x[i]; y[i+1] <= y[i]; z[i+1] <= z[i];
      end
      else begin                                     // too far: turn right
        // TODO 2: the same with all signs the other way round
        x[i+1] <= x[i]; y[i+1] <= y[i]; z[i+1] <= z[i];
      end
  end endgenerate

  assign cosine = (x[16] + 8) >>> 4;                 // the four extra bits are rounded away
  assign sine = (y[16] + 8) >>> 4;
endmodule
