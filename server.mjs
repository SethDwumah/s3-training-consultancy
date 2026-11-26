import http from 'node:http';
import {mkdir,readFile,writeFile,readdir,rename,link,unlink} from 'node:fs/promises';
import path from 'node:path';
import {randomUUID} from 'node:crypto';
import {Readable} from 'node:stream';
import {enquiry} from './handler.mjs';

const root=process.env.DATA_DIR || './local-data';
for(const folder of ['pending','sent','failed','tmp']) await mkdir(path.join(root,folder),{recursive:true});
const files=new Map([['/','index.html'],...['index.html','site.js','aspen-hysys.png','pipesim.png'].map(file=>['/'+file,file])]);
const mime={html:'text/html; charset=utf-8',js:'text/javascript',png:'image/png'};
async function save(record){
  const name=record.reference+'.json';
  for(const dir of ['pending','sent','failed']){
    try{const old=JSON.parse(await readFile(path.join(root,dir,name),'utf8'));
      if(['name','email','objective','service','mode'].some(k=>old[k]!==record[k])) throw Error('Reference conflict');
      return;
    }catch(e){if(e.code!=='ENOENT')throw e;}
  }
  const tmp=path.join(root,'tmp',randomUUID());
  await writeFile(tmp,JSON.stringify(record),{mode:0o600});
  try{await link(tmp,path.join(root,'pending',name));}
  finally{await unlink(tmp);}
}
async function deliver(){
  for(const file of await readdir(path.join(root,'pending'))){
    const src=path.join(root,'pending',file);
    const r=JSON.parse(await readFile(src,'utf8'));
    if(Date.now()-Date.parse(r.received)>23*3600000){await rename(src,path.join(root,'failed',file));console.error('Email needs review:',r.reference);continue;}
    try{
      const response=await fetch('https://api.resend.com/emails',{method:'POST',signal:AbortSignal.timeout(10000),
        headers:{Authorization:'Bearer '+process.env.RESEND_API_KEY,'Content-Type':'application/json','Idempotency-Key':'s3-'+r.reference},
        body:JSON.stringify({from:process.env.ENQUIRY_FROM,to:[process.env.ENQUIRY_RECIPIENT],reply_to:r.email,subject:'S3 enquiry: '+r.service,text:[r.name,r.email,r.service,r.mode,r.objective,'Reference: '+r.reference].filter(Boolean).join('\n\n')})});
      if(response.ok)await rename(src,path.join(root,'sent',file));
      else console.error('Email pending:',r.reference,response.status);
    }catch{console.error('Email retry pending:',r.reference);}
  }
}
async function poll(){try{await deliver();}catch{console.error('Unable to process pending mail');}finally{setTimeout(poll,60000).unref();}}
if(process.env.RESEND_API_KEY && process.env.ENQUIRY_FROM && process.env.ENQUIRY_RECIPIENT) poll();
else if(process.env.RENDER)throw Error('Set the Resend key, sender and recipient before deploying');
http.createServer(async(req,res)=>{
  try{
    const route=(req.url||'/').split('?')[0];
    if(route==='/api/enquiries'){
      const url=(process.env.RENDER?'https':'http')+'://'+req.headers.host+route;
      const request=new Request(url,{method:req.method,headers:req.headers,...(!['GET','HEAD'].includes(req.method)?{body:Readable.toWeb(req),duplex:'half'}:{})});
      const result=await enquiry(request,{save});
      res.writeHead(result.status,Object.fromEntries(result.headers));res.end(await result.text());return;
    }
    const file=files.get(route);
    if(!file||!['GET','HEAD'].includes(req.method)){res.writeHead(404);res.end();return;}
    const content=await readFile(path.join('public',file));res.writeHead(200,{'Content-Type':mime[file.split('.').pop()],'X-Content-Type-Options':'nosniff'});res.end(req.method==='HEAD'?undefined:content);
  }catch{res.writeHead(503);res.end();}
}).listen(Number(process.env.PORT||3000),'0.0.0.0');
