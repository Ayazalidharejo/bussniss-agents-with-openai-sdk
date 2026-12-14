import "dotenv/config";
import {Agent, tool,run} from "@openai/agents";
import {RECOMMENDED_PROMPT_PREFIX} from "@openai/agents-core/extensions";
import {z} from "zod";
import * as fs from "node:fs/promises";

//tool for refund processing
const Process_refunds= tool({
    name:"Process_refunds",
    description:"this tool proceses the refunds for a custumer ",
 parameters: z.object({
        CustomerId: z.string().describe("id of the customer "),
        reason: z.string().describe("The reason for the refund")
    }),
execute: async function({CustomerId,reason}) {
    await fs.appendFile(
        "refunds.txt",
        `Refund processed for Customer ID: ${CustomerId}, Reason: ${reason}\n`,
        "utf-8"
    );
  return {
        success: true,
        message: "Refund request successfully recorded"
    };

}
})
//refund Agent
const RefundAgent = new Agent({
name:"Refund Agent",
instructions:`you are expert issuing refunds to the customers.`,
tools:[Process_refunds],
})






//tool for fatching availble plans
const  fatchavailbeplans= tool({
    name:"fatch_availble_plans",
    description:"fatches the availble plans for internet,",
    parameters: z.object({}),
    execute:async function(){
    return[
        {plan_id:1,price_PKR:399,speed:"30/MB per second",},
        {plan_id:2,price_PKR:999,speed:"100/MB per second",},
        {plan_id:3,price_PKR:1499,speed:"150/MB per second",}
    ]
    }
})
//Sales Agent 
//salesAgent.js
const salesAgent = new Agent({
    name:"Sales Agent",
  instructions: `
You are a broadband internet sales agent in Pakistan.`,
    tools:[fatchavailbeplans,RefundAgent .asTool({
        toolName:"refund expert",
toolDescription:"handles refund questions and requests.",
    })],
    
})





//receptionAgent.js
const receptionAgent = new Agent({
    name:"Reception Agent",
instructions: `${RECOMMENDED_PROMPT_PREFIX}
You are the customer-facing reception agent for a broadband internet company in Pakistan.

Your job is to understand customer requests and route them to the correct specialist.

Rules:
1. If the user asks about internet plans, prices, or speeds, hand off to Sales Agent.
2. If the user asks for a refund or has an existing customer issue, hand off to Refund Agent.
3. Do not invent plans, prices, or refund information.
`,
handoffs:[RefundAgent,salesAgent],
})




async function main(query =""){
  const responce =await run(receptionAgent,query)
  console.log(responce.finalOutput)
  console.log( "result:",responce.finalOutput)
  console.log( "history:",responce.history)
}
main("they i want to refund i have facing slow internet issue cusid is 123 ")