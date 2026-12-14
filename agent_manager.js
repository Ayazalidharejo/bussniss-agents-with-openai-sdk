import "dotenv/config";
import {Agent,run,tool} from "@openai/agents";
import {z} from "zod";
import * as fs from "node:fs/promises";

//tool for fatchinig  availble user registered users in plans, 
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


// refund Agent 
const refundAgent = new Agent({
    name:"refund agent",
   instructions: `
You are an expert refund agent for broadband internet plans in Pakistan.

When the user requests a refund:
1. Ask for the customer ID if it is missing.
2. Understand the reason for the refund.
3. Call Process_refunds with CustomerId and reason.
4. Confirm the result only if the tool succeeds.
`,
    tools:[Process_refunds],
})


//agent_manager.js
const salesAgent = new Agent({
    name:"Sales Agent",
   instructions: `
You are a broadband internet sales agent in Pakistan.`,
    tools:[fatchavailbeplans,refundAgent .asTool({
        toolName:"refund expert",
toolDescription:"handles refund questions and requests.",
    })],
    
})




async function runAgent(query =''){
    
      try {
   const result = await run( salesAgent,query);

         console.log(result.finalOutput);
            } catch (error) {
        console.error("Agent Error:");
        console.dir(error, { depth: null });
    }
    
}
runAgent("I had a plan 399. i need a refund right now becouse i need to change my plan  my cusid is 123");
//salesAgent