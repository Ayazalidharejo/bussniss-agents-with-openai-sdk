
import "dotenv/config";
import {Agent,run,tool} from "@openai/agents"
import axios from "axios";
import { z } from "zod";

const get_weather_Tool_output =z.object({
    city:z.string ().describe("the name of the city to get weather ,"),
    Degree_c:z.number().describe("the temperature in degree celsius"),
    candition:z.string().optional("the warher condition like sunny,cloudy,rainy,etc")
})


const get_weather_Tool = tool({
 name: "get_weather",
  description: "Get weather information for a specific location.",
    parameters: z.object({
        city: z.string().describe("The name of the city to get weather information for."),
    }),
    execute: async function ({City}) {
        const url = `https://wttr.in/${City}?format=%C+%t`;
        const response = await axios.get(url, { responseType: "text" });
        return `    Weather in ${City}: ${response.data}`;
    }
});



const agent = new Agent({
    name: "weather agent ",
    instructions: "You are a helpful assistant that provides weather information based on user queries. You can provide current weather conditions, forecasts, and other related information.",
    tools: [get_weather_Tool],
    outputtype:get_weather_Tool_output,

})


async function main(query = "") {
    try {
        const response = await run(agent, query, {
            tracingDisabled: true
        });

        console.log(response.finalOutput);

    } catch (error) {
        console.error("ERROR DETAILS:", error);
    }
}

main("what is the weather in  New York City?");