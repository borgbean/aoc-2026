import { getAndSaveInput } from "./util/aoc.js";

const ORDER = new Map('roygbv'.split('').map((x, idx) => [x, idx]));

function day2(program) {
    let counts = new Array(6).fill(0);
    for(let step of program) {
        counts[ORDER.get(step)] += 1;
    }
    
    let result = 0, pos = 0;
    for(let i = 0; i < program.length; ++i) {
        let next = pos;
        while(!counts[next]) {
            next = (ORDER.size + next - 1) % ORDER.size;
        }

        result += (5 + next - pos) % 6 + 1;
        pos = next;
        counts[next] -= 1;
    }
    
    return result;
}

console.log(day2(await getAndSaveInput('2')));
