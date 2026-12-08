import { getAndSaveInput } from "./util/aoc.js";

function day8(input) {
    
    let [seedS, startS, lenS] = input.trim().split(/\r?\n/);
    
    let seed = seedS.split(': ')[1];
    let start = Number(startS.split(': ')[1]);
    let len = Number(lenS.split(': ')[1]);
    
    let str = seed;
    for(let n = 1; str.length < (start + len + 1); ++n) {
        let rev = str.substring(n-1, n+n-1).split('').reverse().join('');
        str += rev;
    }
    
    return str.substring(start-1, start+len-1);
}

console.time()
console.log(day8(await getAndSaveInput('8')));
console.timeEnd()
