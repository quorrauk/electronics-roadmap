// A traffic light in Verilog: a clock divider, a counter and a state machine.
`timescale 1ns/1ns
module traffic #(parameter DIVIDE = 4) (
  input  wire clk,
  input  wire reset,
  output reg  red, amber, green
);
  // 1. A counter that gives one short pulse, "tick", every DIVIDE clocks.
  reg [31:0] count;
  wire tick = (count == DIVIDE - 1);
  always @(posedge clk)
    if (reset) count <= 0;
    else count <= tick ? 0 : count + 1;

  // 2. The state, and how many ticks it has lasted.
  localparam RED = 0, RED_AMBER = 1, GREEN = 2, AMBER = 3;
  reg [1:0] state;
  reg [3:0] ticks;
  wire [3:0] last = (state == RED || state == GREEN) ? 4 : 1;   // 5 ticks or 2
  always @(posedge clk)
    if (reset) begin state <= RED; ticks <= 0; end
    else if (tick) begin
      if (ticks == last) begin state <= state + 1; ticks <= 0; end
      else ticks <= ticks + 1;
    end

  // 3. The lamps depend on the state only.
  always @(*) begin
    red   = (state == RED) || (state == RED_AMBER);
    amber = (state == RED_AMBER) || (state == AMBER);
    green = (state == GREEN);
  end
endmodule
