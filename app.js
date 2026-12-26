'use strict';
const $ = id => document.getElementById(id);
const money = amount => new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(Math.round(amount));
const esc = text => String(text??'').replace(/[&<>"']/g, ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
const symbols={Temples:'✺',Heritage:'◆',Nature:'♧',Hills:'△',Wildlife:'♧',Beaches:'≈'};
let credits={},category='All',placeLimit=9,festivalLimit=9,latestBudget=null;
const monthNames=['January','February','March','April','May','June','July','August','September','October','November','December'];

function addOption(select,value,label=value){const option=document.createElement('option');option.value=value;option.textContent=label;select.append(option);}
function imageFor(id){return credits[id]?'assets/'+credits[id].file:null}
function renderPlaceFilters(){
 const categories=['All','Temples','Heritage','Nature','Beaches','Hills','Wildlife'];
 $('categoryFilters').replaceChildren();
 categories.forEach(c=>{let b=document.createElement('button');b.type='button';b.textContent=c==='All'?'All places':c;b.className=c===category?'active':'';b.setAttribute('aria-pressed',String(c===category));b.onclick=()=>{category=c;placeLimit=9;renderPlaceFilters();renderPlaces();};$('categoryFilters').append(b);});
}
function placeMatches(p){const q=$('placeSearch').value.trim().toLowerCase(),district=$('districtFilter').value;return (category==='All'||p.category===category)&&(district==='All'||p.district.split(' / ').includes(district))&&[p.name,p.district,p.category,p.description,p.highlights].join(' ').toLowerCase().includes(q)}
function renderPlaces(){
 const list=destinations.filter(placeMatches);
 $('placeResults').textContent=`Showing ${Math.min(placeLimit,list.length)} of ${list.length} destinations`;
 $('placeGrid').innerHTML=list.length?list.slice(0,placeLimit).map(p=>{
 const img=imageFor(p.id);
 return `<article class="place-card">
 <div class="place-image ${img?'':'text-image'}" data-category="${p.category}">${img?`<img src="${esc(img)}" alt="${esc(p.name)}" loading="lazy">`:`<span class="district-label">${esc(p.district)}</span><span class="symbol" aria-hidden="true">${symbols[p.category]}</span>`}<span class="tag">${esc(p.category)}</span></div>
 <div class="place-content"><p class="location">⌖ ${esc(p.district)}</p><h3>${esc(p.name)}</h3><p class="desc">${esc(p.description)}</p>
 <div class="place-meta"><span><b>Best:</b> ${esc(p.best)}</span><span><b>Sample budget:</b> ${p.fee?money(p.fee)+'/person':'No entry budget'}</span></div>
 <div class="card-actions"><button type="button" class="details-button" data-details="${p.id}">View details</button><button type="button" class="plan-button" data-plan="${p.id}">Plan visit</button></div></div></article>`
 }).join(''):'<div class="empty">No destinations match your filters. Try another district or search.</div>';
 $('showMorePlaces').hidden=list.length<=9;
 $('showMorePlaces').textContent=placeLimit>=list.length?'Show fewer destinations':`View all ${list.length} destinations`;
 $('showMorePlaces').style.display=list.length<=9?'none':'inline-flex';
}
function renderFestivals(){
 const m=$('monthFilter').value,q=$('festivalSearch').value.trim().toLowerCase();
 const list=festivals.filter(f=>(m==='all'||f.months.includes(Number(m)))&&[f.name,f.location,f.category,f.description].join(' ').toLowerCase().includes(q));
 $('festivalFeature').style.display=m==='all'&&!q?'grid':'none';
 $('festivalResults').textContent=`${list.length} festivals and celebrations`;
 $('festivalGrid').innerHTML=list.length?list.slice(0,festivalLimit).map(f=>`<article class="festival-card"><div class="festival-badge">${imageFor(f.id)?`<img src="${esc(imageFor(f.id))}" alt="${esc(f.name)}" loading="lazy">`:""}<div class="festival-date">${esc(f.season)}</div></div><div><h3>${esc(f.name)}</h3><p class="f-place">${esc(f.location)} · ${esc(f.category)}</p><p class="f-desc">${esc(f.description)}</p><button type="button" data-festival-plan="${f.destination}">Plan a visit</button></div></article>`).join(''):'<div class="empty">No festivals match this filter.</div>';
 $('showMoreFestivals').style.display=list.length<=9?'none':'inline-flex';
 $('showMoreFestivals').textContent=festivalLimit>=list.length?'Show fewer festivals':`View all ${list.length} festivals`;
}
function detail(id){
 const p=destinations.find(p=>p.id===id);if(!p)return;
 const img=imageFor(p.id),imgCredit=credits[p.id];
 $('detailBody').innerHTML=`${img?`<img class="dialog-photo" src="${esc(img)}" alt="${esc(p.name)}">`:''}<div class="dialog-content"><span class="tag">${esc(p.category)} · ${esc(p.district)}</span><h2>${esc(p.name)}</h2><p>${esc(p.description)}</p><div class="data"><b>What to experience:</b> ${esc(p.highlights)}<br><b>Best season:</b> ${esc(p.best)}<br><b>Approx. distance from Bhubaneswar:</b> ${p.bbsr} km<br><b>Sample activity budget:</b> ${money(p.fee)} per person</div><p>Check official admission prices, hours, restrictions and road conditions before the trip.</p>${imgCredit?`<p style="font-size:12px">Photo: <a href="${esc(imgCredit.url)}" target="_blank" rel="noopener">${esc(imgCredit.author||'Wikimedia Commons contributor')}</a> · ${esc(imgCredit.license)}</p>`:''}<div class="dialog-actions"><button class="button primary" data-plan="${p.id}">Calculate visit cost</button><a class="button outline" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(p.name+', '+p.district+', Odisha, India')}" target="_blank" rel="noopener">View location</a></div></div>`;
 $('detailDialog').showModal();
}
function approxDistance(origin,p){
 if(origin[0]==='Bhubaneswar') return p.bbsr;
 if(origin[1]===null)return null;
 const rad=n=>n*Math.PI/180, dlat=rad(p.lat-origin[1]),dlon=rad(p.lon-origin[2]);
 const a=Math.sin(dlat/2)**2+Math.cos(rad(origin[1]))*Math.cos(rad(p.lat))*Math.sin(dlon/2)**2;
 const straight=6371*2*Math.asin(Math.sqrt(Math.min(1,a)));
 return Math.max(5,Math.round(straight*1.35/5)*5);
}
function updateDistance(){const o=origins.find(x=>x[0]===$('origin').value),p=destinations.find(x=>x.id===$('destination').value);if(!o||!p)return;
 const d=approxDistance(o,p);
 if(d!==null){$('distance').value=d;$('distanceNote').textContent='Approximate one-way road distance. Edit it using the actual route distance.'}
 else{$('distanceNote').textContent='Enter the actual one-way distance from your starting location.'}
}
function updateDestination(){const p=destinations.find(x=>x.id===$('destination').value);if(!p)return;$('entry').value=p.fee;updateDistance();calculate()}
function n(id,minimum=0,maximum=1e7){const v=Number($(id).value);return Number.isFinite(v)?Math.max(minimum,Math.min(maximum,v)):minimum}
function model(input){
 const distance=input.distance*input.multiplier, nights=Math.max(0,input.days-1);
 const shared={hotel:input.hotel*input.rooms*nights,food:input.food*input.people*input.days,entry:input.entry*input.people,extras:input.extras};
 const make=(capacity,mileage,fuel,toll,rental)=>{
  const vehicles=Math.ceil(input.people/capacity);
  const costs={fuel:distance/mileage*fuel*vehicles,parking:toll*vehicles,rental:rental*vehicles*input.days,...shared};
  const subtotal=Object.values(costs).reduce((sum,v)=>sum+v,0);
  costs.buffer=subtotal*input.buffer/100;
  return {vehicles,costs,total:subtotal+costs.buffer,perPerson:(subtotal+costs.buffer)/input.people};
 };
 return {distance,nights,bike:make(2,input.bikeMileage,input.bikeFuel,input.bikeToll,input.bikeRental),car:make(4,input.carMileage,input.carFuel,input.carToll,input.carRental)};
}
const costLabels={fuel:'Fuel',parking:'Toll & parking',rental:'Vehicle rental',hotel:'Accommodation',food:'Food & drinks',entry:'Entry & activities',extras:'Local travel / extras',buffer:'Contingency'};
function calculate(){
 const p=destinations.find(x=>x.id===$('destination').value);if(!p)return;
 const input={distance:n('distance',0,5000),multiplier:n('roundtrip',1,2),people:Math.round(n('people',1,30)),days:Math.round(n('days',1,60)),bikeMileage:n('bikeMileage',1),bikeFuel:n('bikeFuel'),bikeToll:n('bikeToll'),bikeRental:n('bikeRental'),carMileage:n('carMileage',1),carFuel:n('carFuel'),carToll:n('carToll'),carRental:n('carRental'),hotel:n('hotel'),rooms:Math.round(n('rooms',0,30)),food:n('food'),entry:n('entry'),extras:n('extras'),buffer:n('buffer',0,100)};
 const result=model(input),{bike,car}=result;
 $('tripTitle').textContent=`${$('origin').value==='Custom distance'?'Custom origin':$('origin').value} to ${p.name}`;
 $('tripSummary').textContent=`${Math.round(result.distance)} km total · ${input.days} day${input.days!==1?'s':''} · ${result.nights} night${result.nights!==1?'s':''} · ${input.people} traveller${input.people!==1?'s':''}`;
 for(const [key,value] of [['bike',bike],['car',car]]){
  $(key+'Total').textContent=money(value.total);$(key+'Per').textContent=money(value.perPerson)+' / person';$(key+'Vehicles').textContent=`${value.vehicles} vehicle${value.vehicles>1?'s':''}`;
 }
 $('bikeCard').classList.toggle('cheapest',bike.total<=car.total);$('carCard').classList.toggle('cheapest',car.total<=bike.total);
 const difference=Math.abs(car.total-bike.total);
 $('savings').textContent=difference<1?'Both travel modes cost about the same.':`${bike.total<car.total?'Two-wheeler':'Four-wheeler'} saves approximately ${money(difference)} for the group.`;
 $('costRows').innerHTML=Object.entries(costLabels).map(([key,label])=>`<tr><td>${label}</td><td>${money(bike.costs[key])}</td><td>${money(car.costs[key])}</td></tr>`).join('');
 $('costFoot').innerHTML=`<tr><td>Estimated total</td><td>${money(bike.total)}</td><td>${money(car.total)}</td></tr>`;
 $('routeLink').href='https://www.google.com/maps/dir/?api=1'+($('origin').value==='Custom distance'?'':'&origin='+encodeURIComponent($('origin').value+', Odisha, India'))+'&destination='+encodeURIComponent(p.name+', '+p.district+', Odisha, India')+'&travelmode=driving';
 latestBudget={...result,input,title:$('tripTitle').textContent};
}
function plan(id){$('destination').value=id;updateDestination();if($('detailDialog').open)$('detailDialog').close();document.querySelector('#planner').scrollIntoView({behavior:'smooth'});showToast('Destination added to your planner.');}
let toastTimer;
function showToast(message){$('toast').textContent=message;$('toast').style.display='block';clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').style.display='none',2800)}
function reset(){
 $('tripForm').reset();$('origin').value='Bhubaneswar';$('destination').value='puri';updateDestination();showToast('Planner reset to default assumptions.');
}
function downloadBudget(){
 if(!latestBudget)return;
 const r=latestBudget;
 const csvCell=value=>'"'+String(value).replaceAll('"','""')+'"';
 const rows=[['Odisha Trails — trip estimate'],[r.title],['Total distance (km)',r.distance],['Travellers',r.input.people],['Trip duration (days)',r.input.days],['Hotel nights',r.nights],['Vehicle count',r.bike.vehicles,r.car.vehicles],['Expense (INR)','Two-wheeler','Four-wheeler'],...Object.entries(costLabels).map(([key,label])=>[label,r.bike.costs[key].toFixed(2),r.car.costs[key].toFixed(2)]),['Estimated total',r.bike.total.toFixed(2),r.car.total.toFixed(2)],['Per person',r.bike.perPerson.toFixed(2),r.car.perPerson.toFixed(2)],['Assumptions (sample costs; verify actual rates and distance)'],...Object.entries(r.input).map(([key,val])=>[key,val])];
 const blob=new Blob(['\ufeff'+rows.map(row=>row.map(csvCell).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8;'});
 const link=document.createElement('a');link.href=URL.createObjectURL(blob);link.download='odisha-trip-budget.csv';document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(link.href),1000);showToast('Trip budget downloaded.');
}
function init(){
 $('destinationCount').textContent=destinations.length;$('festivalCount').textContent=festivals.length;
 [...new Set(destinations.flatMap(p=>p.district.split(' / ')))].sort().forEach(d=>addOption($('districtFilter'),d));
 monthNames.forEach((m,i)=>addOption($('monthFilter'),i+1,m));
 origins.forEach(o=>addOption($('origin'),o[0]));
 [...destinations].sort((a,b)=>a.name.localeCompare(b.name)).forEach(p=>addOption($('destination'),p.id,p.name+' · '+p.district));
 $('destination').value='puri';updateDestination();renderPlaceFilters();renderPlaces();renderFestivals();
 $('placeSearch').addEventListener('input',()=>{placeLimit=9;renderPlaces()});
 $('districtFilter').addEventListener('change',()=>{placeLimit=9;renderPlaces()});
 $('showMorePlaces').addEventListener('click',()=>{const len=destinations.filter(placeMatches).length;placeLimit=placeLimit>=len?9:len;renderPlaces();if(placeLimit===9)document.querySelector('#destinations').scrollIntoView()});
 $('monthFilter').addEventListener('change',()=>{festivalLimit=9;renderFestivals()});
 $('festivalSearch').addEventListener('input',()=>{festivalLimit=9;renderFestivals()});
 $('showMoreFestivals').addEventListener('click',()=>{festivalLimit=festivalLimit===9?festivals.length:9;renderFestivals();if(festivalLimit===9)document.querySelector('#festivals').scrollIntoView()});
 $('origin').addEventListener('change',()=>{updateDistance();calculate()});
 $('destination').addEventListener('change',updateDestination);
 $('tripForm').addEventListener('input',e=>{if(e.target.id==='people')$('rooms').value=Math.ceil(n('people',1,30)/2);if(e.target.id==='distance')$('distanceNote').textContent='Using your custom distance. Check your route before travelling.';calculate()});
 $('tripForm').addEventListener('submit',e=>e.preventDefault());
 $('resetPlanner').addEventListener('click',reset);$('downloadBudget').addEventListener('click',downloadBudget);$('printBudget').addEventListener('click',()=>window.print());
 document.addEventListener('click',e=>{const button=e.target.closest('[data-details],[data-plan],[data-festival-plan]');if(button){e.preventDefault();if(button.dataset.details)detail(button.dataset.details);else plan(button.dataset.plan||button.dataset.festivalPlan)}});
 document.querySelectorAll('dialog').forEach(dialog=>{dialog.querySelector('.close-dialog').onclick=()=>dialog.close();dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()})});
 $('creditsButton').onclick=()=>{$('creditsList').innerHTML=Object.entries(credits).map(([id,img])=>{const place=destinations.find(p=>p.id===id),f=festivals.find(f=>f.id===id);return `<div class="credit-item"><b>${esc(place?.name||f?.name||id)}</b><a href="${esc(img.url)}" target="_blank" rel="noopener">${esc(img.author||'Wikimedia Commons contributor')}</a> · ${img.licenseUrl?`<a href="${esc(img.licenseUrl)}" target="_blank" rel="noopener">${esc(img.license)}</a>`:esc(img.license)}</div>`}).join('');$('creditsDialog').showModal()};
 $('menuToggle').onclick=()=>{const open=$('navLinks').classList.toggle('open');$('menuToggle').setAttribute('aria-expanded',String(open));};
 $('navLinks').querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{$('navLinks').classList.remove('open');$('menuToggle').setAttribute('aria-expanded','false')}));
 const visual=$('festivalVisual');fetch('assets/credits.json').then(r=>r.json()).then(data=>{credits=data;renderPlaces();renderFestivals();if(credits.rathyatra){visual.style.backgroundImage='url("'+imageFor('rathyatra')+'")';visual.classList.add('photo');visual.setAttribute('role','img');visual.setAttribute('aria-label','Ratha Yatra chariot festival in Puri');}if(credits.konark){$('heroBg').style.backgroundImage='linear-gradient(90deg,#0b2b23 0%,#0b2b23e8 26%,#0b2b2373 58%,#0b2b2314 100%),url("'+imageFor('konark')+'")';}}).catch(()=>{});
}
if(typeof document!=='undefined')init();
if(typeof module!=='undefined')module.exports={model,approxDistance};
