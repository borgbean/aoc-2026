import { getAndSaveInput } from "./util/aoc.js";

function day8(input) {
    let [seedS, startS, lenS] = input.trim().split(/\r?\n/);
    
    let seed = seedS.split(': ')[1];
    let start = Number(startS.split(': ')[1]);
    let len = Number(lenS.split(': ')[1]);
    
    let l = start + 100_000_000_000_000-1;
    let r = l + len;
    
    let ret = '';
    for(let i = l; i < r; ++i) {
        ret += seed[dfs(i)];
    }
    
    return ret;
    
    function getGroupNo(pos) {        
        let a = 1, b = 1, c = -((seed.length+pos)*2);
        
        let sol1 = (-b + Math.sqrt(b*b - 4*a*c))/2;
        
        return Math.ceil(sol1);
    }
    
    function getGroupL(groupNo) {
        if(groupNo === 0) { return 0; }
        groupNo -= 1;
        return seed.length+((groupNo*(groupNo+1))/2);
    }
        
    function dfs(pos) {
        while(pos >= seed.length){
            let groupNo = getGroupNo(pos);
            
            //fix accuracy errors
            while(getGroupL(groupNo) > pos) {
                --groupNo;
            }
            
            //left boundary of group
            let l = getGroupL(groupNo);
            //right boundary
            let r = getGroupL(groupNo+1);
            
            let positionInGroup = pos - l;
            
            //last left boundary
            let prevL = groupNo-1;
            let prevR = prevL + groupNo - 1;//not inclusive
            
            let nextPos = prevR - positionInGroup;
            pos = nextPos;
            groupNo -= 1;
        }
        
        return pos;
    }
}

console.time()
console.log(day8(await getAndSaveInput('8')));
console.timeEnd()
