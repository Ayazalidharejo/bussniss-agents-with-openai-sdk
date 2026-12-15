import "dotenv/config"
import {Agent,run,tool} from"@openai/agents"
import {z} from "zod";

let SharedHistory =[];


const Sqltool=new tool({
    name:"sql-tool",
    instructions:`you are an expert agent that is Specialize
    in generating  SQL queries as per user request.`,
    parameters:z.object({
        sql:z.string().describe("this is sql query")
    }),
    execute:async function ({sql}) {
        console.log(sql)
        return "done"
    }
    
})

const SqlAgent =new Agent ({
    name:"Sql_Agent",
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
`,
tools:[Sqltool]
})



async function main(q="") {
  
try{
      SharedHistory.push({role:"user",content:q})
        const result =await run(SqlAgent,SharedHistory)
SharedHistory =result.history
    console.log(result.finalOutput)
    console.log(result.history)
}catch(error){
console.log(error)
}
}
main("hi my name is Ayaz ali ").then(()=>{
    main("get the All the user with my name .  ")
})