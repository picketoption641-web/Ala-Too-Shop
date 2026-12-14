'use strict';
const E=id=>document.getElementById(id),L=k=>JSON.parse(localStorage.getItem(k)||'null'),S=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');

/* ---------- i18n (ru / en / kg) ---------- */
const TR={
ru:{search:'Поиск товаров…',all:'Все',phones:'Телефоны',laptops:'Ноутбуки',audio:'Аудио',home:'Дом',s0:'По умолчанию',s1:'Цена ↑',s2:'Цена ↓',s3:'По рейтингу',max:'До',cart:'Корзина',empty:'Корзина пуста',total:'Итого',order:'Оформить заказ',name:'Имя',phone:'Телефон',addr:'Адрес',done:'Заказ оформлен! Спасибо 🎉',login:'Войти',logout:'Выйти',reg:'Регистрация',email:'Email',pass:'Пароль',admin:'Админ',add:'Добавить товар',title:'Название',price:'Цена',del:'Удалить',rev:'Отзывы',send:'Отправить',txt:'Ваш отзыв',deny:'Доступ только для админа',bad:'Неверный email или пароль',stats:'Продажи по категориям',orders:'Заказов',none:'Ничего не найдено',need:'Войдите, чтобы продолжить',exists:'Email уже занят'},
en:{search:'Search products…',all:'All',phones:'Phones',laptops:'Laptops',audio:'Audio',home:'Home',s0:'Default',s1:'Price ↑',s2:'Price ↓',s3:'By rating',max:'Up to',cart:'Cart',empty:'Cart is empty',total:'Total',order:'Place order',name:'Name',phone:'Phone',addr:'Address',done:'Order placed! Thank you 🎉',login:'Log in',logout:'Log out',reg:'Sign up',email:'Email',pass:'Password',admin:'Admin',add:'Add product',title:'Title',price:'Price',del:'Delete',rev:'Reviews',send:'Send',txt:'Your review',deny:'Admins only',bad:'Wrong email or password',stats:'Sales by category',orders:'Orders',none:'Nothing found',need:'Log in to continue',exists:'Email already taken'},
kg:{search:'Товар издөө…',all:'Баары',phones:'Телефондор',laptops:'Ноутбуктар',audio:'Аудио',home:'Үй',s0:'Демейки',s1:'Баасы ↑',s2:'Баасы ↓',s3:'Рейтинг боюнча',max:'Чейин',cart:'Корзина',empty:'Корзина бош',total:'Жалпы',order:'Заказ берүү',name:'Аты',phone:'Телефон',addr:'Дарек',done:'Заказ кабыл алынды! Рахмат 🎉',login:'Кирүү',logout:'Чыгуу',reg:'Катталуу',email:'Email',pass:'Сырсөз',admin:'Админ',add:'Товар кошуу',title:'Аталышы',price:'Баасы',del:'Өчүрүү',rev:'Пикирлер',send:'Жөнөтүү',txt:'Пикириңиз',deny:'Админ үчүн гана',bad:'Email же сырсөз туура эмес',stats:'Категория боюнча сатуу',orders:'Заказдар',none:'Эч нерсе табылган жок',need:'Улантуу үчүн кириңиз',exists:'Email бош эмес'}};
let lang=L('lang')||'ru';const t=k=>TR[lang][k]||k;

/* ---------- data ---------- */
const seed=[['iPhone 15','phones',89990,'📱'],['Galaxy S24','phones',79990,'📲'],['Xiaomi 14','phones',49990,'📱'],['MacBook Air','laptops',119990,'💻'],['Lenovo IdeaPad','laptops',59990,'💻'],['ASUS TUF','laptops',84990,'🖥️'],['AirPods Pro','audio',22990,'🎧'],['JBL Flip 6','audio',9990,'🔊'],['Sony WH-1000XM5','audio',29990,'🎧'],['Robot Vacuum','home',27990,'🤖'],['Xiaomi Kettle','home',2990,'🫖'],['LED Lamp','home',1490,'💡']].map((a,i)=>({id:i+1,name:a[0],cat:a[1],price:a[2],emoji:a[3],reviews:[]}));
let P=L('products')||seed,F=L('favs')||[],C=L('cart')||[],O=L('orders')||[],
U=L('users')||[{email:'admin@shop.kg',pass:'admin123',role:'admin'}];
let page=1,favOnly=false,loading=true,authMode='login';
const PER=6,dlg=E('dlg');

/* ---------- auth (JWT-like token in localStorage) ---------- */
const mk=u=>btoa(JSON.stringify({e:u.email,r:u.role,exp:Date.now()+36e5}));
function me(){try{const d=JSON.parse(atob(L('token')));return d.exp>Date.now()?d:null}catch{return null}}

/* ---------- helpers ---------- */
const avg=p=>p.reviews.length?p.reviews.reduce((a,x)=>a+x.r,0)/p.reviews.length:0;
const stars=r=>'★'.repeat(Math.round(r))+'☆'.repeat(5-Math.round(r));
const pic=p=>p.img?`<img src="${p.img}" alt="">`:p.emoji;
const sum=()=>C.reduce((a,x)=>{const p=P.find(y=>y.id==x.id);return a+(p?p.price*x.n:0)},0);
const dlgOpen=h=>{E('dbody').innerHTML=h;if(!dlg.open)dlg.showModal()};
function i18n(){
  document.querySelectorAll('[data-i]').forEach(e=>e.textContent=t(e.dataset.i));
  E('q').placeholder=t('search');E('authBtn').textContent=me()?t('logout'):t('login');
  E('adminBtn').hidden=me()?.r!=='admin';document.documentElement.lang=lang;E('lang').value=lang;
}

/* ---------- catalog ---------- */
function list(){
  let l=P.filter(p=>(E('cat').value=='all'||p.cat==E('cat').value)&&p.price<=+E('mx').value&&p.name.toLowerCase().includes(E('q').value.toLowerCase())&&(!favOnly||F.includes(p.id)));
  const s=E('srt').value;
  if(s==1)l.sort((a,b)=>a.price-b.price);if(s==2)l.sort((a,b)=>b.price-a.price);if(s==3)l.sort((a,b)=>avg(b)-avg(a));
  return l;
}
const card=p=>`<article class="card"><button class="heart ${F.includes(p.id)?'on':''}" data-fav="${p.id}" aria-label="favorite">♥</button><div class="pic" data-open="${p.id}">${pic(p)}</div><h3>${esc(p.name)}</h3><div class="st">${stars(avg(p))} <small>(${p.reviews.length})</small></div><div class="row"><b>${p.price} с</b><button class="btn" data-add="${p.id}">🛒</button></div></article>`;
function render(){
  try{ // "error boundary"
    const g=E('grid');
    if(loading){g.innerHTML='<div class="card sk"></div>'.repeat(6);E('pg').innerHTML='';return}
    const l=list(),n=Math.max(1,Math.ceil(l.length/PER));page=Math.min(page,n);
    g.innerHTML=l.slice((page-1)*PER,page*PER).map(card).join('')||`<p>${t('none')}</p>`;
    E('pg').innerHTML=n>1?Array.from({length:n},(_,i)=>`<button class="${i+1==page?'on':''}" data-pg="${i+1}">${i+1}</button>`).join(''):'';
    E('favN').textContent=F.length;E('cartN').textContent=C.reduce((a,x)=>a+x.n,0);E('mxv').textContent=E('mx').value;
  }catch(e){E('grid').innerHTML=`<div class="err">⚠️ ${esc(e.message)}<br><button class="btn" onclick="location.reload()">↻</button></div>`}
}

/* ---------- dialogs ---------- */
function openP(id){
  const p=P.find(x=>x.id==id);
  dlgOpen(`<div class="big">${pic(p)}</div><h2>${esc(p.name)}</h2><p class="st">${stars(avg(p))} ${avg(p).toFixed(1)} · <b style="color:var(--ink)">${p.price} с</b></p><button class="btn" data-add="${id}">🛒 ${t('cart')}</button><h3>${t('rev')}</h3>${p.reviews.map(r=>`<p class="rv"><b>${esc(r.u)}</b> <span class="st">${stars(r.r)}</span><br>${esc(r.t)}</p>`).join('')}<form id="fRev" data-id="${id}"><select name="r">${[5,4,3,2,1].map(i=>`<option>${i}</option>`).join('')}</select><input name="t" placeholder="${t('txt')}" required><button class="btn">${t('send')}</button></form>`);
}
function openCart(){
  const rows=C.map(x=>{const p=P.find(y=>y.id==x.id);return p?`<div class="ci"><span>${p.emoji||''} ${esc(p.name)}</span><span><button data-q="${p.id}:-1">−</button> ${x.n} <button data-q="${p.id}:1">+</button></span><b>${p.price*x.n} с</b></div>`:''}).join('');
  dlgOpen(`<h2>${t('cart')}</h2>${rows||`<p class="muted">${t('empty')}</p>`}`+(C.length?`<h3>${t('total')}: ${sum()} с</h3><form id="fOrd"><input name="n" placeholder="${t('name')}" required><input name="p" type="tel" placeholder="${t('phone')}" required><input name="a" placeholder="${t('addr')}" required><button class="btn">${t('order')}</button></form>`:''));
}
function authDlg(msg=''){
  if(me()){S('token',null);i18n();render();return}
  const o=authMode=='login'?'reg':'login';
  dlgOpen(`<h2>${t(authMode)}</h2><p class="muted">${msg}</p><form id="fAuth"><input name="e" type="email" placeholder="Email" required><input name="p" type="password" minlength="4" placeholder="${t('pass')}" required><button class="btn">${t(authMode)}</button></form><a href="#" data-mode="${o}">${t(o)}</a>`);
}
function openAdmin(){
  if(me()?.r!=='admin')return dlgOpen(`<h2>🔒 ${t('deny')}</h2>`); // private route + role check
  const cats=['phones','laptops','audio','home'],sales=cats.map(c=>O.flatMap(o=>o.items).filter(i=>i.c==c).reduce((a,i)=>a+i.s,0)),top=Math.max(1,...sales);
  dlgOpen(`<h2>${t('admin')}</h2><h3>${t('stats')}</h3><svg viewBox="0 0 240 110" class="chart">${sales.map((s,i)=>`<rect x="${i*60+12}" y="${90-s/top*70}" width="36" height="${s/top*70}" rx="4"/><text x="${i*60+30}" y="105" text-anchor="middle">${t(cats[i])}</text><text x="${i*60+30}" y="${86-s/top*70}" text-anchor="middle">${s}</text>`).join('')}</svg><p>${t('orders')}: ${O.length}</p><h3>${t('add')}</h3><form id="fAdd"><input name="n" placeholder="${t('title')}" required><input name="p" type="number" min="1" placeholder="${t('price')}" required><select name="c">${cats.map(c=>`<option value="${c}">${t(c)}</option>`).join('')}</select><input name="i" type="file" accept="image/*"><button class="btn">${t('add')}</button></form>${P.map(p=>`<div class="ci"><span>${esc(p.name)}</span><button data-del="${p.id}">🗑 ${t('del')}</button></div>`).join('')}`);
}

/* ---------- events ---------- */
document.addEventListener('click',e=>{
  const d=e.target.closest('[data-fav],[data-add],[data-open],[data-pg],[data-q],[data-del],[data-mode]');if(!d)return;const D=d.dataset;
  if(D.fav){const i=+D.fav;F=F.includes(i)?F.filter(x=>x!=i):[...F,i];S('favs',F)}
  else if(D.add){const x=C.find(y=>y.id==D.add);x?x.n++:C.push({id:+D.add,n:1});S('cart',C)}
  else if(D.open)openP(D.open);
  else if(D.pg)page=+D.pg;
  else if(D.q){const[id,dq]=D.q.split(':'),x=C.find(y=>y.id==id);x.n+=+dq;if(x.n<1)C=C.filter(y=>y!==x);S('cart',C);openCart()}
  else if(D.del){P=P.filter(p=>p.id!=D.del);C=C.filter(x=>x.id!=D.del);F=F.filter(x=>x!=D.del);S('products',P);S('cart',C);S('favs',F);openAdmin()}
  else if(D.mode){e.preventDefault();authMode=D.mode;authDlg()}
  render();
});
document.addEventListener('submit',e=>{
  e.preventDefault();const f=e.target;
  if(f.id=='fAuth'){
    const em=f.e.value.trim().toLowerCase();let u=U.find(x=>x.email==em);
    if(authMode=='login'){if(!u||u.pass!=f.p.value)return alert(t('bad'))}
    else{if(u)return alert(t('exists'));u={email:em,pass:f.p.value,role:'user'};U.push(u);S('users',U)}
    S('token',mk(u));dlg.close();i18n();render();
  }else if(f.id=='fOrd'){
    if(!me())return authDlg(t('need')); // checkout is a private route
    O.push({id:Date.now(),u:me().e,name:f.n.value,phone:f.p.value,addr:f.a.value,total:sum(),items:C.map(x=>{const p=P.find(y=>y.id==x.id);return{n:p.name,c:p.cat,s:p.price*x.n}})});
    S('orders',O);C=[];S('cart',C);dlgOpen(`<h2>${t('done')}</h2>`);render();
  }else if(f.id=='fRev'){
    if(!me())return authDlg(t('need'));
    P.find(p=>p.id==f.dataset.id).reviews.push({u:me().e.split('@')[0],r:+f.r.value,t:f.t.value});
    S('products',P);openP(f.dataset.id);render();
  }else if(f.id=='fAdd'){
    const file=f.i.files[0],add=img=>{P.push({id:Date.now(),name:f.n.value,cat:f.c.value,price:+f.p.value,emoji:'📦',img,reviews:[]});S('products',P);render();openAdmin()};
    if(file){if(file.size>2e5)return alert('max 200 KB');const r=new FileReader();r.onload=()=>add(r.result);r.readAsDataURL(file)}else add();
  }
});
['q','mx'].forEach(i=>E(i).addEventListener('input',()=>{page=1;render()}));
['cat','srt'].forEach(i=>E(i).addEventListener('change',()=>{page=1;render()}));
E('lang').onchange=e=>{lang=e.target.value;S('lang',lang);i18n();render()};
E('favBtn').onclick=()=>{favOnly=!favOnly;E('favBtn').style.borderColor=favOnly?'var(--ac)':'';page=1;render()};
E('cartBtn').onclick=openCart;E('authBtn').onclick=()=>authDlg();E('adminBtn').onclick=openAdmin;
E('close').onclick=()=>dlg.close();E('burger').onclick=()=>E('nav').classList.toggle('open');
const root=document.documentElement;
root.dataset.theme=L('theme')||(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light');
E('theme').onclick=()=>{root.dataset.theme=root.dataset.theme=='dark'?'light':'dark';S('theme',root.dataset.theme)};

/* ---------- start ---------- */
i18n();render();
setTimeout(()=>{loading=false;render()},700); // skeleton UI