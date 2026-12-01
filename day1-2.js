import { getAndSaveInput } from "./util/aoc.js";

function day1(input) {
    let counts = new Map();

    for (let line of input.split(/\r?\n/g)) {
        if (!line.trim()) { continue; }
        let count = counts.get(line) ?? 0;
        counts.set(line, count + 1);
    }

    let entries = [...counts.entries()];
    entries.sort((a, b) => a[1] - b[1]);

    return Number(entries[0][0]) *
        Number(entries[1][0]) *
        Number(entries[2][0]);
}

console.log(day1(await getAndSaveInput('1')));
