// بداية دالة مجهولة تُنفذ فورًا لعزل متغيرات مؤشرات الميزات عن النطاق العام[cite: 4]
(function(){
// تفعيل الوضع الصارم (Strict Mode) لتشديد قواعد اللغة وتجنب الأخطاء الصامتة[cite: 4]
'use strict';
// البحث عن عنصر الشريط العلوي الذي يحمل السمة data-feature-user والخروج مبكرًا إذا لم يُعثر عليه أو كان مهيأً مسبقًا[cite: 4]
const root=document.querySelector('.drop-app-topbar[data-feature-user]');if(!root||root.dataset.featureReady)return;root.dataset.featureReady='1';
// استخراج معرف الحساب، وتحويل طابع وقت الانتهاء من ثوانٍ إلى مللي ثانية، وتحديد رقم الإصدار[cite: 4]
const account=root.dataset.featureUser,until=Number(root.dataset.featureUntil)*1000,release='20261127';
// تعريف قائمة الميزات المستهدفة، ومجموعة memory للذاكرة الفورية، وبادئة مفاتيح التخزين الخاصة بالميزة والحساب[cite: 4]
const features=['market','surveys'],memory=new Set(),prefix='drop-feature:'+release+':'+account+':';
// جمع عناصر الميزات داخل الشريط، وربط كل نقطة بعنصر الرابط الأب ومفتاح الميزة، ثم تصفيتها حسب الميزات المعتمدة[cite: 4]
const links=[...root.querySelectorAll('[data-drop-feature]')].map(dot=>({dot,link:dot.parentElement,key:dot.dataset.dropFeature})).filter(x=>features.includes(x.key));
// جلب زر قائمة الجوال من داخل الشريط العلوي[cite: 4]
const button=root.querySelector('#drop_mobile_menu_btn');
// دالة سهمية للتحقق مما إذا كانت الميزة قد شوهدت في الذاكرة المؤقتة أو في localStorage[cite: 4]
const seen=key=>{try{return memory.has(key)||localStorage.getItem(prefix+key)==='1';}catch(e){return memory.has(key);}};
// دالة لتحديث فئات العناصر غير المشاهدة وحالة زر القائمة بناءً على الوقت الحالي وحالة المشاهدة[cite: 4]
function update(){
 // التحقق مما إذا كان الوقت الحالي أقل من وقت انتهاء صلاحية الميزات[cite: 4]
 const active=Date.now()<until;let pending=false;
 // المرور على جميع روابط الميزات لتحديث الفئة drop-feature-unseen وتتبع وجود أي ميزة معلّقة[cite: 4]
 links.forEach(({link,key})=>{const fresh=active&&!seen(key);link.classList.toggle('drop-feature-unseen',fresh);pending=pending||fresh;});
 // تحديث فئة زر الجوال وسمة aria-label لتعكس وجود ميزات جديدة متاحة أم لا[cite: 4]
 if(button){button.classList.toggle('drop-feature-unseen',pending);button.setAttribute('aria-label',pending?'Menu, new features available':'Menu');}
// نهاية دالة update[cite: 4]
}
// دالة لتسجيل زيارة المستخدم لميزة معينة عند دخول صفحتها أو هاشها ثم تحديث الواجهة[cite: 4]
function markVisit(){
 // تحديد مفتاح الميزة من مسار الصفحة الحالية أو من قيمة الهاش بدون معلمات الاستعلام[cite: 4]
 const key=/\/chip_market\.php\/?$/.test(location.pathname)?'market':location.hash.split('?')[0]==='#surveys'?'surveys':null;
 // حفظ زيارة الميزة في memory وlocalStorage إذا كانت ضمن الروابط المعرفة مع حماية استثناءات التخزين[cite: 4]
 if(key&&links.some(x=>x.key===key)){memory.add(key);try{localStorage.setItem(prefix+key,'1');}catch(e){}}
 // استدعاء update لعكس حالة المشاهدة الجديدة مباشرة على العناصر[cite: 4]
 update();
// نهاية دالة markVisit[cite: 4]
}
// استدعاء markVisit عند بدء التشغيل لتسجيل الزيارة الحالية إن وُجدت وتحديث الحالة الأولية[cite: 4]
markVisit();
// تهيئة علم النبض البصري وقراءته وتحديثه في sessionStorage ليعرض النبض مرة واحدة لكل جلسة[cite: 4]
let pulse=true;try{pulse=sessionStorage.getItem(prefix+'pulse')!=='1';sessionStorage.setItem(prefix+'pulse','1');}catch(e){}
// إذا كان النبض مسموحًا، تُضاف فئة drop-feature-pulse للروابط وزر الجوال ثم تُزال بعد 4000 مللي ثانية[cite: 4]
if(pulse){links.forEach(({link})=>link.classList.add('drop-feature-pulse'));if(button)button.classList.add('drop-feature-pulse');setTimeout(()=>{links.forEach(({link})=>link.classList.remove('drop-feature-pulse'));if(button)button.classList.remove('drop-feature-pulse');},4000);}
// ربط مستمعات أحداث تغيير الهاش والتنقل في التاريخ وعرض الصفحة لإعادة فحص الزيارة وتحديث الحالة[cite: 4]
window.addEventListener('hashchange',markVisit);window.addEventListener('popstate',markVisit);window.addEventListener('pageshow',markVisit);
// ربط مستمع حدث storage لمزامنة التحديثات بين علامات التبويب أو النوافذ عند تغير مفاتيح التخزين المطابقة للبادئة[cite: 4]
window.addEventListener('storage',event=>{if(event.key===null||event.key.startsWith(prefix))update();});
// جدولة استدعاء update عند انتهاء مدة صلاحية الميزة (مع حد أقصى آمن لقيمة setTimeout) لإخفاء المؤشرات تلقائيًا[cite: 4]
if(until>Date.now())setTimeout(update,Math.min(until-Date.now()+1000,2147483647));
// نهاية الدالة المجهولة وتنفيذها فورًا[cite: 4]
})();