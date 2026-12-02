import { getAndSaveInput } from "./util/aoc.js";

const ORDER = new Map('roygbv'.split('').map((x, idx) => [x, idx]));

function day2(program) {
    let pos = 0, result = 0;
    for(let next of program.split('')) {
        result += ((5 + ORDER.get(next) - pos) % 6) + 1;

        pos = ORDER.get(next);
    }
    
    return result;
}

console.log(day2(await getAndSaveInput('2')));
