/* Execute the real booking JS with controlled DOM/storage doubles (no browser).
   node tests/validate-node.cjs */
'use strict';
const fs=require('node:fs'), path=require('node:path'), vm=require('node:vm'), assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'), evidence=path.join(root,'evidence');
const source=fs.readFileSync(path.join(root,'assets/app.js'),'utf8');
const html=fs.readFileSync(path.join(root,'booking.html'),'utf8');
const data=JSON.parse(fs.readFileSync(path.join(root,'data/services.json'),'utf8'));
const results=[];
class Node {
 constructor(id='',value=''){this.id=id;this.value=value;this.textContent='';this.children=[];this.attrs={};this.listeners={};this.disabled=false;this.hidden=false;this.classList={toggle(){}};}
 addEventListener(type,cb){(this.listeners[type]??=[]).push(cb);}
 dispatch(type){for(const cb of this.listeners[type]||[])cb({preventDefault(){}});}
 append(...children){this.children.push(...children);}
 replaceChildren(...children){this.children=children;this.value=children[0]?.value||'';}
 setAttribute(k,v){this.attrs[k]=String(v);}
 getAttribute(k){return this.attrs[k]||null;}
 focus(){this.owner.activeElement=this;}
}
function make({failFetch=false, initial=[], failStorage=false, query=''}={}){
 const ids=Object.fromEntries(Array.from(html.matchAll(/\bid="([^"]+)"/g),m=>[m[1],new Node(m[1])]));
 const doc={body:{dataset:{page:'test'}},activeElement:null,getElementById:id=>ids[id],createElement:()=>new Node(),addEventListener(){}};
 for(const n of Object.values(ids))n.owner=doc;
 ids['success-panel'].hidden=true;ids['confirm-button'].disabled=true;ids['service-select'].disabled=true;
 const key='homeease-demo-bookings-v2';
 let stored=JSON.stringify(initial);
 const context=vm.createContext({document:doc,location:{search:query},URLSearchParams,Intl,Date,crypto:require('node:crypto').webcrypto,
 Option:function(text,value){const n=new Node('',value);n.textContent=text;return n;},
 fetch:async()=>({ok:!failFetch,json:async()=>data}),
 localStorage:{getItem:k=>k===key?stored:null,setItem(k,v){if(failStorage)throw Error('blocked');assert.equal(k,key);stored=v;}}
 });
 vm.runInContext(source,context);
 return {ids,doc,context,setup:()=>vm.runInContext('setupBooking()',context),records:()=>JSON.parse(stored)};
}
function set(t,id,value,type='input'){t.ids[id].value=value;t.ids[id].dispatch(type);}
function date(offset){let d=new Date();d.setDate(d.getDate()+offset);return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');}
function fill(t,id='SERVICE-0001',day=date(1),email='demo@example.com'){
 set(t,'service-select',id,'change');set(t,'booking-date',day);
 set(t,'booking-time',data.find(x=>x.service_id===id).available_slot,'change');
 set(t,'customer-name','Demo Customer');set(t,'customer-email',email);
}
function submit(t){t.ids['booking-form'].dispatch('submit');}
function error(t,field){return t.ids[field+'-error'].textContent;}
function noBooking(t){assert.equal(t.records().length,0);assert.equal(t.ids['success-panel'].hidden,true);}
async function run(id,name,expected,fn){
 let observed,status;
 try{observed=await fn();status='PASS';}catch(e){observed=e.stack;status='FAIL';}
 results.push([id,name,expected,observed,status,'test-log.txt ('+id+')']);
 console.log(id,status,observed);
}
(async()=>{
await run('T01','Normal input','Confirm booking; exact dataset values; no contact storage',async()=>{
 const t=make();await t.setup();fill(t);submit(t);
 assert.equal(t.ids['success-panel'].hidden,false);assert.equal(t.records().length,1);
 const r=t.records()[0];assert.equal(r.serviceId,'SERVICE-0001');assert.equal(r.duration,84);assert.equal(r.price,306);assert.equal(r.time,'11:00');
 assert(!JSON.stringify(r).includes('Demo Customer'));assert(!JSON.stringify(r).includes('demo@example.com'));
 return t.ids['success-message'].textContent+'; 1 stored record; contact details absent.';
});
await run('T02','Missing or empty input','5 actionable messages and first-field focus; no booking',async()=>{
 const t=make();await t.setup();submit(t);const e=['service','date','time','name','email'].map(k=>error(t,k));assert(e.every(Boolean));assert.equal(t.doc.activeElement.id,'service-select');noBooking(t);return e.join(' | ');
});
await run('T03','Constraint violation: invalid email','Email-specific guidance; no booking',async()=>{
 const t=make();await t.setup();fill(t,'SERVICE-0001',date(1),'not-an-email');submit(t);assert.match(error(t,'email'),/Enter a valid email/);noBooking(t);return error(t,'email');
});
await run('T04','Past booking date','Date-specific error; no booking',async()=>{
 const t=make();await t.setup();fill(t,'SERVICE-0001',date(-1));submit(t);assert.equal(error(t,'date'),'Choose today or a future date.');noBooking(t);return error(t,'date');
});
await run('T05','Unavailable slot injected','Reject slot different from service data',async()=>{
 const t=make();await t.setup();fill(t);set(t,'booking-time','09:00','change');submit(t);assert.equal(error(t,'time'),'Choose the available slot: 11:00.');noBooking(t);return error(t,'time');
});
await run('T06','All 24 services','Match original ID, name, price, duration and available slot',async()=>{
 const t=make();await t.setup();assert.equal(t.ids['service-select'].children.length,24);
 for(const r of data){set(t,'service-select',r.service_id,'change');assert.equal(t.ids['summary-id'].textContent,r.service_id);assert.equal(t.ids['summary-name'].textContent,r.name);assert.equal(t.ids['summary-duration'].textContent,r.duration_min+' minutes');assert.equal(t.ids['summary-price'].textContent,'₹'+r.price);assert.equal(t.ids['booking-time'].children[1].value,r.available_slot);}
 return 'All 24 records and 5 supplied fields matched output.';
});
await run('T07','Switch service','Previous slot cleared and new supplied slot displayed',async()=>{
 const t=make();await t.setup();fill(t);set(t,'service-select','SERVICE-0004','change');assert.equal(t.ids['booking-time'].value,'');assert.equal(t.ids['booking-time'].children[1].value,'15:30');submit(t);assert.match(error(t,'time'),/Choose the available time/);noBooking(t);return 'Old 11:00 reset; new 15:30 offered; missing selection rejected.';
});
await run('T08','Duplicate booking','One confirmed record; duplicate rejected',async()=>{
 const t=make();await t.setup();fill(t);submit(t);const next=make({initial:t.records()});await next.setup();fill(next);submit(next);assert.match(next.ids['form-message'].textContent,/already booked/);assert.equal(next.records().length,1);assert.equal(next.ids['success-panel'].hidden,true);return next.ids['form-message'].textContent;
});
await run('T09','Date beyond limit','Date beyond 90 days rejected',async()=>{
 const t=make();await t.setup();fill(t,'SERVICE-0001',date(91));submit(t);assert.equal(error(t,'date'),'Choose a date within the next 90 days.');noBooking(t);return error(t,'date');
});
await run('T10','Data load fails','Disable submit; clear guidance',async()=>{
 const t=make({failFetch:true});await t.setup();assert(t.ids['confirm-button'].disabled);assert.match(t.ids['form-message'].textContent,/Unable to load/);return t.ids['form-message'].textContent;
});
await run('T11','Correct errors','Clear all errors and confirm',async()=>{
 const t=make();await t.setup();submit(t);fill(t);assert(['service','date','time','name','email'].every(k=>!error(t,k)));submit(t);assert.equal(t.records().length,1);return 'Five errors cleared after corrections; successful booking.';
});
await run('T12','Catalog deep link','Preselect exact supplied ID and show matching price',async()=>{
 const t=make({query:'?service=SERVICE-0024'});await t.setup();assert.equal(t.ids['service-select'].value,'SERVICE-0024');assert.equal(t.ids['summary-price'].textContent,'₹207');return 'SERVICE-0024 preselected; ₹207; available 15:30.';
});
await run('T13','Storage failure','No false confirmation; actionable message',async()=>{
 const t=make({failStorage:true});await t.setup();fill(t);submit(t);noBooking(t);assert.match(t.ids['form-message'].textContent,/could not save/);assert(!t.ids['confirm-button'].disabled);return t.ids['form-message'].textContent;
});
await run('T14','Unknown service ID','Reject unrecognized service selection',async()=>{
 const t=make();await t.setup();fill(t);set(t,'service-select','SERVICE-9999','change');submit(t);assert.match(error(t,'service'),/Choose a service/);noBooking(t);return error(t,'service');
});
 const quote=v=>'"'+String(v).replaceAll('"','""')+'"';
 // Keep the official validation template column names.
 fs.writeFileSync(path.join(evidence,'validation-results.csv'),[['test_id','test_case','expected','observed','pass_fail','evidence'],...results].map(r=>r.map(quote).join(',')).join('\n')+'\n');
 const pass=results.filter(r=>r[4]==='PASS').length;
 fs.writeFileSync(path.join(evidence,'test-log.txt'),['Node '+process.version+' | '+new Date().toISOString(),'Actual app.js with DOM/event/fetch/storage test doubles. No rendered browser claims.',pass+'/'+results.length+' passed',...results.map(r=>r[0]+' '+r[4]+' | Expected: '+r[2]+' | Observed: '+r[3])].join('\n')+'\n');
 console.log(pass+'/'+results.length+' passed');process.exitCode=pass===results.length?0:1;
})();
