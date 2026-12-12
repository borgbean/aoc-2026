import { getAndSaveInput } from "./util/aoc.js";
import MinHeapMap from "./util/heap.js";
let DIRECTIONS = [
    [-1, 0,  'NORTH'],//NORTH
    [1, 0, 'SOUTH'],//SOUTH
    [0, 1, 'EAST'],//EAST
    [0, -1, 'WEST'],//WEST
];
function day12(input) {
    
    let rows, cols;
    
    let rooms = new Map();
    for(let room of input.trim().split('Room ')) {
        if(!room) { continue; }
        
        let [a, b, c] = room.split(/\n{2}/)
        
        let name = a.split('"')[1];
        let recursive = b.split('\n');
        let conventional = c.split('\n');
        
        rows = conventional.length, cols = conventional[0].length;
        
        let roomObj = {recursive, conventional, routes: []};
        rooms.set(name, roomObj);
        
        for(let dir1 = 0; dir1 < DIRECTIONS.length; ++dir1) {
            let startRow1, startCol1;
            {
                let [r, c] = DIRECTIONS[dir1];
                startRow1 = Math.floor(rows/2) + r*Math.floor(rows/2);
                startCol1 = Math.floor(cols/2) + c*Math.floor(cols/2);
            }
            for(let dir2 = dir1 + 1; dir2 < DIRECTIONS.length; ++dir2) {
                let startRow2, startCol2;
                {
                    let [r, c] = DIRECTIONS[dir2];
                    startRow2 = Math.floor(rows/2) + r*Math.floor(rows/2);
                    startCol2 = Math.floor(cols/2) + c*Math.floor(cols/2);
                }
                
                let dist = distBetween(conventional, startRow1, startCol1, startRow2, startCol2);
                
                if(dist > 0) {
                    roomObj.routes.push(
                        {
                            x1: startCol1, y1: startRow1,
                            x2: startCol2, y2: startRow2,
                            dist
                        }
                    );
                }
            }
        }
    }
    
    //compute direction costs
    
    let dp = {};
    
    let finalRoutes = dfs(10, 'T')
    
    return finalRoutes.filter(route => {
        let [x1, x2] = [Math.min(route.x1, route.x2), Math.max(route.x1, route.x2)];
        
        return x1 === 0 && x2 === ((cols**10)-1)
    }).sort((a, b) => (a.dist-b.dist))[0].dist;
    
    
    
    function dfs(depthRemaining, roomId) {
        if(depthRemaining === 1) {
            //CONVENTIONAL!!!
            return rooms.get(roomId).routes;
        }
        
        let dpIdx = `${roomId}:${depthRemaining}`;
        if(dp[dpIdx]) { return dp[dpIdx]; }
        
        let gridElementSize = rows**(depthRemaining-1);
        
        let layout = rooms.get(roomId).recursive;
        
        let adjList = new Map();
        
        for(let i = 0; i < layout.length; ++i) {
            for(let j = 0; j < layout[i].length; ++j) {                
                //easier to reason about if the coordinates are accurate
                for(let route of dfs(depthRemaining-1, layout[i][j])) {
                    let x1 = route.x1 + gridElementSize*j;
                    let y1 = route.y1 + gridElementSize*i;
                    let x2 = route.x2 + gridElementSize*j;
                    let y2 = route.y2 + gridElementSize*i;
                    
                    let v1 = `${y1}:${x1}`//TODO UGH!!!! TERRIBLE approach!!!
                    let v2 = `${y2}:${x2}`//TODO UGH!!!! TERRIBLE approach!!!
                    
                    adjList.set(v1, adjList.get(v1)??[]);
                    adjList.set(v2, adjList.get(v2)??[]);
                    
                    //TODO make more fasterer
                    adjList.get(v1).push([v2, route.dist]);
                    adjList.get(v2).push([v1, route.dist]);
                }
            }
        }
        for(let [v, adj] of adjList) {
            let [y,x] = v.split(':').map(Number);
            
            let right = `${y}:${x+1}`;
            if(adjList.has(right)) {
                adj.push([right, 1]);
                adjList.get(right).push([v, 1]);
            }
            let bottom = `${y+1}:${x}`;
            if(adjList.has(bottom)) {
                adj.push([bottom, 1]);
                adjList.get(bottom).push([v, 1]);
            }
        }
        
        let fullGridSize = gridElementSize*rows;
        let routes = findRoutes(adjList, fullGridSize)
        
        dp[dpIdx] = routes;
        
        return routes;
    }
    
    function findRoutes(adjList, gridSize) {        
        let routes = [];
        for(let v of adjList.keys()) {
            let [row, col] = v.split(':').map(Number);
            
            //only search FROM BORDERS
            if(!(row == 0 || col === 0 || row === (gridSize-1) || col === (gridSize-1))) { continue; }
            
            {
                let seen = new Map([[v, 0]]);
                let h = new MinHeapMap([], 0, true, (a, b) => a[1]-b[1], false);
                //["row:col", cost]
                h.push([v, 0]);
                
                while(h.size) {
                    let [dpIdx1, cost] = h.pop();
                    
                    if(seen.get(dpIdx1) < cost) {
                        continue;
                    }
                    let [row1, col1] = dpIdx1.split(':').map(Number);
                    
                    //don't insert dupes - make sure we insert the bigger one
                    if(col < col1 || (col === col1 && row < row1)) {
                        if(
                            (row1 === 0) ||
                            (row1 === (gridSize-1)) ||
                            (col1 === 0) ||
                            (col1 === (gridSize-1))
                        ) {
                            routes.push({
                                dist: cost,
                                x1: col,
                                x2: col1,
                                y1: row,
                                y2: row1
                            });
                        }
                    }
                    
                    for(let [dpIdx2, cost2] of adjList.get(dpIdx1)) {
                        if(seen.has(dpIdx2) && seen.get(dpIdx2) <= (cost + cost2)) { continue; }
                        
                        seen.set(dpIdx2, cost + cost2);
                        h.push([dpIdx2, cost + cost2]);
                    }
                }
            }
        }
        
        return routes;
    }
    
    function distBetween(grid, x1, y1, x2, y2) {
        let q = [[x1, y1]];
        let q2 = [];
        let d = 0;
        let seen = new Set();
        
        while(q.length) {
            let [row, col] = q.pop();
            
            if(row === x2 && col === y2) {
                return d;
            }
            
            for(let [rowOff, colOff] of DIRECTIONS) {
                let [row2, col2] = [row + rowOff, col + colOff];
                
                if(row2 < 0 || col2 < 0 || row2 >= rows || col2 >= cols) {
                    continue;
                }
                if(grid[row2][col2] === '#') { continue; }
                
                let dpIdx = `${row2}:${col2}`;
                if(seen.has(dpIdx)) { continue; }
                seen.add(dpIdx);
                
                q2.push([row2, col2]);
            }
            
            if(!q.length) {
                [q, q2] = [q2, q];
                ++d;
            }
        }
        
        return -1;
    }
}

console.time()
console.log(day12(await getAndSaveInput('12')));
console.timeEnd()


