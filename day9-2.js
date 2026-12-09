import { getAndSaveInput } from "./util/aoc.js";


const DIRECTIONS = [
    [0, 1],
    [1, 0],
    [-1, 0],
    [0, -1]
];

const tileCosts = new Map(
    [['|', 2],
    ['-', 3],
    ['F', 5],
    ['7', 7],
    ['L', 11],
    ['J', 13]]
);

//RIGHT, DOWN, UP, LEFT
const maskToTile = [];

maskToTile[4 | 2] = '|';//up down
maskToTile[8 | 1] = '-';//left right

maskToTile[1 | 2] = 'F';//right down
maskToTile[8 | 2] = '7';//left down
maskToTile[4 | 1] = 'L';//up right
maskToTile[4 | 8] = 'J';//up left


function day9(input) {
    input = input.trim();
    let mat = input.split(/\r?\n/).map(x => x.split(''));
    
    let cycleDetectionMat = mat.map(x => new Uint32Array(x.length));
    let cycleSeqNo = 1;
    
    let toSet = 0;
    for(let i = 0; i < input.length; ++i) {
        for(let j = 0; j < input[0].length; ++j) {
            if(input[i][j] === '.') { ++toSet; }
        }
    }
    
    
    
    mat = dfs(mat, false, 0);
    
    function dfs(mat, a_fiddlin_, setCount){
        let didSomething = true;
        while(setCount !== toSet) {
            let lastDidSomething = didSomething
            didSomething = false;
            for(let i = 0; i < mat.length; ++i) {
                for(let j = 0; j < mat[i].length; ++j) {
                    if(mat[i][j] !== '.') { continue; }
                    
                    let possibleDirections = [];
                    let neighbors = [];
                    for(let dir of DIRECTIONS) {
                        if(directionPossible(mat, i, j, dir)) {
                            if(tileCosts.has(mat[i+dir[0]][j+dir[1]])) {
                                neighbors.push(dir);
                            } else {
                                possibleDirections.push(dir);
                            }
                        }
                    }
                    
                    if(neighbors.length === 2 || !possibleDirections.length) {
                        possibleDirections = neighbors;
                    } else if(neighbors.length) {
                        possibleDirections.push(...neighbors);
                    }
                    
                    if(neighbors.length > 2) { 
                        return false; //inconsistent state
                    }
                    
                    if(possibleDirections.length < 2) {
                        return false; //inconsistent state
                    }
                    
                    let mask = 0;
                    for(let dir of possibleDirections) {
                        mask |= 1 << DIRECTIONS.indexOf(dir);
                    }
                    
                    if(possibleDirections.length !== 2) { 
                        if(!lastDidSomething) {
                            //we're dead ended, just try changing something
                            return guessPosition(mat, i, j, possibleDirections, neighbors[0]??null, setCount);
                        }
                        continue;
                    }
                    
                    mat[i][j] = maskToTile[mask];
                    ++setCount;
                    if(neighbors.length === 2 && a_fiddlin_) {
                        //if we close 2 adj circuits, and we were messing with the matrix,
                        //see if we've invalidated it early
                        if(setCount !== toSet && pointInCycle(mat, i, j, ++cycleSeqNo)) {
                            return false;
                        }
                    }
                    didSomething = true;
                }
            }
        }
        
        if(pointInCycle(mat, 0, 0, ++cycleSeqNo)) {
            return mat;
        }
        return false;
        
    }
    
    let cost = 0;
    for(let i = 0; i < mat.length; ++i) {
        for(let j = 0; j < mat[i].length; ++j) {
            if(!tileCosts.has(mat[i][j])) { continue; }
            let cur = 1 + i;
            cur += j*1000;
            cur *= tileCosts.get(mat[i][j]);
            
            cost += cur;
        }
    }
    
    return cost;
    
    
    function symbolForIdx(possibleDirections) {
        let mask = 0;
        for(let dir of possibleDirections) {
            mask |= 1 << DIRECTIONS.indexOf(dir);
        }
        
        return maskToTile[mask];
    }
    
    function canReceive(mat, i, j, fromDir) {
        if(mat[i][j] === '|') {
            return fromDir[1] === 0;
        } else if(mat[i][j] === '-') {
            return fromDir[0] === 0;
        } else if(mat[i][j] === 'F') {
            //needs to be going left or up
            return fromDir[0] === -1 || fromDir[1] === -1;
        } else if(mat[i][j] === '7') {
            //needs to be going right or up
            return fromDir[0] === -1 || fromDir[1] === 1;
        } else if(mat[i][j] === 'L') {
            //needs to be going down or left
            return fromDir[0] === 1 || fromDir[1] === -1;
        } else if(mat[i][j] === 'J') {
            //needs to be going right or down
            return fromDir[0] === 1 || fromDir[1] === 1;
        } else if(mat[i][j] === '.') {
            return true;
        }
    }
    
    function pointInside(i, j) {
        return !(i < 0 || j < 0 || i >= mat.length || j >= mat[0].length);
    }
    
    function directionPossible(mat, i, j, dir, neighborOnly) {
        i += dir[0], j += dir[1];
        
        if(!pointInside(i, j)) { return false; }
        
        if(mat[i][j] === '#' || (neighborOnly && mat[i][j] === '.')) {
            return false;
        }
        
        if(!canReceive(mat, i, j, dir)) {
            return false;
        }
        
        return true;
    }
    
    function pointInCycle(mat, startI, startJ, cycleSeqNo) {
        let i = startI, j = startJ;
        
        let prevI = i, prevJ = j;
        
        while(true) {
            let possibleDirections = [];
            for(let dir of DIRECTIONS) {
                if(!pointInside(i+dir[0], j + dir[1])) { continue; }
                
                if(cycleDetectionMat[i+dir[0]][j+dir[1]] === cycleSeqNo) { continue; }
                
                if(directionPossible(mat, i, j, dir, true)) {
                    if((i + dir[0] === prevI) && (j + dir[1]) === prevJ) { continue; }
                    possibleDirections.push(dir);
                }
            }
            
            let dir;
            if(i === startI && j === startJ) {
                if(possibleDirections.length === 2) {
                    //just pick one.
                    dir = possibleDirections[0];
                } else {
                    break;
                }
            } else if(possibleDirections.length === 1) {
                dir = possibleDirections[0];
            } else {
                break;
            }
            
            prevI = i, prevJ = j;
            
            i += dir[0];
            j += dir[1];
            
            
            if(mat[i][j] === '.') {
                return false;
            }
            
            cycleDetectionMat[i][j] = cycleSeqNo;
        }
        
        cycleDetectionMat[startI][startJ] = cycleSeqNo;
        
        if(i !== startI || j !== startJ) { return false; }
        return true;
    }
    
    function guessPosition(mat, i, j, possibleDirections, neighbor, setCount) {
        for(let dir1 = 0; dir1 < possibleDirections.length; ++dir1) {
            if(neighbor && possibleDirections[dir1] === neighbor) { continue; }
            for(let dir2 = dir1 + 1; dir2 < possibleDirections.length; ++dir2) {
                if(neighbor) {
                    let toUse = [possibleDirections[dir1], neighbor];
                    
                    let copy = mat.map(x => x.slice());
                    copy[i][j] = symbolForIdx(toUse);
                    
                    let ret = dfs(copy, true, setCount+1);
                    if(ret) { return ret; }
                    break;
                } else {
                    let toUse = [possibleDirections[dir1], possibleDirections[dir2]];
                    
                    let copy = mat.map(x => x.slice());
                    copy[i][j] = symbolForIdx(toUse);
                    
                    let ret = dfs(copy, true, setCount+1);
                    if(ret) { return ret; }
                }
            }
        }
        return null;
    }
}

console.time()
console.log(day9(await getAndSaveInput('9')));
console.timeEnd()
