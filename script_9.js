(function(){
'use strict';
const root=document.querySelector('.drop-app-topbar[data-feature-user]');if(!root||root.dataset.featureReady)return;root.dataset.featureReady='1';
const account=root.dataset.featureUser,until=Number(root.dataset.featureUntil)*1000,release='20261127';
const features=['market','surveys'],memory=new Set(),prefix='drop-feature:'+release+':'+account+':';
const links=[...root.querySelectorAll('[data-drop-feature]')].map(dot=>({dot,link:dot.parentElement,key:dot.dataset.dropFeature})).filter(x=>features.includes(x.key));
const button=root.querySelector('#drop_mobile_menu_btn');
const seen=key=>{try{return memory.has(key)||localStorage.getItem(prefix+key)==='1';}catch(e){return memory.has(key);}};
function update(){
 const active=Date.now()<until;let pending=false;
 links.forEach(({link,key})=>{const fresh=active&&!seen(key);link.classList.toggle('drop-feature-unseen',fresh);pending=pending||fresh;});
 if(button){button.classList.toggle('drop-feature-unseen',pending);button.setAttribute('aria-label',pending?'Menu, new features available':'Menu');}
}
function markVisit(){
 const key=/\/chip_market\.php\/?$/.test(location.pathname)?'market':location.hash.split('?')[0]==='#surveys'?'surveys':null;
 if(key&&links.some(x=>x.key===key)){memory.add(key);try{localStorage.setItem(prefix+key,'1');}catch(e){}}
 update();
}
markVisit();
let pulse=true;try{pulse=sessionStorage.getItem(prefix+'pulse')!=='1';sessionStorage.setItem(prefix+'pulse','1');}catch(e){}
if(pulse){links.forEach(({link})=>link.classList.add('drop-feature-pulse'));if(button)button.classList.add('drop-feature-pulse');setTimeout(()=>{links.forEach(({link})=>link.classList.remove('drop-feature-pulse'));if(button)button.classList.remove('drop-feature-pulse');},4000);}
window.addEventListener('hashchange',markVisit);window.addEventListener('popstate',markVisit);window.addEventListener('pageshow',markVisit);
window.addEventListener('storage',event=>{if(event.key===null||event.key.startsWith(prefix))update();});
if(until>Date.now())setTimeout(update,Math.min(until-Date.now()+1000,2147483647));
})();
