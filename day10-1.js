import { getAndSaveInput } from "./util/aoc.js";


const DIRECTIONS = [
    [0, 1],
    [1, 0],
    [-1, 0],
    [0, -1]
];

function day10(input) {
    let regions = input.split(/[\r\n]{2}/);
    
    let result = 1;
    
    for(let regionS of regions) {
        let region = regionS.split(/\r?\n/).map(x => x.split(''));
        
        //robots are always on the second line
        let steps = 0;
        for(let j = 1; j < regions[0].length; ++j) {
            if(region[1][j] === '@') {
                steps += saveRobot(region, 1, j);
            }
        }
        
        
        result *= steps;
    }
    
    return result;
    
    
    function saveRobot(region, i, j) {
        
        let q = [[i, j]];
        let q2 = [];
        let d = 0;
        
        while(q.length + q2.length) {
            if(!q.length) {
                [q, q2] = [q2, q];
                d += 1;
                continue;
            }
            let [i, j] = q.pop();
            
            for(let dir of DIRECTIONS) {
                let [i2, j2] = [i+dir[0], j+dir[1]];
                if(i2 < 0 || j2 < 0 || i2 >= region.length || j2 >= region[0].length) { continue; }
                
                if(region[i2][j2] === '.') {
                    q2.push([i2, j2]);
                    region[i2][j2] = null;
                } else if(region[i2][j2] === 'S') {
                    return d + 1;
                }
            }
        }
        throw new Error('not found');
    }
}

console.time()
console.log(day10(await getAndSaveInput('10')));
console.timeEnd()
