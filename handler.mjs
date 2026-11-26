const services = new Set(['Aspen HYSYS','PIPESIM','OpenFOAM','Petrel','OPM Flow','Python','MATLAB','Machine Learning','Microsoft Excel'].map(name => name+' training').concat(['Project delivery','Technical consultancy']));
const json = (body,status) => Response.json(body,{status,headers:{'Cache-Control':'no-store'}});
export async function enquiry(request,env) {
  if(request.method!=='POST') return json({},405);
  if(request.headers.get('Origin')!==new URL(request.url).origin) return json({},403);
  if(!request.headers.get('Content-Type')?.startsWith('application/json')) return json({},415);
  const reader=request.body?.getReader();
  if(!reader) return json({},400);
  let size=0;
  const chunks=[];
  while(true){
    const part=await reader.read();
    if(part.done) break;
    size+=part.value.byteLength;
    if(size>24000){await reader.cancel();return json({},413);}
    chunks.push(part.value);
  }
  let data;
  try {data=JSON.parse(await new Blob(chunks).text());} catch {return json({},400);}
  const valid=(s,max)=>typeof s==='string' && s.trim().length>0 && s.length<=max;
  if(!data || !services.has(data.service) || !valid(data.Name,120) || !valid(data.Email,254) || !/^\S+@\S+\.\S+$/.test(data.Email) || !valid(data.Objective,4000) || !/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(data.reference) || (data.service.endsWith(' training') && !['Online','In person'].includes(data.Mode))) return json({},400);
  const record={reference:data.reference,service:data.service,name:data.Name.trim(),email:data.Email.trim(),objective:data.Objective.trim(),mode:data.Mode,received:new Date().toISOString()};
  try {
    await env.save(record);
    return json({reference:record.reference},200);
  } catch {return json({},503);}
}
