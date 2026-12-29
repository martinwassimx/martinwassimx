#!/usr/bin/env node
// Custom profile SVG renderer. Node.js 20+, no npm dependencies.
import fs from "node:fs/promises";
import path from "node:path";
const cfg=JSON.parse(await fs.readFile("profile/config.json","utf8"));
const out="profile/cards"; await fs.mkdir(out,{recursive:true});
const themes={
 dark:{bg:cfg.background||"#17191B",panel:cfg.surface||"#202428",fg:"#EAF1F5",muted:"#9AA6AE",line:"#343D43",a:cfg.accent||"#1FCBF7",soft:"#14313A"},
 light:{bg:"#F4F8FA",panel:"#FFFFFF",fg:"#18242B",muted:"#64737C",line:"#DCE5E9",a:"#008FB8",soft:"#E3F6FB"}
};
const esc=v=>String(v??"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&apos;");
const cut=(v,n)=>String(v??"").length>n?String(v).slice(0,n-1)+"…":String(v??"");
const text=(x,y,s,size=13,color="fg",weight=500,extra="")=>`<text x="${x}" y="${y}" font-family="ui-monospace,SFMono-Regular,Consolas,monospace" font-size="${size}" font-weight="${weight}" fill="${color}" ${extra}>${esc(s)}</text>`;
const panel=(x,y,w,h,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="${c.panel}" stroke="${c.line}"/>`;
const frame=(w,h,b,c)=>`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><defs><linearGradient id="g"><stop stop-color="${c.a}" stop-opacity=".22"/><stop offset="1" stop-color="${c.a}" stop-opacity="0"/></linearGradient></defs><rect width="${w}" height="${h}" rx="18" fill="${c.bg}"/><rect x="1" y="1" width="${w-2}" height="${h-2}" rx="17" fill="none" stroke="${c.line}"/>${b}</svg>`;
const put=async(n,t,w,h,b,c)=>fs.writeFile(`${out}/${n}-${t}.svg`,frame(w,h,b,c));
const headers={"User-Agent":"martinwassimx-profile","Accept":"application/vnd.github+json"};
if(process.env.GITHUB_TOKEN)headers.Authorization=`Bearer ${process.env.GITHUB_TOKEN}`;
async function api(url){const r=await fetch(url,{headers});if(!r.ok)throw Error(`GitHub API ${r.status}`);return r.json();}
let user={public_repos:0,followers:0},repos=[],events=[];
try{user=await api(`https://api.github.com/users/${cfg.username}`)}catch(e){console.warn(e.message)}
try{repos=await api(`https://api.github.com/users/${cfg.username}/repos?per_page=100&sort=updated`)}catch(e){console.warn(e.message)}
try{events=await api(`https://api.github.com/users/${cfg.username}/events/public?per_page=100`)}catch(e){console.warn(e.message)}
if(!Array.isArray(repos))repos=[];if(!Array.isArray(events))events=[];
const stars=repos.reduce((n,r)=>n+(r.stargazers_count||0),0),forks=repos.reduce((n,r)=>n+(r.forks_count||0),0);
const langs={};for(const r of repos){if(r.fork)continue;try{const l=await api(r.languages_url);for(const[k,v]of Object.entries(l))langs[k]=(langs[k]||0)+v}catch{}}
const langRows=Object.entries(langs).sort((a,b)=>b[1]-a[1]).slice(0,6),total=langRows.reduce((n,x)=>n+x[1],0)||1;
const dates=new Set(events.map(e=>e.created_at?.slice(0,10)).filter(Boolean));
const today=new Date(),cursor=new Date(Date.UTC(today.getUTCFullYear(),today.getUTCMonth(),today.getUTCDate()));let streak=0;
while(dates.has(cursor.toISOString().slice(0,10))&&streak<365){streak++;cursor.setUTCDate(cursor.getUTCDate()-1)}
const last30=Array.from({length:30},(_,i)=>{const d=new Date(Date.UTC(today.getUTCFullYear(),today.getUTCMonth(),today.getUTCDate()-29+i));return dates.has(d.toISOString().slice(0,10))?1:0});
const heat=Array.from({length:7},()=>Array(24).fill(0));for(const e of events){const d=new Date(e.created_at);if(!Number.isNaN(d.getTime()))heat[d.getUTCDay()][d.getUTCHours()]++}
const hm=Math.max(1,...heat.flat()),days=["SUN","MON","TUE","WED","THU","FRI","SAT"],palette=["#1FCBF7","#6B9EFF","#A78BFA","#34D399","#F59E0B","#F472B6"];
for(const [theme,c]of Object.entries(themes)){
 const putc=(n,w,h,b)=>put(n,theme,w,h,b,c);
 await putc("header",1200,220,`<rect x="2" y="2" width="1196" height="216" rx="17" fill="url(#g)"/><circle cx="1080" cy="55" r="112" fill="${c.a}" opacity=".06"/><circle cx="1080" cy="55" r="78" fill="none" stroke="${c.a}" opacity=".2"/>${text(48,55,"HELLO, WORLD  /  GITHUB PROFILE",13,"a",700,"letter-spacing='2'")}${text(48,119,cfg.displayName,48,"fg",800)}${text(50,158,cut(cfg.headline,80),16,"muted",600)}${text(50,193,`@${cfg.username}  ·  ${cfg.location||"BUILDING FROM EVERYWHERE"}`,13,"a",600)}<rect x="1000" y="145" width="150" height="34" rx="17" fill="${c.soft}" stroke="${c.a}"/>${text(1020,167,"OPEN TO BUILD",11,"a",700)}`);
 const about=(cfg.about||[]).slice(0,3);
 await putc("about",1200,180,`${text(34,38,"01  /  ABOUT.LOG",12,"a",700,"letter-spacing='2'")}${panel(24,54,1152,104,c)}${about.map((v,i)=>`${text(48,84+i*27,["$ whoami  >","$ focus   >","$ mindset >"][i],12,"a",700)}${text(180,84+i*27,cut(v,110),14,"fg",500)}`).join("")}${text(34,166,"STATUS: ALWAYS LEARNING · ALWAYS SHIPPING",10,"muted",600)}`);
 const groups=Object.entries(cfg.stack||{});let sb=text(34,38,"02  /  TOOLKIT",12,"a",700,"letter-spacing='2'");
 groups.forEach(([label,items],i)=>{const y=58+i*48;sb+=text(38,y+19,label.toUpperCase(),11,"a",700);(items||[]).forEach((v,j)=>{const x=210+j*145;sb+=`<rect x="${x}" y="${y}" width="132" height="29" rx="8" fill="${c.panel}" stroke="${c.line}"/>${text(x+11,y+19,cut(v,17),11,"fg",600)}`})});
 await putc("stack",1200,58+groups.length*48+12,sb);
 let stats=text(28,37,"03  /  GITHUB SIGNAL",12,"a",700,"letter-spacing='2'");
 [[user.public_repos||0,"PUBLIC REPOS"],[stars,"TOTAL STARS"],[user.followers||0,"FOLLOWERS"],[forks,"FORKS"]].forEach((v,i)=>{const x=25+(i%2)*275,y=55+Math.floor(i/2)*62;stats+=panel(x,y,255,50,c)+text(x+15,y+32,String(v[0]),21,"fg",800)+text(x+80,y+21,v[1],10,"muted",700)+text(x+80,y+36,"LIVE FROM GITHUB API",8,"a",500)});
 await putc("stats",590,190,stats);
 let lb=text(28,37,"04  /  LANGUAGE MIX",12,"a",700,"letter-spacing='2'"),bx=28;
 langRows.forEach(([name,val],i)=>{const w=534*val/total;lb+=`<rect x="${bx}" y="82" width="${Math.max(1,w)}" height="12" rx="4" fill="${palette[i%palette.length]}"/>`;bx+=w});
 langRows.forEach(([name,val],i)=>{const x=28+(i%2)*270,y=120+Math.floor(i/2)*21;lb+=`<circle cx="${x+5}" cy="${y-4}" r="4" fill="${palette[i%palette.length]}"/>${text(x+16,y,`${name}  ${Math.round(val/total*100)}%`,10,"fg",600)}`});
 if(!langRows.length)lb+=text(30,120,"No public language data yet",12,"muted");
 await putc("languages",590,190,lb);
 let st=text(34,38,"05  /  RECENT ACTIVITY",12,"a",700,"letter-spacing='2'")+panel(24,53,1152,72,c)+text(48,94,String(streak),30,"fg",800)+text(104,88,"DAY CURRENT STREAK*",11,"a",700)+text(350,94,String(last30.reduce((a,b)=>a+b,0)),30,"fg",800)+text(406,88,"ACTIVE DAYS IN LAST 30",11,"a",700)+text(850,88,"*Based on recent public events",10,"muted",500);
 last30.forEach((v,i)=>st+=`<rect x="${48+i*35}" y="115" width="23" height="4" rx="2" fill="${v?c.a:c.line}"/>`);await putc("streak",1200,145,st);
 let hb=text(34,37,"06  /  PUBLIC EVENT TIMING · UTC",12,"a",700,"letter-spacing='2'");
 days.forEach((d,i)=>{hb+=text(32,68+i*18,d,9,"muted",600);for(let h=0;h<24;h++){const v=heat[i][h];hb+=`<rect x="${104+h*44}" y="${53+i*18}" width="34" height="12" rx="3" fill="${c.a}" opacity="${v?.18+.82*v/hm:.08}"/>`}});
 hb+=text(104,204,"00:00",9,"muted")+text(1090,204,"23:00",9,"muted");await putc("heatmap",1200,225,hb);
 await putc("projects-heading",1200,82,text(34,37,"07  /  SELECTED PROJECTS",13,"a",700,"letter-spacing='2'")+text(34,62,"A selection of things I'm building, learning, and shipping.",12,"muted",500)+`<path d="M34 70 H1165" stroke="${c.line}"/>`);
 for(let i=0;i<Math.min(6,(cfg.projects||[]).length);i++){const p=cfg.projects[i],x=20,y=20;const b=panel(x,y,550,142,c)+text(x+20,y+29,`0${i+1}  /  ${cut(p.tag||"PROJECT",27)}`,10,"a",700)+text(x+20,y+64,cut(p.name,32),22,"fg",800)+text(x+20,y+91,cut(p.description,68),11,"muted",500)+text(x+20,y+119,cut(p.tech||"",72),10,"a",600)+text(x+505,y+119,p.url?"↗":"•",15,"a",700);await putc(`project-${i+1}`,590,182,b)}
 await putc("snake-heading",1200,76,text(34,36,"08  /  CONTRIBUTION SNAKE",12,"a",700,"letter-spacing='2'")+text(34,57,"A year of commits, visualized.",11,"muted",500));
 for(let i=0;i<Math.min(6,(cfg.socials||[]).length);i++){const s=cfg.socials[i];await putc(`link-${i+1}`,590,78,panel(15,10,560,58,c)+text(34,34,cut(s.label||"LINK",18),10,"a",700)+text(34,55,cut(s.value||s.url||"",26),14,"fg",700)+text(540,47,"↗",18,"a",700))}
 await putc("footer",1200,100,text(36,42,"$ git push origin main",13,"a",700)+text(36,66,cut(cfg.footer||"Everything up-to-date · keep building.",90),12,"fg",500)+text(1120,66,"M.W.",18,"a",800));
}
console.log(`Generated SVG cards for ${cfg.username}`);
