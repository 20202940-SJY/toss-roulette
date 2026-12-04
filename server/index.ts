import {createServer,type IncomingMessage,type ServerResponse} from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import {createHash,randomBytes} from 'node:crypto';
import {createAnalyzer} from './analyze';
import {MemoryStore,RedisStore} from './store';
import {groqProvider,DEFAULT_GROQ_MODEL} from './groq';
const production=process.env.NODE_ENV==='production';
const integer=(v:string|undefined,fallback:number,max:number)=>v&&/^\d+$/.test(v)?Math.min(max,Math.max(1,Number(v))):fallback;
const daily=integer(process.env.AI_DAILY_REQUEST_LIMIT,100,1000),concurrency=integer(process.env.AI_MAX_CONCURRENCY,3,10);
const shared=Boolean(process.env.REDIS_REST_URL&&process.env.REDIS_REST_TOKEN);
const store=shared?new RedisStore(process.env.REDIS_REST_URL!,process.env.REDIS_REST_TOKEN!,daily,concurrency):new MemoryStore(Date.now,daily,concurrency);
const enabled=process.env.AI_ANALYSIS_ENABLED==='true'&&process.env.PUBLIC_AI_POLICY_APPROVED==='true'&&Boolean(process.env.GROQ_API_KEY)&&(!production||shared);
const model=process.env.GROQ_MODEL||DEFAULT_GROQ_MODEL;
const analyze=createAnalyzer({enabled,store,model,provider:enabled?groqProvider(process.env.GROQ_API_KEY!,model):async()=>{throw new Error('Disabled');}});
const origin=process.env.APP_ORIGIN||'http://localhost:5173';
const salt=randomBytes(32).toString('hex');
const dist=resolve('dist');
const types:Record<string,string>={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.jpg':'image/jpeg','.jpeg':'image/jpeg','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.woff2':'font/woff2'};
function json(res:ServerResponse,status:number,value:unknown){res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(value));}
async function handle(req:IncomingMessage,res:ServerResponse){
 res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Referrer-Policy','no-referrer');
 res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net; font-src 'self' https://cdn.jsdelivr.net; img-src 'self' data: blob:; connect-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'");
 try{
  const path=new URL(req.url||'/',origin).pathname;
  if(path==='/api/config'&&req.method==='GET')return json(res,200,{aiEnabled:enabled});
  if(path==='/api/health'&&req.method==='GET')return json(res,200,{ok:true,aiEnabled:enabled,sharedStore:shared});
  if(path==='/api/analyze-session'&&req.method==='POST'){
   const requestOrigin=req.headers.origin;
   if(requestOrigin?(![origin,...(!production?['http://localhost:5173','http://127.0.0.1:5173']:[])].includes(requestOrigin)):production)return json(res,403,{error:'origin'});
   if(!req.headers['content-type']?.startsWith('application/json'))return json(res,415,{error:'content_type'});
   if(Number(req.headers['content-length']||0)>131072)return json(res,413,{error:'body_limit'});
   // Never trust client-controlled forwarded headers. Set up a trusted proxy adapter before scaling IP limits.
   const visitor=createHash('sha256').update(salt+(req.socket.remoteAddress??'unknown')).digest('hex');
   if(!await store.rate(visitor))return json(res,429,{error:'rate_limit'});
   let bytes=0;const chunks:Buffer[]=[];
   for await(const chunk of req){bytes+=chunk.length;if(bytes>131072)return json(res,413,{error:'body_limit'});chunks.push(Buffer.from(chunk));}
   const input=JSON.parse(Buffer.concat(chunks).toString('utf8'));
   return json(res,200,await analyze(input));
  }
  if(path.startsWith('/api/'))return json(res,404,{error:'not_found'});
  if(req.method!=='GET'&&req.method!=='HEAD')return json(res,405,{error:'method'});
  const file=resolve(dist,'.'+decodeURIComponent(path));
  if(!file.startsWith(dist+sep)&&file!==dist)return json(res,404,{error:'not_found'});
  let body:Buffer,extension=extname(file);
  try{body=await readFile(extension?file:resolve(dist,'index.html'));}catch{if(extension)return json(res,404,{error:'not_found'});body=await readFile(resolve(dist,'index.html'));}
  if(!extension)extension='.html';
  res.writeHead(200,{'Content-Type':types[extension]||'application/octet-stream','Cache-Control':path.startsWith('/assets/')?'public, max-age=31536000, immutable':'no-cache'});
  res.end(req.method==='HEAD'?undefined:body);
 }catch(error){
  const status=error instanceof SyntaxError||error instanceof Error&&(error.name==='ZodError'||/Invalid|Event|Events|Observed|Session|ending|timing/.test(error.message))?400:error instanceof Error&&error.message==='key conflict'?409:503;
  // Deliberately do not log raw records, keys, IPs or provider error bodies.
  if(!res.headersSent)json(res,status,{error:status===503?'temporarily_unavailable':'invalid_request'});else res.end();
 }
}
const server=createServer((req,res)=>void handle(req,res));
server.requestTimeout=15000;server.headersTimeout=10000;
server.listen(integer(process.env.PORT,8787,65535),production?'0.0.0.0':'127.0.0.1',()=>{
 console.log(`Roulette server: http://localhost:${process.env.PORT||8787} (AI ${enabled?'enabled':'disabled'})`);
});
