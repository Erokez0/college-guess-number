import net, { Socket } from "node:net"
import { randomInt } from "./lib/randint.ts";
import { MessageType } from "./shared/messageType.ts";

const port = 8080;

function sendAnswer(min: number, max: number, socket: Socket): number {
    const answer = randomInt(min, max);
    const response = JSON.stringify({ answer });
    socket.write(response);

    return answer;
}
const connectionListener = (socket: Socket) => {
    let [ min, max, answer ] = [0, 0, 0];
    socket.on("data", (data) => {

        const jsonData = String(data);
        console.log(jsonData);

        const [key, value] = Object.entries(
            JSON.parse(jsonData)
        )[0];

        switch (key) {
            case MessageType.RANGE:
                let limits = String(value).split("-").map(Number);
                min = limits[0];
                max = limits[1];

                if (isNaN(min) || isNaN(max)) { return };
                break;

            case MessageType.HINT:
                switch (value) {
                    case "less":
                        max = answer;
                        break;

                    case "more":
                        min = answer;
                        break;

                    default:
                        return;
                }

        }
        answer = sendAnswer(min, max, socket);
    })
}

const server = net.createServer(connectionListener);

server.on("error", (e) => {
    throw e;
})

server.listen(port)
console.log("Готов к игре...")