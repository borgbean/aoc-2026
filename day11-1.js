import { getAndSaveInput } from "./util/aoc.js";

function day11(input) {
    let acc = 2026;
    
    for(let instruction of input.split(/\r?\n/)) {
        let [_, __, a, operator, b, ___, ____, sign, c] = instruction.split(' ');
        
        if(sign) {
            if(sign === '>' && acc <= Number(c)) { continue; }
            if(sign === '<' && acc >= Number(c)) { continue; }
        }
        
        let invert = operator === '-' ? -1 : 1;
        if(a === 'acc') {
            acc = (acc) + (invert*Number(b));
        } else {
            acc = (Number(a)) + (invert*acc);
        }
    }
    
    console.log(acc);
}

console.time()
console.log(day11(await getAndSaveInput('11')));
console.timeEnd()
