const items=[
['Aspen HYSYS','Process simulation','Build a refrigerated gas plant flowsheet and examine how cooling affects separation.'],
['PIPESIM','Production modelling','Define a flowline and investigate how its dimensions affect pressure along the line.'],
['OpenFOAM','Computational fluid dynamics','Explore cavity flow and visualise how a scalar moves through pore space.'],
['Petrel','Geoscience','Explore subsurface data and build a geological model.'],
['OPM Flow','Reservoir simulation','Set up a reservoir case and interpret production trends.'],
['Python','Scientific computing','Clean engineering data and automate a repeatable analysis.'],
['MATLAB','Numerical modelling','Translate engineering equations into a numerical model.'],
['Machine Learning','Data science','Train and evaluate a predictive model on engineering data.'],
['Microsoft Excel','Engineering calculations','Build a calculation sheet and compare operating scenarios.']];
const by=id=>document.getElementById(id);
function enquire(title,detail,training){by('brief').reset();by('brief').hidden=false;by('receipt').textContent='';by('brief').dataset.reference=crypto.randomUUID();by('title').textContent=title;by('detail').textContent=detail;by('mode').hidden=!training;by('mode').style.display=training?'block':'none';by('mode').querySelector('select').disabled=!training;by('prompt').textContent=training?'What would you like to learn?':'Describe the problem, the result you need and your deadline.';by('modal').showModal()}
function addButton(el,title,action){const b=document.createElement('button');b.textContent=title;b.onclick=action;el.append(b)}
for(const [name,area,desc] of items){const el=document.createElement('article');el.className='card';el.innerHTML='<small>'+area+'</small><h3>'+name+'</h3><p>'+desc+'</p>';addButton(el,'Request training',()=>enquire(name+' training',desc,true));by('courses').append(el)}
by('search').oninput=e=>{let visible=0;for(const el of by('courses').children){el.hidden=!el.textContent.toLowerCase().includes(e.target.value.trim().toLowerCase());if(!el.hidden)visible++}by('empty').hidden=!!visible};
for(const [id,title,desc] of [['projects','Prepare a project brief','Commission a process model, flow study or engineering analysis. Tell us the decision you need to make and the data available.'],['consultancy','Request guidance','Get help reviewing model assumptions, interpreting results or planning the next stage of a final-year project.']]){const p=document.createElement('p');p.textContent=desc;by(id).append(p);addButton(by(id),title,()=>enquire(id==='projects'?'Project delivery':'Technical consultancy',desc,false))}
document.querySelector('.close').onclick=()=>by('modal').close();by('brief').onsubmit=async event=>{
  event.preventDefault();
  const form=event.target;
  const button=form.querySelector('button');
  button.disabled=true;
  const data=Object.fromEntries(new FormData(form));
  data.service=by('title').textContent;
  data.reference=form.dataset.reference;
  try {
    const response=await fetch('/api/enquiries',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
    if(!response.ok) throw new Error('submission');
    const result=await response.json();
    form.hidden=true;
    by('receipt').textContent='Enquiry received. Your reference is '+result.reference+'.';
  } catch {
    by('receipt').textContent='Your enquiry could not be confirmed. Please retry.';
  } finally {button.disabled=false;}
};
const g=by('drawing').getContext('2d');g.lineWidth=1;g.strokeStyle='#204558';for(let x=0;x<721;x+=30){g.beginPath();g.moveTo(x,0);g.lineTo(x,450);g.stroke()}for(let y=0;y<451;y+=30){g.beginPath();g.moveTo(0,y);g.lineTo(720,y);g.stroke()}
function line(points,color,width){g.beginPath();g.strokeStyle=color;g.lineWidth=width;points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke()}
const mint='#9ce8d3',gold='#ffbd67';line([[65,220],[246,220]],mint,5);line([[420,155],[420,85],[640,85]],mint,5);line([[411,301],[411,355],[640,355]],gold,5);g.beginPath();g.roundRect(238,154,265,146,70);g.fillStyle='#12394a';g.fill();g.save();g.clip();g.fillStyle='#266564';g.fillRect(238,232,265,70);for(let i=0;i<5;i++)line([[238,235+i*12],[504,235+i*12]],'#42847e',1);g.restore();g.strokeStyle=mint;g.lineWidth=4;g.stroke();g.beginPath();g.roundRect(238,154,265,146,70);g.stroke();g.fillStyle='white';g.font='20px monospace';g.fillText('FEED',66,197);g.fillText('GAS',575,68);g.fillText('LIQUID',543,337);g.font='bold 26px monospace';g.fillText('V-101',318,212);

const courseVisuals = {
  'Aspen HYSYS': ['aspen-hysys.png', 'Aspen HYSYS flowsheet for LPG recovery'],
  'PIPESIM': ['pipesim.png', 'PIPESIM well completions and gas inflow performance curve']
};
for (const card of by('courses').children) {
  const visual = courseVisuals[card.querySelector('h3').textContent];
  if (!visual) continue;
  const link = document.createElement('a');
  link.href = visual[0];
  link.target = '_blank';
  link.rel = 'noopener';
  link.className = 'course-visual';
  const img = document.createElement('img');
  img.src = visual[0];
  img.alt = visual[1];
  link.append(img, document.createTextNode('View full-size image'));
  card.querySelector('button').before(link);
}
