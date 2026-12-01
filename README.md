# Four-Lane Sorting Network

Load four unsigned nibbles with lane 0 in bits 3:0. Each enabled edge applies one parallel comparison stage. Five compare/exchange units are scheduled as two, two and one. Load takes precedence over advance.

[Interactive demo](https://thinh-2149.github.io/four-lane-sorter/) · [GitHub Actions](https://github.com/Thinh-2149/four-lane-sorter/actions/workflows/verify.yml)

## Block diagram

```mermaid
flowchart LR
    n0["Four input lanes"]
    n1["Pairwise comparators"]
    n2["Lane registers"]
    n3["Sorted lanes"]
    n0 --> n1 --> n2 --> n3
```

## Signal interface

| Signal | Direction | Width | Meaning |
| --- | --- | ---: | --- |
| `clk` | Input | 1 | Rising-edge clock. |
| `rst` | Input | 1 | Synchronous active-high reset. |
| `values` | Input | 16 | Four packed 4-bit input lanes, lane 0 in the low nibble. |
| `load_values` | Input | 1 | Start a new network evaluation. |
| `advance` | Input | 1 | Reveal one comparison stage. |
| `lanes` | Output | 16 | Current values in low-to-high lane order. |
| `stage` | Output | 2 | Completed stages from 0 to 3. |

All sequential state changes on the rising edge of `clk`. Assert `rst` high across a rising edge to reset the controller. Inputs are assumed synchronous in this educational design.

## Try the lab

- **All permutations.** Sort 24 input orders.
- **Duplicate values.** Preserve two 2s and two 7s.
- **Minimum and maximum.** Preserve both 0s and 15s.

The live controls use an independent JavaScript model. Open **Recorded RTL samples** for post-edge values written by the SystemVerilog testbench. Hardware ports are hexadecimal, and the cycle counter is decimal. The sample viewer lets you choose any contiguous window from the run.

## Reproduce

On Ubuntu, install Icarus Verilog, Yosys, Node.js and Bash. From the repository root run:

```sh
bash verify.sh
python3 -m http.server 8000 --directory dist
```

Open `http://localhost:8000`. The self-checking testbench stops on the first mismatch. The script also synthesizes the design and checks the netlist with Yosys. The **rtl-verification** Actions artifact includes `trace.vcd`, CSV and JSON samples, simulation and synthesis logs, and the synthesized JSON netlist. After deployment, a browser check opens the public page at 390 px, runs the three scenarios, checks the source link and opens the recorded samples.
