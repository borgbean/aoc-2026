import { getAndSaveInput } from "./util/aoc.js";


function day3(input) {
    let lines = input.split(/\r?\n/g);
    let w = lines[0].length;
    let h = lines[1].length;
    
    let count = 0;
    
    for(let y1 = 0; y1 < h; ++y1) {
        for(let x1 = 0; x1 < w; ++x1) {
            if(lines[y1][x1] !== '#') { continue; }
            for(let y2 = y1 + 1; y2 < h; ++y2) {
                let x2 = (y2 - y1) + x1;
                    if(
                        lines[y1][x1] === '#' &&
                        lines[y1][x2] === '#' &&
                        lines[y2][x1] === '#' &&
                        lines[y2][x2] === '#'
                    ) {
                        ++count;
                    }
            }
        }
    }
    
    return count;
}

console.log(day3(await getAndSaveInput('3')));
