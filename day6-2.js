import { getAndSaveInput } from "./util/aoc.js";


function day6(input) {
    let w = 1e6;

    let adjList = new Map();
    for (let line of input.split(/\r?\n/)) {
        let [v1, v2s] = line.split('-');
        adjList.set(v1, adjList.get(v1) ?? []);
        for (let v2 of v2s.split(',')) {
            adjList.set(v2, adjList.get(v2) ?? []);

            adjList.get(v1).push(v2);
            adjList.get(v2).push(v1);
        }
    }

    //find the corners
    let corners = [];
    for (let [v, adj] of adjList.entries()) {
        if (adj.length === 2) {
            corners.push(v);
        }
    }

    let allDistances = findAllDistancesToCorners(corners);

    {
        //side checkAlignment length between corner 0 and 2 others to get the side length
        let sideLength = Math.min(allDistances[0].get(corners[1]), allDistances[0].get(corners[2]));
        
        //pick a corner to use as top left and top right - but they must not be diagonal (we verify this in the loop)
        for (let tl = 0; tl < corners.length; ++tl) {
            for (let tr = 0; tr < corners.length; ++tr) {
                let cornerA = corners[tl];
                let distancesB = allDistances[tr];
                
                if(distancesB.get(cornerA) !== sideLength) { continue; }  //probably not adjacent corners

                let positions = findPositionsOfAllVertices(corners[tl], corners[tr], allDistances[tr])
                
                //the answer might be rotated or transposed. so try.. you know, messing with it.
                while(true) {
                    let ans = checkAlignment(positions);
                    if(ans) { return ans; }
                    
                    transposeX(positions);
                    ans = checkAlignment(positions);
                    if(ans) { return ans; }
                    transposeY(positions);
                    ans = checkAlignment(positions);
                    if(ans) { return ans; }
                    transposeX(positions);
                    ans = checkAlignment(positions);
                    if(ans) { return ans; }
                    transposeY(positions);
                    
                    rotate(positions);
                }
            }
        }
        
        function rotate(positions) {
            //rotate '1', '2', '3', and '2026' - note we don't really care about other vertices.
            
            for(let v of ['1', '2', '3', '2026']) {
                let [x, y] = fromDpIdx(positions.get(v));
                
                [x, y] = [y, (sideLength) - x];
                
                positions.set(v, getDpIdx(x, y));
            }
        }
        function transposeX(positions) {            
            for(let v of ['1', '2', '3', '2026']) {
                let [x, y] = fromDpIdx(positions.get(v));
                
                [x, y] = [sideLength-x, y];
                
                positions.set(v, getDpIdx(x, y));
            }
        }
        function transposeY(positions) {            
            for(let v of ['1', '2', '3', '2026']) {
                let [x, y] = fromDpIdx(positions.get(v));
                
                [x, y] = [x, sideLength-y];
                
                positions.set(v, getDpIdx(x, y));
            }
        }
    
    
        function checkAlignment(positions) {
            let [x1, y1] = fromDpIdx(positions.get('1'));
            let [x2, y2] = fromDpIdx(positions.get('2'));
            let [x3, y3] = fromDpIdx(positions.get('3'));

            //check that the alignment matches with the input, if so, return the answer
            if ((x3 - x2) === (56 - 29) && (x2 - x1) === (29-47) && (y3 - y1) == (35 - 30)) {
                let [xAns, yAns] = fromDpIdx(positions.get('2026'));
                xAns -= x1 - 47;
                yAns -= y1 - 30;

                
                return [xAns, yAns];
            }
            
            return false;
        }

        
        function findPositionsOfAllVertices(topLeft, topRight, topRightDistances) {
            let positions = new Map([[topLeft, getDpIdx(0, 0)]]);
            let row = [...positions.keys()];
            
            //go between topleft and topright and build the first row of the grid
            {
                let x = 1;
                let v = topLeft;
                while (v !== topRight) {
                    let best = topLeft;
                    for (let v2 of adjList.get(v)) {
                        let adjDist = topRightDistances.get(v2);
                        if (adjDist < topRightDistances.get(best)) {
                            best = v2;
                        }
                    }
                    positions.set(best, getDpIdx(x, 0));
                    row.push(best);

                    v = best;

                    x += 1;
                }
            }
            //the row below the top row is evident - each v in the top row has only 1 unused out edge
            //repeat until no more rows
            let row2 = [];
            while (row.length) {
                for (let v1 of row) {
                    for (let v2 of adjList.get(v1)) {
                        if (positions.has(v2)) { continue; }
                        row2.push(v2);
                        positions.set(v2, positions.get(v1) + w);
                    }
                }
                row = row2;
                row2 = [];
            }
            
            return positions;

        }

    }
    
    function findAllDistancesToCorners(corners) {
        //for each corner, get the distance to EACH VERTEX
        let candidates = null;
        let maxDist = null;
        let allDistances = [];
        for (let start of corners) {
            let distances = new Map([[start, 0]]);
            allDistances.push(distances);
            let dist = 1;
            let q1 = [start];
            let q2 = [];
            while (q1.length || q2.length) {
                if (!q1.length) {
                    [q1, q2] = [q2, q1];
                    ++dist;
                    continue;
                }
                let v1 = q1.pop();

                for (let v2 of adjList.get(v1)) {
                    if (distances.has(v2)) { continue; }
                    distances.set(v2, dist);
                    q2.push(v2);
                }
            }

            --dist;
            if (maxDist === null) {
                maxDist = dist;
            }

            let halfDist = maxDist / 2;
            let nextCandidates = new Set();
            for (let [v, dist] of distances) {
                if (dist === halfDist) {
                    nextCandidates.add(v);
                }
            }

            let firstRun = candidates === null;
            if (firstRun) {
                candidates = nextCandidates;
            } else {
                for (let v of candidates) {
                    if (!nextCandidates.has(v)) {
                        candidates.delete(v);
                    }
                }
            }
        }
        return allDistances;
    }
    
    function getDpIdx(x, y) {
        return y * w + x;
    }
    function fromDpIdx(dpIdx) {
        return [dpIdx % w, Math.floor(dpIdx / w)]
    }
}

console.time()
console.log(day6(await getAndSaveInput('6')));
console.timeEnd()
