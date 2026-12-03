import { getAndSaveInput } from "./util/aoc.js";


function day3(input) {
    let lines = input.split(/\r?\n/g);
    let w = lines[0].length;
    let h = lines[1].length;

    let count = 0;

    //top left
    for (let y1 = 0; y1 < h; ++y1) {
        for (let x1 = 0; x1 < w; ++x1) {
            if (lines[y1][x1] !== '#') { continue; }
            
            //top right
            for (let y2 = y1; y2 < h; ++y2) {
                for (let x2 = x1+1; x2 < w; ++x2) {
                    if (lines[y2][x2] !== '#') { continue; }
                    
                    let dy = y2 - y1;
                    let dx = x2 - x1;
                    
                    //bottom left
                    let y3 = y1 + dx;
                    let x3 = x1 - dy;
                    
                    if(y3 >= h || x3 < 0) { break; }
                    
                    //bottom right
                    let y4 = y3 + dy;
                    let x4 = x3 + dx;
                    
                    if(y4 >= h || x4 >= h) { break; }
                    
                    if (lines[y3][x3] === '#' && lines[y4][x4] === '#') {
                        ++count;
                    }
                }
            }
        }
    }

    return count;
}

console.log(day3(await getAndSaveInput('3')));
