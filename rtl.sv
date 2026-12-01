module four_lane_sorter(
    input logic clk,
    input logic rst,
    input logic [15:0] values,
    input logic load_values,
    input logic advance,
    output logic [15:0] lanes,
    output logic [1:0] stage
);
function automatic [7:0] pair_sort(input [3:0] a, input [3:0] b);
    pair_sort = (a<=b) ? {b,a} : {a,b};
endfunction
always_ff @(posedge clk) begin
    if (rst) begin lanes<=0; stage<=0; end
    else if (load_values) begin lanes<=values; stage<=0; end
    else if (advance && stage!=3) begin
        stage<=stage+1'b1;
        case (stage)
            0: begin
                lanes[7:0]<=pair_sort(lanes[3:0],lanes[7:4]);
                lanes[15:8]<=pair_sort(lanes[11:8],lanes[15:12]);
            end
            1: begin
                {lanes[11:8],lanes[3:0]}<=pair_sort(lanes[3:0],lanes[11:8]);
                {lanes[15:12],lanes[7:4]}<=pair_sort(lanes[7:4],lanes[15:12]);
            end
            2: lanes[11:4]<=pair_sort(lanes[7:4],lanes[11:8]);
        endcase
    end
end
endmodule
