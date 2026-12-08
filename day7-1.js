import { getAndSaveInput } from "./util/aoc.js";

function day7(input) {
    //v, [x, y]
    let locations = new Map();
    //v1 -> [v2, [x,y offset]][]
    //v2 -> [v1, ...][]
    let offsets = new Map();
    //v1 -> [v2,v3][]
    let betweens = new Map();
    
    //v2/v3 -> v1
    let betweensInv = new Map();
    
    for(let line of input.split(/\r?\n/)) {
        if(line.includes('is at')) {
            let [v, pos] = line.split(' is at ');
            let [x, y] = pos.split(',');
            locations.set(v, [x, y].map(Number));
        } else if(line.includes('is between')) {
            let [v1, between]  = line.split(' is between ');
            let [v2, v3] = between.split(' and ');
            
            betweens.set(v1, betweens.get(v1)??[]);
            betweens.get(v1).push([v2, v3]);
            
            betweensInv.set(v2, betweensInv.get(v2)??[]);
            betweensInv.set(v3, betweensInv.get(v3)??[]);
            
            betweensInv.get(v2).push(v1);
            betweensInv.get(v3).push(v1);
        } else {
            //offset from
            let [v1, tail] = line.split(' is ');
            let [offset, v2] = tail.split(' from ');
            let [x, y] = offset.split(',');
            
            offsets.set(v1, offsets.get(v1)??[]);
            offsets.set(v2, offsets.get(v2)??[]);
            offsets.get(v1).push([v2, [Number(x), Number(y)]]);
            offsets.get(v2).push([v1, [-Number(x), -Number(y)]]);
        }
    }
    
    
    {
        let q1 = [...locations.keys()];
        let q2 = [];
        let d = 1;
        let completeds = new Set();
        while(q1.length || q2.length) {
            if(!q1.length) {
                [q1, q2] = [q2, q1];
                ++d;
                continue;
            }
            
            let v1 = q1.pop();
            
            if(locations.has(v1)) {
                if(completeds.has(v1)) { continue; }
                completeds.add(v1);
                if(betweensInv.has(v1)) {
                    q2.push(...betweensInv.get(v1));
                }
                if(offsets.has(v1)) {
                    for(let [v2] of offsets.get(v1)) {
                        //TODO v2 might already be done, just letting through for now
                        q2.push(v2);
                    }
                }
                if(betweensInv.has(v1)) {
                    for(let v2 of betweensInv.get(v1)) {
                        //TODO ^
                        q2.push(v2);
                    }
                }
                
                continue;
            }
            
            if(betweens.has(v1)) {
                //try to find using betweens
                
                let foundV2 = null, foundV3 = null;
                for(let [v2, v3] of betweens.get(v1)) {
                    if(locations.has(v2) && locations.has(v3)) {
                        foundV2 = v2, foundV3 = v3;
                        break;
                    }
                }
                if(foundV2 !== null) {
                    let [x1, y1] = locations.get(foundV2);
                    let [x2, y2] = locations.get(foundV3);
                    if(isNaN(x1))debugger;
                    if(isNaN(x2))debugger;
                    
                    locations.set(v1, [
                        Math.floor((x1+x2)/2),
                        Math.floor((y1+y2)/2)
                    ]);
                    q2.push(v1);//TODO move logic above into fn instead of re-looping
                    continue;
                }
            }
            if(offsets.has(v1)) {
                let foundV2 = null, foundOffset = null;
                for(let [v2, offset] of offsets.get(v1)) {
                    if(locations.has(v2)) {
                        foundV2 = v2;
                        foundOffset = offset;
                        break;
                    }
                }
                if(foundV2 != null) {
                    let [xOff, yOff] = foundOffset;
                    let [x1, y1] = locations.get(foundV2);
                    locations.set(v1, [x1+xOff, y1+yOff]);
                    
                    q2.push(v1);//TODO move logic above into fn instead of re-looping
                    continue;
                }
            }
        }
    }
    
    return locations.get('SHOVEL');
}

console.time()
console.log(day7(await getAndSaveInput('7')));
console.timeEnd()
