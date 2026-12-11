import { getAndSaveInput } from "./util/aoc.js";

function day11(input) {
    let instructions = [];
    for(let instruction of input.split(/\r?\n/)) {
        let [_, __, a, operator, b, ___, ____, sign, c] = instruction.split(' ');
        
        instructions.push([a === 'acc' ? 'acc' : Number(a), operator, b === 'acc' ? 'acc' : Number(b), sign, Number(c)]);
    }
    
    let prevRanges = [[2026, 2026]]
    for(let instructionIdx = instructions.length-1; instructionIdx >= 0; --instructionIdx) {
        let nextRanges = [];
        
        let instruction = instructions[instructionIdx];
        let [a, operator, b, sign, c] = instruction;
        
        for(let range of prevRanges) {
            let l = range[0], r = range[1];
            
            let nextL, nextR;
            if(b === 'acc') {
                if(operator === '-') {
                    nextL = a - l;
                    nextR = a - r;
                } else {
                    throw new Error('not implemented')
                }
            } else if(a === 'acc') {
                if(operator === '-') {
                    throw new Error('not implemented')
                } else {
                    nextL = l - b;
                    nextR = r - b;
                }
            }
            
            let tmp = Math.min(nextL, nextR);
            nextR = Math.max(nextL, nextR);
            nextL = tmp;
            
            if(sign) {
                //conditional
                if(sign === '<') {
                    //if vals in rage are >=, instruction is not applied
                    if(nextR >= c) {
                        /*some part of range (or all) needs to be removed -
                        possibly added back below*/
                        nextRanges.push(...subtract(nextL, nextR, c, Infinity));
                    } else {
                        //recycle object lul
                        range[0] = nextL, range[1] = nextR;
                        nextRanges.push(range);
                    }
                    
                    if(r >= c) {
                        //also possible to just not do it
                        nextRanges.push(...subtract(l, r, -Infinity, c-1));
                    }
                } else {
                    if(nextL <= c) {
                        nextRanges.push(...subtract(nextL, nextR, -Infinity, c))
                    } else {
                        //recycle object lul
                        range[0] = nextL, range[1] = nextR;
                        nextRanges.push(range);
                    }
                    if(l <= c) {
                        //also possible to just not do it
                        nextRanges.push(...subtract(l, r, c+1, Infinity));
                    }
                }
            } else {
                //recycle object lul
                range[0] = nextL, range[1] = nextR;
                nextRanges.push(range);
            }
        }
        prevRanges = collapseRanges(nextRanges);
    }
    
    return sumRanges(prevRanges)
    
    function sumRanges(ranges) {
        let sum = 0;
        for(let [l, r] of ranges) {
            sum += 1 + r - l;
        }
        return sum;
    }
    
    function collapseRanges(ranges) {
        ranges.sort((a, b) => a[0]-b[0])
        
        let l = 0;
        
        for(let i = 1; i < ranges.length; ++i) {
            if(ranges[i][0] <= (ranges[l][1]+1)) {
                ranges[l][1] = Math.max(ranges[l][1], ranges[i][1]);
            } else {
                ranges[++l] = ranges[i];
            }
        }
        
        ranges.length = l+1;
        
        return ranges;
    }
    
    //NOTE: inclusive!!!! [1, 10] - [1,2] -> [3,10]
    function subtract(l, r, subL, subR) {
        if(subL <= l && subR >= r) { return []; }
        
        if(subL <= l) {
            return [[Math.max(subR+1, l), r]];
        }
        if(subR >= r) {
            return [[l, Math.min(subL-1, r)]];
        }
        
        //in the middle :(
        return [
            [l, subL - 1],
            [subR + 1, r]
        ];
    }
}

console.time()
console.log(day11(await getAndSaveInput('11')));
console.timeEnd()
