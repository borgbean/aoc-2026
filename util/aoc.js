import { env, loadEnvFile } from "process";
import * as fs from "fs/promises";
import path from "path";
import readInputToLines from "./util.js";

loadEnvFile('.env');

export async function getInput(problem) {
    console.log(`Fetching problem ${problem} input.`)
    let resp = await fetch(`https://adventofcode.com/2026/day/${problem}/input`, {
        "headers": {
            "Cookie": env.ADVENT_COOKIE
        },
        "method": "GET",
        "mode": "cors"
    });

    if (!(resp.status >= 200 && resp.status < 300)) {
        let message = '';
        try {
            message = await resp.text();
        } catch (err) {
            console.error(err);
        }
        throw new Error(`Failed to fetch text from AOC - status ${resp.status} - ${message}`);
    }

    return resp.text();
}

export async function getAndSaveInput(problem, text) {
    const inputDir = env.INPUT_DIR;
    try {
        await fs.stat(inputDir);
    } catch (ignored) {
        await fs.mkdir(inputDir);
    }

    let outputFilename = path.join(inputDir, `${problem}.txt`);
    try {
        await fs.stat(outputFilename);
    } catch (ignored) {
        await fs.writeFile(outputFilename, await getInput(problem), 'utf8');

    }
    return fs.readFile(outputFilename, 'utf8');
}