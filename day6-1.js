import { getAndSaveInput } from "./util/aoc.js";

function day6(input) {
    let adjList = new Map();
    for(let line of input.split(/\r?\n/)) {
        let [v1, v2s] = line.split('-');
        adjList.set(v1, adjList.get(v1)??[]);
        for(let v2 of v2s.split(',')) {
            adjList.set(v2, adjList.get(v2)??[]);
            
            adjList.get(v1).push(v2);
            adjList.get(v2).push(v1);
        }
    }
    
    //find corners
    let corners = [];
    for(let [v, adj] of adjList.entries()) {
        if(adj.length === 2) {
            corners.push(v);
        }
    }
    
    //find distance from each corner to EVERY VERTEX. for every vertex at
    //the correct distance to the 'middle', add it to a candidates list.
    //we then take the intersection from checking all 4 corners. only 1 item
    //will be in the intersection. 
    {
        let candidates = null;
        let maxDist = null;
        for(let start of corners) {
            let distances = new Map();
            let dist = 1;
            let q1 = [start];
            let q2 = [];
            while(q1.length || q2.length) {
                if(!q1.length) {
                    [q1, q2] = [q2, q1];
                    ++dist;
                    if(maxDist !== null && dist > (maxDist/2)) {
                        break;
                    }
                    continue;
                }
                let v1 = q1.pop();
                
                for(let v2 of adjList.get(v1)) {
                    if(distances.has(v2)) { continue; }
                    distances.set(v2, dist);
                    q2.push(v2);
                }
            }
            
            --dist;
            if(maxDist === null) {
                maxDist = dist;
            }
            
            let halfDist = maxDist/2;
            let nextCandidates = new Set();
            for(let [v, dist] of distances) {
                if(dist === halfDist) {
                    nextCandidates.add(v);
                }
            }
            
            let firstRun = candidates === null;
            if(firstRun) {
                candidates = nextCandidates;
            } else {
                for(let v of candidates) {
                    if(!nextCandidates.has(v)) {
                        candidates.delete(v);
                    }
                }
            }
            
        }
        
        return [...candidates][0];
    }
}

console.time()
console.log(day6(await getAndSaveInput('6')));
console.timeEnd()
