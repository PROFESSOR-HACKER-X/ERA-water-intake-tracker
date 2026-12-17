"use strict";
function suggestedGoal(weightKg){return Math.round(weightKg*35/50)*50;}
function dateKey(d){return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");}
function last7Days(history,today){const out=[];
 for(let i=6;i>=0;i--){const d=new Date(today.getFullYear(),today.getMonth(),today.getDate()-i);
  const key=dateKey(d);
  out.push({key:key,label:["Sun","Mon","Tue","Wed","Thu","Fri","Sat"][d.getDay()],
   ml:history[key]||0});}
 return out;}
if(typeof document!=="undefined"){
let history={};try{history=JSON.parse(localStorage.getItem("era-water-history")||"{}");}catch(e){history={};}
let goal=+localStorage.getItem("era-water-goal")||2500;
let undoStack=[];
const msg=document.getElementById("msg");
function todayKey(){return dateKey(new Date());}
function todayMl(){return history[todayKey()]||0;}
function save(){localStorage.setItem("era-water-history",JSON.stringify(history));
 localStorage.setItem("era-water-goal",goal);}
function render(){const ml=todayMl(),pct=goal?Math.min(100,Math.round(ml/goal*100)):0;
 document.getElementById("todayMl").textContent=ml.toLocaleString("en-US")+" ml";
 document.getElementById("pct").textContent=pct+"% of "+goal.toLocaleString("en-US")+" ml goal";
 document.getElementById("remaining").textContent=ml>=goal?"Goal reached — great hydration!":
  (goal-ml).toLocaleString("en-US")+" ml to go";
 document.getElementById("ringFill").style.strokeDashoffset=String(527.8*(1-pct/100));
 document.getElementById("bar").style.width=pct+"%";
 document.getElementById("goal").value=goal;
 const days=last7Days(history,new Date());
 document.getElementById("history").innerHTML=days.map(d=>{
  const h=Math.min(100,goal?d.ml/goal*100:0);
  return '<div class="hcol"><div class="v">'+(d.ml?Math.round(d.ml/100)/10+"L":"0")+
   '</div><div class="hbar-wrap"><div class="hbar" style="height:'+h+'%"></div></div>'+
   '<div class="d">'+d.label+'</div></div>';}).join("");}
function add(amount){if(!(amount>0)){msg.textContent="Enter an amount above zero.";return;}
 const before=todayMl();undoStack.push(before);
 history[todayKey()]=before+amount;save();render();
 msg.textContent="+"+amount+" ml logged. Total today: "+todayMl().toLocaleString("en-US")+" ml."+
  (todayMl()>=goal&&before<goal?" Goal reached!":"");}
document.querySelectorAll("[data-add]").forEach(b=>b.onclick=()=>add(+b.dataset.add));
document.getElementById("customBtn").onclick=()=>{
 add(+document.getElementById("custom").value);document.getElementById("custom").value="";};
document.getElementById("custom").addEventListener("keydown",e=>{
 if(e.key==="Enter")document.getElementById("customBtn").click();});
document.getElementById("goalBtn").onclick=()=>{const g=+document.getElementById("goal").value;
 if(!(g>=500&&g<=8000)){msg.textContent="Goal must be between 500 and 8000 ml.";return;}
 goal=g;save();render();msg.textContent="Daily goal set to "+goal.toLocaleString("en-US")+" ml.";};
document.getElementById("suggestBtn").onclick=()=>{const w=+document.getElementById("weight").value;
 if(!(w>=20&&w<=300)){msg.textContent="Enter your weight in kg first (20–300).";return;}
 goal=suggestedGoal(w);save();render();
 msg.textContent="Suggested goal for "+w+" kg: "+goal.toLocaleString("en-US")+" ml a day (about 35 ml per kg).";};
document.getElementById("undoBtn").onclick=()=>{if(!undoStack.length){msg.textContent="Nothing to undo.";return;}
 history[todayKey()]=undoStack.pop();save();render();msg.textContent="Last entry undone.";};
document.getElementById("resetBtn").onclick=()=>{undoStack.push(todayMl());
 history[todayKey()]=0;save();render();msg.textContent="Today reset to 0 ml. Undo can bring it back.";};
render();}
if(typeof module!=="undefined")module.exports={suggestedGoal,dateKey,last7Days};
