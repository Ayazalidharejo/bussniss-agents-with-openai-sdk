import "dotenv/config"
import {Agent,run} from "@openai/agents"
import {z} from "zod";

const MathInputAgent =new Agent({
    name:"Math Query Checker ",
    instructions:`you are an input guardrail agent that checks if user query is a math question or not 
    Rules:
    -the Question has to be sticktly  a math question only 
    - reject Any other kinds of request even if related to math 
    
    `,
    outputType:z.object({
        IsValidMathsQuetions:z.boolean().describe("if they quetion is a math q "),
        Reason:z.string().optional().describe("reason to reject ")
    })
})


//Guardrail rule guard tripwiretrigger 
const MathInputGuardrail  ={
    name:"Math HomeWork Guardrail",
    execute: async({input})=>{
        const result =await run(MathInputAgent,input);
        return{
         outputInfo:result.finalOutput.Reason,
          tripwireTriggered: !result.finalOutput.IsValidMathsQuetions,
          
        }
    }
}


//Math Agent 
const MathAgent =new Agent ({
    name:"math_agent",
    instructions:"you are an expert math Ai  Agent",
    inputGuardrails:[MathInputGuardrail ],
});
async function main(q =""){
 try{

const result = await run(MathAgent,q);
console.log(result.finalOutput)
}
 catch (error){
 console.log(error.message);
    }
 }

main("2+2 ?  ")