import { getAndSaveInput } from "./util/aoc.js";


function day5(input) {    
    let results = new Set();

    function dfs(ops, val) {
        if(val > 9999) { return; }
        if(val < 1 && ops < 1) { return; }
        
        if(results.has(val)) { return; }
        results.add(val);
        
        // [A]
        dfs(ops-1, (val*10) + 5);
        // [A]
        dfs(ops-1, (val*10) + 7);
        // *a
        dfs(ops-1, val*7);
        // *a
        dfs(ops-1, val*9);
        // /a
        dfs(ops-1, Math.floor(val/3));
        //->
        dfs(ops-1, Number((val + '').replaceAll(0, 9)));
        //->
        dfs(ops-1, Number((val + '').replaceAll(1, 9)));
        //oct
        dfs(ops-1, Number(val.toString(8)));
        //bksp
        dfs(ops-1, Math.floor(val/10));
    }

    dfs(1, 0)
    return [...results].reduce((acc, x) => acc + x);
}

console.time()
console.log(day5(await getAndSaveInput('5')));
console.timeEnd()
