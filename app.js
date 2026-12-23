'use strict';
const catalog=[
 ['paneer','Paneer Tikka','Starters','Charred paneer, peppers and mint chutney.',229,'🫑'],
 ['corn','Crispy Masala Corn','Starters','Sweet corn tossed in chilli and lime.',149,'🌽'],
 ['dal','Dal Makhani','Mains','Slow-cooked black lentils finished with butter.',199,'🥘'],
 ['biryani','Hyderabadi Veg Biryani','Mains','Spiced basmati, vegetables and cooling raita.',249,'🍚'],
 ['naan','Butter Naan','Mains','Tandoor-baked flatbread with melted butter.',59,'🫓'],
 ['lassi','Mango Lassi','Drinks','Chilled yogurt and alphonso mango.',109,'🥭']
];
const stages=['Queued','Preparing','Ready','Served'];
const storageKey='tablebell-demo-v1';
const byId=id=>document.getElementById(id);
const money=n=>'₹'+n.toLocaleString('en-IN');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const total=items=>items.reduce((s,i)=>s+i.price*i.qty,0);
function orderItems(cart){return catalog.flatMap(([id,name,,_,price])=>Number.isInteger(cart[id])&&cart[id]>0?[{name,price,qty:Math.min(cart[id],12)}]:[])}
function tableBill(orders,table){return orders.filter(o=>o.table===table&&!o.payment)}
function advance(stage){return stages[Math.min(stages.indexOf(stage)+1,stages.length-1)]}
let state={orders:[],calls:[],reviews:[],next:101,sold:[]}, saved=true;
try{const s=JSON.parse(localStorage.getItem(storageKey));if(s&&Array.isArray(s.orders)&&Array.isArray(s.calls)&&Array.isArray(s.reviews)&&Number.isSafeInteger(s.next))state=s}catch{saved=false}
let table=new URLSearchParams(location.search).get('table');
table=/^0?[1-6]$/.test(table??'')?table.padStart(2,'0'):'04';
if(!Array.isArray(state.sold))state.sold=[];
let view='menu', cart={}, note='', category='All';
const persist=()=>{try{localStorage.setItem(storageKey,JSON.stringify(state))}catch{saved=false}};
function flash(msg){byId('feedback').textContent=msg+(saved?'':' Local storage unavailable.');}
const findOrder=id=>state.orders.find(o=>o.id===Number(id));
function ticket(o,staff){return '<article class="card ticket"><div class="headline"><h3>Order #'+o.id+' · Table '+o.table+'</h3><span class="tag">'+esc(o.stage)+'</span></div><ul>'+o.items.map(i=>'<li>'+i.qty+' × '+esc(i.name)+'</li>').join('')+'</ul>'+(o.note?'<p class="notes">Note: '+esc(o.note)+'</p>':'')+'<div class="row"><strong>'+money(o.total)+'</strong><span class="dim">'+(o.payment?esc(o.payment)+' · demo paid':'Unpaid')+'</span></div>'+(staff&&o.stage!=='Served'?'<button class="primary" data-next="'+o.id+'">Mark '+advance(o.stage).toLowerCase()+'</button>':'')+(staff?'':'<details><summary>WhatsApp confirmation preview</summary><p>Table '+o.table+': we received demo order #'+o.id+' for '+money(o.total)+'. No message was sent.</p></details>')+'</article>'}
function menu(){
 const cats=['All','Starters','Mains','Drinks'];
 const list=catalog.filter(d=>category==='All'||d[2]===category);
 const items=orderItems(cart), own=state.orders.filter(o=>o.table===table).slice().reverse();
 const openCall=state.calls.some(o=>o.table===table&&!o.done);
 return '<div class="split"><section class="stack"><article class="card"><h2>À la carte</h2><div class="group sort">'+cats.map(c=>'<button data-category="'+c+'" aria-pressed="'+(category===c)+'" class="'+(category===c?'primary':'')+'">'+c+'</button>').join('')+'</div>'+list.map(([id,name,cat,desc,price,emoji])=>'<div class="dish"><span aria-hidden="true" class="stamp">'+emoji+'</span><div class="details"><h3>'+name+'</h3><p>'+desc+'</p><strong class="money">'+money(price)+'</strong></div><button data-plus="'+id+'" aria-label="Add '+name+'" '+(state.sold.includes(id)?'disabled':'')+'>'+(state.sold.includes(id)?'Sold out':'Add'+(cart[id]?' · '+cart[id]:''))+'</button></div>').join('')+'</article>'+(own.length?'<h2>Table '+table+' orders</h2>'+own.map(o=>ticket(o,false)).join(''):'')+'</section>'+
 '<aside class="stack"><article class="card"><h2>Your order</h2>'+(items.length?catalog.filter(([id])=>cart[id]).map(([id,name,,,price])=>'<div class="line row"><div>'+name+'<br><small>'+money(price*cart[id])+'</small></div><div class="controls"><button data-minus="'+id+'" aria-label="Remove one '+name+'">−</button><strong>'+cart[id]+'</strong><button data-plus="'+id+'" aria-label="Add one '+name+'">+</button></div></div>').join(''):'<p class="dim">Your cart is empty. Add a dish to start.</p>')+'<label for="note">Kitchen note</label><textarea id="note" rows="2" maxlength="160" placeholder="E.g. no onion">'+esc(note)+'</textarea><div class="row tot"><strong>Order total</strong><strong>'+money(total(items))+'</strong></div><button class="primary full" data-action="order" '+(items.length?'':'disabled')+'>Send to kitchen</button></article>'+
 '<article class="card"><h2>Table service</h2><div class="group"><button data-action="call" '+(openCall?'disabled':'')+'>'+ (openCall?'Waiter requested':'Call waiter')+'</button><button data-action="bill" '+(tableBill(state.orders,table).length?'':'disabled')+'>View bill</button></div></article>'+
 (own.some(o=>o.payment)?'<article class="card"><h2>How was your meal?</h2><form id="review"><label for="rating">Rating</label> <select id="rating"><option value="5">5 · Excellent</option><option value="4">4 · Good</option><option value="3">3 · Okay</option><option value="2">2 · Poor</option><option value="1">1 · Very poor</option></select><p class="section-space"><label for="comment">Feedback (optional)</label><textarea id="comment" maxlength="160"></textarea></p><button>Save demo feedback</button></form></article>':'')+'</aside></div>';
}
function kitchen(){
 const open=state.calls.filter(c=>!c.done);
 return '<div class="split"><section class="stack"><h2>Kitchen tickets</h2>'+(state.orders.length?state.orders.slice().reverse().map(o=>ticket(o,true)).join(''):'<p class="card">No tickets yet. Place one in Guest menu.</p>')+'</section><aside class="card"><h2>Waiter calls</h2>'+(open.length?open.map(c=>'<div class="line row"><strong>Table '+c.table+'</strong><button data-ack="'+c.table+'">Acknowledge</button></div>').join(''):'<p class="dim">No open waiter calls.</p>')+'</aside></div>'
}
function owner(){
 const booked=state.orders.reduce((s,o)=>s+o.total,0), paid=state.orders.reduce((s,o)=>s+(o.payment?o.total:0),0);
 const stat=(a,b)=>'<article class="card stat"><span class="dim">'+a+'</span><strong>'+b+'</strong></article>';
 return '<div class="cards">'+stat('Orders placed',state.orders.length)+stat('Demo sales paid',money(paid))+stat('Unpaid bills',money(booked-paid))+'</div><div class="split section-space"><section class="card"><h2>Menu availability</h2>'+catalog.map(([id,name])=>'<div class="line row"><span>'+name+'</span><button data-sold="'+id+'">'+(state.sold.includes(id)?'Restore item':'Mark sold out')+'</button></div>').join('')+'<h2 class="section-space">Guest feedback</h2>'+(state.reviews.length?state.reviews.slice().reverse().map(r=>'<div class="line"><strong>Table '+r.table+' · '+r.rating+'/5</strong> <span class="tag">'+(r.rating<=3?'Staff follow-up':'Guest feedback')+'</span><p>'+esc(r.comment||'No comment')+'</p></div>').join(''):'<p class="dim">Feedback appears after a guest completes demo checkout.</p>')+'<button class="quiet" data-action="reset">Reset demo data</button></section><aside class="card"><h2>Table '+table+' QR</h2><img class="qr" src="qr-'+table+'.svg" alt="QR code for table '+table+'"><p class="ref">Local preview QR. A reachable hosted URL and shared backend are needed for separate devices.</p><a id="tablelink" href="?table='+table+'">Open table link</a></aside></div>'
}
function render(){
 const headlines={menu:['Order at your table.','Browse the menu and send your order straight to the demo kitchen.'],kitchen:['Kitchen queue.','Move orders from queued to served and acknowledge waiter calls.'],owner:['Service overview.','See orders, mock payments, feedback and table QR codes.']};
 byId('title').textContent=headlines[view][0];byId('subtitle').textContent=headlines[view][1];byId('table').value=table;
 byId('nav').querySelectorAll('button').forEach(b=>b.setAttribute('aria-current',String(b.dataset.view===view)));
 byId('screen').innerHTML=({menu,kitchen,owner})[view]();
}
byId('table').addEventListener('change',e=>{table=e.target.value;cart={};note='';flash('Switched to table '+table+'.');render()});
byId('screen').addEventListener('input',e=>{if(e.target.id==='note')note=e.target.value.slice(0,160)});
document.addEventListener('click',e=>{
 const d=e.target.closest('button')?.dataset;if(!d)return;
 if(d.view){view=d.view;flash('');render();return}
 if(d.category){category=d.category;render();return}
 if(d.plus||d.minus){const id=d.plus||d.minus;cart[id]=Math.max(0,Math.min(12,(cart[id]||0)+(d.plus?1:-1)));render();return}
 if(d.sold&&catalog.some(i=>i[0]===d.sold)){const id=d.sold;state.sold=state.sold.includes(id)?state.sold.filter(x=>x!==id):[...state.sold,id];delete cart[id];persist();flash('Menu availability updated.');render();return}
 if(d.next){const o=findOrder(d.next);if(o){o.stage=advance(o.stage);persist();flash('Order #'+o.id+' is '+o.stage.toLowerCase()+'.');render()}return}
 if(d.ack){const c=state.calls.find(c=>c.table===d.ack&&!c.done);if(c){c.done=true;persist();flash('Waiter call acknowledged.');render()}return}
 if(d.action==='order'){const items=orderItems(cart);if(!items.length)return;const id=state.next++;state.orders.push({id,table,items,note:note.trim(),stage:'Queued',total:total(items),payment:null});cart={};note='';persist();flash('Order #'+id+' sent to the demo kitchen.');render()}
 if(d.action==='call'&&!state.calls.some(c=>c.table===table&&!c.done)){state.calls.push({table,done:false});persist();flash('Waiter requested in the demo.');render()}
 if(d.action==='bill'){
  const bills=tableBill(state.orders,table); if(!bills.length)return;
  byId('billbody').innerHTML='<h2>Table '+table+' bill</h2>'+bills.map(o=>'<div class="row line"><span>Order #'+o.id+'</span><strong>'+money(o.total)+'</strong></div>').join('')+'<div class="row tot"><strong>Total</strong><strong>'+money(bills.reduce((s,o)=>s+o.total,0))+'</strong></div><p>No payment is collected.</p><div class="group"><button class="primary" data-pay="UPI">Simulate UPI</button><button data-pay="Card">Simulate card</button></div>';byId('bill').showModal();
 }
 if(d.pay&&['UPI','Card'].includes(d.pay)){tableBill(state.orders,table).forEach(o=>o.payment=d.pay);persist();byId('bill').close();flash('Mock '+d.pay+' payment recorded. No money moved.');render()}
 if(d.action==='reset'&&confirm('Clear this browser’s sample orders and feedback?')){state={orders:[],calls:[],reviews:[],next:101,sold:[]};cart={};note='';persist();flash('Demo reset.');render()}
});
byId('screen').addEventListener('submit',e=>{if(e.target.id!=='review')return;e.preventDefault();const rating=Number(byId('rating').value);if(!Number.isInteger(rating)||rating<1||rating>5)return;state.reviews.push({table,rating,comment:byId('comment').value.slice(0,160).trim()});persist();flash(rating<=3?'Feedback flagged for staff in the demo.':'Demo feedback saved.');render()});
render();
