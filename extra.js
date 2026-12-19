"use strict";
(() => {
 const {$,LB,IN,within,number,validHeight,validWeight,height,bmi,category,bmiText,fmt,weightAt,measurementHelp}=window.BMICore;
 function result(id,text,error=false){const e=$(id);e.textContent=text;e.classList.toggle('error',error);}
 let comparison=null;
 function runCompare(){
  const h=number('cmpH'),a=number('cmpA'),b=number('cmpB'),cm=h*IN;
  comparison=null;$('cmpCsv').disabled=true;
  if(!validHeight(cm)||!validWeight(a*LB)||!validWeight(b*LB)){
   result('cmpResult',measurementHelp,true);return;
  }
  const x=bmi(cm,a*LB),y=bmi(cm,b*LB);comparison={h,a,b,x,y};
  result('cmpResult','First BMI: '+bmiText(x,2)+' ('+category(x)+'). Second BMI: '+bmiText(y,2)+' ('+category(y)+'). Change: '+fmt(y-x,2)+' BMI points. This is a mathematical comparison, not a health assessment.');
  $('cmpCsv').disabled=false;
 }
 function exportCompare(){
  if(!comparison)return;
  const c=comparison;
  const rows=[['Measurement','Height (in)','Weight (lb)','BMI','Category'],['First',c.h,c.a,bmiText(c.x,2),category(c.x)],['Second',c.h,c.b,bmiText(c.y,2),category(c.y)]];
  const data=rows.map(r=>r.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n');
  const u=URL.createObjectURL(new Blob([data],{type:'text/csv;charset=utf-8'}));
  const a=document.createElement('a');a.href=u;a.download='bmi-comparison.csv';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1000);
 }
 function runReverse(){
  const cm=height(number('revFt'),number('revIn')),b=number('revBmi');
  if(!validHeight(cm)||!Number.isFinite(b)||b<18.5||b>40){
   result('revResult','Enter a supported height (50–275 cm) and a reference BMI from 18.5 to 40.',true);return;
  }
  const kg=weightAt(cm,b);
  result('revResult','At this height, reference BMI '+Number(b)+' corresponds mathematically to '+fmt(kg/LB,2)+' lb ('+fmt(kg,2)+' kg). This is a mathematical illustration, not a personal weight recommendation.');
 }
 function runConvert(){
  const lb=number('convLb'),inch=number('convIn'),kg=lb*LB,cm=inch*IN;
  if(!within(kg,0,650)||!within(cm,0,275)){result('convResult','Enter nonnegative measurements within 650 kg and 275 cm (about 1,433 lb and 108.3 in).',true);return;}
  result('convResult',fmt(kg,2)+' kg; '+fmt(cm,2)+' cm; '+fmt(cm/100,2)+' meters.');
 }
 document.addEventListener('DOMContentLoaded',()=>{
  if($('cmpGo')){
   $('cmpGo').addEventListener('click',runCompare);$('cmpCsv').addEventListener('click',exportCompare);
   ['cmpH','cmpA','cmpB'].forEach(id=>$(id).addEventListener('input',runCompare));runCompare();
  }
  if($('revGo')){
   $('revGo').addEventListener('click',runReverse);$('convGo').addEventListener('click',runConvert);
   ['revFt','revIn','revBmi'].forEach(id=>$(id).addEventListener('input',runReverse));
   ['convLb','convIn'].forEach(id=>$(id).addEventListener('input',runConvert));
   runReverse();runConvert();
  }
 });
})();
