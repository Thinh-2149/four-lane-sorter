`timescale 1ns/1ps
module test;
    logic clk;
    logic rst;
    logic [15:0] values;
    logic load_values;
    logic advance;
    logic [15:0] lanes;
    logic [1:0] stage;
    four_lane_sorter dut(.*);
    integer csv, cycle=0, checks=0, i;
    task tick;
        begin
            #4; clk=1; #1; cycle=cycle+1;
            $fwrite(csv,"%0d,%0h,%0h,%0h,%0h,%0h\n",cycle,values,load_values,advance,lanes,stage);
            #4; clk=0; #1;
        end
    endtask
    task check(input logic passed, input string message);
        begin
            checks=checks+1;
            if(passed !== 1'b1) $fatal(1,"Cycle %0d: %s",cycle,message);
        end
    endtask
integer a,b,c,d,permutations;
task sort4(input [15:0] sample, input [15:0] expected);
    begin
        values=sample; load_values=1; tick; load_values=0;
        advance=0; tick; check(stage==0 && lanes==sample,"loaded lanes hold");
        advance=1; repeat(3) tick;
        check(stage==3 && lanes==expected,"sorted output preserves values");
    end
endtask
    initial begin
        $dumpfile("build/trace.vcd"); $dumpvars(0,test);
        csv=$fopen("build/samples.csv","w");
        if(!csv) $fatal(1,"Cannot open sample file");
        $fdisplay(csv,"cycle,values,load_values,advance,lanes,stage");
        clk=0; rst=1; values=0; load_values=0; advance=0;
        tick; rst=0;
        permutations=0;
        for(a=0;a<4;a=a+1) for(b=0;b<4;b=b+1)
        for(c=0;c<4;c=c+1) for(d=0;d<4;d=d+1)
        if(a!=b && a!=c && a!=d && b!=c && b!=d && c!=d) begin
            sort4({d[3:0],c[3:0],b[3:0],a[3:0]},16'h3210); permutations=permutations+1;
        end
        check(permutations==24,"all permutations");
        sort4(16'h2727,16'h7722); sort4(16'h0f0f,16'hff00);
        $display("PASS: %0d checks, %0d clock edges",checks,cycle);
        $fclose(csv); $finish;
    end
    initial begin #1000000; $fatal(1,"Testbench timeout"); end
endmodule
