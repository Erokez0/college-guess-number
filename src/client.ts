import net from "node:net";
import process from "node:process"
import { randomInt } from "./lib/randint.ts"
import { MessageType } from "./shared/messageType.ts"
import { HintType } from "./shared/hintType.ts";

const port = 8080;

function getLimits(): {min: number, max: number} {
    const min = process.argv[2] ? parseInt(process.argv[2]) : NaN;
    if (isNaN(min)) {
        throw new Error("minimum is not a number") 
    }

    const max = process.argv[3] ? parseInt(process.argv[3]) : NaN;
    if (isNaN(max)) {
        throw new Error("maximum is not a number") 
    }

    return { min, max };
}

const { min, max } = getLimits();
const target = randomInt(min, max);


const client = net.createConnection({ port })

client.on("connect", () => {
    console.log(`Target - ${target}`);
    const request = { [MessageType.RANGE] : `${min}-${max}`};
    const jsonRequest = JSON.stringify(request);

    client.write(jsonRequest);
    console.log(`Sent ${jsonRequest}`);
});

client.on("data", (data) => {
    const jsonData = String(data);
    console.log(`Got ${jsonData}`);

    const { answer } = JSON.parse(jsonData);
    if (!answer) { return };

    if (answer == target) {
        console.log("Game finished!");
        client.destroy();
        process.exit(0);
    };

    const hintWord = answer > target ? HintType.LESS : HintType.MORE;
    client.write(JSON.stringify({ 
        [MessageType.HINT]: hintWord 
    }));
});

client.on("error", (e) => {
    throw e;
})