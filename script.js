"use strict";
(() => {
 const $ = id => document.getElementById(id);
 const LB = 0.45359237, IN = 2.54;
 const MIN_CM = 50, MAX_CM = 275, MIN_KG = 1, MAX_KG = 650;
 const eps = 1e-8;
 const within = (n,min,max) => Number.isFinite(n) && n >= min-eps && n <= max+eps;
 const number = id => {
  const el=$(id), s=el?.value.trim();
  if(!s || !/^(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(s)) return NaN;
  const n=Number(s); return Number.isFinite(n)?n:NaN;
 };
 const validMeasurements = (cm,kg) => within(cm,MIN_CM,MAX_CM) && within(kg,MIN_KG,MAX_KG);
 const validHeight = cm => within(cm,MIN_CM,MAX_CM);
 const validWeight = kg => within(kg,MIN_KG,MAX_KG);
 const height = (feet,inches) => Number.isInteger(feet) && feet>=1 && feet<=9 && Number.isFinite(inches) && inches>=0 && inches<12 ? (feet*12+inches)*IN : NaN;
 const thresholds = [18.5,25,30,35,40];
 function bmi(cm,kg) {
  const b=kg/(cm/100)**2;
  // Compensate only for floating-point representation at exact boundaries.
  return thresholds.find(x=>Math.abs(x-b)<1e-11) ?? b;
 }
 function category(b) {
  if(b<18.5)return 'Underweight';
  if(b<25)return 'Healthy weight';
  if(b<30)return 'Overweight';
  if(b<35)return 'Obesity class 1';
  if(b<40)return 'Obesity class 2';
  return 'Obesity class 3';
 }
 const fmt = (n,d=1) => {
  // Normalize insignificant binary arithmetic noise before decimal display rounding.
  const v=Number(n.toPrecision(15));
  const result=new Intl.NumberFormat('en-US',{useGrouping:false,minimumFractionDigits:d,maximumFractionDigits:d}).format(v);
  return /^-0(?:\.0+)?$/.test(result)?result.slice(1):result;
 };
 // Near a threshold, display enough precision not to imply the opposite category.
 function bmiText(b,d=1) {
  let s=fmt(b,d);
  if(category(Number(s))===category(b))return s;
  for(let p=d+1;p<=15;p++) {
   s=fmt(b,p);
   if(category(Number(s))===category(b))return s;
  }
  return fmt(b,d)+' (just below '+thresholds.find(t=>t>b)+')';
 }
 const tidy = (n,d=8) => Number(n.toFixed(d)).toString();
 const weightAt = (cm,b) => b*(cm/100)**2;
 const measurementHelp = 'Enter valid measurements: height 50–275 cm (about 19.7–108.3 in), weight 1–650 kg (about 2.2–1,433 lb).';
 window.BMICore={$,LB,IN,within,number,validHeight,validWeight,validMeasurements,height,bmi,category,bmiText,fmt,tidy,weightAt,measurementHelp};
 let currentUnit='us', current=null;
 function read(unit){
  const cm=unit==='metric'?number('heightCm'):height(number('feet'),number('inches'));
  const kg=unit==='metric'?number('weightKg'):number('pounds')*LB;
  if(!validMeasurements(cm,kg))return null;
  return {cm,kg,b:bmi(cm,kg)};
 }
 function show(v){
  const results=$('results');
  if(!v){
   results.textContent=measurementHelp;results.classList.add('error');$('formula').textContent='No calculation until the measurements are valid.';
   for(let i=1;i<=4;i++){$('bar'+i).style.width='0';$('bar'+i+'v').textContent='—';}
   $('marker').hidden=true;$('spectrumNote').textContent='Enter valid measurements to show a marker.';return;
  }
  results.classList.remove('error');const {cm,kg,b}=v;
  const metric=currentUnit==='metric';
  const weight=x=>metric?fmt(x)+' kg':fmt(x/LB)+' lb';
  const low=weightAt(cm,18.5), upper=weightAt(cm,25);
  results.innerHTML='<div class="stat">'+bmiText(b)+' BMI</div><strong>'+category(b)+' (adult screening category)</strong><p>Mathematical screening boundaries at this height: BMI 18.5 = <strong>'+weight(low)+'</strong>; BMI 25 = <strong>'+weight(upper)+'</strong> (rounded). The category interval is 18.5 to below 25.</p><p class="small muted">These values are not personal weight goals. BMI is a screening measure, not a diagnosis; discuss individual results with a qualified clinician.</p>';
  $('marker').hidden=false;$('marker').style.left=(Math.max(0,Math.min(100,(b-12)/33*100)))+'%';
  $('spectrumNote').textContent=b<12||b>45?'The result lies outside this illustrative 12–45 scale; the marker is shown at the nearest edge.':'The spectrum shows BMI 12–45; it is illustrative, not a medical risk scale.';
  const values=[low,upper,weightAt(cm,30),kg];const largest=Math.max(...values);
  values.forEach((x,k)=>{$('bar'+(k+1)).style.width=(x/largest*100)+'%';$('bar'+(k+1)+'v').textContent=weight(x);});
  $('formula').textContent=tidy(kg,8)+' kg ÷ ('+tidy(cm/100,8)+' m)² = '+bmiText(b)+' BMI (display rounded).';
 }
 function writeFields(v,unit){
  if(!v){
   for(const id of unit==='metric'?['heightCm','weightKg']:['feet','inches','pounds'])$(id).value='';
   return;
  }
  if(unit==='metric'){$('heightCm').value=tidy(v.cm);$('weightKg').value=tidy(v.kg);}
  else {
   let total=v.cm/IN, f=Math.floor(total/12), remainder=Number((total-f*12).toFixed(8));
   if(remainder>=12){f++;remainder=0;}
   $('feet').value=String(f);$('inches').value=String(remainder);$('pounds').value=tidy(v.kg/LB);
  }
 }
 function showFields(){$('metricFields').hidden=currentUnit!=='metric';$('usFields').hidden=currentUnit==='metric';}
 document.addEventListener('DOMContentLoaded',()=>{
  document.querySelectorAll('[data-year]').forEach(x=>x.textContent=new Date().getFullYear());
  if(!$('unit'))return;
  currentUnit=$('unit').value;current=read(currentUnit);showFields();show(current);
  for(const id of ['feet','inches','pounds','heightCm','weightKg'])$(id).addEventListener('input',()=>{
   current=read(currentUnit);show(current);
  });
  $('unit').addEventListener('change',()=>{
   currentUnit=$('unit').value;writeFields(current,currentUnit);showFields();show(current);
  });
 });
})();
