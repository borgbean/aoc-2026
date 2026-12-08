import { getAndSaveInput } from "./util/aoc.js";

function day7(input) {
    let matrix = [];
    
    let allV = new Set();
    let knownV = new Set();

    for (let line of input.split(/\r?\n/)) {
        if (line.includes('is at')) {
            let [v, pos] = line.split(' is at ');
            let [x, y] = pos.split(',');

            matrix.push([new Map([[v, 1]]), [Number(x), Number(y)]]);
            allV.add(v);
            knownV.add(v);
        } else if (line.includes('is between')) {
            //[v1, v2, v3]
            let [v2, between] = line.split(' is between ');
            let [v1, v3] = between.split(' and ');
            
            allV.add(v1);
            allV.add(v2);
            allV.add(v3);

            matrix.push([new Map([[v3, -1], [v2, 2], [v1, -1]]), [0, 0]]);
        } else {
            //offset from
            let [v1, tail] = line.split(' is ');
            let [offset, v2] = tail.split(' from ');
            let [x, y] = offset.split(',');
            
            allV.add(v1);
            allV.add(v2);

            matrix.push([new Map([[v1, 1], [v2, -1]]), [Number(x), Number(y)]]);
        }
    }

    allV.delete('X');//don't pivot on X
    
    {
        let allVArr = [...allV];
        allVArr.sort((a,b) => (knownV.has(a) ? 0 : 1) - (knownV.has(b) ? 0 : 1));
        let picked = new Set();
        matrix.sort((a, b) => a[0].size - b[0].size);
        while(allVArr.length) {
            let pivot = allVArr.pop();
            
            for(let i = 0; i < matrix.length; ++i) {
                let eq1 = matrix[i][0];
                if(!eq1.has(pivot)) {
                    continue;
                }
                
                let canUse = true;
                for(let [v] of eq1) {
                    if(picked.has(v)) {
                        canUse = false;
                        break;
                    }
                }
                if(!canUse) { continue; }
                picked.add(pivot);
                
                for(let j = 0; j < matrix.length; ++j) {
                    if(j === i) { continue; }
                    let eq2 = matrix[j][0];
                    if(eq2.size === 1) { continue; }
                    if(!eq2.has(pivot)) { continue; }
                    
                    let coeff = eq2.get(pivot) / eq1.get(pivot);
                    
                    if(isNaN(coeff)) { continue; }
                        
                    for (let v2 of eq1.keys()) {
                        eq2.set(v2, (eq2.get(v2)??0) - (eq1.get(v2) * coeff));
    
                        if (Math.abs(eq2.get(v2)) < .01) {
                            eq2.delete(v2);
                        }
                    }
                    
                    matrix[j][1][0] -= (matrix[i][1][0] * coeff);
                    matrix[j][1][1] -= (matrix[i][1][1] * coeff);
                }
                
                break;
            }
            
            let result = matrix.filter(x => x[0].has('X') && x[0].size === 1);
            if(result.length) {
                return [
                    result[0][1][0]/result[0][0].get('X'),
                    result[0][1][1]/result[0][0].get('X')
                ];
                
            }
        }
        
    }
}

console.time()
console.log(day7(await getAndSaveInput('7')));
console.timeEnd()
