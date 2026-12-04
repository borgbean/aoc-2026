import { getAndSaveInput } from "./util/aoc.js";


function day4(input) {
    let result = 0;

    input = input.replaceAll(/\r?\n/g, '')
    for(let barcode of input.split(/\r?\n/g)) {
        for(let len = 1; len <= barcode.length; ++len) {
            let instructions = barcode.substring(0, len).split('');
            
            let l = 0, i = 0;
            while(l < barcode.length) {
                if(instructions[i] === barcode[l]) {
                    //OK
                } else if(barcode[l] === '?') {
                    //OK
                } else if(instructions[i] === '?') {
                    instructions[i] = barcode[l];
                } else {
                    break;
                }
                ++i;
                i %= len;
                ++l;
            }
            if(l === barcode.length) {
                result += len;
                break;
            }
        }
    }
    
    return result;
}

console.log(day4(await getAndSaveInput('4')));

