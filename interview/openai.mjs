export const model=process.env.FATHER_MODEL || 'gpt-5.6-luna'
const key=()=>process.env.OPENAI_API_KEY
export const ready=()=>!!key()
const string={type:'string'},list={type:'array',items:string}
export const format={string,list}
export async function generate(name,instructions,data,properties,signal){
  const apiKey=key()
  if(!apiKey)throw Error('no_key')
  const timeout=AbortSignal.timeout(30000)
  const r=await fetch('https://api.openai.com/v1/responses',{
    method:'POST',headers:{Authorization:'Bearer '+apiKey,'Content-Type':'application/json'},
    signal:signal?AbortSignal.any([signal,timeout]):timeout,
    body:JSON.stringify({model,store:false,instructions,input:JSON.stringify(data),
      reasoning:{effort:'none'},max_output_tokens:750,
      text:{format:{type:'json_schema',name,strict:true,schema:{
        type:'object',properties,required:Object.keys(properties),additionalProperties:false
      }}}})
  })
  const d=await r.json()
  if(!r.ok)throw Error(d.error?.code||'http_'+r.status)
  const answer=d.output?.flatMap(it=>it.content||[]).find(c=>c.type==='output_text')
  if(!answer||d.status!=='completed')throw Error('incomplete')
  return JSON.parse(answer.text)
}
