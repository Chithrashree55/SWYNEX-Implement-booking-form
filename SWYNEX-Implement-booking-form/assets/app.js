'use strict';
const $ = id => document.getElementById(id);
const STORAGE_KEY = 'homeease-demo-bookings-v2';
const money = amount => new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(amount);
const localDate = (date = new Date()) => `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
function readableDate(value){ if(!value)return '—'; const [y,m,d]=value.split('-').map(Number); return new Date(y,m-1,d).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'}); }
function element(tag, className, text){const node=document.createElement(tag);if(className)node.className=className;if(text!==undefined)node.textContent=text;return node;}
async function getServices(){
 const response=await fetch('data/services.json');
 if(!response.ok)throw new Error('Catalog could not load');
 const rows=await response.json();
 if(!Array.isArray(rows)||rows.length!==24||new Set(rows.map(r=>r.service_id)).size!==24||
 rows.some(r=>typeof r.service_id!=='string'||!r.service_id||typeof r.name!=='string'||!r.name||!Number.isInteger(r.duration_min)||r.duration_min<=0||!Number.isFinite(r.price)||r.price<0||!/^([01]\d|2[0-3]):[0-5]\d$/.test(r.available_slot)))throw new Error('Invalid catalog');
 return rows;
}
function getBookings(){const raw=localStorage.getItem(STORAGE_KEY);const records=raw?JSON.parse(raw):[];if(!Array.isArray(records))throw new Error('Invalid stored data');return records;}
function saveBookings(bookings){localStorage.setItem(STORAGE_KEY,JSON.stringify(bookings));}
function showEmpty(container,title,message,href,label){const box=element('div','empty');box.append(element('h3','',title),element('p','',message));if(href){const link=element('a','button primary',label);link.href=href;box.append(link);}container.replaceChildren(box);}
function serviceCard(service){
 const card=element('article','service-card'),top=element('div','service-top');
 const icon=element('span','service-icon mint','✦');icon.setAttribute('aria-hidden','true');
 top.append(icon,element('span','category',service.service_id));
 const bottom=element('div','service-bottom'),price=element('div');
 price.append(element('div','price',money(service.price)),element('div','duration',service.duration_min+' min'));
 const book=element('a','button primary small-btn','Book now →');
 book.href='booking.html?service='+encodeURIComponent(service.service_id);
 book.setAttribute('aria-label','Book '+service.name+' '+service.service_id);
 bottom.append(price,book);card.append(top,element('h3','',service.name),element('p','','Synthetic service · Available at '+service.available_slot),bottom);return card;
}
function renderServices(container,services){if(!services.length){showEmpty(container,'No matching services','Try a different search or choose another category.');return;}container.replaceChildren(...services.map(serviceCard));}
const menu=$('menu-toggle');menu.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')==='true';menu.setAttribute('aria-expanded',String(!open));menu.textContent=open?'Menu ☰':'Close ×';$('main-nav').classList.toggle('open',!open);});document.addEventListener('keydown',event=>{if(event.key==='Escape'&&menu.getAttribute('aria-expanded')==='true'){menu.click();menu.focus();}});
async function setupHome(){const container=$('featured-services');try{renderServices(container,(await getServices()).slice(0,3));}catch{showEmpty(container,'Services unavailable','Check your local server and refresh the page.');}}
async function setupCatalog(){const container=$('service-grid'), search=$('service-search'), filters=$('filters'), count=$('result-count');try{const services=await getServices();let active='All';for(const category of [...new Set(services.map(s=>s.name))]){const button=element('button','filter',category);button.type='button';button.dataset.category=category;button.setAttribute('aria-pressed','false');filters.append(button);}function render(){const q=search.value.trim().toLowerCase();const results=services.filter(s=>(active==='All'||s.name===active)&&`${s.name} ${s.service_id} ${s.available_slot}`.toLowerCase().includes(q));count.textContent=`${results.length} ${results.length===1?'service':'services'} found`;renderServices(container,results);}filters.addEventListener('click',event=>{const button=event.target.closest('button[data-category]');if(!button)return;active=button.dataset.category;filters.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));render();});search.addEventListener('input',render);render();}catch{showEmpty(container,'Catalog unavailable','Start the site using a local HTTP server and refresh.');}}
async function setupBooking(){
 const fields={service:$('service-select'),date:$('booking-date'),time:$('booking-time'),name:$('customer-name'),email:$('customer-email')};
 const form=$('booking-form'),message=$('form-message'),button=$('confirm-button');
 let services=[], attempted=false, saving=false;
 function dateLimits(){fields.date.min=localDate();const limit=new Date();limit.setDate(limit.getDate()+90);fields.date.max=localDate(limit);}
 dateLimits();
 try{
  services=await getServices();
  for(const service of services){
   const option=element('option','',service.name+' · '+service.service_id+' · '+money(service.price));
   option.value=service.service_id;fields.service.append(option);
  }
  fields.service.disabled=false;
  const requested=new URLSearchParams(location.search).get('service');
  if(services.some(s=>s.service_id===requested))fields.service.value=requested;
  button.disabled=false;
 }catch{message.textContent='Unable to load the supplied service data. Start the local HTTP server and refresh this page.';return;}
 const selected=()=>services.find(s=>s.service_id===fields.service.value);
 function slots(){
  const service=selected();
  fields.time.replaceChildren(new Option(service?'Choose the available slot':'Choose a service first',''));
  fields.time.disabled=!service;
  if(service)fields.time.append(new Option(service.available_slot,service.available_slot));
 }
 function update(){
  const service=selected();
  $('summary-name').textContent=service?.name||'Select a service';
  $('summary-duration').textContent=service?service.duration_min+' minutes':'Duration will appear here';
  $('summary-price').textContent=service?money(service.price):'—';
  $('summary-id').textContent=service?.service_id||'—';
  $('summary-date').textContent=readableDate(fields.date.value);
  $('summary-time').textContent=fields.time.value||'—';
 }
 function validate(){
  dateLimits();const service=selected(),date=fields.date.value,name=fields.name.value.trim(),email=fields.email.value.trim();
  return {
   service:service?'':'Choose a service from the list.',
   date:!date?'Choose an appointment date.':date<fields.date.min?'Choose today or a future date.':date>fields.date.max?'Choose a date within the next 90 days.':'',
   time:!service?'Select a service first, then choose its available time.':!fields.time.value?'Choose the available time slot.':fields.time.value!==service.available_slot?'Choose the available slot: '+service.available_slot+'.':'',
   name:!name?'Enter a fictional customer name.':name.length<2||name.length>80?'Enter a name between 2 and 80 characters.':'',
   email:!email?'Enter a fictional email address.':email.length>254||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)?'Enter a valid email, such as demo@example.com.':''
  };
 }
 function error(key,value){$(key+'-error').textContent=value;fields[key].setAttribute('aria-invalid',String(Boolean(value)));}
 function showErrors(){const errors=validate();Object.entries(errors).forEach(([k,v])=>error(k,v));return Object.keys(errors).filter(k=>errors[k]);}
 function refresh(){update();if(attempted){const invalid=showErrors();message.textContent=invalid.length?'Correct the highlighted fields before confirming.':'';}else message.textContent='';}
 fields.service.addEventListener('change',()=>{slots();refresh();});
 for(const key of ['date','time','name','email']){fields[key].addEventListener('input',refresh);fields[key].addEventListener('change',refresh);}
 slots();update();
 form.addEventListener('submit',event=>{
  event.preventDefault();if(saving)return;attempted=true;
  const invalid=showErrors();
  if(invalid.length){message.textContent='Correct the highlighted fields before confirming.';fields[invalid[0]].focus();return;}
  const service=selected();saving=true;button.disabled=true;
  try{
   const bookings=getBookings();
   if(bookings.some(b=>b.status==='confirmed'&&b.serviceId===service.service_id&&b.date===fields.date.value&&b.time===fields.time.value)){
    message.textContent='This service and time are already booked in this browser. Choose another date or cancel the existing booking.';return;
   }
   const id='HE-'+(crypto.randomUUID?crypto.randomUUID().split('-')[0]:Date.now().toString(36)).toUpperCase();
   bookings.unshift({id,serviceId:service.service_id,serviceName:service.name,icon:'✦',color:'mint',price:service.price,duration:service.duration_min,date:fields.date.value,time:fields.time.value,status:'confirmed'});
   saveBookings(bookings);
   $('success-message').textContent=id+' · '+service.name+' ('+service.service_id+') on '+readableDate(fields.date.value)+' at '+fields.time.value+' · '+money(service.price)+'. This is a local demo reservation.';
   fields.name.value='';fields.email.value='';
   $('booking-layout').hidden=true;$('success-panel').hidden=false;$('success-panel').focus();
  }catch{message.textContent='Your browser could not save the booking. Enable local storage or try another browser.';}
  finally{saving=false;button.disabled=false;}
 });
}
function setupBookings(){const list=$('booking-list'),dialog=$('cancel-dialog'),status=$('booking-status');let pendingId=null;function render(){let bookings;try{bookings=getBookings();}catch{showEmpty(list,'Bookings unavailable','Local browser data could not be read. Try another browser or clear the site storage.');return;}if(!bookings.length){showEmpty(list,'No bookings yet','Choose a service and reserve a time to start your booking history.','services.html','Explore services →');return;}const cards=bookings.map(b=>{const card=element('article','booking-card');const icon=element('span',`service-icon ${b.color}`,b.icon);icon.setAttribute('aria-hidden','true');const info=element('div','booking-info');info.append(element('h3','',b.serviceName),element('p','',`${b.id} · ${readableDate(b.date)} · ${b.time}`),element('p','',`${b.serviceId} · ${b.duration} min · ${money(b.price)}`));const side=element('div','booking-side');side.append(element('span',`status ${b.status==='cancelled'?'cancelled':''}`,b.status==='cancelled'?'Cancelled':'Confirmed'));if(b.status==='confirmed'){const button=element('button','button danger small-btn','Cancel');button.type='button';button.setAttribute('aria-label',`Cancel booking ${b.id}`);button.addEventListener('click',()=>{pendingId=b.id;dialog.showModal();});side.append(button);}card.append(icon,info,side);return card;});list.replaceChildren(...cards);}
$('keep-booking').addEventListener('click',()=>dialog.close());$('confirm-cancel').addEventListener('click',()=>{const id=pendingId;try{const bookings=getBookings();const booking=bookings.find(b=>b.id===id);if(!booking||booking.status!=='confirmed')throw new Error('Booking is missing');booking.status='cancelled';saveBookings(bookings);dialog.close();render();status.textContent=`Booking ${id} cancelled.`;list.setAttribute('tabindex','-1');list.focus();}catch{dialog.close();status.textContent='Booking could not be cancelled.';const alert=element('p','notice banner','Booking could not be cancelled. Please refresh and try again.');list.before(alert);}});dialog.addEventListener('close',()=>{pendingId=null;});render();}
const page=document.body.dataset.page;if(page==='index')setupHome();if(page==='services')setupCatalog();if(page==='booking')setupBooking();if(page==='bookings')setupBookings();
