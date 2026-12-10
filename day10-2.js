import { getAndSaveInput } from "./util/aoc.js";
import MinHeapMap from "./util/heap.js";


const DIRECTIONS = [
    [0, 1],
    [1, 0],
    [-1, 0],
    [0, -1]
];

function day10(input) {
    let regions = input.trim().split(/[\r\n]{2}/);

    let result = 1;

    for (let regionS of regions) {
        let region = regionS.split(/\r?\n/).map(x => x.split(''));

        //robots are always on the second line
        let robots = [];
        let safeSpots = [];

        for (let j = 1; j < regions[0].length; ++j) {
            if (region[1][j] === '@') {
                robots.push(j);
            }
            if(region[region.length-2][j] === 'S') {
                safeSpots.push(j);
            }
        }
        
        
        result *= saveRobots(region, robots, safeSpots);
    }

    return result;


    function saveRobots(region, robots, safeSpots) {
        let w = region[0].length, h = region.length;
        
        let heap = new MinHeapMap([], 0, true, (a, b) => a.pri - b.pri );

        {
            let heapObj = {
                pri: -1,
                positions: robots.map(j => [1, j]),
                steps: 0
            }
            heap.push(heapObj);
        }
        
        let costs = region.map(x => new Int32Array(x.length).fill(-1));
        for(let j of safeSpots) {
            computeDistances(costs, region, region.length-2, j);
        }
        
        let seen = new Map();

        while (heap.size) {
            let { pri, positions, steps } = heap.pop();

            if(pri === steps) { 
                console.log(`PRI ${pri}--- steps ${steps}`)
                return steps;
            }
            
            for (let dir of DIRECTIONS) {
                let copy = positions.map(x => x.slice());
                let heapObj = {
                    pri: 0, positions: copy, steps: steps + 1
                };
                for (let pos of copy) {
                    let [i2, j2] = [pos[0] + dir[0], pos[1] + dir[1]];

                    if (region[i2][j2] === '#') {
                        //don't actually implement the move
                    } else {
                        [pos[0], pos[1]] = [i2, j2];
                    }
                    heapObj.pri = Math.max(heapObj.pri, costs[pos[0]][pos[1]]);
                }
                
                heapObj.pri += steps + 1;
                

                let dpIdx = allRobotsDpIdx(copy);
                if (seen.has(dpIdx) && seen.get(dpIdx) <= steps) {
                    continue;
                }
                
                seen.set(dpIdx, steps);
                heap.push(heapObj);
            }
        }
        throw new Error('not found');


        function computeDistances(costs, region, i, j) {
            let retDpIdx = robotDpIdx(i, j);

            let q = [[i, j]];
            let q2 = [];
                        
            let d = 0;
            
            costs[i][j] = 0;
            
            while (q.length + q2.length) {
                if (!q.length) {
                    [q, q2] = [q2, q];
                    d += 1;
                    continue;
                }
                let [i, j] = q.pop();

                for (let dir of DIRECTIONS) {
                    let [i2, j2] = [i + dir[0], j + dir[1]];
                    if (i2 < 0 || j2 < 0 || i2 >= region.length || j2 >= region[0].length) { continue; }

                    if(costs[i2][j2] >= 0) { continue; }
                    
                    if (region[i2][j2] === '.' || region[i2][j2] === '@') {
                        q2.push([i2, j2]);
                        costs[i2][j2] = d + 1;
                    } else if (region[i2][j2] === 'S') {
                        distanceToEnds.set(retDpIdx, d + 1);
                        end = [i, j];
                    }
                }
            }
        }
        function robotDpIdx(i, j) {
            return i * w + j;
        }
        function allRobotsDpIdx(robots) {
            let ret = '';
            for (let robot of robots) {
                ret += robotDpIdx(robot[0], robot[1]) + ':';
            }
            return ret;
        }
    }

}

console.time()
console.log(day10(await getAndSaveInput('10')));
console.timeEnd()
