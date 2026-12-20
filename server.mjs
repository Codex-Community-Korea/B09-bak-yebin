import {createServer} from 'node:http'
import {createReadStream,statSync,mkdirSync,existsSync,readFileSync,writeFileSync,renameSync} from 'node:fs'
import {extname} from 'node:path'
import {randomUUID} from 'node:crypto'
import {questions} from './ui/case.js'

// The development run can share the existing cast engine with the separate interview app.
// A checkout runs independently with the bundled engine and the same game data.
const source=process.env.FATHER_WORKSPACE==='1'&&existsSync(new URL('../father-interview/engine.mjs',import.meta.url))?'../father-interview/':'./interview/'
const {fresh,interview}=await import(source+'engine.mjs')
const {ready}=await import(source+'openai.mjs')
const port=Number(process.env.PORT||47321)
const host='127.0.0.1:'+port
const sessions=new URL('.sessions/',import.meta.url)
mkdirSync(sessions,{recursive:true,mode:0o700})
const busy=new Set()
const mime={'.html':'text/html','.css':'text/css','.js':'text/javascript','.jpg':'image/jpeg','.png':'image/png','.woff':'font/woff','.woff2':'font/woff2','.svg':'image/svg+xml','.webp':'image/webp','.mp3':'audio/mpeg','.wav':'audio/wav','.mp4':'video/mp4'}

// Restore conversations from the original scripted game without trusting client-supplied dialogue.
function previous(keys){
  const confirmed={g1:['device'],w1:['video'],w2:['sent','favor'],t5:['shoe'],t6:['bench'],t3:['hands'],b3:['film'],b6:['bet'],b7:['oldphone'],y3:['staged'],y4:['abuse'],y5:['paid']}
  const tags={y1:['phone'],t6:['watched'],b3:['showed'],b7:['returned'],w1:['retracted']}
  return keys.map(key=>{
    const item=questions.find(t=>t.k===key)
    if(!item)throw Error('invalid')
    const {k,p:id,q,a,need:files}=item
    return {k,id,q,a,files,refs:[],confirmed:confirmed[k]||[],tags:tags[k]||[],heard:[],marks:[],relayed:[],gained:[]}
  })
}
function publicState(s){
  const flags=new Set()
  const log=s.log.map(({id,q,a,files,refs,confirmed,tags,k,expression},i)=>{
    if(id===3&&confirmed.includes('device'))flags.add('g1')
    if(id===1&&tags.includes('phone'))flags.add('y1')
    if(id===2&&/봉구|8080/.test(a))flags.add('b2')
    if(id===9)for(const key of confirmed)flags.add(key)
    return {p:id,q,a,shown:files,refs,turn:i,k,expression}
  })
  const keys=['g1','y1','b2'].filter(k=>flags.has(k))
  if(flags.has('video'))keys.push('w1')
  if(flags.has('sent')&&flags.has('favor'))keys.push('w2')
  return {ready:ready(),log,keys,revision:s.revision}
}
const messages={invalid:'질문과 첨부 자료를 확인해 주세요.',no_key:'자유 심문에 필요한 API 키가 설정되지 않았습니다.',invalid_api_key:'서버의 API 키가 유효하지 않습니다.',insufficient_quota:'API 잔액이 부족합니다.',rate_limit_exceeded:'잠시 뒤 다시 보내세요.',incomplete:'답변을 끝까지 받지 못했습니다. 다시 보내세요.'}
createServer(async(req,res)=>{
  const send=(code,data,type='application/json')=>{
    res.writeHead(code,{'Content-Type':type,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY'})
    res.end(type==='application/json'?JSON.stringify(data):data)
  }
  if(![host,'localhost:'+port].includes(req.headers.host)||req.headers.origin&&req.headers.origin!=='http://'+req.headers.host)return send(403,{})
  let path=req.url.split('?')[0]
  if(req.method==='GET'||req.method==='HEAD'){
    if(['/intro','/cast'].includes(path)){res.writeHead(301,{Location:path+'/'});return res.end()}
    if(path.endsWith('/'))path+='index.html'
    const type=mime[extname(path)]
    if(!type||path.includes('..')||!/^\/(?:index\.html$|(?:ui|intro|cast|node_modules\/three)\/[\w.\/-]+$)/.test(path))return send(404,{})
    const file=new URL('.'+path,import.meta.url)
    try{
      if(type==='video/mp4'){
        const size=statSync(file).size
        const range=/^bytes=(\d+)-(\d*)$/.exec(req.headers.range)
        const start=range?Number(range[1]):0
        const end=range?.[2]?Math.min(Number(range[2]),size-1):size-1
        if(start>end){res.writeHead(416,{'Content-Range':'bytes */'+size});return res.end()}
        const headers={'Content-Type':type,'Accept-Ranges':'bytes','Content-Length':end-start+1}
        if(range)headers['Content-Range']='bytes '+start+'-'+end+'/'+size
        res.writeHead(range?206:200,headers)
        if(req.method==='HEAD')return res.end()
        const stream=createReadStream(file,{start,end})
        res.on('close',()=>stream.destroy())
        return stream.on('error',()=>res.destroy()).pipe(res)
      }
      return send(200,readFileSync(file),type)
    }
    catch{return send(404,{})}
  }
  if(req.method!=='POST'||!['/api/state','/api/ask'].includes(path)||req.headers['content-type']!=='application/json')return send(404,{})
  let lock
  try{
    let raw=''
    req.setEncoding('utf8')
    for await(const chunk of req){raw+=chunk;if(raw.length>16000)throw Error('invalid')}
    const body=JSON.parse(raw),{session,revision,legacy=[]}=body
    if(typeof session!=='string'||!/^[a-f0-9-]{36}$/.test(session)||!Array.isArray(legacy)||legacy.length>256)throw Error('invalid')
    const file=new URL(session+'.json',sessions)
    let s=existsSync(file)?JSON.parse(readFileSync(file,'utf8')):fresh()
    if(path==='/api/ask'){
      if(busy.has(session)||revision!==s.revision)return send(409,{...publicState(s),error:'심문 기록이 갱신됐습니다. 질문을 확인해 주세요.'})
      busy.add(session);lock=session
      const imported=s.log.filter(t=>t.k).length
      s.log.push(...previous(legacy.slice(imported)))
      s=await interview(s,body)
      const tmp=new URL(randomUUID()+'.tmp',sessions)
      writeFileSync(tmp,JSON.stringify(s),{mode:0o600});renameSync(tmp,file)
    }
    send(200,publicState(s))
  }catch(e){
    const code=e instanceof SyntaxError?'invalid':e.message
    send(code==='invalid'?400:502,{error:messages[code]||'응답을 받지 못했습니다. 질문을 그대로 두었으니 다시 보내세요.'})
  }finally{if(lock)busy.delete(lock)}
}).listen(port,'127.0.0.1',()=>console.log('백암교도소 수사 http://'+host))
