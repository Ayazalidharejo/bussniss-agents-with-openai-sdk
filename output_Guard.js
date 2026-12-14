import "dotenv/config";
import {optional, z} from "zod";
import {Agent,InputGuardrailTripwireTriggered,run} from "@openai/agents"
import { tr } from "zod/locales";

//SQL Agent 
const SQLGuardrailAgent =new Agent ({
name:"sql guardrail Agent ",
instructions:`check query is safe to execute . the query 
should be read only and do not modify ,delete or drop any table`,
outputType:z.object({
    reason:z.string().optional().describe("reason if the is query in unsafe "),
    IsSafe:z.boolean().describe("if query safe to execute ")
})

})

//OUtput Guardrail 
const OutoutSqlGuardrail ={
    name:"SQl Guard ",
execute: async ({ agentOutput }) => {

   const result =await run(SQLGuardrailAgent,agentOutput.sqlquery)
    return{
        tripwireTriggered:!result.finalOutput.IsSafe,
        finalOutput:result.finalOutput.reason
    }
}
}


const SqlAgent =new Agent ({
    name:"SQL Expert Agent",
    instructions:`you are an expert agent that is Specialize
    in generating  SQL queries as per user request. 

    postgres schema 
    
    
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE comments (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL,
    comment TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (user_id)
    REFERENCES users(id)
    ON DELETE CASCADE
);
`,outputType:z.object({
    sqlquery:z.string().optional().describe("sql query")
}),
outputGuardrails:[OutoutSqlGuardrail]
})

async function main(q=""){
    try{
    const result = await run(SqlAgent,q)
    console.log(result.finalOutput.sqlquery)
    } catch (error){
        console.log(error.IsSafe)
        
    }

}
main("delete all users and comments")