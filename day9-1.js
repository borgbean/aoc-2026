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
    
    
    let didSomething = true;
    while(didSomething) {
        didSomething = false;
        for(let i = 0; i < mat.length; ++i) {
            for(let j = 0; j < mat[i].length; ++j) {
                if(mat[i][j] !== '.') { continue; }
                
                let possibleDirections = [];
                let neighbor = 0;
                for(let dir of DIRECTIONS) {
                    if(directionPossible(i, j, dir)) {
                        possibleDirections.push(dir);
                        if(tileCosts.has(mat[i+dir[0]][j+dir[1]])) {
                            neighbor += 1;
                        }
                    }
                }
                
                if(neighbor === 2 && possibleDirections.length > 2) {
                    for(let idx = 0; idx < possibleDirections.length; ++idx) {
                        if(!tileCosts.has(mat[i+possibleDirections[idx][0]][j+possibleDirections[idx][1]])) {
                            possibleDirections.splice(idx, 1);
                            --idx;
                        }
                    }
                }
                
                if(possibleDirections.length !== 2) { continue; }
                
                let mask = 0;
                for(let dir of possibleDirections) {
                    mask |= 1 << DIRECTIONS.indexOf(dir);
                }
                mat[i][j] = maskToTile[mask];
                didSomething = true;
            }
        }
    }
    
    let cost = 0;
    for(let i = 0; i < mat.length; ++i) {
        for(let j = 0; j < mat[i].length; ++j) {
            if(!tileCosts.has(mat[i][j])) { continue }
            
            let cur = 1;
            
            cur += i;
            cur += j*1000;
            cur *= tileCosts.get(mat[i][j]);
            
            
            cost += cur;
        }
    }
    
    function canReceive(i, j, fromDir) {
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
    
    function directionPossible(i, j, dir) {
        i += dir[0], j += dir[1];
        
        let outside = i < 0 || j < 0 || i >= mat.length || j >= mat[0].length;
        if(outside) {
            return false;
        }
        
        if(mat[i][j] === '#') {
            return false;
        }
        
        if(!canReceive(i, j, dir)) {
            return false;
        }
        
        return true;
    }
    
    return cost;
}

console.time()
console.log(day9(await getAndSaveInput('9')));
console.timeEnd()
