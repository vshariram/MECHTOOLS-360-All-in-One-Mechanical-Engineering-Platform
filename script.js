const MAT={'Mild steel (A36)':{E:200,y:250,d:7850,a:11.7},'Stainless 304':{E:193,y:215,d:8000,a:17.3},'Aluminium 6061-T6':{E:69,y:276,d:2700,a:23.6},'Titanium Ti-6Al-4V':{E:114,y:880,d:4430,a:8.6},'Grey cast iron (tensile)':{E:110,y:220,d:7200,a:10.8},'Copper (annealed)':{E:117,y:70,d:8960,a:16.8},'ABS plastic':{E:2.3,y:40,d:1050,a:90}};
const U={Length:{mm:.001,cm:.01,m:1,in:.0254,ft:.3048},Force:{N:1,kN:1e3,lbf:4.44822,kgf:9.80665},Pressure:{Pa:1,kPa:1e3,MPa:1e6,bar:1e5,psi:6894.757},Torque:{'N·m':1,'lbf·ft':1.355818,'lbf·in':.1129848,'kgf·m':9.80665},Power:{W:1,kW:1e3,hp:745.7,PS:735.499},Energy:{J:1,kJ:1e3,kWh:3.6e6,BTU:1055.06}};
const PITCH={M6:[6,1],M8:[8,1.25],M10:[10,1.5],M12:[12,1.75],M16:[16,2],M20:[20,2.5],M24:[24,3]};
const PROOF={'8.8':580,'10.9':830,'12.9':970};
const n=(k,l,v)=>({k,l,v});
const s=(k,l,o,v)=>({k,l,t:'s',o,v:v||(Array.isArray(o)?o[0]:'')});
const mat=()=>s('m','Material',Object.keys(MAT));
const T=[
{id:'beam',name:'Beam bending',tags:'student design',note:'Simply supported rectangular beam. M = PL/4 or wL²/8, σ = Mc/I, with deflection from standard formulas.',units:'SI, mm for section',
 f:[s('ld','Load case',['Point load at centre','Uniform load']),n('L','Span (m)',2),n('P','Load (N, or N/m)',5000),n('b','Width (mm)',50),n('h','Depth (mm)',100),mat()],
 c:v=>{const m=MAT[v.m],E=m.E*1e9,b=v.b/1e3,h=v.h/1e3,I=b*h**3/12,pt=v.ld.startsWith('Point'),M=pt?v.P*v.L/4:v.P*v.L**2/8,sg=M*(h/2)/I,d=pt?v.P*v.L**3/(48*E*I):5*v.P*v.L**4/(384*E*I),sf=m.y*1e6/sg;
  return[['Max bending moment',M,'N·m'],['Max bending stress',sg/1e6,'MPa'],['Max deflection',d*1e3,'mm'],['Span ÷ deflection',v.L/d,''],['Safety factor on yield',sf,'',sf<1?'Exceeds yield':sf<1.5?'Low margin':'']]}},
{id:'shaft',name:'Shaft torsion',tags:'student design',note:'T = P ÷ ω and τ = 16T ÷ πd³ for a solid round shaft. Bending and keyways are not included.',units:'kW, rpm, mm',
 f:[n('P','Power (kW)',15),n('r','Speed (rpm)',1450),n('d','Diameter (mm)',30),n('t','Allowable shear (MPa)',60)],
 c:v=>{const T=v.P*1e3/(2*Math.PI*v.r/60),tau=16*T/(Math.PI*(v.d/1e3)**3)/1e6,dm=(16*T/(Math.PI*v.t*1e6))**(1/3)*1e3;
  return[['Torque',T,'N·m'],['Shear stress',tau,'MPa',tau>v.t?'Above allowable':''],['Minimum diameter',dm,'mm']]}},
{id:'feeds',name:'Speeds and feeds',tags:'mfg',note:'n = 1000·Vc ÷ πD, vf = n·z·fz and MRR = ap·ae·vf for milling.',units:'m/min, mm',
 f:[n('vc','Cutting speed Vc (m/min)',120),n('D','Cutter diameter (mm)',12),n('z','Flutes',4),n('fz','Feed per tooth (mm)',.05),n('ap','Depth of cut ap (mm)',3),n('ae','Width of cut ae (mm)',6)],
 c:v=>{const r=1000*v.vc/(Math.PI*v.D),vf=r*v.z*v.fz;return[['Spindle speed',r,'rpm'],['Table feed',vf,'mm/min'],['Material removal rate',v.ap*v.ae*vf/1000,'cm³/min']]}},
{id:'bolt',name:'Bolt tightening',tags:'mfg maint design',note:'Preload F = fraction × proof strength × tensile area. Torque T = K·d·F, where K is about 0.2 for dry steel threads.',units:'mm, MPa',
 f:[s('d','Bolt size',Object.keys(PITCH)),s('g','Property class',Object.keys(PROOF)),n('p','Preload (% of proof)',75),n('K','Nut factor K',.2)],
 c:v=>{const[d,pt]=PITCH[v.d],As=Math.PI/4*(d-.9382*pt)**2,F=v.p/100*PROOF[v.g]*As;return[['Tensile stress area',As,'mm²'],['Target preload',F/1e3,'kN'],['Tightening torque',v.K*d*F/1e3,'N·m']]}},
{id:'bearing',name:'Bearing life',tags:'student design maint',note:'Basic rating life L10 = (C ÷ P)^p, with p = 3 for ball and 10/3 for roller bearings.',units:'kN, rpm',
 f:[n('C','Dynamic rating C (kN)',25),n('P','Equivalent load P (kN)',4),n('r','Speed (rpm)',1500),s('t','Bearing type',['Ball','Roller'])],
 c:v=>{const L=(v.C/v.P)**(v.t==='Ball'?3:10/3);return[['Life L10',L,'million rev'],['Life L10 in hours',L*1e6/(60*v.r),'h']]}},
{id:'gears',name:'Gear train',tags:'student design',note:'Ratio = N2 ÷ N1. Output torque = input torque × ratio × efficiency.',units:'teeth, rpm, N·m',
 f:[n('a','Driver teeth N1',20),n('b','Driven teeth N2',60),n('r','Input speed (rpm)',1450),n('T','Input torque (N·m)',10),n('e','Efficiency (%)',97)],
 c:v=>{const q=v.b/v.a;return[['Gear ratio',q,': 1'],['Output speed',v.r/q,'rpm'],['Output torque',v.T*q*v.e/100,'N·m']]}},
{id:'thermal',name:'Thermal expansion',tags:'student design',note:'ΔL = α·L·ΔT, using typical coefficients for each material.',units:'m, K',
 f:[mat(),n('L','Length (m)',1.5),n('dT','Temperature change (K)',60)],
 c:v=>[['Change in length',MAT[v.m].a*1e-6*v.L*v.dT*1e3,'mm'],['Coefficient α',MAT[v.m].a,'µm/m·K']]},
{id:'uptime',name:'Uptime and OEE',tags:'maint mfg',note:'MTBF = run hours ÷ failures, MTTR = repair hours ÷ failures, availability = MTBF ÷ (MTBF + MTTR), OEE = availability × performance × quality.',units:'h, %',
 f:[n('h','Run time (h)',720),n('x','Failures',4),n('rp','Total repair time (h)',16),n('pf','Performance (%)',92),n('q','Quality (%)',98)],
 c:v=>{const f=Math.max(v.x,1e-9),mb=v.h/f,mt=v.rp/f,A=mb/(mb+mt);return[['MTBF',mb,'h'],['MTTR',mt,'h'],['Availability',A*100,'%'],['OEE',A*v.pf*v.q/100,'%',A*v.pf*v.q/1e2<65?'Below the 65% rule of thumb':'']]}},
{id:'units',name:'Unit converter',tags:'student design mfg maint',note:'Length, force, pressure, torque, power and energy.',units:'SI base',
 f:[s('cat','Quantity',Object.keys(U)),n('x','Value',1),{k:'from',l:'From',t:'s',o:v=>Object.keys(U[v.cat])},{k:'to',l:'To',t:'s',o:v=>Object.keys(U[v.cat]),i:1}],
 c:v=>{const u=U[v.cat];return[[v.x+' '+v.from,v.x*u[v.from]/u[v.to],v.to]]}},
{id:'materials',name:'Material data',tags:'student design mfg',note:'Typical room-temperature values. Always confirm with the supplier’s datasheet.',units:'GPa, MPa',
 f:[{k:'q',l:'Filter by name',t:'t',v:''}],
 x:v=>{const r=Object.entries(MAT).filter(([k])=>k.toLowerCase().includes(v.q.toLowerCase()));return'<div class="scroll"><table><tr><th>Material<th>E (GPa)<th>Yield (MPa)<th>Density (kg/m³)<th>α (µm/m·K)'+r.map(([k,m])=>`<tr><td>${k}<td>${m.E}<td>${m.y}<td>${m.d}<td>${m.a}`).join('')+'</table></div>'+(r.length?'':'<p class="note">No match. Try “steel” or “alu”.</p>')}}
];
const ROLES={all:'All tools',student:'Students',design:'Designers',mfg:'Manufacturing',maint:'Maintenance'};
const S={};let role='all';
const $=q=>document.querySelector(q);
const fmt=x=>isFinite(x)?x.toLocaleString('en',{maximumSignificantDigits:4}):'—';
const opts=(f,v)=>typeof f.o==='function'?f.o(v):f.o;
function chips(){$('#chips').innerHTML=Object.entries(ROLES).map(([k,l])=>`<button data-r="${k}" aria-pressed="${k===role}">${l}</button>`).join('')}
function navr(id){$('#nav').innerHTML=T.filter(t=>role==='all'||t.tags.includes(role)).map(t=>`<a href="#${t.id}" ${t.id===id?'aria-current="page"':''}>${t.name}</a>`).join('')}
function vals(t){const v={};t.f.forEach(f=>{v[f.k]=S[t.id][f.k]});return v}
function defaults(t){const o={};t.f.forEach(f=>{o[f.k]=f.t==='s'?(f.o instanceof Function?null:f.v):f.v});const p={};t.f.forEach(f=>{if(f.t==='s'&&f.o instanceof Function){const l=f.o(o);o[f.k]=l[f.i||0]}});return o}
function results(t){const v=vals(t),el=$('#res');
 if(t.x){el.innerHTML=t.x(v);return}
 el.innerHTML='<div class="res">'+t.c(v).map(r=>`<div class="${r[3]?'w':''}"><span>${r[0]}</span><b>${fmt(r[1])}</b> <small>${r[2]}</small>${r[3]?'<em>'+r[3]+'</em>':''}</div>`).join('')+'</div>'}
function show(){
 const id=location.hash.slice(1),t=T.find(x=>x.id===id)||T[0];
 if(!S[t.id])S[t.id]=defaults(t);
 const v=S[t.id];
 $('#panel').innerHTML=`<h2>${t.name}</h2><p class="note">${t.note}</p><div class="form">`+t.f.map(f=>{
  const i=`<label>${f.l}`;
  if(f.t==='s')return i+`<select data-k="${f.k}">${opts(f,v).map(o=>`<option${o===v[f.k]?' selected':''}>${o}</option>`).join('')}</select></label>`;
  return i+`<input data-k="${f.k}" ${f.t==='t'?'type="text"':'type="number" step="any" inputmode="decimal"'} value="${v[f.k]}"></input></label>`}).join('')+`</div><div id="res"></div><div class="tb"><div>Sheet<b>${t.name}</b></div><div>Units<b>${t.units}</b></div><div>Basis<b>Closed-form estimate</b></div><div>Status<b>Verify before use</b></div></div>`;
 navr(t.id);results(t);
}
$('#panel').addEventListener('input',e=>{const k=e.target.dataset.k;if(!k)return;const t=T.find(x=>x.id===(location.hash.slice(1)||'beam'));if(!t)return;
 const f=t.f.find(x=>x.k===k);S[t.id][k]=f.t?e.target.value:parseFloat(e.target.value);
 if(k==='cat'){const l=Object.keys(U[e.target.value]);S[t.id].from=l[0];S[t.id].to=l[1];show();return}
 results(t)});
$('#chips').addEventListener('click',e=>{const r=e.target.dataset.r;if(!r)return;role=r;chips();navr(location.hash.slice(1)||'beam')});
addEventListener('hashchange',show);
chips();show();
