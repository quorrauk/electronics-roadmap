// A traffic light in Verilog: a clock divider, a counter and a state machine.
`timescale 1ns/1ns
module traffic #(parameter DIVIDE = 4) (
  input  wire clk,
  input  wire reset,
  output reg  red, amber, green
);
  // 1. A counter that gives one short pulse, "tick", every DIVIDE clocks.
  reg [31:0] count;
  wire tick = 0;                      // TODO: 1 when count has reached DIVIDE - 1
  always @(posedge clk)
    if (reset) count <= 0;
    else count <= count;              // TODO: back to 0 on a tick, otherwise one more

  // 2. The state, and how many ticks it has lasted.
  localparam RED = 0, RED_AMBER = 1, GREEN = 2, AMBER = 3;
  reg [1:0] state;
  reg [3:0] ticks;
  always @(posedge clk)
    if (reset) begin state <= RED; ticks <= 0; end
    else if (tick) begin
      ticks <= ticks + 1;
      // TODO: red for 5 ticks, red and amber for 2, green for 5, amber for 2.
      //       When a state's time is up, set the next state and put ticks back to 0.
    end

  // 3. The lamps depend on the state only.
  always @(*) begin
    red   = (state == RED);           // TODO: red is also on in RED_AMBER
    amber = 0;                        // TODO
    green = 0;                        // TODO
  end
endmodule
