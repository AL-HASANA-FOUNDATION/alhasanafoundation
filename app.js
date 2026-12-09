(function(){
var KEY='ahf-demo-v1';
/* ===== FIREBASE সেটিংস =====
   Firebase config নিচে বসানো আছে, তাই অ্যাপ লাইভ ডাটাবেসে চলে।
   config বদলাতে হলে শুধু নিচের মানগুলো বদলান। */
/* Firebase Config */
var FIREBASE_CONFIG={
  apiKey: "AIzaSyDyywiqI_6WHN7JrfkXv0Y4v2zg-K8Wr3M",
  authDomain: "al-hasana-foundation.firebaseapp.com",
  projectId: "al-hasana-foundation",
  storageBucket: "al-hasana-foundation.firebasestorage.app",
  messagingSenderId: "85822434048",
  appId: "1:85822434048:web:a00f603b44313c04a9a1e5",
  measurementId: "G-BGWQZHVBXS"
};
/* ===== FCM - Push Notification =====
   VAPID Key - Firebase Console > Project settings > Cloud Messaging > Web Push certificates থেকে নেওয়া। */
/* Push Notification (FCM) */
var FCM_VAPID_KEY='BMUy_6biMHr21TrqTRTjIDLCYz_Jw44vM4McHfHI19lnPFfZffKhBjK91bpXm9MKwY6JMmRBtgH1QydTy5hEDlw';
var FCM_TOKEN_KEY='ahf-fcm-token';
/* ===== SUPER ADMIN (Upay 2 - Email link e password set) ===== */
var SUPER_ADMIN_EMAIL='rakibulislam727646@gmail.com';
var SUPER_ADMIN_NAME='রাকিব হোসেন মিয়াজী';
var curAdmin=null;
var nothiEditId='';
var adminAuthMode='login';
var adminAuthMsg='';
var adminAuthEmail='';
var FB={cfg:FIREBASE_CONFIG,on:false,ready:false,db:null,auth:null,uid:null,isAdmin:false,unsubs:[],pub:[],sent:{},loaded:{},busy:false,rt:null};
var LOGIN_ENABLED=false;
try{var _th=localStorage.getItem('ahf-theme');if(_th){document.documentElement.setAttribute('data-theme',_th);}else if(window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches){document.documentElement.setAttribute('data-theme','dark');}else{document.documentElement.setAttribute('data-theme','light');}var _sw0=document.getElementById('themeSwitch');if(_sw0)_sw0.setAttribute('aria-checked',document.documentElement.getAttribute('data-theme')==='dark'?'true':'false');}catch(e){}
/* Images: Logo & Home Photos (separate files) */
var LOGO='assets/images/logo.png';
var HOMEPHOTO='assets/images/home-photo.jpg';
var HOMEPHOTO2='assets/images/home-photo-2.jpg';
var PHOTO='assets/images/photo.jpg';
var MONTHS=['জানুয়ারি','ফেব্রুয়ারি','মার্চ','এপ্রিল','মে','জুন','জুলাই','আগস্ট','সেপ্টেম্বর','অক্টোবর','নভেম্বর','ডিসেম্বর'];
var METHODS={cash:'হাতে নগদ',bkash:'বিকাশ',nagad:'নগদ অ্যাপ',bank:'ব্যাংক'};
var PURPOSES=['উদ্যোক্তা ঋণ','কৃষি ঋণ','পরিবহন ঋণ','অন্যান্য ঋণ'];
var STATUS={submitted:['জমা হয়েছে','gold'],under_review:['যাচাই চলছে','gray'],approved:['অনুমোদিত','green'],rejected:['বাতিল','red']};

function bn(s){if(s==null)return '';if(typeof s==='number'&&isNaN(s))return '';var _s=String(s);if(_s==='NaN'||_s==='undefined')return '';return _s.replace(/[\u09E6-\u09EF]/g,function(d){return String(d.charCodeAt(0)-0x09E6);});}
function toEn(s){return String(s==null?'':s).replace(/[\u09E6-\u09EF]/g,function(d){return String(d.charCodeAt(0)-0x09E6);}).trim();}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function pad(n){return String(n).padStart(2,'0');}
function ymd(dt){return dt.getFullYear()+'-'+pad(dt.getMonth()+1)+'-'+pad(dt.getDate());}
function todayStr(){return ymd(new Date());}
function addDays(s,k){var p=s.split('-').map(Number);return ymd(new Date(p[0],p[1]-1,p[2]+k));}
function addMonths(s,k){var p=s.split('-').map(Number);var dim=new Date(p[0],p[1]-1+k+1,0).getDate();return ymd(new Date(p[0],p[1]-1+k,Math.min(p[2],dim)));}
function fmtDate(s){if(!s)return '—';var p=String(s).split('-').map(Number);if(p.length<3||isNaN(p[0])||isNaN(p[1])||isNaN(p[2])||!MONTHS[p[1]-1])return '—';return bn(p[2])+' '+MONTHS[p[1]-1]+' '+bn(p[0]);}
function money(n){var _n=Number(n);if(!isFinite(_n))return '৳০';return '৳'+bn(Math.round(_n).toLocaleString('en-IN'));}
function schedule(amount,n,first){var base=Math.floor(amount/n),out=[];for(var i=0;i<n;i++){out.push({due:addMonths(first,i),amt:i===n-1?amount-base*(n-1):base,paidOn:null,method:null,txn:''});}return out;}
function toWa(p){p=toEn(p);return p.indexOf('0')===0?'88'+p:p;}
function initial(name){return Array.from(String(name))[0]||'?';}

function seedNothipotro(){
  var t=todayStr();
  return [
    {id:'NT1',title:'সদস্য আবেদন ফরম',desc:'ফাউন্ডেশনের সদস্য হতে এই ফরমটি পূরণ করে জমা দিন।',pdfUrl:'',active:true,views:0,shares:0,prints:0,createdAt:t},
    {id:'NT2',title:'অনুদান রসিদ',desc:'অনুদান / টাকা জমার রসিদ। প্রিন্ট করে সংরক্ষণ করুন।',pdfUrl:'',active:true,views:0,shares:0,prints:0,createdAt:t},
    {id:'NT3',title:'সাহায্যের জন্য আবেদন ফরম',desc:'সাহায্য পেতে এই ফরমটি পূরণ করে আবেদন করুন।',pdfUrl:'',active:true,views:0,shares:0,prints:0,createdAt:t},
    {id:'NT4',title:'প্রত্যয়ন পত্র',desc:'প্রত্যয়ন / সুপারিশ পত্রের নমুনা ফরম।',pdfUrl:'',active:true,views:0,shares:0,prints:0,createdAt:t},
    {id:'NT5',title:'ফাউন্ডেশনের নিয়মাবলী',desc:'ফাউন্ডেশনের নিয়মাবলী ও নোটিশ।',pdfUrl:'',active:true,views:0,shares:0,prints:0,createdAt:t}
  ];
}
function seedAdmins(){
  return [{id:'AD1',name:SUPER_ADMIN_NAME,email:SUPER_ADMIN_EMAIL,role:'super',pwHash:'',status:'pending',createdAt:todayStr()}];
}
function seed(){
  function mk(id,appNo,name,phone,amount,n,disb,first,paid,consent){
    var ins=schedule(amount,n,first);
    for(var i=0;i<paid;i++){ins[i].paidOn=ins[i].due;ins[i].method=i%2?'bkash':'cash';}
    return {id:id,appNo:appNo,name:name,phone:phone,amount:amount,n:n,disbursed:disb,ins:ins,consent:consent};
  }
  var t=todayStr();
  return {v:1,nextApp:3,
    apps:[
      {id:'A2',no:'AHF-2026-002',name:'নাসরিন আক্তার',father:'আব্দুল মান্নান',mother:'রহিমা খাতুন',dob:'1991-04-12',nid:'1990123456',phone:'01700000012',occupation:'সেলাই কাজ',income:'8000',present:{v:'পূর্ব পাড়া',p:'ডেমো ডাকঘর',u:'ডেমো উপজেলা',d:'ডেমো জেলা'},perm:{v:'পূর্ব পাড়া',p:'ডেমো ডাকঘর',u:'ডেমো উপজেলা',d:'ডেমো জেলা'},amount:25000,type:'উদ্যোক্তা ঋণ',purpose:'সেলাই মেশিন কেনা',usage:'দুটি সেলাই মেশিন ও কাপড় কিনে ঘরে ছোট দর্জির কাজ বাড়ানো হবে।',months:10,method:'মাসিক কিস্তি',methodOther:'',prev:'না',sig:'',signedOn:addDays(t,-5),status:'under_review',note:'',createdAt:addDays(t,-5)},
      {id:'A1',no:'AHF-2026-001',name:'জাহিদ হাসান',father:'মোশাররফ হোসেন',mother:'সালমা বেগম',dob:'1986-09-03',nid:'1980987654',phone:'01700000011',occupation:'রিকশাচালক',income:'9000',present:{v:'মধ্য বাজার',p:'ডেমো ডাকঘর',u:'ডেমো উপজেলা',d:'ডেমো জেলা'},perm:{v:'মধ্য বাজার',p:'ডেমো ডাকঘর',u:'ডেমো উপজেলা',d:'ডেমো জেলা'},amount:12000,type:'অন্যান্য ঋণ',purpose:'পরিবারের চিকিৎসা',usage:'মায়ের চিকিৎসার খরচ মেটানো হবে।',months:6,method:'মাসিক কিস্তি',methodOther:'',prev:'না',sig:'',signedOn:addDays(t,-1),status:'submitted',note:'',createdAt:addDays(t,-1)}
    ],
    loans:[
      mk('L1','AHF-2026-101','রহিমা বেগম','8801700000001',20000,10,'2026-03-28','2026-04-05',6,true),
      mk('L2','AHF-2026-102','করিম উদ্দিন','8801700000002',15000,6,'2026-06-02','2026-07-10',5,true),
      mk('L3','AHF-2026-103','সুমি আক্তার','8801700000003',30000,12,'2025-11-17','2025-12-19',11,false)
    ],
    committee:[
      {id:'M1',name:'মোহাম্মদ আব্দুর রহমান',role:'সভাপতি',phone:'01700000021',gender:'m',photo:''},
      {id:'M2',name:'ফাতেমা খাতুন',role:'সহ-সভাপতি',phone:'01700000022',gender:'f',photo:''},
      {id:'M3',name:'আবুল কালাম',role:'সাধারণ সম্পাদক',phone:'01700000023',gender:'m',photo:''},
      {id:'M4',name:'সাইফুল ইসলাম',role:'কোষাধ্যক্ষ',phone:'01700000024',gender:'m',photo:''},
      {id:'M5',name:'নুসরাত জাহান',role:'সদস্য',phone:'01700000025',gender:'f',photo:''}
    ],
    donations:[
      {id:'D1',amt:120000,on:'2026-01-10',note:'প্রাথমিক তহবিল'},
      {id:'D2',amt:60000,on:'2026-08-15',note:'মাসিক অনুদান'}
    ],
    admins:seedAdmins(),
    history:[]};
}
function load(){try{var r=localStorage.getItem(KEY);if(r){var o=JSON.parse(r);if(o&&o.v===1){['apps','loans','committee','donations','notifs','admins','history','nothipotro'].forEach(function(k){if(!Array.isArray(o[k]))o[k]=[];});if(!o.admins.length)o.admins=seedAdmins();o.apps.forEach(function(a){if(!STATUS[a.status])a.status='submitted';});o.loans.forEach(function(l){if(!Array.isArray(l.ins))l.ins=[];});if(!o.nextApp)o.nextApp=o.apps.length+1;return o;}}}catch(e){}return seed();}
function save(){if(FB.cfg){fbSave();return;}try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){}}

var S=FB.cfg?{v:1,apps:[],loans:[],committee:[],donations:[],notifs:[],admins:seedAdmins(),history:[],nextApp:1,pubBen:[]}:load();
if(!Array.isArray(S.nothipotro)||!S.nothipotro.length)S.nothipotro=seedNothipotro();
if(!Array.isArray(S.admins)||!S.admins.length)S.admins=seedAdmins();
if(!Array.isArray(S.history))S.history=[];
var COMMITTEE_PHOTOS_OLD={M1:'https://randomuser.me/api/portraits/men/32.jpg',M2:'https://randomuser.me/api/portraits/women/44.jpg',M3:'https://randomuser.me/api/portraits/men/75.jpg',M4:'https://randomuser.me/api/portraits/men/11.jpg',M5:'https://randomuser.me/api/portraits/women/68.jpg'};
function committeePhoto(m){var p=(m&&m.photo)||'';if(/randomuser\.me/.test(p))return '';return /^(data:image\/(jpeg|png|webp|gif);base64,[A-Za-z0-9+\/=]{100,}|https:\/\/)/.test(p)?p:'';}
function memGender(m){return (m&&m.gender)||({M2:'f',M5:'f'})[m&&m.id]||'m';}
function committeeAvatar(m){
  var p=committeePhoto(m),g=memGender(m);
  function def(hide){return '<div class="cphoto cdef '+g+'" role="img" aria-label="'+esc(m.name)+'"'+(hide?' style="display:none"':'')+'>'+(g==='f'?'<svg viewBox="0 0 24 24" width="62%" height="62%" fill="currentColor" aria-hidden="true"><path opacity=".55" d="M6.8 9.5C6.8 5.9 9 3 12 3s5.2 2.9 5.2 6.5V17H6.8z"/><circle cx="12" cy="9" r="3.6"/><path d="M12 13.5c-3 0-7 1.3-7 4.3V20h14v-2.2c0-3-4-4.3-7-4.3z"/></svg>':'<svg viewBox="0 0 24 24" width="62%" height="62%" fill="currentColor" aria-hidden="true"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg>')+'</div>';}
  if(p)return '<img class="cphoto" src="'+p+'" alt="" onerror="this.style.display=\'none\';this.nextElementSibling.style.display=\'grid\'">'+def(true);
  return def(false);
}
var user=null;try{var _u=sessionStorage.getItem('ahf-user');if(_u)user=JSON.parse(_u);}catch(e){}
if(!LOGIN_ENABLED&&!user){user={name:'',phone:''};}
var myLoanAuth=null;try{var _ml=sessionStorage.getItem('ahf-myloan');if(_ml)myLoanAuth=JSON.parse(_ml);}catch(e){}
var myLoanErr='';var myLoanPhone='';var myLoanNo='';
function closeMemPopup(){var o=document.getElementById('memPop');if(o)o.remove();document.removeEventListener('keydown',memPopKey,true);document.body.style.overflow='';}
function memPopKey(e){if(e.key==='Escape')closeMemPopup();}
function openMemPopup(id){
  var m=S.committee.find(function(x){return x.id===id;});if(!m)return;
  closeMemPopup();
  var p=committeePhoto(m);
  var ph=p?'<img src="'+esc(p)+'" alt="'+esc(m.name)+'">':committeeAvatar(m);
  var o=document.createElement('div');o.id='memPop';o.className='mp-back';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label',m.name);
  o.innerHTML='<div class="mp"><button type="button" class="mp-x" aria-label="বন্ধ করুন" data-mp-close>×</button><div class="mp-photo">'+ph+'</div><div class="mp-body"><h3 class="mp-name">'+esc(m.name)+'</h3><div class="mp-role">'+esc(m.role)+'</div>'+(m.bio?'<p class="mp-bio">'+esc(m.bio)+'</p>':'')+'</div></div>';
  o.addEventListener('click',function(e){if(e.target===o||(e.target.closest&&e.target.closest('[data-mp-close]')))closeMemPopup();});
  document.body.appendChild(o);document.body.style.overflow='hidden';
  document.addEventListener('keydown',memPopKey,true);
  var x=o.querySelector('.mp-x');if(x)x.focus();
}
window.addEventListener('hashchange',closeMemPopup);
document.addEventListener('keydown',function(e){var t=e.target;if((e.key==='Enter'||e.key===' ')&&t&&t.getAttribute&&t.getAttribute('data-a')==='memOpen'){e.preventDefault();t.click();}});
function newGate(){return {step:1,name:'',phone:'',code:'',sentAt:0,err:{},mode:'login',pass:'',pass2:'',busy:false,open:false};}
function newCode(){return String(1000+Math.floor(Math.random()*9000));}
var notifs=[],seenAt=0,openSeen=0,dbRef=null,dbState='loading',canPost=false,panelOpen=false,firstSnap=true;
try{seenAt=Number(localStorage.getItem('ahf-seen'))||0;}catch(e){}
function saveSeen(){try{localStorage.setItem('ahf-seen',String(seenAt));}catch(e){}}
var gs=newGate(),gTimer=null;
var route='home',adminTab='apps',authed=false,step=1,errs={},lastApp=null,lookupHtml='',pending=null;
var donateOpen=false;
var DONATE={bkash:'',nagad:'',rocket:'',bankName:'',bankAcc:'',bank:'',branch:''};
/* পেমেন্ট নম্বর এখন অ্যাডমিন প্যানেল (শুধু Super Admin) থেকে বদলানো যায়। Firebase-এ settings/payments ডকুমেন্টে জমা থাকে। */
function applyPay(o){['bkash','nagad','rocket','bankName','bankAcc','bank','branch'].forEach(function(k){DONATE[k]=String((o&&o[k])||'').trim();});}
try{var _pc=localStorage.getItem('ahf-pay-v1');if(_pc&&!FIREBASE_CONFIG)applyPay(JSON.parse(_pc));}catch(e){}
function savePay(o){
  var lab={bkash:'bKash',nagad:'Nagad',rocket:'Rocket',bankName:'ব্যাংক অ্যাকাউন্টের নাম',bankAcc:'ব্যাংক অ্যাকাউন্ট নম্বর',bank:'ব্যাংক',branch:'শাখা'},ch=[];
  Object.keys(lab).forEach(function(k){if((DONATE[k]||'')!==(o[k]||''))ch.push(lab[k]+': '+(DONATE[k]||'ফাঁকা')+' → '+(o[k]||'ফাঁকা'));});
  if(!ch.length){toast('কোনো পরিবর্তন নেই।');return;}
  function done(){applyPay(o);addHistory('pay_update','পেমেন্ট নম্বর',ch.join('; '));save();toast('পেমেন্ট নম্বর সেভ হয়েছে।');render();}
  if(FB.cfg){
    if(!FB.on||!FB.db){toast('Firebase সংযোগ নেই।');return;}
    FB.db.doc('settings/payments').set(o).then(done).catch(function(e){toast('সেভ হয়নি: '+fbMsg(e),6000);});
  }else{try{localStorage.setItem('ahf-pay-v1',JSON.stringify(o));}catch(x){}done();}
}
/* হিজরি সমন্বয় (-২…+২ দিন): বাংলাদেশের চাঁদ দেখার সাথে মেলাতে শুধু Super Admin বদলাতে পারেন। Firebase-এ settings/hijri */
window.AHF_HOFF=0;
function applyHijri(o){var v=parseInt(o&&o.offset,10);window.AHF_HOFF=(v>=-2&&v<=2)?v:0;}
try{var _hc=localStorage.getItem('ahf-hijri-v1');if(_hc&&!FIREBASE_CONFIG)applyHijri(JSON.parse(_hc));}catch(e){}
function saveHijri(v){
  var old=window.AHF_HOFF;
  if(old===v){toast('কোনো পরিবর্তন নেই।');return;}
  function sg(n){return n>0?'+'+n:String(n);}
  function done(){applyHijri({offset:v});addHistory('hijri_update','হিজরি সমন্বয়',sg(old)+' → '+sg(v)+' দিন');save();toast('হিজরি সমন্বয় সেভ হয়েছে।');render();}
  if(FB.cfg){
    if(!FB.on||!FB.db){toast('Firebase সংযোগ নেই।');return;}
    FB.db.doc('settings/hijri').set({offset:v}).then(done).catch(function(e){toast('সেভ হয়নি: '+fbMsg(e),6000);});
  }else{try{localStorage.setItem('ahf-hijri-v1',JSON.stringify({offset:v}));}catch(x){}done();}
}
var draft=blankDraft();
function blankDraft(){return {name:'',father:'',mother:'',dob:'',nid:'',occupation:'',phone:'',income:'',pv:'',pp:'',pu:'',pd:'',same:false,tv:'',tp:'',tu:'',td:'',amount:'',type:PURPOSES[0],purpose:'',usage:'',months:'10',method:'মাসিক কিস্তি',methodOther:'',prev:'না',gname:'',gphone:'',grel:'',gnid:'',cheque:'হ্যাঁ',agree:false,sig:'',sSchool:'',sClass:'',sRoll:'',sResult:'',sNeed:'ভর্তি ফি'};}

function totals(){
  var disbursed=0,repaid=0,don=0,active=0;
  S.loans.forEach(function(l){disbursed+=l.amount;l.ins.forEach(function(i){if(i.paidOn)repaid+=i.amt;});if(l.ins.some(function(i){return !i.paidOn;}))active++;});
  S.donations.forEach(function(d){don+=d.amt;});
  return {disbursed:disbursed,repaid:repaid,don:don,active:active,balance:don+repaid-disbursed,count:S.loans.length};
}
function nextUnpaid(l){return l.ins.find(function(i){return !i.paidOn;});}
function remState(l){var i=nextUnpaid(l);if(!i)return null;var t=todayStr();if(i.due<t)return 'overdue';if(i.due===t)return 'due';if(i.due<=addDays(t,3))return 'before';return null;}
function remMsg(type,l,i){
  var head='আসসালামু আলাইকুম '+l.name+'।\n';
  var foot='\n— আল হাসানা ফাউন্ডেশন';
  if(type==='before')return head+'স্মরণ করিয়ে দিচ্ছি, আপনার '+money(i.amt)+' কিস্তি '+fmtDate(i.due)+' তারিখে প্রদেয়।'+foot;
  if(type==='due')return head+'আজ ('+fmtDate(i.due)+') আপনার '+money(i.amt)+' কিস্তি জমা দেওয়ার তারিখ।'+foot;
  if(type==='overdue')return head+'আপনার '+fmtDate(i.due)+' তারিখের '+money(i.amt)+' কিস্তি এখনো জমা হয়নি। কোনো অসুবিধা থাকলে দয়া করে আমাদের জানান, আমরা সহযোগিতা করব।'+foot;
  return head+'আপনার '+money(i.amt)+' কিস্তি পেয়েছি। ধন্যবাদ। আল্লাহ আপনার কল্যাণ করুন।'+foot;
}
var REM_LABEL={before:['3 দিনের মধ্যে','gold'],due:['আজ','gold'],overdue:['বকেয়া','red']};
function waLink(phone,msg){return 'https://wa.me/'+encodeURIComponent(toWa(phone))+'?text='+encodeURIComponent(msg);}
function pill(st){var s=STATUS[st];return '<span class="pill '+s[1]+'">'+s[0]+'</span>';}

var ICONS={
  muslim:'<path d="M22 12l-2.93 2.93 0 4.14-4.14 0L12 22l-2.93-2.93-4.14 0 0-4.14L2 12l2.93-2.93 0-4.14 4.14 0L12 2l2.93 2.93 4.14 0 0 4.14z"/><path d="M13.9 7.2a5 5 0 1 0 3.3 7.6 4 4 0 0 1-3.3-7.6z"/><path d="M16 9l.4.9.95.13-.7.68.17.95L16 11.1l-.82.46.17-.95-.7-.68.95-.13z" stroke-width=".9"/>',
  home:'<path class="ic ic-h1" d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline class="ic ic-h2" points="9 22 9 12 15 12 15 22"/>',
  seba:'<rect class="ic ic-s1" width="7" height="7" x="3" y="3" rx="1.5"/><rect class="ic ic-s2" width="7" height="7" x="14" y="3" rx="1.5"/><rect class="ic ic-s3" width="7" height="7" x="14" y="14" rx="1.5"/><rect class="ic ic-s4" width="7" height="7" x="3" y="14" rx="1.5"/>',
  apply:'<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>',
  beneficiaries:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  committee:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  myloan:'<path class="ic ic-l1" d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/>',
  donation:'<path d="M11 14h2a2 2 0 1 0 0-4h-3c-.6 0-1.1.2-1.4.6L3 16"/><path d="m7 20 1.6-1.4c.3-.4.8-.6 1.4-.6h4c1.1 0 2.1-.4 2.8-1.2l4.6-4.4a2 2 0 0 0-2.75-2.91l-4.2 3.9"/><path d="m2 15 6 6"/><path class="ic ic-red" d="M19.5 8.5c.7-.7 1.5-1.6 1.5-2.7A2.73 2.73 0 0 0 16 4a2.78 2.78 0 0 0-5 1.8c0 1.2.8 2 1.5 2.8L16 12Z"/>',
  admin:'<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  nothipotro:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 13h6"/><path d="M10 17h6"/>'
};
/* Bottom Navigation Tabs */
var TABS=[['home','হোম'],['seba','আমাদের সেবা'],['muslim','মুসলিম'],['donation','ডোনেশন'],['myloan','আমার ঋণ']];

function renderNav(){
  document.getElementById('nav').innerHTML=TABS.map(function(t){
    var svg='<svg viewBox="0 0 24 24" aria-hidden="true">'+ICONS[t[0]]+'</svg>';
    /* মাঝের "মুসলিম" মোবাইলে বারের ওপরে উঠে গোল বাটন হয় (CSS-এ), তাই আইকন .orb-এ মোড়ানো */
    if(t[0]==='muslim') return '<a class="tab tab-mid" href="#'+t[0]+'"'+(route===t[0]?' aria-current="page"':'')+'><span class="orb">'+svg+'</span><span>'+t[1]+'</span></a>';
    return '<a class="tab" href="#'+t[0]+'"'+(route===t[0]?' aria-current="page"':'')+'>'+svg+'<span>'+t[1]+'</span></a>';
  }).join('');
}


var TYPES=[
  {t:'উদ্যোক্তা ঋণ',d:'ছোট দোকান, সেলাই, হস্তশিল্প বা অন্য ক্ষুদ্র ব্যবসা শুরু করতে বা বড় করতে সহায়তা।',img:'<svg viewBox="0 0 160 120" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"><rect width="160" height="120" fill="var(--accent-soft)"/><rect y="100" width="160" height="20" fill="var(--surface2)"/><g class="a-awn"><rect x="30" y="22" width="20" height="18" fill="var(--accent)"/><rect x="50" y="22" width="20" height="18" fill="var(--surface)"/><rect x="70" y="22" width="20" height="18" fill="var(--accent)"/><rect x="90" y="22" width="20" height="18" fill="var(--surface)"/><rect x="110" y="22" width="20" height="18" fill="var(--accent)"/></g><rect x="30" y="40" width="100" height="4" fill="var(--accent)" opacity=".35"/><rect x="34" y="44" width="4" height="56" fill="var(--ink)" opacity=".55"/><rect x="122" y="44" width="4" height="56" fill="var(--ink)" opacity=".55"/><rect class="a-bob" x="46" y="62" width="20" height="16" rx="2" fill="var(--accent)"/><rect class="a-bob b2" x="72" y="54" width="22" height="24" rx="2" fill="var(--surface)" stroke="var(--accent)" stroke-width="2.5"/><circle class="a-coin" cx="110" cy="68" r="10" fill="var(--gold)"/><rect x="26" y="78" width="108" height="22" rx="3" fill="var(--gold)"/><rect x="26" y="78" width="108" height="5" fill="var(--ink)" opacity=".18"/></svg>'},
  {t:'কৃষি ঋণ',d:'বীজ, সার, সেচ ও চাষাবাদের অন্যান্য খরচ মেটাতে সহায়তা।',img:'<svg viewBox="0 0 160 120" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"><rect width="160" height="120" fill="var(--accent-soft)"/><circle class="a-sun" cx="130" cy="26" r="13" fill="#E8B83A"/><rect y="84" width="160" height="36" fill="var(--gold)"/><path d="M0 98h160M0 110h160" stroke="var(--surface)" stroke-opacity=".35" stroke-width="2"/><g class="a-sway" style="animation-delay:-0.0s"><path d="M30 86V50" stroke="var(--accent)" stroke-width="3.5" stroke-linecap="round"/><ellipse cx="22" cy="66" rx="9" ry="3.6" transform="rotate(-35 22 66)" fill="var(--accent)"/><ellipse cx="38" cy="58" rx="9" ry="3.6" transform="rotate(35 38 58)" fill="var(--accent)"/><ellipse cx="30" cy="50" rx="3.4" ry="7" fill="var(--accent)"/></g><g class="a-sway" style="animation-delay:-0.5s"><path d="M60 86V50" stroke="var(--accent)" stroke-width="3.5" stroke-linecap="round"/><ellipse cx="52" cy="66" rx="9" ry="3.6" transform="rotate(-35 52 66)" fill="var(--accent)"/><ellipse cx="68" cy="58" rx="9" ry="3.6" transform="rotate(35 68 58)" fill="var(--accent)"/><ellipse cx="60" cy="50" rx="3.4" ry="7" fill="var(--accent)"/></g><g class="a-sway" style="animation-delay:-1.0s"><path d="M90 86V50" stroke="var(--accent)" stroke-width="3.5" stroke-linecap="round"/><ellipse cx="82" cy="66" rx="9" ry="3.6" transform="rotate(-35 82 66)" fill="var(--accent)"/><ellipse cx="98" cy="58" rx="9" ry="3.6" transform="rotate(35 98 58)" fill="var(--accent)"/><ellipse cx="90" cy="50" rx="3.4" ry="7" fill="var(--accent)"/></g><g class="a-sway" style="animation-delay:-1.5s"><path d="M120 86V50" stroke="var(--accent)" stroke-width="3.5" stroke-linecap="round"/><ellipse cx="112" cy="66" rx="9" ry="3.6" transform="rotate(-35 112 66)" fill="var(--accent)"/><ellipse cx="128" cy="58" rx="9" ry="3.6" transform="rotate(35 128 58)" fill="var(--accent)"/><ellipse cx="120" cy="50" rx="3.4" ry="7" fill="var(--accent)"/></g></svg>'},
  {t:'পরিবহন ঋণ',d:'রিকশা, ভ্যান, অটো বা অন্য যান কেনা, মেরামত বা চালানোর প্রয়োজনে সহায়তা।',img:'<svg viewBox="0 0 160 120" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"><rect width="160" height="120" fill="var(--accent-soft)"/><rect y="100" width="160" height="20" fill="var(--surface2)"/><path class="a-road" d="M0 110H160" stroke="var(--ink)" stroke-opacity=".35" stroke-width="2.5" stroke-dasharray="12 12" fill="none"/><g class="a-bounce"><path d="M60 60Q86 24 114 60Z" fill="var(--gold)"/><rect x="62" y="60" width="52" height="20" rx="4" fill="var(--accent)"/><path d="M48 90L40 60M34 60h14M48 90L86 80M112 90L102 80" stroke="var(--ink)" stroke-width="3" stroke-linecap="round" fill="none"/><g class="a-wheel" style="transform-origin:48px 88px"><circle cx="48" cy="88" r="14" fill="var(--bg)" stroke="var(--ink)" stroke-width="3.5"/><path d="M48 76V100M36 88H60M39.5 79.5L56.5 96.5M56.5 79.5L39.5 96.5" stroke="var(--ink)" stroke-width="1.6" stroke-linecap="round"/></g><g class="a-wheel" style="transform-origin:112px 88px"><circle cx="112" cy="88" r="14" fill="var(--bg)" stroke="var(--ink)" stroke-width="3.5"/><path d="M112 76V100M100 88H124M103.5 79.5L120.5 96.5M120.5 79.5L103.5 96.5" stroke="var(--ink)" stroke-width="1.6" stroke-linecap="round"/></g><circle cx="48" cy="88" r="3" fill="var(--ink)"/><circle cx="112" cy="88" r="3" fill="var(--ink)"/></g></svg>'},
  {t:'অন্যান্য ঋণ',d:'চিকিৎসা, শিক্ষা, ঘর মেরামতসহ অন্য যেকোনো জরুরি পারিবারিক প্রয়োজনে সহায়তা।',img:'<svg viewBox="0 0 160 120" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"><rect width="160" height="120" fill="var(--accent-soft)"/><rect y="100" width="160" height="20" fill="var(--surface2)"/><rect x="46" y="56" width="68" height="44" fill="var(--surface)" stroke="var(--accent)" stroke-width="3"/><path d="M36 60L80 26l44 34Z" fill="var(--accent)"/><rect class="a-door" x="70" y="76" width="18" height="24" rx="2" fill="var(--gold)"/><path class="a-heart" d="M80 56C66 46 70 35 80 41C90 35 94 46 80 56Z" fill="var(--surface)"/><rect class="a-win" x="52" y="68" width="12" height="12" rx="1" fill="var(--accent-soft)"/><rect class="a-win w2" x="96" y="68" width="12" height="12" rx="1" fill="var(--accent-soft)"/></svg>'},
  {t:'শিক্ষা বৃত্তি',d:'মেধাবী কিন্তু অর্থের অভাবে পড়াশোনা আটকে যাওয়া ছাত্রদের জন্য এককালীন শিক্ষা সহায়তা (দান)।',img:'<svg viewBox="0 0 160 120" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"><rect width="160" height="120" fill="var(--accent-soft)"/><rect y="100" width="160" height="20" fill="var(--surface2)"/><g class="a-bounce"><path d="M80 16L140 34L80 52L20 34Z" fill="var(--accent)"/><path d="M80 52L80 72" stroke="var(--accent)" stroke-width="3"/><circle cx="132" cy="50" r="3" fill="var(--gold)"/><path d="M132 50V68" stroke="var(--gold)" stroke-width="2"/></g><path d="M80 86L32 72L32 96L80 108L128 96L128 72Z" fill="var(--surface)" stroke="var(--accent)" stroke-width="2.5"/><path d="M80 86V108" stroke="var(--accent)" stroke-width="1.5" opacity=".5"/><path d="M44 84C52 78 68 78 76 84" stroke="var(--accent)" stroke-width="1.5" fill="none"/><path d="M84 84C92 78 108 78 116 84" stroke="var(--accent)" stroke-width="1.5" fill="none"/><rect x="62" y="96" width="36" height="5" rx="2" fill="var(--gold)"/></svg>'},
  {t:'আলোকিত সমাজ',d:'ইসলামী শিক্ষা, নৈতিকতা ও মানবিক মূল্যবোধের মাধ্যমে সুন্দর সমাজ গঠনের উদ্যোগ।',img:'<svg viewBox="0 0 160 120" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"><rect width="160" height="120" fill="var(--accent-soft)"/><rect y="100" width="160" height="20" fill="var(--surface2)"/><circle class="a-sun" cx="80" cy="26" r="11" fill="#E8B83A"/><g stroke="#E8B83A" stroke-width="2" stroke-linecap="round"><path d="M80 8v4M80 40v4M62 26h-4M102 26h4M67 13l-3-3M96 13l3-3M67 39l-3 3M96 39l3 3"/></g><path d="M80 52L32 42L32 82L80 92L128 82L128 42Z" fill="var(--surface)" stroke="var(--accent)" stroke-width="2.5"/><path d="M80 52V92" stroke="var(--accent)" stroke-width="1.5" opacity=".5"/><path d="M44 60C52 55 66 55 74 60M44 70C52 65 66 65 74 70" stroke="var(--accent)" stroke-width="1.5" fill="none"/><path d="M86 60C94 55 108 55 116 60M86 70C94 65 108 65 116 70" stroke="var(--accent)" stroke-width="1.5" fill="none"/><path class="a-heart" d="M80 48C74 43 76 37 80 40C84 37 86 43 80 48Z" fill="var(--gold)"/></svg>'}
];
var ARROW='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
var typeOpen=-1;
function loanDetailExtra(name){
  if(name==='আলোকিত সমাজ')return '<h3>আমাদের কার্যক্রম</h3><ul class="tlist"><li><b>নামাজ ও ইবাদত</b> - নামাজের গুরুত্ব সম্পর্কে সচেতনতা সৃষ্টি এবং নিয়মিত ইবাদতের প্রতি উৎসাহ প্রদান।</li><li><b>মক্তব ও কুরআন শিক্ষা</b> - শিশু-কিশোরদের কুরআন তিলাওয়াত ও প্রাথমিক দ্বীনি শিক্ষা প্রদানের উদ্যোগ গ্রহণ।</li><li><b>সিরাত কুইজ</b> - রাসূলুল্লাহ ﷺ-এর জীবন, আদর্শ ও শিক্ষা সম্পর্কে জ্ঞান বৃদ্ধি এবং তা চর্চায় উৎসাহিত করার লক্ষ্যে সিরাতভিত্তিক কুইজের আয়োজন।</li><li><b>দ্বীনি শিক্ষা ও জ্ঞানচর্চা</b> - ইসলামের মৌলিক শিক্ষা, আদর্শ ও নৈতিক বিষয় সম্পর্কে জ্ঞান অর্জনের সুযোগ সৃষ্টি করা।</li><li><b>নৈতিকতা ও মানবিক মূল্যবোধ</b> - সততা, দায়িত্ববোধ, সহমর্মিতা, শিষ্টাচার ও পারস্পরিক সম্মানবোধের চর্চার মাধ্যমে নৈতিকভাবে সমৃদ্ধ সমাজ গঠনে ভূমিকা রাখা।</li><li><b>বিশেষ দ্বীনি ও সামাজিক আয়োজন</b> - রমজান, ঈদ ও অন্যান্য গুরুত্বপূর্ণ উপলক্ষে শিক্ষামূলক, সচেতনতামূলক ও কল্যাণমূলক কার্যক্রম পরিচালনা করা।</li></ul><h3>আমাদের প্রত্যয়</h3><p class="nasihat-quote">“জ্ঞান ও নৈতিকতার আলোয় আলোকিত হোক মানুষ, আলোকিত হোক সমাজ।”</p>';
  if(name==='শিক্ষা বৃত্তি')return '<h3>কিসের জন্য পাবেন</h3><p class="muted">ভর্তি ফি, পরীক্ষার ফি, বই-খাতা, স্কুল/মাদ্রাসার বেতন, যাতায়াতের খরচের জন্য এককালীন সহায়তা।</p><h3>কে আবেদন করতে পারবে</h3><p class="muted">এতিম বা গরিব পরিবারের মেধাবী ছাত্র, ক্লাস ৫ থেকে HSC / মাদ্রাসা পর্যন্ত, যার পড়াশোনা টাকার অভাবে আটকে যাচ্ছে।</p><p class="small"><span class="pill green">এককালীন দান • ফেরত দিতে হবে না</span></p>';
  if(name==='উদ্যোক্তা ঋণ')return '<h3>কিসের জন্য পাবেন</h3><p class="muted">ছোট দোকানের মাল কেনা, সেলাই মেশিন, হস্তশিল্পের কাঁচামাল, অনলাইন ব্যবসা শুরু করা বা বড় করা।</p><h3>কে আবেদন করতে পারবে</h3><p class="muted">নিজে কাজ করেন এমন যে কেউ, যার ছোট ব্যবসা আছে বা শুরু করতে চান।</p>';
  if(name==='কৃষি ঋণ')return '<h3>কিসের জন্য পাবেন</h3><p class="muted">বীজ, সার, কীটনাশক, সেচ, হাঁস-মুরগি, গরু-ছাগল পালন বা কৃষি কাজের জন্য।</p><h3>কে আবেদন করতে পারবে</h3><p class="muted">কৃষক বা কৃষি কাজের সঙ্গে যুক্ত যে কেউ।</p>';
  if(name==='পরিবহন ঋণ')return '<h3>কিসের জন্য পাবেন</h3><p class="muted">রিকশা, ভ্যান, ইজিবাইক, সিএনজি কেনা বা মেরামত, লাইসেন্স ও কাগজের খরচের জন্য।</p><h3>কে আবেদন করতে পারবে</h3><p class="muted">পরিবহন চালান এমন যে কেউ, যার নিজের গাড়ি আছে বা কিনতে চান।</p>';
  return '<h3>কিসের জন্য পাবেন</h3><p class="muted">পরিবারের জরুরি প্রয়োজন, শিক্ষা, চিকিৎসা বা অন্য বৈধ প্রয়োজনের জন্য।</p><h3>কে আবেদন করতে পারবে</h3><p class="muted">সত্যিকারের প্রয়োজন আছে এমন যে কেউ, যিনি কিস্তিতে ফেরত দিতে পারবেন।</p>';
}
function renderSheet(){
  var el=document.getElementById('tsheet');
  if(typeOpen<0){el.hidden=true;el.innerHTML='';return;}
  var x=TYPES[typeOpen];
  var isSch=x.t==='শিক্ষা বৃত্তি';
  var isAlokito=x.t==='আলোকিত সমাজ';
  var needHtml='',howHtml='',ctaHtml='';
  if(isAlokito){
    needHtml='<h3>কারা যুক্ত হতে পারবে</h3><ul class="tlist"><li>শিশু-কিশোর ও তাদের অভিভাবক</li><li>পরিবার ও সমাজের যে কেউ</li><li>দ্বীনি শিক্ষা ও নৈতিকতা শিখতে আগ্রহী যে কেউ</li></ul>';
    howHtml='<h3>কীভাবে হবে</h3><ul class="tlist"><li>মক্তব, কুইজ, আলোচনা ও সচেতনতামূলক আয়োজন</li><li>রমজান, ঈদ ও বিশেষ উপলক্ষে কার্যক্রম</li><li>ফাউন্ডেশনের ঘোষণা অনুযায়ী সময় ও স্থান জানানো হবে</li></ul>';
    ctaHtml='<div class="card stack" style="background:var(--surface2);border-color:transparent"><b>প্রতিযোগিতায় অংশ নিন</b><p class="small muted">মক্তব, কুরআন শিক্ষা, ইসলামিক কুইজ, নামাজ প্রতিযোগিতা, কুরআন হিফজ - পছন্দের প্রতিযোগিতা বেছে আবেদন করুন। এটা ঋণ না, জামানতদার বা ব্যাংক চেক লাগবে না।</p><div class="actions"><button class="btn primary" data-a="open-als">আবেদন করুন</button><button class="btn" data-a="tclose">বন্ধ করুন</button></div></div>';
  } else if(isSch){
    needHtml='<h3>কী কী লাগবে</h3><ul class="tlist"><li>জাতীয় পরিচয়পত্র / জন্মনিবন্ধন নম্বর</li><li>মোবাইল নম্বর</li><li>বর্তমান ও স্থায়ী ঠিকানা</li><li>শিক্ষা প্রতিষ্ঠানের নাম, শ্রেণি ও রোল</li><li>গত পরীক্ষার ফলাফল</li><li>কী কাজে টাকা লাগবে, তা পরিষ্কার করে লেখা</li></ul>'+
    '<div class="card stack" style="background:var(--accent-soft);border-color:transparent"><b>জামানতদার / ব্যাংক চেক লাগবে না</b><p class="small">এটা দান, ঋণ নয়। তাই জামানতদার বা ব্যাংক চেক লাগবে না। ফেরতও দিতে হবে না।</p></div>';
    howHtml='<h3>কীভাবে পাবেন</h3><ul class="tlist"><li>এককালীন দান হিসেবে দেওয়া হবে</li><li>ফেরত দিতে হবে না, কিস্তি নেই</li><li>আবেদন নম্বর দিয়ে অ্যাপেই অবস্থা দেখা যাবে</li></ul>';
    ctaHtml='<div class="card stack" style="background:var(--accent-soft);border-color:transparent"><b>বিস্তারিত পড়েছেন?</b><p class="small muted">ভালো লাগলে এখনই এই বৃত্তির জন্য আবেদন করুন। আবেদন করতে কোনো ফি লাগে না।</p><div class="actions"><button class="btn primary" data-a="loantype" data-v="'+esc(x.t)+'">আবেদন করুন</button><button class="btn" data-a="tclose">বন্ধ করুন</button></div></div>';
  } else {
    needHtml='<h3>কী কী লাগবে</h3><ul class="tlist"><li>জাতীয় পরিচয়পত্র / জন্মনিবন্ধন নম্বর</li><li>মোবাইল নম্বর</li><li>বর্তমান ও স্থায়ী ঠিকানা</li><li>কী কাজে টাকা লাগবে, তা পরিষ্কার করে লেখা</li><li><b>১ জন জামানতদার লাগবে</b> - তার নাম, মোবাইল ও NID</li><li><b>ব্যাংক চেক লাগবে</b> - সিকিউরিটি হিসেবে ব্যাংক চেক জমা দিতে হবে</li></ul>'+
    '<div class="card stack" style="background:var(--gold-soft);border-color:transparent"><b>জামানতদার + ব্যাংক চেক কেন লাগবে?</b><p class="small">টাকা ফেরত দেওয়ার নিশ্চয়তার জন্য ১ জন জামানতদার লাগবে। জামানতদার মানে - আপনি দিতে না পারলে তিনি দায়িত্ব নেবেন। আর সিকিউরিটি হিসেবে ১ টি ব্যাংক চেক জমা দিতে হবে। ঋণ পুরো শোধ হয়ে গেলে চেক ফেরত দিয়ে দেওয়া হবে। চেকের টাকা কাটা হবে না, যদি আপনি নিয়মমতো কিস্তি দেন।</p></div>';
    howHtml='<h3>কীভাবে শোধ করবেন</h3><ul class="tlist"><li>সুদ বা অতিরিক্ত চার্জ নেই, যতটুকু নেবেন ততটুকুই ফেরত দেবেন</li><li>সামর্থ্য অনুযায়ী মাসিক কিস্তি</li><li>আবেদন নম্বর দিয়ে অ্যাপেই অবস্থা দেখা যাবে</li></ul>';
    ctaHtml='<div class="card stack" style="background:var(--accent-soft);border-color:transparent"><b>বিস্তারিত পড়েছেন?</b><p class="small muted">ভালো লাগলে এখনই এই ঋণের জন্য আবেদন করুন। আবেদন করতে কোনো ফি লাগে না।</p><div class="actions"><button class="btn primary" data-a="loantype" data-v="'+esc(x.t)+'">আবেদন করুন</button><button class="btn" data-a="tclose">বন্ধ করুন</button></div></div>';
  }
  el.innerHTML='<div class="tbackdrop" data-a="tclose"></div><div class="tbox" role="dialog" aria-modal="true" aria-label="'+esc(x.t)+'"><div class="timg">'+x.img+'</div><div class="tbody"><h2>'+esc(x.t)+'</h2><p>'+esc(x.d)+'</p>'+loanDetailExtra(x.t)+needHtml+howHtml+ctaHtml+'</div></div>';
  el.hidden=false;
}

function committeeHome(){
  return '<section id="sec-committee" class="card stack"><h2>কার্যকর কমিটি</h2><p class="muted">ফাউন্ডেশন পরিচালনায় যারা আছেন।</p><div class="committee-grid">'+S.committee.map(function(m){
    return '<div class="cmember" data-a="memOpen" data-id="'+m.id+'" role="button" tabindex="0">'+committeeAvatar(m)+'<div class="grow"><b>'+esc(m.name)+'</b><div class="small muted">'+esc(m.role)+(m.phone?' · '+bn(esc(m.phone)):'')+'</div></div></div>';
  }).join('')+'</div></section>';
}


/* View: Home */
function viewHome(){
  return '<div class="topphoto home-slider" id="homeSlider"><div class="home-slider-track" id="homeSliderTrack"><div class="home-slide active"><img src="'+HOMEPHOTO+'" alt="আল হাসানা ফাউন্ডেশন - Together we work for the hereafter" width="1400" height="521"></div><div class="home-slide"><img src="'+HOMEPHOTO2+'" alt="আল হাসানা ফাউন্ডেশন - নৌকায় পাট নিয়ে কাজ করছেন একজন মানুষ" width="1400" height="545"></div></div><button class="home-slider-arrow prev" type="button" aria-label="আগের ছবি">\u2039</button><button class="home-slider-arrow next" type="button" aria-label="পরের ছবি">\u203a</button><div class="home-slider-dots"><button class="home-dot active" type="button" aria-label="১ নম্বর ছবি"></button><button class="home-dot" type="button" aria-label="২ নম্বর ছবি"></button></div></div>'+
    '<section class="hero"><p class="eyebrow">সুদবিহীন ঋণ</p><h1>কর্জে হাসানা দিয়ে<br>পাশে থাকি</h1>'+
    '<p>অসচ্ছল মানুষকে সুদ ও অতিরিক্ত চার্জ ছাড়া ঋণ দিয়ে আমরা তাদের পায়ে দাঁড়াতে সাহায্য করি। যতটুকু দেওয়া হয়, কিস্তিতে ততটুকুই ফেরত আসে, আর সেই টাকা আবার আরেকজনের কাজে লাগে।</p></section>'+
    +'<section id="sec-about" class="card stack home-about"><div class="home-box-head"><h2>আমাদের সম্পর্কে</h2></div><p>ফাউন্ডেশনটি একটি অলাভজনক, সমাজকল্যাণমূলক ও সুদবিহীন নীতিতে পরিচালিত প্রতিষ্ঠান হিসেবে কার্যক্রম পরিচালনা করবে।</p></section>'+
    '<section id="sec-goal" class="card stack home-goal"><div class="home-box-head"><h2>প্রধান উদ্দেশ্য</h2></div><p>ফাউন্ডেশনের প্রধান উদ্দেশ্য হলো আর্থিকভাবে অসচ্ছল ও প্রকৃত প্রয়োজনগ্রস্ত ব্যক্তিদের কর্জে হাসানা (সুদবিহীন ঋণ) প্রদান এবং পারস্পরিক সহযোগিতার মাধ্যমে মানবকল্যাণে ভূমিকা রাখা।</p></section>'+
    committeeHome();
}



/* View: Seba (Services) */
function viewSeba(){
  var cards=TYPES.map(function(x,i){
    return '<div class="card tcard" style="width:100%;text-align:left"><span class="timg">'+x.img+'</span><span class="ttitle"><button class="ttext-btn tbtn-gold" data-a="tdetail" data-v="'+i+'" aria-label="'+esc(x.t)+' বিস্তারিত দেখুন"><span class="ttitle-text">'+esc(x.t)+'</span></button></span></div>';
  }).join('');
  return '<div><h2>আমাদের সেবা</h2><p class="muted">কোনো সুদ বা অতিরিক্ত চার্জ নেই। আপনার প্রয়োজন বেছে নিন।</p></div><div class="tgrid">'+cards+'</div>';
}


function fld(k,label,o){
  o=o||{};var t=o.type||'text';var v=draft[k]==null?'':draft[k];
  var e=errs[k]?'<p class="err">'+errs[k]+'</p>':'';var ctl;
  if(t==='textarea')ctl='<textarea id="f-'+k+'" data-f="'+k+'" rows="3">'+esc(v)+'</textarea>';
  else if(t==='select')ctl='<select id="f-'+k+'" data-f="'+k+'">'+o.opts.map(function(x){return '<option'+(x===v?' selected':'')+'>'+esc(x)+'</option>';}).join('')+'</select>';
  else ctl='<input id="f-'+k+'" data-f="'+k+'" type="'+t+'"'+(o.mode?' inputmode="'+o.mode+'"':'')+' value="'+esc(v)+'"'+(o.ph?' placeholder="'+esc(o.ph)+'"':'')+' autocomplete="off">';
  return '<div class="field"><label for="f-'+k+'">'+label+(o.opt?' <span class="opt">(ঐচ্ছিক)</span>':'')+'</label>'+ctl+e+'</div>';
}
function choice(k,label,opts){
  return '<fieldset class="choices"><legend>'+label+'</legend><div class="chips">'+opts.map(function(x){
    return '<label class="opt-chip"><input type="radio" name="r-'+k+'" data-f="'+k+'" value="'+esc(x)+'"'+(draft[k]===x?' checked':'')+'><span>'+esc(x)+'</span></label>';
  }).join('')+'</div>'+(errs[k]?'<p class="err">'+errs[k]+'</p>':'')+'</fieldset>';
}
function sechead(n,t){return '<div class="sechead"><span class="n">'+bn(n)+'</span><h3>'+t+'</h3></div>';}
function addrGroup(title,pre){
  return '<div class="addr"><b>'+title+'</b><div class="grid2">'+fld(pre+'v','গ্রাম')+fld(pre+'p','ডাকঘর')+fld(pre+'u','উপজেলা')+fld(pre+'d','জেলা')+'</div></div>';
}
function stepper(){
  var names=isScholarshipType(draft.type)?['ব্যক্তিগত','ঠিকানা','শিক্ষা বৃত্তি','ঘোষণা']:['ব্যক্তিগত','ঠিকানা','কর্জে হাসানা','ঘোষণা'];
  return '<ol class="stepper">'+names.map(function(n,i){var c=step===i+1?'on':(step>i+1?'done':'');return '<li class="'+c+'">'+bn(i+1)+'. '+n+'</li>';}).join('')+'</ol>';
}
var DECL='আমি ঘোষণা করছি যে, এই আবেদনপত্রে প্রদত্ত সকল তথ্য আমার জ্ঞান ও বিশ্বাস অনুযায়ী সঠিক ও সত্য। কোনো তথ্য মিথ্যা বা গোপন প্রমাণিত হলে ফাউন্ডেশনের প্রচলিত নীতিমালা অনুযায়ী ব্যবস্থা গ্রহণ করা যেতে পারে। আমি ফাউন্ডেশনের গঠনতন্ত্র, কর্জে হাসানা পরিচালনা নীতিমালা (SOP), চুক্তির শর্তাবলি এবং অনুমোদিত পরিশোধের সময়সূচি মেনে চলতে সম্মত। অনুমোদিত অর্থ নির্ধারিত সময় ও পদ্ধতি অনুযায়ী ফাউন্ডেশনে ফেরত দেওয়ার অঙ্গীকার করছি।';
var DECL_SCHOLARSHIP='আমি ঘোষণা করছি যে, এই আবেদনপত্রে প্রদত্ত সকল তথ্য আমার জ্ঞান ও বিশ্বাস অনুযায়ী সঠিক ও সত্য। কোনো তথ্য মিথ্যা বা গোপন প্রমাণিত হলে ফাউন্ডেশনের প্রচলিত নীতিমালা অনুযায়ী ব্যবস্থা গ্রহণ করা যেতে পারে। আমি বুঝেছি যে শিক্ষা বৃত্তি এককালীন দান হিসেবে দেওয়া হবে, এটা ঋণ নয় এবং ফেরত দিতে হবে না। আমি ফাউন্ডেশনের গঠনতন্ত্র ও নীতিমালা মেনে চলতে সম্মত।';
function isScholarshipType(t){return t==='শিক্ষা বৃত্তি';}

/* View: Apply (Loan Application) */
function viewApply(){
  if(lastApp){
    var isLastSch=lastApp.type==='শিক্ষা বৃত্তি';
    return '<section class="card stack"><span class="pill green" style="align-self:flex-start">আবেদন জমা হয়েছে</span>'+
      '<h2>ধন্যবাদ, '+esc(lastApp.name)+'</h2>'+
      '<p>আপনার আবেদন নম্বর <b style="font-size:1.2rem;letter-spacing:.02em">'+esc(lastApp.no)+'</b>। নম্বরটি লিখে রাখুন। নিচে এই নম্বর ও ফোন নম্বর দিয়ে অবস্থা দেখতে পারবেন।</p>'+
      '<div class="card" style="background:var(--accent-soft);border-color:transparent"><b>আপনার প্রাথমিক আবেদন কপি তৈরি হয়েছে</b><p class="small muted">এখনই ছবি হিসেবে ফোনের গ্যালারিতে সেভ করুন। '+(isLastSch?'কমিটি অনুমোদন দিলে চূড়ান্ত কপি এখান থেকে নামাতে পারবেন। এটা এককালীন দান, ফেরত দিতে হবে না।':'কমিটি অনুমোদন দিলে কিস্তির সময়সূচিসহ চূড়ান্ত কপি এখান থেকে নামাতে পারবেন।')+'</p><div class="actions"><button class="btn primary" data-a="imgcopy" data-id="'+lastApp.id+'" data-v="pre">ছবি সেভ (গ্যালারি)</button><button class="btn" data-a="appcopy" data-id="'+lastApp.id+'" data-v="pre">PDF / দেখুন</button></div></div>'+
      '<div class="actions"><button class="btn primary" data-a="newapp">আরেকটি আবেদন</button></div></section>'+lookupCard();
  }
  var body='',d=draft;
  var isSch=d.type==='শিক্ষা বৃত্তি';
  if(step===1){
    if(isSch){
      body=sechead(1,'আবেদনকারীর ব্যক্তিগত তথ্য')+'<div class="grid2">'+
      fld('name','1. ছাত্র/ছাত্রীর পূর্ণ নাম')+fld('father','2. পিতা/স্বামীর নাম')+fld('mother','3. মাতার নাম')+fld('dob','4. জন্মতারিখ',{type:'date'})+
      fld('nid','5. জাতীয় পরিচয়পত্র/জন্মনিবন্ধন নং',{mode:'numeric',ph:'10, 13 বা 17 অঙ্ক'})+fld('occupation','6. অভিভাবকের পেশা')+
      fld('phone','7. মোবাইল নম্বর',{type:'tel',mode:'numeric',ph:'01XXXXXXXXX'})+fld('income','8. পরিবারের মাসিক আনুমানিক আয় (টাকা)',{mode:'numeric'})+'</div>';
    } else {
      body=sechead(1,'আবেদনকারীর ব্যক্তিগত তথ্য')+'<div class="grid2">'+
      fld('name','1. আবেদনকারীর পূর্ণ নাম')+fld('father','2. পিতা/স্বামীর নাম')+fld('mother','3. মাতার নাম')+fld('dob','4. জন্মতারিখ',{type:'date'})+
      fld('nid','5. জাতীয় পরিচয়পত্র/জন্মনিবন্ধন নং',{mode:'numeric',ph:'10, 13 বা 17 অঙ্ক'})+fld('occupation','6. পেশা')+
      fld('phone','7. মোবাইল নম্বর',{type:'tel',mode:'numeric',ph:'01XXXXXXXXX'})+fld('income','8. মাসিক আনুমানিক আয় (টাকা)',{mode:'numeric'})+'</div>';
    }
  }else if(step===2){
    body=sechead(2,'ঠিকানার তথ্য')+addrGroup('বর্তমান ঠিকানা','p')+
      '<label class="row" style="cursor:pointer;align-items:flex-start"><input type="checkbox" data-f="same" id="f-same" style="width:22px;min-height:22px;margin-top:4px"'+(d.same?' checked':'')+'><span>স্থায়ী ঠিকানা বর্তমান ঠিকানার মতোই</span></label>'+
      (d.same?'':addrGroup('স্থায়ী ঠিকানা','t'));
  }else if(step===3){
    if(isSch){
      body=sechead(3,'শিক্ষা বৃত্তির বিবরণ')+'<div class="grid2">'+fld('amount','প্রয়োজনীয় বৃত্তির পরিমাণ (টাকা) - এককালীন',{mode:'numeric'})+fld('sSchool','শিক্ষা প্রতিষ্ঠানের নাম')+fld('sClass','শ্রেণি / ক্লাস (যেমন ক্লাস ৮, SSC, HSC)')+fld('sRoll','রোল / শ্রেণি রোল')+fld('sResult','গত পরীক্ষার ফলাফল (যেমন GPA ৪.৫০)')+fld('sNeed','কী কাজে টাকা লাগবে',{type:'select',opts:['ভর্তি ফি','পরীক্ষার ফি','বই-খাতা','স্কুল/মাদ্রাসার বেতন','যাতায়াত','অন্যান্য']})+'</div>'+
      fld('usage','কেন বৃত্তি দরকার - বিস্তারিত লিখুন',{type:'textarea'})+
      choice('prev','পূর্বে ফাউন্ডেশন থেকে বৃত্তি পেয়েছেন কি?',['হ্যাঁ','না'])+
      '<div class="card stack" style="background:var(--accent-soft);border-color:transparent"><b>এককালীন দান • ফেরত দিতে হবে না</b><p class="small muted">জামানতদার / ব্যাংক চেক লাগবে না। কিস্তি নেই।</p></div>';
    } else {
      body=sechead(3,'কর্জে হাসানার বিবরণ')+'<div class="grid2">'+fld('amount','প্রয়োজনীয় অর্থের পরিমাণ (টাকা)',{mode:'numeric'})+fld('type','ঋণের ধরন',{type:'select',opts:PURPOSES})+'</div>'+
      fld('purpose','অর্থ গ্রহণের উদ্দেশ্য')+fld('usage','অর্থ ব্যবহারের বিস্তারিত',{type:'textarea'})+
      fld('months','প্রস্তাবিত পরিশোধের সময়কাল (মাস)',{mode:'numeric'})+
      choice('method','পরিশোধের পদ্ধতি',['এককালীন','মাসিক কিস্তি','অন্যান্য'])+(d.method==='অন্যান্য'?fld('methodOther','অন্য পদ্ধতির বিবরণ'):'')+
      '<p class="hint" id="preview"></p>'+
      choice('prev','পূর্বে ফাউন্ডেশন থেকে কর্জে হাসানা গ্রহণ করেছেন কি?',['হ্যাঁ','না'])+
      '<div class="addr"><b>জামানতদার (অবশ্যই লাগবে)</b><p class="small muted">১ জন জামানতদার লাগবে। জামানতদার মানে - আপনি দিতে না পারলে তিনি দায়িত্ব নেবেন। পরিবারের কেউ বা পরিচিত বিশ্বস্ত কেউ হতে পারেন।</p><div class="grid2">'+fld('gname','জামানতদারের পূর্ণ নাম')+fld('gphone','জামানতদারের মোবাইল নম্বর',{type:'tel',mode:'numeric',ph:'01XXXXXXXXX'})+fld('grel','আপনার সাথে সম্পর্ক (যেমন ভাই, চাচা, বন্ধু)')+fld('gnid','জামানতদারের NID নম্বর',{mode:'numeric',ph:'10, 13 বা 17 অঙ্ক'})+'</div></div>'+
      choice('cheque','ব্যাংক চেক দিতে পারবেন কি? (সিকিউরিটি হিসেবে লাগবে)',['হ্যাঁ','না'])+'<p class="small muted">ব্যাংক চেক জমা দিতে হবে। ঋণ পুরো শোধ হয়ে গেলে চেক ফেরত দেওয়া হবে। চেকের টাকা কাটা হবে না, যদি আপনি নিয়মমতো কিস্তি দেন।</p>';
    }
  }else{
    var amt=Number(toEn(d.amount))||0;
    if(isSch){
      body=sechead(4,'আবেদনকারীর ঘোষণা')+
      '<div class="card" style="background:var(--surface2);border-color:transparent"><dl class="kv"><dt>নাম</dt><dd>'+esc(d.name)+'</dd><dt>মোবাইল</dt><dd>'+bn(esc(toEn(d.phone)))+'</dd><dt>বৃত্তি</dt><dd>'+money(amt)+' (এককালীন দান)</dd><dt>প্রতিষ্ঠান</dt><dd>'+esc(d.sSchool)+' • '+esc(d.sClass)+'</dd><dt>কী কাজে</dt><dd>'+esc(d.sNeed)+'</dd><dt>পূর্বে বৃত্তি</dt><dd>'+esc(d.prev)+'</dd></dl></div>'+
      '<div class="decl">'+DECL_SCHOLARSHIP+'</div>'+
      '<label class="row" style="cursor:pointer;align-items:flex-start"><input type="checkbox" id="f-agree" data-f="agree" style="width:22px;min-height:22px;margin-top:4px"'+(d.agree?' checked':'')+'><span>আমি উপরের ঘোষণা পড়েছি এবং সম্মত আছি।</span></label>'+(errs.agree?'<p class="err">'+errs.agree+'</p>':'')+
      '<div class="field"><label>আবেদনকারীর স্বাক্ষর</label><div class="sigbox"><canvas id="sig" aria-label="স্বাক্ষর করার জায়গা"></canvas></div>'+(errs.sig?'<p class="err">'+errs.sig+'</p>':'')+
      '<div class="row" style="justify-content:space-between"><span class="small muted">আঙুল দিয়ে এখানে স্বাক্ষর করুন</span><button type="button" class="btn sm" data-a="sigclear">মুছে আবার করুন</button></div></div>'+
      '<dl class="kv"><dt>নাম</dt><dd>'+esc(d.name)+'</dd><dt>তারিখ</dt><dd>'+fmtDate(todayStr())+'</dd></dl>';
    } else {
      body=sechead(4,'আবেদনকারীর ঘোষণা')+
      '<div class="card" style="background:var(--surface2);border-color:transparent"><dl class="kv"><dt>নাম</dt><dd>'+esc(d.name)+'</dd><dt>মোবাইল</dt><dd>'+bn(esc(toEn(d.phone)))+'</dd><dt>অর্থ</dt><dd>'+money(amt)+', '+bn(esc(toEn(d.months)))+' মাসে</dd><dt>জামানতদার</dt><dd>'+esc(d.gname)+' ('+esc(d.grel)+') · '+bn(esc(toEn(d.gphone)))+'</dd><dt>ব্যাংক চেক</dt><dd>'+esc(d.cheque)+' - সিকিউরিটি হিসেবে জমা দিতে হবে</dd></dl></div>'+
      '<div class="decl">'+DECL+'</div>'+
      '<label class="row" style="cursor:pointer;align-items:flex-start"><input type="checkbox" id="f-agree" data-f="agree" style="width:22px;min-height:22px;margin-top:4px"'+(d.agree?' checked':'')+'><span>আমি উপরের ঘোষণা পড়েছি এবং সম্মত আছি।</span></label>'+(errs.agree?'<p class="err">'+errs.agree+'</p>':'')+
      '<div class="field"><label>আবেদনকারীর স্বাক্ষর</label><div class="sigbox"><canvas id="sig" aria-label="স্বাক্ষর করার জায়গা"></canvas></div>'+(errs.sig?'<p class="err">'+errs.sig+'</p>':'')+
      '<div class="row" style="justify-content:space-between"><span class="small muted">আঙুল দিয়ে এখানে স্বাক্ষর করুন</span><button type="button" class="btn sm" data-a="sigclear">মুছে আবার করুন</button></div></div>'+
      '<dl class="kv"><dt>নাম</dt><dd>'+esc(d.name)+'</dd><dt>তারিখ</dt><dd>'+fmtDate(todayStr())+'</dd></dl>';
    }
  }
  var nav='<div class="actions">'+(step>1?'<button class="btn" data-a="back">পিছনে</button>':'')+(step<4?'<button class="btn primary" data-a="next">পরের ধাপ</button>':'<button class="btn primary" data-a="submit">আবেদন জমা দিন</button>')+'</div>';
  var head='<div class="formhead"><span class="logo"><img src="'+LOGO+'" alt=""></span><div><h2>'+(isSch?'শিক্ষা বৃত্তির আবেদনপত্র':'কর্জে হাসানার আবেদনপত্র')+'</h2><p class="muted small">'+(isSch?'আল হাসানা ফাউন্ডেশন। এককালীন দান - ফেরত দিতে হবে না।':'আল হাসানা ফাউন্ডেশন। সকল ঘর সঠিকভাবে পূরণ করুন।')+'</p>'+(d.type?'<p class="small" style="margin-top:6px"><span class="pill green">নির্বাচিত সেবা: '+esc(d.type)+'</span></p>':'')+'</div></div>';
  return head+stepper()+'<section class="card stack">'+body+nav+'</section>'+(step===1?lookupCard():'');
}

function initSig(){
  var c=document.getElementById('sig');if(!c)return;
  var r=c.getBoundingClientRect(),dpr=window.devicePixelRatio||1,ctx=c.getContext('2d');
  c.width=Math.round(r.width*dpr);c.height=Math.round(r.height*dpr);ctx.scale(dpr,dpr);
  ctx.fillStyle='#fff';ctx.fillRect(0,0,r.width,r.height);
  ctx.lineWidth=2.4;ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle='#111';
  if(draft.sig){var img=new Image();img.onload=function(){ctx.drawImage(img,0,0,r.width,r.height);};img.src=draft.sig;}
  var drawing=false,last=null;
  function pos(e){var b=c.getBoundingClientRect();return {x:e.clientX-b.left,y:e.clientY-b.top};}
  c.addEventListener('pointerdown',function(e){drawing=true;try{c.setPointerCapture(e.pointerId);}catch(x){}last=pos(e);ctx.beginPath();ctx.moveTo(last.x,last.y);ctx.lineTo(last.x+.1,last.y+.1);ctx.stroke();e.preventDefault();});
  c.addEventListener('pointermove',function(e){if(!drawing)return;var q=pos(e);ctx.beginPath();ctx.moveTo(last.x,last.y);ctx.lineTo(q.x,q.y);ctx.stroke();last=q;e.preventDefault();});
  function end(){if(!drawing)return;drawing=false;draft.sig=c.toDataURL('image/png');if(errs.sig){delete errs.sig;var er=c.parentNode.parentNode.querySelector('.err');if(er)er.remove();}}
  c.addEventListener('pointerup',end);c.addEventListener('pointercancel',end);
}
function lookupCard(){
  return '<section class="card stack"><h3>আবেদনের অবস্থা দেখুন</h3><form data-form="lookup" class="stack tight"><div class="grid2">'+
    '<div class="field"><label for="l-no">আবেদন নম্বর</label><input id="l-no" placeholder="AHF-2026-001" autocomplete="off"></div>'+
    '<div class="field"><label for="l-ph">মোবাইল নম্বর</label><input id="l-ph" inputmode="numeric" placeholder="01XXXXXXXXX" autocomplete="off"></div></div>'+
    '<div class="actions"><button class="btn" type="submit">দেখুন</button></div></form>'+lookupHtml+'</section>';
}
function updPreview(){
  var el=document.getElementById('preview');if(!el)return;
  var a=Number(toEn(draft.amount)),n=parseInt(toEn(draft.months),10);
  el.textContent=(draft.method==='মাসিক কিস্তি'&&a>0&&n>0)?'মাসিক কিস্তি প্রায় '+money(Math.ceil(a/n))+' (সুদ ও চার্জ ৳0)':'';
}
function validate(){
  var e={},d=draft;
  function need(k,msg){if(!String(d[k]||'').trim())e[k]=msg;}
  var isSch=d.type==='শিক্ষা বৃত্তি';
  if(step===1){
    need('name','নাম লিখুন।');need('father','পিতা বা স্বামীর নাম লিখুন।');need('mother','মাতার নাম লিখুন।');
    if(!d.dob)e.dob='জন্মতারিখ দিন।';
    if(!/^(\d{10}|\d{13}|\d{17})$/.test(toEn(d.nid)))e.nid='10, 13 বা 17 অঙ্কের নম্বর দিন।';
    need('occupation',isSch?'অভিভাবকের পেশা লিখুন।':'পেশা লিখুন।');
    if(!/^01[3-9]\d{8}$/.test(toEn(d.phone)))e.phone='সঠিক মোবাইল নম্বর দিন (যেমন 01712345678)।';
    if(!/^\d+$/.test(toEn(d.income)))e.income='মাসিক আয় সংখ্যায় লিখুন।';
  }else if(step===2){
    need('pv','গ্রামের নাম লিখুন।');need('pp','ডাকঘরের নাম লিখুন।');need('pu','উপজেলার নাম লিখুন।');need('pd','জেলার নাম লিখুন।');
    if(!d.same){need('tv','গ্রামের নাম লিখুন।');need('tp','ডাকঘরের নাম লিখুন।');need('tu','উপজেলার নাম লিখুন।');need('td','জেলার নাম লিখুন।');}
  }else if(step===3){
    if(isSch){
      if(!(Number(toEn(d.amount))>=1000))e.amount='কমপক্ষে 1,000 টাকা লিখুন।';
      need('sSchool','শিক্ষা প্রতিষ্ঠানের নাম লিখুন।');
      need('sClass','শ্রেণি / ক্লাস লিখুন।');
      need('sResult','গত পরীক্ষার ফলাফল লিখুন।');
      need('usage','কেন বৃত্তি দরকার লিখুন।');
    } else {
      if(!(Number(toEn(d.amount))>=1000))e.amount='কমপক্ষে 1,000 টাকা লিখুন।';
      need('purpose','অর্থ গ্রহণের উদ্দেশ্য লিখুন।');need('usage','অর্থ কীভাবে ব্যবহার করবেন লিখুন।');
      var m=parseInt(toEn(d.months),10);if(!(m>=1&&m<=36))e.months='1 থেকে 36 মাসের মধ্যে লিখুন।';
      if(d.method==='অন্যান্য')need('methodOther','পদ্ধতিটি লিখুন।');
      need('gname','জামানতদারের নাম লিখুন।');
      if(!/^01[3-9]\d{8}$/.test(toEn(d.gphone)))e.gphone='জামানতদারের সঠিক মোবাইল নম্বর দিন।';
      need('grel','জামানতদারের সাথে সম্পর্ক লিখুন।');
      if(!/^(\d{10}|\d{13}|\d{17})$/.test(toEn(d.gnid)))e.gnid='জামানতদারের 10, 13 বা 17 অঙ্কের NID দিন।';
      if(d.cheque!=='হ্যাঁ')e.cheque='ব্যাংক চেক লাগবে। ব্যাংক চেক দিতে পারলে হ্যাঁ দিন।';
    }
  }else{
    if(!d.agree)e.agree='জমা দিতে ঘোষণায় টিক দিন।';
    if(!d.sig)e.sig='আঙুল দিয়ে স্বাক্ষর করুন।';
  }
  errs=e;return Object.keys(e).length===0;
}
function submitAppCore(){
  var d=draft,no='AHF-'+new Date().getFullYear()+'-'+String(S.nextApp).padStart(3,'0');
  var pres={v:d.pv.trim(),p:d.pp.trim(),u:d.pu.trim(),d:d.pd.trim()};
  var isSch=d.type==='শিক্ষা বৃত্তি';
  var a;
  if(isSch){
    a={id:'A'+S.nextApp,no:no,name:d.name.trim(),father:d.father.trim(),mother:d.mother.trim(),dob:d.dob,nid:toEn(d.nid),occupation:d.occupation.trim(),phone:toEn(d.phone),income:toEn(d.income),
    present:pres,perm:d.same?pres:{v:d.tv.trim(),p:d.tp.trim(),u:d.tu.trim(),d:d.td.trim()},
    amount:Number(toEn(d.amount)),type:d.type,purpose:(d.sNeed||'').trim(),usage:d.usage.trim(),months:0,method:'এককালীন (দান)',methodOther:'',prev:d.prev,
    sSchool:(d.sSchool||'').trim(),sClass:(d.sClass||'').trim(),sRoll:(d.sRoll||'').trim(),sResult:(d.sResult||'').trim(),sNeed:(d.sNeed||'').trim(),
    gname:'',gphone:'',grel:'',gnid:'',cheque:'লাগবে না',
    sig:d.sig,signedOn:todayStr(),status:'submitted',note:'',createdAt:todayStr()};
  } else {
    a={id:'A'+S.nextApp,no:no,name:d.name.trim(),father:d.father.trim(),mother:d.mother.trim(),dob:d.dob,nid:toEn(d.nid),occupation:d.occupation.trim(),phone:toEn(d.phone),income:toEn(d.income),
    present:pres,perm:d.same?pres:{v:d.tv.trim(),p:d.tp.trim(),u:d.tu.trim(),d:d.td.trim()},
    amount:Number(toEn(d.amount)),type:d.type,purpose:d.purpose.trim(),usage:d.usage.trim(),months:parseInt(toEn(d.months),10),method:d.method,methodOther:d.methodOther.trim(),prev:d.prev,gname:d.gname.trim(),gphone:toEn(d.gphone),grel:d.grel.trim(),gnid:toEn(d.gnid),cheque:d.cheque,
    sig:d.sig,signedOn:todayStr(),status:'submitted',note:'',createdAt:todayStr()};
  }
  if(FB.cfg)a.uid=FB.uid;
  S.nextApp++;S.apps.unshift(a);save();lastApp=a;draft=blankDraft();if(user){draft.name=user.name;draft.phone=user.phone;}step=1;errs={};
}
var benYear='all';

/* View: Beneficiaries */
function viewBen(){
  var _src=benSrc();var loans=_src.map(function(l,i){return {l:l,idx:i};}).sort(function(a,b){return b.l.disbursed<a.l.disbursed?-1:1;});
  var years=[];_src.forEach(function(l){var y=l.disbursed.slice(0,4);if(years.indexOf(y)<0)years.push(y);});years.sort().reverse();
  var list=loans.filter(function(x){return benYear==='all'||x.l.disbursed.slice(0,4)===benYear;});
  var sum=list.reduce(function(a,x){return a+x.l.amount;},0);
  var chips='<div class="chips"><button class="chip" data-a="year" data-v="all" aria-pressed="'+(benYear==='all')+'">সব বছর</button>'+years.map(function(y){return '<button class="chip" data-a="year" data-v="'+y+'" aria-pressed="'+(benYear===y)+'">'+bn(y)+'</button>';}).join('')+'</div>';
  var cards=list.map(function(x){
    var l=x.l,named=l.consent;
    return '<div class="card row"><div class="avatar'+(named?'':' anon')+'">'+(named?esc(initial(l.name)):'#')+'</div><div class="grow"><b>'+(named?esc(l.name):'সুবিধাভোগী #'+bn(x.idx+1))+'</b><div class="small muted">'+fmtDate(l.disbursed)+'</div></div><div class="amt">'+money(l.amount)+'</div></div>';
  }).join('')||'<p class="muted">এই বছরে কোনো বিতরণ নেই।</p>';
  return '<h2>সুবিধাভোগীদের তালিকা</h2>'+chips+'<p class="muted">'+bn(list.length)+' জনকে মোট '+money(sum)+' দেওয়া হয়েছে।</p><div class="stack tight">'+cards+'</div>'+
    '<p class="small muted">যাঁরা প্রকাশে সম্মতি দিয়েছেন, শুধু তাঁদের নামই দেখানো হয়। অন্যদের পরিচয় গোপন রেখে শুধু অঙ্ক দেখানো হয়।</p>';
}



/* View: Committee */
function viewCommittee(){
  return '<h2>কার্যকর কমিটি</h2><div class="stack tight">'+S.committee.map(function(m){
    return '<div class="card row" data-a="memOpen" data-id="'+m.id+'" role="button" tabindex="0"><div>'+committeeAvatar(m)+'</div><div class="grow"><b>'+esc(m.name)+'</b><div class="small muted">'+esc(m.role)+(m.phone?' · '+bn(esc(m.phone)):'')+'</div></div></div>';
  }).join('')+'</div>';
}



/* ===== Admin / History helpers (Phase 1-3) ===== */
function hashPw(s){var h=2166136261;var str='AHF-'+String(s||'');for(var i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619);}return 'h'+(h>>>0).toString(36);}
function isSuperAdmin(){return !!(curAdmin&&curAdmin.email===SUPER_ADMIN_EMAIL);}
function curRole(){if(!curAdmin)return '';if(isSuperAdmin())return 'super';var r=String(curAdmin.role||'').toLowerCase();if(r==='moderator')return 'moderator';if(r==='super')return 'super';return 'admin';}
function isModerator(){return curRole()==='moderator';}
function isAdminRole(){return curRole()==='admin'||curRole()==='super';}
function canApprove(){return isAdminRole();}
function canManageCommittee(){return isAdminRole();}
function isSuperRole(){return curRole()==='super';}
function canAlsAll(){return !!curAdmin;}
function canManageModerators(){return isSuperRole();}
function canManageAdmins(){return curRole()==='super';}
function canViewHistory(){return isSuperRole();}
function canEditFund(){return isSuperRole();}
function roleLabel(r){if(r==='super')return 'Super Admin';if(r==='moderator')return 'Moderator';return 'Admin';}
function normRole(r){var x=String(r||'').toLowerCase();if(x==='moderator')return 'moderator';if(x==='super')return 'super';return 'admin';}
function adminName(){return curAdmin?curAdmin.name:'অ্যাডমিন';}
function adminEmail(){return curAdmin?curAdmin.email:'';}
function addHistory(action,target,detail){
  if(!Array.isArray(S.history))S.history=[];
  S.history.unshift({id:'H'+Date.now()+Math.floor(Math.random()*1000),at:Date.now(),by:curAdmin?curAdmin.name:'সিস্টেম',byEmail:curAdmin?curAdmin.email:'',role:curAdmin?curAdmin.role:'',action:action,target:target||'',detail:detail||''});
  var _h=S.history[0];
  if(FB.cfg&&FB.db&&FB.isAdmin&&!isSuperRole()){try{FB.db.collection('history').doc(_h.id).set(JSON.parse(JSON.stringify(_h))).catch(function(){});}catch(e){}}
  if(S.history.length>200)S.history=S.history.slice(0,200);
}
function fmtTimeFull(ts){try{var d=new Date(ts);if(isNaN(d.getTime()))return '';return bn(d.getDate())+'/'+bn(d.getMonth()+1)+'/'+bn(d.getFullYear())+' '+bn(String(d.getHours()).padStart(2,'0'))+':'+bn(String(d.getMinutes()).padStart(2,'0'));}catch(e){return '';}}





function adminLoginView(){
  /* Upay 2: Firebase thakle email-e link jabe. Demo mode-e ekhanei password set kora jabe. */
  var isFb = !!FB.cfg;
  if(adminAuthMode==='setpw'){
    return '<section class="card stack authbox"><h2>পাসওয়ার্ড সেট করুন</h2><p class="muted">উপায় ২ — '+ (isFb ? 'আপনার ইমেইলে একটি লিংক পাঠানো হবে। ওই লিংকে ক্লিক করে নিজেই পাসওয়ার্ড বানিয়ে নিন।' : 'ডেমো মোড — Firebase সংযুক্ত না থাকায় এখানেই নতুন পাসওয়ার্ড সেট করুন। Firebase সংযুক্ত হলে ইমেইলে লিংক যাবে।') +'</p>'+
      '<form data-form="adminSetPw" class="stack tight"><div class="field"><label for="sp-em">ইমেইল</label><input id="sp-em" type="email" autocomplete="username" value="'+esc(adminAuthEmail)+'"></div>'+
      (isFb ? '<p class="small muted">Firebase মোডে "ইমেইলে লিংক পাঠান" চাপলে আপনার ইমেইলে লিংক যাবে।</p><div class="actions"><button class="btn primary" type="button" data-a="adminSendLink">ইমেইলে লিংক পাঠান</button><button class="btn" type="button" data-a="adminBackLogin">← লগইনে ফিরুন</button></div>' :
      '<div class="field"><label for="sp-pw">নতুন পাসওয়ার্ড (কমপক্ষে ৬ অক্ষর)</label><input id="sp-pw" type="password" autocomplete="new-password"></div><div class="field"><label for="sp-pw2">আবার লিখুন</label><input id="sp-pw2" type="password" autocomplete="new-password"></div>'+
      (adminAuthMsg?'<p class="err">'+esc(adminAuthMsg)+'</p>':'')+'<div class="actions"><button class="btn primary" type="submit">পাসওয়ার্ড সেট করুন</button><button class="btn" type="button" data-a="adminBackLogin">← লগইনে ফিরুন</button></div>')+
      '</form></section>';
  }
  return '<section class="card stack authbox"><h2>কমিটি লগইন</h2><p class="muted">Admin / Moderator / Super Admin-এর জন্য।</p>'+
    '<form data-form="adminLogin" class="stack tight"><div class="field"><label for="al-em">ইমেইল</label><input id="al-em" type="email" autocomplete="username" value="'+esc(adminAuthEmail)+'"></div>'+
    '<div class="field"><label for="al-pw">পাসওয়ার্ড</label><input id="al-pw" type="password" autocomplete="current-password"></div>'+
    (adminAuthMsg?'<p class="err">'+esc(adminAuthMsg)+'</p>':'')+
    '<button class="btn primary" type="submit">প্রবেশ করুন</button></form>'+
    '<div class="actions"><button class="btn sm" data-a="adminGoSetPw">পাসওয়ার্ড সেট / ভুলে গেছি</button></div>'+
    '<p class="small muted">'+ (isFb ? 'পাসওয়ার্ড ভুলে গেলে "পাসওয়ার্ড সেট"-এ গিয়ে "ইমেইলে লিংক পাঠান" চাপুন, Gmail-এ লিংক যাবে।' : 'ডেমো মোড: প্রথমবার "পাসওয়ার্ড সেট"-এ গিয়ে পাসওয়ার্ড বানাতে হবে। Firebase সংযুক্ত হলে ইমেইলে লিংক যাবে।') +'</p>'+
    '</section>';
}


var alsOpen='',alsF='all',alsC='all',alsQ='',ALS_LAST=null;
function alsKey(a){return a.id||a.num;}
function alsDigits(s){return toEn(String(s||'')).replace(/\D/g,'');}
function alsFind(k){var r=ALS_APPS.find(function(x){return alsKey(x)===k;});if(!r&&typeof ALS_CHK!=='undefined'&&ALS_CHK.rec&&alsKey(ALS_CHK.rec)===k)r=ALS_CHK.rec;if(!r&&ALS_LAST&&alsKey(ALS_LAST)===k)r=ALS_LAST;return r||null;}
function alsPend(){return ALS_APPS.filter(function(a){var st=a.status||'submitted';return st==='submitted'||st==='under_review';}).length;}
function alsFiltered(){
  var q=toEn(alsQ).toLowerCase();
  return ALS_APPS.slice().sort(function(a,b){return (b.createdAt||0)-(a.createdAt||0)||String(b.num).localeCompare(String(a.num));}).filter(function(a){
    if(alsF!=='all'&&(a.status||'submitted')!==alsF)return false;
    if(alsC!=='all'&&a.competition!==alsC)return false;
    if(q){var hay=toEn((a.num||'')+' '+(a.name||'')+' '+(a.mobile||'')+' '+(a.guardianName||'')).toLowerCase();if(hay.indexOf(q)<0)return false;}
    return true;
  });
}
function alsDateStr(a){if(a.createdAt)return fmtTimeFull(a.createdAt);if(a.at)return fmtDate(String(a.at).slice(0,10));return '';}
function alsAddr(a){return [a.village&&'গ্রাম: '+a.village,a.postOffice&&'ডাকঘর: '+a.postOffice,a.upazila&&'উপজেলা: '+a.upazila,a.district&&'জেলা: '+a.district].filter(Boolean).join(', ');}
function alsRows(a){
  var st=a.status||'submitted';
  var rows=[['আবেদন নম্বর',a.num||''],['প্রতিযোগিতা',a.competition||''],['কার জন্য',a.applicantLabel||''],['নাম',a.name||''],['জন্ম তারিখ',a.dob?fmtDate(a.dob):''],['বয়স',a.age!=null&&a.age!==''?a.age+' বছর':''],['মোবাইল',toEn(a.mobile||'')]];
  if(a.guardianName)rows.push(['অভিভাবক',a.guardianName]);
  if(a.school)rows.push(['স্কুল/মাদ্রাসা',a.school+(a.className?' • '+a.className:'')]);
  rows.push(['ঠিকানা',alsAddr(a)]);
  rows.push(['আবেদনের তারিখ',alsDateStr(a)]);
  rows.push(['অবস্থা',STATUS[st]?STATUS[st][0]:st]);
  if(a.reason&&(st==='rejected'||st==='approved'))rows.push([st==='rejected'?'বাতিলের কারণ':'মন্তব্য',a.reason]);
  if(a.decidedAt&&(st==='approved'||st==='rejected'))rows.push(['সিদ্ধান্তের তারিখ',fmtTimeFull(a.decidedAt)]);
  return rows.filter(function(r){return r[1]!==''&&r[1]!=null;});
}
function alsWaMsg(a){
  var st=a.status||'submitted';
  var m='আসসালামু আলাইকুম '+a.name+'।\nআল হাসানা ফাউন্ডেশন - আলোকিত সমাজ উদ্যোগ - '+a.competition+' প্রতিযোগিতার আবেদন ('+a.num+') ';
  m+=st==='approved'?'অনুমোদিত হয়েছে। ফাউন্ডেশন থেকে যোগাযোগ করা হবে।':st==='rejected'?'বাতিল হয়েছে।'+(a.reason?' কারণ: '+a.reason:''):st==='under_review'?'জমা হয়েছে, কমিটি যাচাই করছে।':'জমা হয়েছে।';
  return m+'\n— আল হাসানা ফাউন্ডেশন';
}
function alsCard(a){
  var st=a.status||'submitted',k=alsKey(a),open=(alsOpen===k);
  var head='<div class="row" style="justify-content:space-between;align-items:flex-start;cursor:pointer;gap:10px" data-a="alsopen" data-id="'+esc(k)+'"><div><b>'+esc(a.name||'')+'</b><div class="small muted">'+esc(a.num||'')+' • '+esc(a.competition||'')+'</div></div>'+pill(st)+'</div>';
  if(!open)return '<div class="card stack tight">'+head+'</div>';
  var det=alsRows(a).map(function(r){return '<div class="small"><b>'+esc(r[0])+':</b> '+esc(r[1])+'</div>';}).join('');
  if(a.decidedBy)det+='<div class="small muted">শেষ পরিবর্তন: '+esc(a.decidedBy)+(a.decidedRole?' ('+esc(roleLabel(a.decidedRole))+')':'')+(a.decidedAt?' • '+fmtTimeFull(a.decidedAt):'')+'</div>';
  var ta='';
  if(st==='submitted'||st==='under_review')ta='<div class="field"><label for="als-reason-'+esc(k)+'">মন্তব্য / কারণ (বাতিল করতে কারণ লেখা বাধ্যতামূলক)</label><textarea id="als-reason-'+esc(k)+'" rows="2">'+esc(a.reason||'')+'</textarea></div>';
  var act='';
  if(st==='submitted')act+='<button class="btn sm primary" data-a="als-st" data-v="review" data-id="'+esc(k)+'">যাচাই শুরু</button>';
  if(st==='submitted'||st==='under_review')act+='<button class="btn sm primary" data-a="als-st" data-v="approve" data-id="'+esc(k)+'">অনুমোদন</button><button class="btn sm danger" data-a="als-st" data-v="reject" data-id="'+esc(k)+'">বাতিল</button>';
  if((st==='approved'||st==='rejected')&&canAlsAll())act+='<button class="btn sm" data-a="als-st" data-v="reopen" data-id="'+esc(k)+'">আবার যাচাইয়ে নিন</button>';
  var tools='<button class="btn sm" data-a="als-copy" data-id="'+esc(k)+'">কপি (PDF / প্রিন্ট)</button><button class="btn sm" data-a="als-img" data-id="'+esc(k)+'">ছবি সেভ</button>'
    +(a.mobile?'<a class="btn sm" target="_blank" rel="noopener" href="'+esc(waLink(a.mobile,alsWaMsg(a)))+'">WhatsApp-এ জানান</a>':'')
    +(canAlsAll()?'<button class="btn sm danger" data-a="als-del" data-id="'+esc(k)+'">মুছুন</button>':'');
  return '<div class="card stack">'+head+'<div class="stack tight">'+det+'</div>'+ta+(act?'<div class="actions">'+act+'</div>':'')+'<div class="actions">'+tools+'</div></div>';
}
function alsListHtml(){
  var l=alsFiltered();
  if(!l.length)return '<p class="muted">এই শর্তে কোনো আবেদন পাওয়া যায়নি।</p>';
  return l.map(alsCard).join('');
}

function adminAls(){
  if(!ALS_APPS.length)return '<div class="card stack"><h3>আলোকিত সমাজ - প্রতিযোগিতার আবেদন</h3><p class="muted">এখনো কোনো আবেদন জমা হয়নি।</p></div>';
  var cnt={submitted:0,under_review:0,approved:0,rejected:0};
  ALS_APPS.forEach(function(a){var st=a.status||'submitted';if(cnt[st]!=null)cnt[st]++;});
  var comps=[];ALS_APPS.forEach(function(a){if(a.competition&&comps.indexOf(a.competition)<0)comps.push(a.competition);});
  var sch=[['all','সব ('+ALS_APPS.length+')']].concat(Object.keys(STATUS).map(function(k){return [k,STATUS[k][0]+' ('+cnt[k]+')'];}));
  var chips='<div class="subtabs">'+sch.map(function(x){return '<button class="chip" data-a="alsf" data-v="'+x[0]+'" aria-pressed="'+(alsF===x[0])+'">'+esc(x[1])+'</button>';}).join('')+'</div>'
    +'<div class="subtabs">'+[['all','সব প্রতিযোগিতা']].concat(comps.map(function(c){return [c,c];})).map(function(x){return '<button class="chip" data-a="alsc" data-v="'+esc(x[0])+'" aria-pressed="'+(alsC===x[0])+'">'+esc(x[1])+'</button>';}).join('')+'</div>';
  return '<div class="card stack"><h3>আলোকিত সমাজ - প্রতিযোগিতার আবেদন</h3><p class="muted">এটা ঋণের আবেদন না, আলাদা তালিকা। যাচাই চলছে/জমা: '+(cnt.submitted+cnt.under_review)+'টি।</p>'
    +chips+'<div class="field"><label>খুঁজুন (নাম, নম্বর বা মোবাইল)</label><input data-als-q value="'+esc(alsQ)+'" placeholder="খুঁজুন…"></div>'
    +'<div class="actions"><button class="btn sm" data-a="als-csv">Excel (CSV) ডাউনলোড</button></div></div>'
    +'<div id="als-list" class="stack tight">'+alsListHtml()+'</div>';
}

function alsPersist(){if(!FB.cfg)alsSave();save();}
function alsSetStatus(id,v){
  if(!authed||!curAdmin){toast('অ্যাডমিন লগইন দরকার।');return;}
  var r=alsFind(id);if(!r)return;
  var ta=document.getElementById('als-reason-'+id),reason=ta?ta.value.trim():(r.reason||'');
  if(v==='reopen'&&!canAlsAll()){toast('অ্যাডমিন লগইন দরকার।');return;}
  if(v==='reject'&&!reason){toast('বাতিল করতে কারণ লিখতে হবে।');return;}
  var to=v==='review'?'under_review':v==='approve'?'approved':v==='reject'?'rejected':'under_review';
  r.status=to;r.reason=reason;r.decidedBy=curAdmin.name||'';r.decidedByEmail=curAdmin.email||'';r.decidedRole=curRole();r.decidedAt=Date.now();
  addHistory('als_'+v,r.num,(r.name||'')+' - '+(r.competition||'')+(reason?' | '+reason:''));
  alsPersist();
  toast(v==='approve'?'আবেদন অনুমোদিত হয়েছে।':v==='reject'?'আবেদন বাতিল হয়েছে।':'অবস্থা বদলানো হয়েছে।');
  render();
}
function alsDelete(id){
  if(!canAlsAll()){toast('অ্যাডমিন লগইন দরকার।');return;}
  var r=alsFind(id);if(!r)return;
  if(!window.confirm(r.num+' ('+r.name+') মুছে ফেলবেন? এটা ফেরানো যাবে না।'))return;
  ALS_APPS=ALS_APPS.filter(function(x){return alsKey(x)!==id;});
  addHistory('als_delete',r.num,(r.name||'')+' - '+(r.competition||''));
  alsOpen='';alsPersist();render();toast('আবেদন মুছে ফেলা হয়েছে।');
}
function alsDownload(blob,name){
  var u=URL.createObjectURL(blob),el=document.createElement('a');el.href=u;el.download=name;document.body.appendChild(el);el.click();el.remove();setTimeout(function(){URL.revokeObjectURL(u);},4000);
}
function alsCsv(){
  var list=alsFiltered();if(!list.length){toast('ডাউনলোড করার মতো আবেদন নেই।');return;}
  var H=['আবেদন নম্বর','প্রতিযোগিতা','কার জন্য','নাম','জন্ম তারিখ','বয়স','মোবাইল','অভিভাবক','গ্রাম','ডাকঘর','উপজেলা','জেলা','স্কুল/মাদ্রাসা','শ্রেণি','অবস্থা','কারণ/মন্তব্য','আবেদনের সময়'];
  function q(v){return '"'+String(v==null?'':v).replace(/"/g,'""')+'"';}
  var lines=[H.map(q).join(',')];
  list.forEach(function(a){var st=a.status||'submitted';
    lines.push([a.num,a.competition,a.applicantLabel,a.name,a.dob,a.age,'="'+alsDigits(a.mobile)+'"',a.guardianName,a.village,a.postOffice,a.upazila,a.district,a.school,a.className,STATUS[st]?STATUS[st][0]:st,a.reason,alsDateStr(a)].map(q).join(','));});
  alsDownload(new Blob(['﻿'+lines.join('\r\n')],{type:'text/csv;charset=utf-8'}),'alokito-somaj-abedon-'+todayStr()+'.csv');
  toast('ফাইল ডাউনলোড হয়েছে ('+list.length+'টি আবেদন)।');
}
/* আবেদন কপিতে তথ্যের পাশে পাসপোর্ট সাইজ ছবির ঘর */
function ppWrap(kvHtml){
  return '<div class="info-row">'+kvHtml+'<div class="pp-box"><div>পাসপোর্ট সাইজ<br>ছবি<small>(এখানে লাগান)</small></div></div></div>';
}
function showAlsCopy(id){
  var a=alsFind(id);if(!a)return;
  var rp=document.getElementById('receipt-print');if(!rp)return;
  var st=a.status||'submitted';
  copyTitle=(a.num||'als')+'-copy';
  rp.hidden=false;
  var kv='<dl class="kv">'+alsRows(a).map(function(r){return '<dt>'+esc(r[0])+'</dt><dd>'+(r[0]==='আবেদন নম্বর'?'<b>'+esc(r[1])+'</b>':esc(r[1]))+'</dd>';}).join('')+'</dl>';
  var badge=st==='approved'?'<p style="margin:12px 0 0;padding:8px 12px;background:#e8f3ee;color:#0f5c45;border-radius:8px;text-align:center"><b>✓ আবেদনটি অনুমোদিত হয়েছে</b></p>':st==='rejected'?'<p style="margin:12px 0 0;padding:8px 12px;background:#fee2e2;color:#991b1b;border-radius:8px;text-align:center"><b>আবেদনটি বাতিল হয়েছে</b></p>':'';
  rp.innerHTML='<div class="receipt"><div class="rhead"><img src="'+LOGO+'" alt=""><div><h2 style="margin:0">আল হাসানা ফাউন্ডেশন</h2><div class="rmeta" style="margin:0">আলোকিত সমাজ - প্রতিযোগিতার আবেদন</div></div></div>'
    +'<div class="rtitle">আবেদন কপি</div>'+ppWrap(kv)+badge
    +'<div class="signs"><div><div class="line">আবেদনকারী / অভিভাবকের স্বাক্ষর</div></div><div><div class="line">কমিটির স্বাক্ষর ও সিল</div></div></div>'
    +'<div class="keep">এই কপিটি সংরক্ষণ করুন।</div>'
    +'<div class="actions noprint cprow" style="margin-top:14px"><button class="btn primary" data-a="als-img" data-id="'+esc(alsKey(a))+'">ছবি সেভ</button><button class="btn" data-a="printReceipt">PDF / প্রিন্ট</button><button class="btn" data-a="closeReceipt">বন্ধ করুন</button></div>'
    +'<p class="small muted noprint">ফোনে PDF সেভ করতে: PDF / প্রিন্ট চাপুন, তারপর প্রিন্ট উইন্ডোতে "Save as PDF" / "PDF হিসেবে সংরক্ষণ" বেছে নিন।</p></div>';
  rp.scrollTop=0;
}
async function saveAlsImage(id){
  var a=alsFind(id);if(!a)return;
  try{
    var rows=alsRows(a),st=a.status||'submitted',W=900,F='"Noto Sans Bengali","Hind Siliguri","Kalpurush",system-ui,sans-serif';
    var m=document.createElement('canvas').getContext('2d');m.font='28px '+F;
    var wr=rows.map(function(r){return wrapLines(m,String(r[1]),W-390);});
    var H=330+wr.reduce(function(sum,l){return sum+Math.max(1,l.length)*38+14;},0)+300;
    var c=document.createElement('canvas');c.width=W;c.height=H;var x=c.getContext('2d');
    x.fillStyle='#fff';x.fillRect(0,0,W,H);x.fillStyle='#0f5c45';x.fillRect(0,0,W,12);
    var lg=await loadImg(LOGO);if(lg){x.save();x.beginPath();x.arc(80,90,48,0,7);x.clip();x.drawImage(lg,32,42,96,96);x.restore();}
    x.fillStyle='#111';x.textBaseline='alphabetic';x.font='bold 38px '+F;x.fillText('আল হাসানা ফাউন্ডেশন',150,88);
    x.fillStyle='#555';x.font='24px '+F;x.fillText('আলোকিত সমাজ - প্রতিযোগিতার আবেদন',150,124);
    x.fillStyle='#0f5c45';x.fillRect(40,158,W-80,3);
    x.fillStyle='#e8f3ee';x.fillRect(40,184,W-80,64);x.fillStyle='#0f5c45';x.font='bold 32px '+F;x.textAlign='center';x.fillText('আবেদন কপি',W/2,228);x.textAlign='left';
    var y=300;
    rows.forEach(function(r,i){
      x.fillStyle='#666';x.font='26px '+F;x.fillText(r[0],50,y);
      x.fillStyle='#111';x.font=(i===0?'bold ':'')+'28px '+F;
      var ls=wr[i];if(!ls.length)ls=[''];
      ls.forEach(function(t,k){x.fillText(t,330,y+k*38);});
      y+=Math.max(1,ls.length)*38+14;
    });
    y+=20;
    if(st==='approved'||st==='rejected'){
      x.fillStyle=st==='approved'?'#e8f3ee':'#fee2e2';x.fillRect(40,y-34,W-80,56);
      x.fillStyle=st==='approved'?'#0f5c45':'#991b1b';x.font='bold 28px '+F;x.textAlign='center';
      x.fillText(st==='approved'?'✓ আবেদনটি অনুমোদিত হয়েছে':'আবেদনটি বাতিল হয়েছে',W/2,y+4);x.textAlign='left';y+=50;
    }
    y+=80;
    x.strokeStyle='#333';x.lineWidth=2;x.beginPath();x.moveTo(60,y);x.lineTo(400,y);x.moveTo(500,y);x.lineTo(840,y);x.stroke();
    x.fillStyle='#444';x.font='22px '+F;x.textAlign='center';x.fillText('আবেদনকারী / অভিভাবকের স্বাক্ষর',230,y+32);x.fillText('কমিটির স্বাক্ষর ও সিল',670,y+32);
    y+=80;x.setLineDash([8,6]);x.strokeStyle='#999';x.lineWidth=1.5;x.strokeRect(40,y,W-80,56);x.setLineDash([]);x.fillStyle='#444';x.fillText('এই কপিটি সংরক্ষণ করুন।  |  '+(a.num||''),W/2,y+37);
    var out=document.createElement('canvas');out.width=W;out.height=y+90;out.getContext('2d').drawImage(c,0,0);
    var blob=await new Promise(function(r){out.toBlob(r,'image/png');});
    var name=(a.num||'als')+'-copy.png';
    var ios=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
    if(ios&&navigator.canShare){var f=new File([blob],name,{type:'image/png'});if(navigator.canShare({files:[f]})){try{await navigator.share({files:[f],title:'আবেদন কপি'});return;}catch(e){if(e&&e.name==='AbortError')return;}}}
    alsDownload(blob,name);toast('ছবি সেভ হয়েছে। গ্যালারি বা ডাউনলোডে দেখুন।');
  }catch(e){toast('ছবি বানানো যায়নি। PDF বাটন ব্যবহার করুন।');}
}

/* View: Admin Panel */
function viewAdmin(){

  if(!authed || !curAdmin){
    return adminLoginView();
  }
  if(isModerator() && (adminTab==='mem'||adminTab==='history'||adminTab==='admins')) adminTab='apps';
  if(!isSuperRole() && (adminTab==='fund'||adminTab==='history'||adminTab==='admins')) adminTab='apps';
  if(!isSuperAdmin() && (adminTab==='pay'||adminTab==='hijri')) adminTab='apps';
  var T=totals(),t=todayStr();
  var pendApps=S.apps.filter(function(a){return a.status==='submitted'||a.status==='under_review';}).length;
  var remCount=S.loans.filter(function(l){return remState(l);}).length;
  var tabs=[['apps','আবেদন'+(pendApps?' ('+bn(pendApps)+')':'')],['als','আলোকিত সমাজ'+(typeof ALS_APPS!=='undefined'&&alsPend()?' ('+bn(alsPend())+')':'')],['loans','কিস্তি'],['rem','রিমাইন্ডার'+(remCount?' ('+bn(remCount)+')':'')],['notif','নোটিফিকেশন']];
  if(isSuperRole()) tabs.push(['fund','ফান্ড']);
  if(isAdminRole()) tabs.push(['mem','কমিটি']);
  if(isSuperAdmin()) tabs.push(['pay','পেমেন্ট নম্বর']);
  if(isSuperAdmin()) tabs.push(['hijri','হিজরি সমন্বয়']);
  tabs.push(['nothipotro','নথিপত্র']);
  if(isSuperRole()) tabs.push(['history','History']);
  if(isSuperRole()) tabs.push(['admins','Admin & Moderator']);
  var head='<div class="row" style="justify-content:space-between"><div><h2 style="margin:0">অ্যাডমিন প্যানেল</h2><div class="small muted">লগইন: '+esc(curAdmin.name)+' • '+esc(curAdmin.email)+' • '+roleLabel(curRole())+'</div></div><button class="btn sm danger" data-a="logout">লগআউট</button></div>'+
    '<div class="subtabs">'+tabs.map(function(x){return '<button class="chip" data-a="atab" data-v="'+x[0]+'" aria-pressed="'+(adminTab===x[0])+'">'+x[1]+'</button>';}).join('')+'</div>';
  if(isModerator()) head+='<div class="demo">তুমি Moderator হিসেবে লগইন করেছো। তুমি লোন আবেদনে যাচাই শুরু, কিস্তি এন্ট্রি, নোটিফিকেশন পাঠানো আর আলোকিত সমাজের সব কাজ করতে পারবে। ঋণ অনুমোদন বা বাতিল, কমিটি, Fund, History, পেমেন্ট নম্বর আর Admin / Moderator ম্যানেজ করতে পারবে না।</div>';
  var body='';
  if(adminTab==='apps')body=adminApps();
  else if(adminTab==='als')body=adminAls();
  else if(adminTab==='loans')body=adminLoans();
  else if(adminTab==='rem')body=adminRem();
  else if(adminTab==='fund')body=adminFund(T);
  else if(adminTab==='notif')body=adminNotif();
  else if(adminTab==='nothipotro')body=adminNothipotro();
  else if(adminTab==='pay')body=adminPay();
  else if(adminTab==='hijri')body=isSuperAdmin()?adminHijri():'';
  else if(adminTab==='admins')body=adminAdmins();
  else if(adminTab==='history')body=adminHistory();
  else body=adminMem();
  var foot=FB.cfg?'<div class="demo">লাইভ ডাটাবেস সংযুক্ত। এখানে যা করবেন সব সদস্যের ফোনে সঙ্গে সঙ্গে পৌঁছাবে।<br><span class="small">Firestore Rules: শুধু Admin-রা লিখতে পারবে, সবাই পড়তে পারবে। Rules নিচে History ট্যাবে দেওয়া আছে।</span></div>':'<div class="demo stack tight"><span>ডেমো ডেটা এই ব্রাউজারেই সংরক্ষিত থাকে। Firebase সংযুক্ত করলে সবার ফোনে যাবে। Super Admin email: '+esc(SUPER_ADMIN_EMAIL)+'</span>'+
    '<button class="btn sm '+(pending==='reset'?'danger':'')+'" data-a="reset" style="align-self:flex-start">'+(pending==='reset'?'নিশ্চিত করুন: সব ডেমো ডেটা ফিরিয়ে আনুন':'ডেমো ডেটা রিসেট')+'</button></div>';
  return head+body+foot;
}






function adminAdmins(){
  if(isModerator()) return '<p class="muted">Moderator-রা Team দেখতে পারবেন না। শুধু Admin / Super Admin Moderator ম্যানেজ করতে পারবেন।</p>';
  var out='';
  if(isSuperAdmin()){
    out+='<form data-form="adminAdd" class="card stack"><h3>নতুন Admin যোগ করুন (শুধু Super Admin)</h3><p class="small muted">ইমেইল দিয়ে যোগ করুন। নতুন Admin-কে বলুন "কমিটি লগইন → পাসওয়ার্ড সেট"-এ গিয়ে পাসওয়ার্ড বানাতে। Firebase থাকলে ইমেইলে লিংক যাবে।</p>'+
      '<div class="grid2"><div class="field"><label for="aa-name">নাম</label><input id="aa-name" autocomplete="off"></div><div class="field"><label for="aa-email">ইমেইল</label><input id="aa-email" type="email" autocomplete="off"></div></div>'+
      '<button class="btn primary" type="submit" style="align-self:flex-start">Admin যোগ করুন</button></form>';
    var adminList=(S.admins||[]).filter(function(a){return normRole(a.role)!=='moderator';});
    out+='<h3>সব Admin</h3><div class="stack tight">'+adminList.map(function(a){
      var canDel = a.email!==SUPER_ADMIN_EMAIL && a.email!==curAdmin.email;
      return '<div class="card"><div class="row" style="justify-content:space-between"><div class="grow"><b>'+esc(a.name)+'</b><div class="small muted">'+esc(a.email)+' • '+roleLabel(normRole(a.role))+' • '+(a.status==='pending'?'পাসওয়ার্ড সেট হয়নি':'Active')+'</div></div>'+(canDel?'<button class="btn sm '+(pending==='admin'+a.id?'danger':'')+'" data-a="adminDel" data-id="'+a.id+'">'+(pending==='admin'+a.id?'নিশ্চিত করুন':'সরান')+'</button>':'<span class="small muted">সরানো যাবে না</span>')+'</div></div>';
    }).join('')+'</div>';
  }
  out+='<form data-form="moderatorAdd" class="card stack"><h3>নতুন Moderator যোগ করুন ('+(isSuperAdmin()?'Super Admin / Admin':'Admin')+')</h3><p class="small muted">Moderator-রা আবেদন যাচাই, কিস্তি এন্ট্রি ও নোটিফিকেশন পাঠাতে পারবেন। কিন্তু কাউকে যোগ/বাতিল, অনুমোদন, History ও ফান্ড এডিট করতে পারবেন না। ইমেইল দিয়ে যোগ করুন, নতুন Moderator-কে বলুন "কমিটি লগইন → পাসওয়ার্ড সেট"-এ গিয়ে পাসওয়ার্ড বানাতে।</p>'+
    '<div class="grid2"><div class="field"><label for="mo-name">নাম</label><input id="mo-name" autocomplete="off"></div><div class="field"><label for="mo-email">ইমেইল</label><input id="mo-email" type="email" autocomplete="off"></div></div>'+
    '<button class="btn primary" type="submit" style="align-self:flex-start">Moderator যোগ করুন</button></form>';
  var modList=(S.admins||[]).filter(function(a){return normRole(a.role)==='moderator';});
  var modHtml = modList.length ? '<div class="stack tight">'+modList.map(function(a){
    return '<div class="card"><div class="row" style="justify-content:space-between"><div class="grow"><b>'+esc(a.name)+'</b><div class="small muted">'+esc(a.email)+' • Moderator • '+(a.status==='pending'?'পাসওয়ার্ড সেট হয়নি':'Active')+'</div></div><button class="btn sm '+(pending==='admin'+a.id?'danger':'')+'" data-a="adminDel" data-id="'+a.id+'">'+(pending==='admin'+a.id?'নিশ্চিত করুন':'সরান')+'</button></div></div>';
  }).join('')+'</div>' : '<p class="muted">এখনো কোনো Moderator নেই।</p>';
  out+='<h3>সব Moderator ('+bn(modList.length)+')</h3>'+modHtml;
  out+='<p class="small muted">নিয়ম: Super Admin সব পারবেন। Admin, Moderator-এর সব কাজ করতে পারবেন এবং Moderator ম্যানেজ করতে পারবেন, কিন্তু Admin ম্যানেজ করতে পারবেন না। Moderator কাউকে যোগ/বাতিল করতে পারবেন না, History দেখতে পারবেন না, অনুমোদন করতে পারবেন না। কাউকে বাদ দিলে তাঁর লগইন সঙ্গে সঙ্গে বন্ধ হয়ে যাবে।</p>';
  return out;
}



function adminHistory(){
  if(!canViewHistory()) return '<p class="muted">History শুধু Admin / Super Admin দেখতে পারবেন। Moderator-রা History দেখতে পারবেন না।</p>';
  var list=(S.history||[]).map(function(h){
    return '<div class="card"><div class="row" style="justify-content:space-between;align-items:flex-start"><div class="grow"><b>'+esc(h.action)+' — '+esc(h.target||'')+'</b><div class="small muted">'+esc(h.by||'')+' ('+esc(h.byEmail||'')+') • '+fmtTimeFull(h.at)+'</div>'+(h.detail?'<p class="small" style="margin-top:4px">'+esc(h.detail)+'</p>':'')+'</div></div></div>';
  }).join('');
  var rules='<section class="card stack"><h3>Firestore Rules (Firebase Console-এ বসাতে হবে)</h3><p class="small muted">Firebase Console → Firestore → Rules-এ নিচের কোডটা পেস্ট করুন। এতে Super Admin, Admin ও Moderator-এর অনুমতি আলাদা করা আছে।</p><pre style="white-space:pre-wrap;font-size:.8rem;background:var(--surface2);padding:10px;border-radius:8px">'+"rules_version = '2';\n\nservice cloud.firestore {\n  match /databases/{database}/documents {\n\n    // ---------- সাহায্যকারী ফাংশন ----------\n\n    function signedIn() {\n      return request.auth != null;\n    }\n\n    // Super Admin-এর নির্দিষ্ট ইমেইল\n    function isSuperEmail() {\n      return signedIn()\n        &amp;&amp; request.auth.token.email == 'rakibulislam727646@gmail.com';\n    }\n\n    // কমিটির সদস্য (Moderator / Admin / Super Admin)\n    function isStaff() {\n      return signedIn()\n        &amp;&amp; (\n          isSuperEmail()\n          || exists(/databases/$(database)/documents/admins/$(request.auth.uid))\n        );\n    }\n\n    function roleOf(uid) {\n      return get(\n        /databases/$(database)/documents/admins/$(uid)\n      ).data.get('role', 'admin').lower();\n    }\n\n    // Super Admin\n    function isSuper() {\n      return isSuperEmail()\n        || (\n          signedIn()\n          &amp;&amp; exists(/databases/$(database)/documents/admins/$(request.auth.uid))\n          &amp;&amp; roleOf(request.auth.uid) == 'super'\n        );\n    }\n\n    // Admin + Super Admin (Moderator বাদে)\n    function isFullAdmin() {\n      return isSuperEmail()\n        || (\n          isStaff()\n          &amp;&amp; roleOf(request.auth.uid) != 'moderator'\n        );\n    }\n\n\n    // ---------- সবাই পড়তে পারবে ----------\n\n    match /committee/{id} {\n      allow read: if true;\n      allow write: if isFullAdmin();\n    }\n\n    // হোম পেজের উপকারভোগী তালিকা (অ্যাপ নিজে লেখে, তাই Moderator-ও পারবে)\n    match /beneficiaries/{id} {\n      allow read: if true;\n      allow write: if isStaff();\n    }\n\n    // নোটিফিকেশন: পাঠাতে পারবে সবাই কমিটি, মুছতে শুধু Admin / Super Admin\n    match /notifications/{id} {\n      allow read: if true;\n      allow create, update: if isStaff();\n      allow delete: if isFullAdmin();\n    }\n\n    // নথিপত্র: সবাই পড়তে পারবে, লিখতে পারবে কমিটি\n    match /nothipotro/{id} {\n      allow read: if true;\n      allow write: if isStaff();\n    }\n\n\n    // ---------- Payment Settings ----------\n    // দানের পেজে সবাই নম্বর দেখবে, বদলাতে পারবে শুধু Super Admin\n\n    match /settings/{doc} {\n      allow read: if true;\n      allow write: if isSuper();\n    }\n\n\n    // ---------- লোন আবেদন ----------\n\n    match /apps/{id} {\n\n      // সদস্য শুধু নিজের আবেদন দেখবে, কমিটি সব দেখবে\n      allow read: if isStaff()\n        || (\n          signedIn()\n          &amp;&amp; resource.data.uid == request.auth.uid\n        );\n\n      // সদস্য শুধু নিজের নামে \"submitted\" আবেদন তৈরি করতে পারবে\n      allow create: if signedIn()\n        &amp;&amp; request.resource.data.uid == request.auth.uid\n        &amp;&amp; request.resource.data.status == 'submitted';\n\n      // Admin / Super Admin সব করতে পারবে।\n      // Moderator শুধু \"যাচাই শুরু\" (submitted &lt;-&gt; under_review) এবং মন্তব্য লিখতে পারবে,\n      // অনুমোদন / বাতিল পারবে না।\n      allow update: if isFullAdmin()\n        || (\n          isStaff()\n          &amp;&amp; resource.data.status in ['submitted', 'under_review']\n          &amp;&amp; request.resource.data.status in ['submitted', 'under_review']\n          &amp;&amp; request.resource.data.diff(resource.data).affectedKeys()\n            .hasOnly(['status', 'note'])\n        );\n\n      allow delete: if isFullAdmin();\n    }\n\n\n    // ---------- লোন ----------\n\n    match /loans/{id} {\n\n      // সদস্য শুধু নিজের লোন দেখবে, কমিটি সব দেখবে\n      allow read: if isStaff()\n        || (\n          signedIn()\n          &amp;&amp; resource.data.uid == request.auth.uid\n        );\n\n      allow create: if isFullAdmin();\n\n      // Admin / Super Admin সব বদলাতে পারবে।\n      // Moderator শুধু কিস্তির তালিকা (ins) বদলাতে পারবে (কিস্তি এন্ট্রির জন্য),\n      // কিস্তির সংখ্যা বাড়ানো-কমানো, টাকা, মালিক ইত্যাদি বদলাতে পারবে না।\n      allow update: if isFullAdmin()\n        || (\n          isStaff()\n          &amp;&amp; request.resource.data.diff(resource.data).affectedKeys()\n            .hasOnly(['ins'])\n          &amp;&amp; request.resource.data.ins.size() == resource.data.ins.size()\n        );\n\n      allow delete: if isFullAdmin();\n    }\n\n\n    // ---------- আলোকিত সমাজ প্রতিযোগিতার আবেদন ----------\n\n    match /alsApps/{id} {\n\n      // আবেদনকারী আবেদন নম্বর + মোবাইল (ডকুমেন্ট আইডি) জানলে নিজের আবেদন দেখতে পারবে\n      allow get: if true;\n\n      // পুরো তালিকা দেখতে পারবে কমিটি (Moderator সহ)\n      allow list: if isStaff();\n\n      // যে কেউ নতুন আবেদন জমা দিতে পারবে (অবস্থা \"submitted\", সিদ্ধান্তের ঘর ফাঁকা)\n      allow create: if request.resource.data.id == id\n        &amp;&amp; request.resource.data.status == 'submitted'\n        &amp;&amp; request.resource.data.reason == ''\n        &amp;&amp; request.resource.data.name is string\n        &amp;&amp; request.resource.data.name.size() &gt; 0\n        &amp;&amp; request.resource.data.name.size() &lt; 150\n        &amp;&amp; request.resource.data.mobile is string\n        &amp;&amp; request.resource.data.mobile.size() &lt; 25\n        &amp;&amp; request.resource.data.keys().size() &lt; 30\n        &amp;&amp; !('decidedBy' in request.resource.data);\n\n      // Moderator / Admin / Super Admin অবস্থা বদলাতে পারবে, শুধু এই ঘরগুলো\n      allow update: if isStaff()\n        &amp;&amp; request.resource.data.status in ['submitted', 'under_review', 'approved', 'rejected']\n        &amp;&amp; request.resource.data.diff(resource.data).affectedKeys()\n          .hasOnly(['status', 'reason', 'decidedBy', 'decidedByEmail', 'decidedRole', 'decidedAt']);\n\n      // মুছতে পারবে সব কমিটি সদস্য (Moderator সহ)\n      allow delete: if isStaff();\n    }\n\n    // আলোকিত সমাজের আবেদন নম্বর গণনা\n    match /meta/alsCounter {\n      allow get: if true;\n      allow create: if request.resource.data.n == 1;\n      allow update: if request.resource.data.n == resource.data.n + 1;\n    }\n\n\n    // ---------- ফান্ড (অনুদান): শুধু Super Admin ----------\n\n    match /donations/{id} {\n      allow read, write: if isSuper();\n    }\n\n\n    // ---------- History ----------\n    // নতুন লাইন লিখতে পারবে সব কমিটি (নিজের কাজের হিসাবের জন্য),\n    // পড়া, বদলানো, মোছা শুধু Super Admin।\n\n    match /history/{id} {\n      allow create: if isStaff();\n      allow read, update, delete: if isSuper();\n    }\n\n\n    // ---------- Admin / Moderator ম্যানেজমেন্ট: শুধু Super Admin ----------\n\n    match /admins/{uid} {\n\n      // প্রত্যেকে শুধু নিজের document পড়তে পারবে (লগইনে role জানার জন্য)\n      allow get: if signedIn()\n        &amp;&amp; (\n          request.auth.uid == uid\n          || isSuper()\n        );\n\n      allow list: if isSuper();\n\n      allow create, update, delete: if isSuper();\n    }\n\n\n    // ---------- Push Notification Tokens ----------\n\n    match /fcmTokens/{token} {\n\n      // Token client-side code নিজে পড়বে না; Cloud Function/Admin SDK Rules bypass করে।\n      allow read: if false;\n\n      // Document ID এবং token field একই হতে হবে।\n      allow create, update: if signedIn()\n        &amp;&amp; request.resource.data.keys()\n          .hasOnly([\n            'token',\n            'createdAt',\n            'updatedAt',\n            'platform',\n            'ua'\n          ])\n        &amp;&amp; request.resource.data.token is string\n        &amp;&amp; request.resource.data.token.size() > 0\n        &amp;&amp; request.resource.data.token == token;\n    }\n\n\n    // ---------- আবেদন নম্বর গণনা ----------\n\n    match /meta/counter {\n\n      allow read: if signedIn();\n\n      allow create: if signedIn()\n        &amp;&amp; request.resource.data.apps == 1;\n\n      allow update: if isStaff()\n        || (\n          signedIn()\n          &amp;&amp; request.resource.data.apps == resource.data.apps + 1\n        );\n    }\n\n\n    // ---------- বাকি সব বন্ধ ----------\n  }\n}"+'</pre><p class="small muted">ডেমো মোডে Rules লাগবে না, কারণ ডেটা এই ফোনেই থাকে।</p></section>';
  if(!list) list='<p class="muted">এখনো কোনো History নেই।</p>';
  return '<h3>History — কে কী করলো</h3><p class="small muted">প্রতিটি কাজ এখানে লেখা থাকবে — কে, কখন, কী করলো।</p><div class="stack tight">'+list+'</div>'+rules;
}


function addrTxt(o,fb){if(!o)return fb||'';return [o.v&&'গ্রাম: '+o.v,o.p&&'ডাকঘর: '+o.p,o.u&&'উপজেলা: '+o.u,o.d&&'জেলা: '+o.d].filter(Boolean).join(', ');}
function appDetails(a){
  var nid='••••'+bn(esc(String(a.nid).slice(-4)));
  var isSch=a.type==='শিক্ষা বৃত্তি';
  if(isSch){
    return '<dl class="kv"><dt>আবেদন নং</dt><dd>'+esc(a.no)+'</dd><dt>পিতা/স্বামী</dt><dd>'+esc(a.father)+'</dd><dt>মাতা</dt><dd>'+esc(a.mother)+'</dd><dt>জন্মতারিখ</dt><dd>'+fmtDate(a.dob)+'</dd><dt>এনআইডি/জন্মনিবন্ধন</dt><dd>'+nid+'</dd>'+
    '<dt>অভিভাবকের পেশা</dt><dd>'+esc(a.occupation)+'</dd><dt>মোবাইল</dt><dd>'+bn(esc(a.phone))+'</dd><dt>পরিবারের মাসিক আয়</dt><dd>'+money(Number(a.income)||0)+'</dd>'+
    '<dt>বর্তমান ঠিকানা</dt><dd>'+esc(addrTxt(a.present,a.address))+'</dd><dt>স্থায়ী ঠিকানা</dt><dd>'+esc(addrTxt(a.perm,a.address))+'</dd>'+
    '<dt>বৃত্তির পরিমাণ</dt><dd>'+money(a.amount)+' (এককালীন দান)</dd><dt>সেবার ধরন</dt><dd>'+esc(a.type||'')+'</dd><dt>শিক্ষা প্রতিষ্ঠান</dt><dd>'+esc(a.sSchool||'')+'</dd><dt>শ্রেণি</dt><dd>'+esc(a.sClass||'')+(a.sRoll?' • রোল: '+esc(a.sRoll):'')+'</dd><dt>গত পরীক্ষার ফলাফল</dt><dd>'+esc(a.sResult||'')+'</dd><dt>কী কাজে</dt><dd>'+esc(a.sNeed||a.purpose||'')+'</dd>'+(a.usage?'<dt>কেন দরকার</dt><dd>'+esc(a.usage)+'</dd>':'')+
    '<dt>পূর্বে বৃত্তি পেয়েছেন?</dt><dd>'+esc(a.prev||'')+'</dd><dt>জামানতদার / ব্যাংক চেক</dt><dd>লাগবে না - এটা দান</dd>'+(a.sig?'<dt>স্বাক্ষর</dt><dd><img src="'+a.sig+'" alt="স্বাক্ষর" style="max-width:200px;height:auto;background:#fff;border:1px solid var(--line);border-radius:8px"> <div class="small muted">'+fmtDate(a.signedOn)+'</div></dd>':'')+'</dl>';
  }
  var method=a.method==='অন্যান্য'&&a.methodOther?'অন্যান্য: '+a.methodOther:(a.method||'');
  return '<dl class="kv"><dt>আবেদন নং</dt><dd>'+esc(a.no)+'</dd><dt>পিতা/স্বামী</dt><dd>'+esc(a.father)+'</dd><dt>মাতা</dt><dd>'+esc(a.mother)+'</dd><dt>জন্মতারিখ</dt><dd>'+fmtDate(a.dob)+'</dd><dt>এনআইডি/জন্মনিবন্ধন</dt><dd>'+nid+'</dd>'+
    '<dt>পেশা</dt><dd>'+esc(a.occupation)+'</dd><dt>মোবাইল</dt><dd>'+bn(esc(a.phone))+'</dd><dt>মাসিক আয়</dt><dd>'+money(Number(a.income)||0)+'</dd>'+
    '<dt>বর্তমান ঠিকানা</dt><dd>'+esc(addrTxt(a.present,a.address))+'</dd><dt>স্থায়ী ঠিকানা</dt><dd>'+esc(addrTxt(a.perm,a.address))+'</dd>'+
    '<dt>অর্থের পরিমাণ</dt><dd>'+money(a.amount)+'</dd><dt>ঋণের ধরন</dt><dd>'+esc(a.type||'')+'</dd><dt>উদ্দেশ্য</dt><dd>'+esc(a.purpose)+'</dd>'+(a.usage?'<dt>ব্যবহারের বিস্তারিত</dt><dd>'+esc(a.usage)+'</dd>':'')+
    '<dt>পরিশোধের সময়</dt><dd>'+bn(a.months)+' মাস'+(a.months?' (মাসে প্রায় '+money(Math.ceil(a.amount/a.months))+')':'')+'</dd><dt>পরিশোধের পদ্ধতি</dt><dd>'+esc(method)+'</dd>'+
    '<dt>আগে ঋণ নিয়েছেন?</dt><dd>'+esc(a.prev||'')+'</dd>'+(a.gname?'<dt>জামানতদার</dt><dd>'+esc(a.gname)+' ('+esc(a.grel||'')+') · '+bn(esc(a.gphone||''))+' · NID ••••'+bn(esc(String(a.gnid||'').slice(-4)))+'</dd>':'')+'<dt>ব্যাংক চেক</dt><dd>'+esc(a.cheque||'হ্যাঁ')+' - সিকিউরিটি হিসেবে জমা দিতে হবে</dd>'+(a.sig?'<dt>স্বাক্ষর</dt><dd><img src="'+a.sig+'" alt="স্বাক্ষর" style="max-width:200px;height:auto;background:#fff;border:1px solid var(--line);border-radius:8px"> <div class="small muted">'+fmtDate(a.signedOn)+'</div></dd>':'')+'</dl>';
}
function propBox(a){
  if(a.type==='শিক্ষা বৃত্তি')return '';
  var t0=todayStr();
  if(a.status==='submitted'||a.status==='under_review'){
    var pAmt=a.proposal?a.proposal.amount:a.amount;
    var pMon=a.proposal?a.proposal.months:a.months;
    var pFirst=a.proposal&&a.proposal.firstDate?a.proposal.firstDate:addMonths(t0,1);
    var per=pMon>0?Math.ceil(pAmt/pMon):0;
    var origPer=a.months>0?Math.ceil(a.amount/a.months):0;
    var propInfo=a.proposal?'<p class="small" style="margin:0"><b>সেভ করা প্রস্তাব:</b> '+money(a.proposal.amount)+' • '+bn(a.proposal.months)+' কিস্তি • ১ম কিস্তি '+fmtDate(a.proposal.firstDate)+' • '+esc(a.proposal.by||'')+'</p>':'<p class="small muted" style="margin:0">এখনো কোনো প্রস্তাব সেভ হয়নি — নিচে বদলায়ে সেভ করলে ওইটাই প্রস্তাব হবে।</p>';
    return '<div class="card" style="background:var(--surface2);border-color:transparent"><b>যাচাইয়ে শর্ত বদলান</b>'+
      '<p class="small muted" style="margin:6px 0 0">আবেদনকারী চাইছে: <b>'+money(a.amount)+'</b> • '+bn(a.months)+' কিস্তি • মাসে প্রায় '+money(origPer)+'। নিচে বদলাইলে অ্যাপ্রুভের সময় ওইটাই ফাইনাল হবে।</p>'+
      '<div class="grid2" style="margin-top:10px"><div class="field"><label for="prop-amt-'+a.id+'">চূড়ান্ত টাকা</label><input id="prop-amt-'+a.id+'" inputmode="numeric" autocomplete="off" value="'+esc(String(pAmt))+'"></div>'+
      '<div class="field"><label for="prop-months-'+a.id+'">কিস্তি সংখ্যা (১-৩৬)</label><input id="prop-months-'+a.id+'" inputmode="numeric" autocomplete="off" value="'+esc(String(pMon))+'"></div></div>'+
      '<div class="field"><label for="prop-first-'+a.id+'">প্রথম কিস্তির তারিখ — কত তারিখ থেকে কিস্তি দিতে হবে</label><input id="prop-first-'+a.id+'" type="date" value="'+esc(pFirst)+'"></div>'+
      '<div class="small" style="margin-top:6px">প্রতি কিস্তি হবে: <b id="prop-prev-'+a.id+'">'+money(per)+'</b> • ১ম কিস্তি: <span id="prop-prev-first-'+a.id+'">'+fmtDate(pFirst)+'</span></div>'+
      propInfo+
      '<div class="actions" style="margin-top:10px"><button class="btn sm primary" data-a="saveProposal" data-id="'+a.id+'">প্রস্তাব সেভ করুন</button>'+(a.proposal?'<button class="btn sm" data-a="clearProposal" data-id="'+a.id+'">আবেদনকারীরটা ফিরিয়ে আনুন</button>':'')+'</div>'+
      '<p class="small muted" style="margin:6px 0 0">Moderator শুধু প্রস্তাব সেভ করতে পারবে। ফাইনাল অ্যাপ্রুভ করবে Admin / Super Admin। অ্যাপ্রুভে ক্লিক করলে এই শর্ত দিয়েই কিস্তির তালিকা তৈরি হবে।</p></div>';
  }
  if(a.status==='approved'&&a.proposal){
    return '<div class="card" style="background:var(--surface2);border-color:transparent"><b>ফাইনাল অনুমোদিত শর্ত</b><p class="small" style="margin:6px 0 0">আবেদনকারী চাইছিলো: '+money(a.amount)+' • '+bn(a.months)+' কিস্তি<br>ফাইনাল: <b>'+money(a.proposal.amount)+' • '+bn(a.proposal.months)+' কিস্তি • ১ম কিস্তি '+fmtDate(a.proposal.firstDate)+'</b><br><span class="muted">প্রস্তাব দিয়েছিলো: '+esc(a.proposal.by||'')+'</span></p></div>';
  }
  return '';
}

function adminApps(){
  if(!S.apps.length)return '<p class="muted">এখনো কোনো আবেদন নেই।</p>';
  return '<div class="stack tight">'+S.apps.map(function(a){
    var act='';
    if(a.status==='submitted'){
      if(isModerator()) act='<button class="btn sm primary" data-a="review" data-id="'+a.id+'">যাচাই শুরু</button><span class="small muted">অনুমোদন শুধু Admin করতে পারবেন</span>';
      else act='<button class="btn sm primary" data-a="review" data-id="'+a.id+'">যাচাই শুরু</button><button class="btn sm danger" data-a="reject" data-id="'+a.id+'">বাতিল</button>';
    } else if(a.status==='under_review'){
      if(isModerator()) act='<span class="small muted">Admin-এর অনুমোদনের জন্য অপেক্ষা করা হচ্ছে। Moderator অনুমোদন করতে পারবেন না।</span>';
      else act='<button class="btn sm primary" data-a="approve" data-id="'+a.id+'">অনুমোদন</button><button class="btn sm danger" data-a="reject" data-id="'+a.id+'">বাতিল</button>';
    }
    var note=(a.status==='submitted'||a.status==='under_review')?'<div class="field"><label for="note-'+a.id+'">মন্তব্য</label><textarea id="note-'+a.id+'" rows="2">'+esc(a.note||'')+'</textarea></div>':(a.note?'<p class="small"><b>মন্তব্য:</b> '+esc(a.note)+'</p>':'');
    return '<details class="card"><summary><span><b>'+esc(a.name)+'</b><br><span class="small muted">'+money(a.amount)+' · '+fmtDate(a.createdAt)+'</span></span>'+pill(a.status)+'</summary><div class="stack">'+appDetails(a)+propBox(a)+copyBtns(a)+note+(act?'<div class="actions">'+act+'</div>':'')+'</div></details>';
  }).join('')+'</div>';
}


var loanOpen='',loanQ='',loanF='all';
function loanInfo(l,t){
  var paid=l.ins.filter(function(i){return i.paidOn;}).length,nx=nextUnpaid(l);
  var od=l.ins.filter(function(i){return !i.paidOn&&i.due<t;}).length;
  var st=!nx?'done':od?'overdue':nx.due===t?'due':'ok';
  return {paid:paid,nx:nx,od:od,st:st};
}
function loanDetail(l,t,inf){
  var nx=inf.nx,od=inf.od,paid=inf.paid;
  var last=l.ins.slice().reverse().find(function(i){return i.paidOn;});
  var sel='<select id="m-'+l.id+'" aria-label="পরিশোধের মাধ্যম">'+Object.keys(METHODS).map(function(k){return '<option value="'+k+'">'+METHODS[k]+'</option>';}).join('')+'</select>';
  var pay=nx?'<div class="card" style="background:var(--surface2);border-color:transparent"><div class="row" style="justify-content:space-between"><span>পরের কিস্তি: <b>'+fmtDate(nx.due)+'</b></span><span class="amt">'+money(nx.amt)+'</span></div>'+
    (od?'<span class="pill red" style="margin-top:6px">'+bn(od)+'টি কিস্তি বকেয়া</span>':'')+
    '<div class="field" style="margin-top:10px"><label for="txn-'+l.id+'">Transaction ID / রেফারেন্স <span class="opt">(ঐচ্ছিক, বিকাশ / নগদ / ব্যাংক হলে দিন)</span></label><input id="txn-'+l.id+'" placeholder="যেমন: 9XK7..." autocomplete="off"></div>'+
    '<div class="grid2" style="margin-top:10px">'+sel+'<button class="btn primary" data-a="payin" data-id="'+l.id+'">আদায় এন্ট্রি</button></div></div>':'<span class="pill green" style="align-self:flex-start">লোন পরিশোধ সম্পন্ন</span>';
  var rows=l.ins.map(function(i,k){
    var st=i.paidOn?'<span class="pill green">'+fmtDate(i.paidOn)+' · '+METHODS[i.method]+(i.txn?' · Trx: '+esc(i.txn):'')+'</span>':(i.due<t?'<span class="pill red">বকেয়া</span>':'<span class="pill gray">বাকি</span>');
    var rc=i.paidOn?'<button class="btn sm" data-a="receipt" data-id="'+l.id+'" data-idx="'+k+'">PDF রসিদ</button>':'-';
    return '<tr><td>'+bn(k+1)+'</td><td>'+fmtDate(i.due)+'</td><td class="r">'+money(i.amt)+'</td><td>'+st+'</td><td>'+rc+'</td></tr>';
  }).join('');
  return '<div class="stack">'+
    '<div class="small muted">'+money(l.amount)+' · '+bn(l.n)+' কিস্তি · ঋণ প্রদান '+fmtDate(l.disbursed)+' · মোবাইল '+bn(esc(l.phone))+'</div>'+
    '<div class="bar" aria-hidden="true"><i style="width:'+Math.round(paid/l.n*100)+'%"></i></div>'+pay+
    '<label class="row" style="cursor:pointer"><input type="checkbox" data-a="consent" data-id="'+l.id+'" style="width:22px;min-height:22px"'+(l.consent?' checked':'')+'><span class="small">তালিকায় নাম প্রকাশে সম্মতি পাওয়া গেছে</span></label>'+
    (last?'<a class="btn sm" target="_blank" rel="noopener" href="'+waLink(l.phone,remMsg('thanks',l,last))+'">ধন্যবাদ বার্তা পাঠান</a>':'')+
    '<b class="small">কিস্তির সময়সূচি</b><div class="tbl"><table><thead><tr><th>#</th><th>তারিখ</th><th class="r">পরিমাণ</th><th>অবস্থা</th><th>রসিদ</th></tr></thead><tbody>'+rows+'</tbody></table></div></div>';
}

function adminLoans(){
  if(!S.loans.length)return '<p class="muted">কোনো চলমান লোন নেই।</p>';
  var t=todayStr();
  var ORDER={overdue:0,due:1,ok:2,done:3};
  var list=S.loans.map(function(l){return {l:l,inf:loanInfo(l,t)};});
  var cnt={all:list.length,overdue:0,due:0,done:0};
  list.forEach(function(x){if(cnt[x.inf.st]!=null)cnt[x.inf.st]++;});
  var q=loanQ.trim().toLowerCase(),qd=toEn(loanQ).replace(/\D/g,'');
  list=list.filter(function(x){
    if(loanF!=='all'&&x.inf.st!==loanF)return false;
    if(!q)return true;
    return String(x.l.name).toLowerCase().indexOf(q)>=0||(qd&&toEn(x.l.phone).indexOf(qd)>=0)||String(x.l.appNo||'').toLowerCase().indexOf(q)>=0;
  }).sort(function(a,b){
    if(ORDER[a.inf.st]!==ORDER[b.inf.st])return ORDER[a.inf.st]-ORDER[b.inf.st];
    var da=a.inf.nx?a.inf.nx.due:'9999',db=b.inf.nx?b.inf.nx.due:'9999';return da<db?-1:da>db?1:0;
  });
  var LBL={overdue:['বকেয়া','red'],due:['আজ','gold'],ok:['ঠিক আছে','gray'],done:['শোধ শেষ','green']};
  var chips=[['all','সব'],['overdue','বকেয়া'],['due','আজ'],['done','শোধ শেষ']].map(function(c){
    return '<button type="button" class="btn sm'+(loanF===c[0]?' primary':'')+'" data-a="loanf" data-v="'+c[0]+'">'+c[1]+' ('+bn(cnt[c[0]])+')</button>';
  }).join('');
  var rows=list.map(function(x){
    var l=x.l,inf=x.inf,open=loanOpen===l.id,lb=LBL[inf.st];
    var tr='<div class="lrow'+(open?' open':'')+'" data-a="loanopen" data-id="'+l.id+'" tabindex="0" role="button" aria-expanded="'+open+'"><div><b>'+esc(l.name)+'</b><div class="small muted">'+money(l.amount)+'</div></div><div>'+bn(inf.paid)+'/'+bn(l.n)+'</div><div>'+(inf.nx?fmtDate(inf.nx.due)+'<div class="small muted">'+money(inf.nx.amt)+'</div>':'-')+'</div><div><span class="pill '+lb[1]+'">'+lb[0]+(inf.od?' '+bn(inf.od):'')+'</span></div></div>';
    if(open)tr+='<div class="ldetail">'+loanDetail(l,t,inf)+'</div>';
    return tr;
  }).join('');
  return '<div class="stack tight"><div class="field"><label for="loan-q">খুঁজুন</label><input id="loan-q" type="search" placeholder="নাম, মোবাইল বা আবেদন নম্বর" autocomplete="off" value="'+esc(loanQ)+'"></div>'+
    '<div class="row" style="flex-wrap:wrap;gap:6px">'+chips+'</div>'+
    (list.length?'<div class="ltable"><div class="lhead"><div>নাম</div><div>কিস্তি</div><div>পরের কিস্তি</div><div>অবস্থা</div></div>'+rows+'</div><p class="small muted">কাজ করতে চাইলে সারিতে চাপ দিন।</p>':'<p class="muted">কিছু পাওয়া যায়নি।</p>')+'</div>';
}


function adminRem(){
  var items=S.loans.filter(function(l){return remState(l);}).map(function(l){return {l:l,s:remState(l),i:nextUnpaid(l)};});
  var order={overdue:0,due:1,before:2};items.sort(function(a,b){return order[a.s]-order[b.s];});
  var info='<div class="demo">পুরো স্বয়ংক্রিয় বার্তার জন্য সার্ভার ও WhatsApp Business API লাগবে। এই ডেমোতে বার্তা তৈরি হয়ে যায়। "হোয়াটসঅ্যাপে পাঠান" চাপলে বার্তাসহ চ্যাট খোলে, আপনি পাঠিয়ে দেন।</div>';
  if(!items.length)return info+'<p class="muted">আজ কারও রিমাইন্ডার পাঠানোর নেই।</p>';
  return info+'<div class="stack tight">'+items.map(function(x){
    var lab=REM_LABEL[x.s];
    return '<div class="card stack"><div class="row" style="justify-content:space-between"><b>'+esc(x.l.name)+'</b><span class="pill '+lab[1]+'">'+lab[0]+'</span></div>'+
      '<div class="msgbox">'+esc(remMsg(x.s,x.l,x.i))+'</div><a class="btn primary" target="_blank" rel="noopener" href="'+waLink(x.l.phone,remMsg(x.s,x.l,x.i))+'">হোয়াটসঅ্যাপে পাঠান</a></div>';
  }).join('')+'</div>';
}


function adminPay(){
  if(!isSuperAdmin())return '<div class="demo">পেমেন্ট নম্বর শুধু Super Admin বদলাতে পারবেন।</div>';
  function fld(id,label,val,ph,num){return '<div class="field"><label for="pay-'+id+'">'+label+'</label><input id="pay-'+id+'" autocomplete="off"'+(num?' inputmode="numeric"':'')+' placeholder="'+ph+'" value="'+esc(val)+'"></div>';}
  return '<form data-form="pay" class="card stack"><h3>পেমেন্ট নম্বর</h3><p class="small muted">এই নম্বরগুলো ডোনেশন পাতায় সবাই দেখবে। কোনো ঘর ফাঁকা রেখে সেভ করলে ওই পেমেন্ট মাধ্যম লুকিয়ে যাবে। শুধু Super Admin বদলাতে পারবেন, আর প্রতিটি পরিবর্তন History-তে লেখা থাকবে।</p>'
    +'<div class="grid2">'+fld('bkash','bKash নম্বর',DONATE.bkash,'01XXXXXXXXX',1)+fld('nagad','Nagad নম্বর',DONATE.nagad,'01XXXXXXXXX',1)+fld('rocket','Rocket নম্বর',DONATE.rocket,'01XXXXXXXXXX',1)+'</div>'
    +'<h4 style="margin:6px 0 0">ব্যাংক অ্যাকাউন্ট</h4><div class="grid2">'+fld('bankName','অ্যাকাউন্টের নাম',DONATE.bankName,'',0)+fld('bankAcc','অ্যাকাউন্ট নম্বর',DONATE.bankAcc,'',1)+fld('bank','ব্যাংকের নাম',DONATE.bank,'',0)+fld('branch','শাখা',DONATE.branch,'',0)+'</div>'
    +'<button class="btn primary" type="submit" style="align-self:flex-start">সেভ করুন</button></form>';
}
function adminHijri(){
  var o=window.AHF_HOFF||0,opts='';
  [-2,-1,0,1,2].forEach(function(n){opts+='<option value="'+n+'"'+(n===o?' selected':'')+'>'+(n>0?'+'+n:n)+' দিন'+(n===0?' (সৌদি হিসাব)':'')+'</option>';});
  var pv=(window.AHF_HIJRI_TODAY?window.AHF_HIJRI_TODAY():'');
  return '<form data-form="hijri" class="card stack"><h3>হিজরি সমন্বয়</h3><p class="small muted">হিজরি তারিখ ও রমজানের হিসাব সৌদির উম্মুল কুরা ক্যালেন্ডার থেকে আসে। বাংলাদেশে চাঁদ দেখা আলাদা হলে এখান থেকে ১–২ দিন কমাতে/বাড়াতে পারেন। সবার ফোনে এটি প্রযোজ্য হবে।</p>'
    +'<div class="field"><label for="hj-off">সমন্বয়</label><select id="hj-off">'+opts+'</select></div>'
    +(pv?'<p class="small">আজকের হিজরি তারিখ (বর্তমান সমন্বয়ে): <b>'+esc(pv)+'</b></p>':'')
    +'<button class="btn primary" type="submit" style="align-self:flex-start">সেভ করুন</button></form>';
}


function adminFund(T){
  if(!isSuperRole()) return '<div class="demo">ফান্ড শুধু Super Admin দেখতে ও পরিচালনা করতে পারবেন।</div>';
  var s='<dl class="stats"><div class="stat"><dt>মোট অনুদান</dt><dd>'+money(T.don)+'</dd></div><div class="stat"><dt>বিতরণকৃত</dt><dd>'+money(T.disbursed)+'</dd></div>'+
    '<div class="stat"><dt>ফেরত এসেছে</dt><dd>'+money(T.repaid)+'</dd></div><div class="stat"><dt>বর্তমান জমা</dt><dd>'+money(T.balance)+'</dd></div></dl>';
  if(isModerator()){
    var listView='<div class="card"><h3 style="margin-bottom:8px">অনুদানের তালিকা (শুধু দেখা যাবে)</h3><div class="tbl"><table><tbody>'+S.donations.map(function(d){
      return '<tr><td>'+fmtDate(d.on)+'</td><td>'+esc(d.note||'অনুদান')+'</td><td class="r">'+money(d.amt)+'</td></tr>';
    }).join('')+'</tbody></table></div></div>';
    return s+'<div class="demo">Moderator হিসেবে আপনি Fund শুধু দেখতে পারবেন। যোগ / মোছা শুধু Admin / Super Admin করতে পারবেন।</div>'+listView;
  }
  var form='<form data-form="don" class="card stack"><h3>অনুদান যোগ করুন</h3><div class="grid2"><div class="field"><label for="d-amt">টাকা</label><input id="d-amt" inputmode="numeric" autocomplete="off"></div><div class="field"><label for="d-note">বিবরণ</label><input id="d-note" autocomplete="off"></div></div><button class="btn primary" type="submit" style="align-self:flex-start">যোগ করুন</button></form>';
  var list='<div class="card"><h3 style="margin-bottom:8px">অনুদানের তালিকা</h3><div class="tbl"><table><tbody>'+S.donations.map(function(d){
    return '<tr><td>'+fmtDate(d.on)+'</td><td>'+esc(d.note||'অনুদান')+'</td><td class="r">'+money(d.amt)+'</td><td class="r"><button class="btn sm '+(pending==='don'+d.id?'danger':'')+'" data-a="del" data-k="don" data-id="'+d.id+'">'+(pending==='don'+d.id?'নিশ্চিত করুন':'মুছুন')+'</button></td></tr>';
  }).join('')+'</tbody></table></div></div>';
  return s+form+list;
}



function adminMem(){
  if(!canManageCommittee()) return '<p class="muted">কমিটি যোগ / বাতিল / ছবি যোগ / বাতিল শুধু Admin / Super Admin করতে পারবেন। Moderator-রা কমিটি ম্যানেজ করতে পারবেন না।</p>';
  var _newPhoto = window._newMemPhoto || '';
  var _prev = _newPhoto ? '<img src="'+_newPhoto+'" alt="নতুন সদস্যের ছবি">' : '<div class="avatar">?</div>';
  var form='<form data-form="mem" class="card stack"><h3>সদস্য যোগ করুন</h3><div class="grid2"><div class="field"><label for="m-name">নাম</label><input id="m-name" autocomplete="off" value="'+esc((window._memDraft||{})['m-name']||'')+'"></div><div class="field"><label for="m-role">পদবি</label><input id="m-role" autocomplete="off" value="'+esc((window._memDraft||{})['m-role']||'')+'"></div></div>'+
    '<div class="field"><label for="m-bio">পরিচিতি <span class="opt">(ঐচ্ছিক)</span></label><input id="m-bio" autocomplete="off" placeholder="যেমন: BBA, ঢাকা বিশ্ববিদ্যালয়" value="'+esc((window._memDraft||{})['m-bio']||'')+'"></div>'+
    '<div class="field"><label for="m-phone">মোবাইল <span class="opt">(ঐচ্ছিক)</span></label><input id="m-phone" inputmode="numeric" autocomplete="off" value="'+esc((window._memDraft||{})['m-phone']||'')+'"></div>'+
    '<fieldset class="choices"><legend>ডিফল্ট আইকন</legend><div class="chips"><label class="opt-chip"><input type="radio" name="m-gender" value="m"'+((window._memDraft||{})['g']==='f'?'':' checked')+'><span>পুরুষ</span></label><label class="opt-chip"><input type="radio" name="m-gender" value="f"'+((window._memDraft||{})['g']==='f'?' checked':'')+'><span>নারী</span></label></div></fieldset>'+
    '<div class="field"><label>প্রোফাইল ছবি <span class="opt">(ঐচ্ছিক)</span></label><div class="mem-photo-box"><div class="mem-photo-preview" id="m-photo-preview">'+_prev+'</div><div><label class="mem-upload-label" for="m-photo">📷 ছবি বাছাই করুন</label><input type="file" id="m-photo" accept="image/*" hidden><p class="small muted" style="margin-top:6px">গ্যালারি থেকে ছবি নিন। ছবি না দিলে পুরুষ/নারী আইকন দেখাবে।</p></div></div></div>'+
    '<button class="btn primary" type="submit" style="align-self:flex-start">যোগ করুন</button></form>';
  var list='<div class="stack tight">'+S.committee.map(function(m){
    var _has = committeePhoto(m) ? '<button class="btn sm" data-a="memPhotoRemove" data-id="'+m.id+'">ছবি বাদ দিন</button>' : '';
    return '<div class="card"><div class="row" style="align-items:flex-start"><div class="mem-row-photo">'+committeeAvatar(m)+'</div><div class="grow"><b>'+esc(m.name)+'</b><div class="small muted">'+esc(m.role)+(m.phone?' · '+bn(esc(m.phone)):'')+'</div><div class="mem-actions" style="margin-top:8px"><button class="btn sm" data-a="memGender" data-id="'+m.id+'">আইকন: '+(memGender(m)==='f'?'নারী → পুরুষ':'পুরুষ → নারী')+'</button><label class="mem-upload-label" for="mem-photo-'+m.id+'" style="padding:6px 12px;font-size:.85rem">📷 ছবি বদলান</label><input type="file" id="mem-photo-'+m.id+'" data-a="memPhoto" data-id="'+m.id+'" accept="image/*" hidden>'+_has+'</div><div class="row" style="margin-top:8px;gap:6px"><input id="mem-bio-'+m.id+'" class="grow" autocomplete="off" placeholder="পরিচিতি (যেমন: BBA, ঢাকা বিশ্ববিদ্যালয়)" value="'+esc(m.bio||'')+'" style="min-width:0"><button class="btn sm" type="button" data-a="memBio" data-id="'+m.id+'">সেভ</button></div></div><button class="btn sm '+(pending==='mem'+m.id?'danger':'')+'" data-a="del" data-k="mem" data-id="'+m.id+'">'+(pending==='mem'+m.id?'নিশ্চিত করুন':'সরান')+'</button></div></div>';
  }).join('')+'</div>';
  return form+list;
}

function readMemPhoto(file,cb){
  if(!file){cb('');return;}
  if(file.type && file.type.indexOf('image/')!==0){toast('ছবি ফাইল দিন।');cb('');return;}
  var rd=new FileReader();
  rd.onerror=function(){toast('ছবি পড়া যায়নি। অন্য ছবি দিন।',5000);cb('');};
  rd.onload=function(){
    var img=new Image();
    img.onload=function(){
      try{
        var max=360;var w=img.width,h=img.height;if(w>max||h>max){var sc=Math.min(max/w,max/h);w=Math.round(w*sc);h=Math.round(h*sc);}
        var cv=document.createElement('canvas');cv.width=w;cv.height=h;var cx=cv.getContext('2d');cx.fillStyle='#fff';cx.fillRect(0,0,w,h);cx.drawImage(img,0,0,w,h);
        var q=0.82,out=cv.toDataURL('image/jpeg',q);
        while(out.length>250000&&q>0.4){q-=0.1;out=cv.toDataURL('image/jpeg',q);}
        cb(out);
      }catch(e){toast('ছবি ছোট করা যায়নি। অন্য ছবি দিন।',5000);cb('');}
    };
    img.onerror=function(){toast('এই ছবির ফরম্যাট চলছে না (JPG বা PNG দিন)।',6000);cb('');};
    img.src=rd.result;
  };
  rd.readAsDataURL(file);
}

function gfield(id,label,key,extra,errk){
  return '<div class="field"><label for="'+id+'">'+label+'</label>'+extra+(gs.err[errk]?'<p class="err">'+gs.err[errk]+'</p>':'')+'</div>';
}
function gTick(){
  var b=document.getElementById('g-resend');
  if(!b){clearInterval(gTimer);gTimer=null;return;}
  var left=Math.max(0,30-Math.floor((Date.now()-gs.sentAt)/1000));
  b.disabled=left>0;b.textContent=left>0?'আবার পাঠান ('+bn(left)+')':'আবার পাঠান';
}
function renderGate(){
  if(FB.cfg){renderFbGate();return;}
  var g=document.getElementById('gate');
  var top='<div class="gate"><div class="gate-img"><img src="'+PHOTO+'" alt=""><div class="gate-badge"><span class="logo"><img src="'+LOGO+'" alt=""></span><span>আল হাসানা<br>ফাউন্ডেশন</span></div></div>';
  var html;
  if(gs.step===1){
    html=top+'<form data-form="g1" class="gate-body" novalidate><h1>আপনার মোবাইল নম্বর দিয়ে প্রবেশ করুন</h1>'+
      '<p class="muted">আপনার নাম ও মোবাইল নম্বর লিখুন। ওই নম্বরে একটি যাচাইকরণ কোড পাঠানো হবে।</p>'+
      gfield('g-name','ব্যবহারকারীর নাম','name','<input id="g-name" data-g="name" autocomplete="name" placeholder="ব্যবহারকারীর নাম লিখুন" value="'+esc(gs.name)+'">','name')+
      gfield('g-phone','মোবাইল নম্বর','phone','<div class="phonebox"><span class="cc"><i class="flag"></i>+88</span><input id="g-phone" data-g="phone" type="tel" inputmode="numeric" autocomplete="tel-national" placeholder="01X XXXX XXXX" value="'+esc(gs.phone)+'"></div>','phone')+
      '<div class="gate-foot"><button class="btn primary block" type="submit">পরবর্তী</button></div></form></div>';
  }else{
    html=top+'<form data-form="g2" class="gate-body" novalidate><h1>কোড লিখুন</h1>'+
      '<p class="muted">'+bn(esc(toEn(gs.phone)))+' নম্বরে 4 সংখ্যার একটি কোড পাঠানো হয়েছে।</p>'+
      '<div class="demo">ডেমো সংস্করণে সত্যিকারের এসএমএস যায় না। আপনার কোড: <b style="font-size:1.1rem;letter-spacing:.1em">'+bn(gs.code)+'</b></div>'+
      gfield('g-code','যাচাইকরণ কোড','code','<input id="g-code" class="codein" data-g="code" inputmode="numeric" maxlength="4" autocomplete="one-time-code" placeholder="••••">','code')+
      '<div class="gate-links"><button class="btn sm" type="button" id="g-resend" data-a="gresend">আবার পাঠান</button><button class="btn sm" type="button" data-a="gback">নম্বর বদলান</button></div>'+
      '<div class="gate-foot"><button class="btn primary block" type="submit">যাচাই করুন</button></div></form></div>';
  }
  g.innerHTML=html;
  if(gs.step===2){gTick();if(!gTimer)gTimer=setInterval(gTick,1000);}
}
function fmtTime(ms){if(!ms)return '';var d=new Date(ms);if(isNaN(d.getTime()))return '';return fmtDate(ymd(d))+', '+bn(pad(d.getHours()))+':'+bn(pad(d.getMinutes()));}
function renderPanel(){
  var el=document.getElementById('npanel');if(!panelOpen){el.hidden=true;return;}
  var items=notifs.map(function(n){
    return '<div class="nitem'+(n.at>openSeen?' new':'')+'"><b>'+esc(n.title)+'</b>'+(n.body?'<p>'+esc(n.body)+'</p>':'')+'<span class="small muted">'+fmtTime(n.at)+'</span></div>';
  }).join('');
  var msg='';
  if(dbState==='off'&&!notifs.length)msg='<p class="muted">এখনো কোনো নোটিফিকেশন নেই। ফাউন্ডেশন কিছু পাঠালে এখানে দেখা যাবে।</p>';
  else if(dbState==='slow')msg='<p class="muted small">সংযোগ হতে সময় লাগছে। ইন্টারনেট দেখে নিন।</p>';
  else if(dbState==='err')msg='<p class="muted small">নোটিফিকেশন আনা যায়নি।</p>';
  else if(dbState==='ok'&&!notifs.length)msg='<p class="muted">এখনো কোনো নোটিফিকেশন নেই। ফাউন্ডেশন কিছু পাঠালে এখানে দেখা যাবে।</p>';
  var fcmBtn='';
  if(FB.cfg && typeof Notification!=='undefined' && Notification.permission!=='granted'){
    fcmBtn='<div class="card" style="margin-bottom:10px"><b>ফোনে Notification পেতে চান?</b><p class="small muted" style="margin:4px 0 8px">Allow করলে Admin কিছু পাঠালে ফোনে পুশ আসবে, অ্যাপ বন্ধ থাকলেও।</p><button class="btn primary sm" type="button" data-a="enable-push">Notification চালু করুন</button></div>';
  } else if(FB.cfg && typeof Notification!=='undefined' && Notification.permission==='denied'){
    fcmBtn='<div class="card" style="margin-bottom:10px"><p class="small muted">Notification Block আছে। ব্রাউজার Settings > Site settings > Notifications থেকে Allow করতে হবে।</p></div>';
  }
  el.innerHTML='<div class="nhead"><h3>নোটিফিকেশন</h3><button class="btn sm" data-a="bell">বন্ধ করুন</button></div>'+fcmBtn+msg+items;
  el.hidden=false;
}
function updNotif(){
  var unread=notifs.filter(function(n){return n.at>seenAt;}).length;
  var b=document.getElementById('bbadge');
  if(b){b.hidden=unread===0;b.textContent=bn(unread>99?'99+':unread);}
  var _db=document.getElementById('dotsBadge');if(_db)_db.hidden=unread===0;
  var bell=document.getElementById('bell');if(bell)bell.setAttribute('aria-expanded',panelOpen?'true':'false');
  renderPanel();
}
function openPanel(){panelOpen=true;openSeen=seenAt;seenAt=Date.now();saveSeen();updNotif();}
function closePanel(){panelOpen=false;updNotif();}
function delNoti(id){if(!dbRef){S.notifs=(S.notifs||[]).filter(function(x){return x.id!==id;});save();notifs=localList();updNotif();return;}if(dbRef)dbRef.doc('notifications/'+id).delete().catch(function(){toast('মোছা যায়নি।');});}
function localList(){return (S.notifs||[]).map(function(x){return {id:x.id,title:x.title,body:x.body||'',at:Number(x.at)||0};}).sort(function(a,b){return b.at-a.at;});}
function useLocal(){dbState='off';canPost=true;if(!Array.isArray(S.notifs))S.notifs=[];notifs=localList();}
function initDb(){
  var c=window.claude;
  if(!c||!c.use){useLocal();updNotif();return;}
  var timer=setTimeout(function(){if(dbState==='loading'){dbState='slow';updNotif();}},10000);
  Promise.all([c.use('db'),c.use('user')]).then(function(r){
    var db=r[0],u=r[1];
    if(!db){clearTimeout(timer);useLocal();updNotif();return;}
    dbRef=db;
    if(u){u.canEdit().then(function(v){canPost=!!v;if(route==='admin'&&authed&&adminTab==='notif')render();});}
    db.collection('notifications').orderBy('createdAt','desc').limit(50).onSnapshot(function(snap){
      clearTimeout(timer);dbState='ok';
      notifs=snap.docs.map(function(d){var x=d.data()||{};return {id:d.id,title:String(x.title||''),body:String(x.body||''),at:Number(x.createdAt)||0};});
      if(!firstSnap){snap.docChanges().forEach(function(ch){if(ch.type==='added'){var x=ch.doc.data()||{};if(Number(x.createdAt)>seenAt&&!panelOpen)toast('নতুন নোটিফিকেশন: '+String(x.title||''));}});}
      firstSnap=false;
      if(panelOpen){seenAt=Date.now();saveSeen();}
      updNotif();
      var ae=document.activeElement;
      if(route==='admin'&&authed&&adminTab==='notif'&&!(ae&&ae.closest&&ae.closest('[data-form="nsend"]')))render();
    },function(){clearTimeout(timer);dbState='err';updNotif();});
  }).catch(function(){clearTimeout(timer);useLocal();updNotif();});
}

function adminNotif(){
  var form=canPost?'<form data-form="nsend" class="card stack"><h3>নোটিফিকেশন পাঠান</h3><div class="field"><label for="n-title">শিরোনাম</label><input id="n-title" maxlength="80" autocomplete="off"></div><div class="field"><label for="n-body">বার্তা <span class="opt">(ঐচ্ছিক)</span></label><textarea id="n-body" rows="3" maxlength="400"></textarea></div><button class="btn primary" type="submit" style="align-self:flex-start">সবাইকে পাঠান</button><p class="small muted">'+(dbRef?'যারা ফোনে Notification চালু করেছে, তাদের ফোনে পুশ যাবে (অ্যাপ বন্ধ থাকলেও)। বাকিরা অ্যাপ খুললে ঘণ্টার চিহ্নে দেখবে।':'ডেমো অবস্থা: নোটিফিকেশন শুধু এই ফোনেই সংরক্ষিত থাকে, অন্যদের কাছে যায় না। সবার কাছে পাঠাতে Firebase লাগবে।')+'</p></form>'
    :'<div class="demo">শুধু অ্যাপের মালিক বা এডিটর নোটিফিকেশন পাঠাতে পারেন।'+(dbState==='ok'?'':' এখন লাইভ সংযোগও নেই।')+'</div>';
  var list=notifs.length?'<div class="stack tight">'+notifs.map(function(n){
    return '<div class="card row" style="align-items:flex-start"><div class="grow"><b>'+esc(n.title)+'</b>'+(n.body?'<p class="small" style="white-space:pre-wrap;word-break:break-word">'+esc(n.body)+'</p>':'')+'<span class="small muted">'+fmtTime(n.at)+'</span></div>'+(isAdminRole()?'<button class="btn sm '+(pending==='noti'+n.id?'danger':'')+'" data-a="del" data-k="noti" data-id="'+n.id+'">'+(pending==='noti'+n.id?'নিশ্চিত করুন':'মুছুন')+'</button>':'')+'</div>';
  }).join('')+'</div>':'<p class="muted">এখনো কোনো নোটিফিকেশন পাঠানো হয়নি।</p>';
  return form+'<h3>পাঠানো নোটিফিকেশন</h3>'+list;
}

function dayDiff(a,b){var pa=a.split('-').map(Number),pb=b.split('-').map(Number);return Math.round((new Date(pb[0],pb[1]-1,pb[2])-new Date(pa[0],pa[1]-1,pa[2]))/86400000);}
var myLoanId=null;
function myLoan(){
  if(!myLoanAuth) return null;
  if(FB.isAdmin) return {l:null,app:null,matched:false};
  if(myLoanAuth.fb){
    var myUid=FB.uid||'';
    var myPh=toEn(myLoanAuth.phone||'');
    function isMineLoan(l){ if(!l) return false; if(myUid && l.uid) return l.uid===myUid; if(myPh) return toEn(l.phone||'')===myPh; return false; }
    function isMineApp(a){ if(!a) return false; if(myUid && a.uid) return a.uid===myUid; if(myPh) return toEn(a.phone||'')===myPh; return false; }
    var mineLoans=S.loans.filter(isMineLoan);
    var mineApps=S.apps.filter(isMineApp);
    var _l=mineLoans.find(function(l){return l.ins && l.ins.some(function(i){return !i.paidOn;});})||mineLoans[mineLoans.length-1]||null;
    var _a=null;
    if(_l){ _a=mineApps.find(function(a){return String(a.no||'').toUpperCase()===String(_l.appNo||'').toUpperCase();})||null; }
    if(!_a){ _a=mineApps[0]||null; }
    if(_a && _l && String(_a.no||'').toUpperCase()!==String(_l.appNo||'').toUpperCase()){ _a=null; }
    return {l:_l,app:_a,matched:!!(_l||_a)};
  }
  var appNo=String(myLoanAuth.appNo||'').toUpperCase();
  var ph=toEn(myLoanAuth.phone||'');
  var app=S.apps.find(function(a){return String(a.no||'').toUpperCase()===appNo&&toEn(a.phone)===ph;});
  var loan=S.loans.find(function(l){return l.appNo&&String(l.appNo).toUpperCase()===appNo&&toWa(l.phone)===toWa(ph);});
  return {l:loan||null,app:app||null,matched:!!(loan||app)};
}
function myLoanHead(){
  return '<section class="card stack" style="background:var(--accent-soft);border-color:transparent"><div class="row" style="justify-content:space-between;align-items:flex-start"><div><div class="small muted">লগইন করা আছে</div><b style="font-size:1.05rem">আসসালামু আলাইকুম, '+esc(myLoanAuth.name)+'</b><div class="small muted">'+bn(esc(myLoanAuth.phone))+(myLoanAuth.appNo?' \u00b7 '+esc(myLoanAuth.appNo):'')+'</div></div><button class="btn sm danger" data-a="myloan-logout">লগআউট</button></div><p class="small muted">অন্য কেউ এই ফোন ব্যবহার করলে লগআউট বাটনে চাপ দিন, যাতে আপনার ঋণ আর কেউ দেখতে না পায়।</p></section>';
}
function slideTo(i,smooth){
  var c=document.getElementById('slides');if(!c||!c.children[i])return;
  var k=c.children[i];c.scrollTo({left:k.offsetLeft-(c.clientWidth-k.offsetWidth)/2,behavior:smooth?'smooth':'auto'});
}
function curSlide(c){
  var mid=c.scrollLeft+c.clientWidth/2,best=0,bd=1e9;
  for(var i=0;i<c.children.length;i++){var k=c.children[i],d=Math.abs(k.offsetLeft+k.offsetWidth/2-mid);if(d<bd){bd=d;best=i;}}
  return best;
}
function updSlideCount(c){var el=document.getElementById('sl-count');if(el)el.textContent=bn(curSlide(c)+1)+' / '+bn(c.children.length);}
var homeSliderTimer=null;
function initHomeSlider(){
  var slider=document.getElementById('homeSlider');if(!slider)return;
  var track=document.getElementById('homeSliderTrack');if(!track)return;
  var slides=slider.querySelectorAll('.home-slide');
  var dots=slider.querySelectorAll('.home-dot');
  var idx=0;var total=2;
  function goTo(i,animate){
    idx=((i%total)+total)%total;
    slides.forEach(function(sl,j){
      if(!animate)sl.style.transition='none';else sl.style.transition='';
      sl.classList.toggle('active',j===idx);
      if(!animate){void sl.offsetWidth;sl.style.transition='';}
    });
    dots.forEach(function(d,j){d.classList.toggle('active',j===idx);});
  }
  function stopAuto(){if(homeSliderTimer){clearInterval(homeSliderTimer);homeSliderTimer=null;}}
  function startAuto(){stopAuto();homeSliderTimer=setInterval(function(){goTo(idx+1,true);},2500);}
  var prevBtn=slider.querySelector('.home-slider-arrow.prev');
  var nextBtn=slider.querySelector('.home-slider-arrow.next');
  if(prevBtn)prevBtn.addEventListener('click',function(){goTo(idx-1,true);startAuto();});
  if(nextBtn)nextBtn.addEventListener('click',function(){goTo(idx+1,true);startAuto();});
  dots.forEach(function(d,j){d.addEventListener('click',function(){goTo(j,true);startAuto();});});
  var startX=0;var dragging=false;
  track.addEventListener('touchstart',function(e){startX=e.touches[0].clientX;dragging=true;stopAuto();},{passive:true});
  track.addEventListener('touchend',function(e){if(!dragging)return;dragging=false;var dx=e.changedTouches[0].clientX-startX;if(dx<-40)goTo(idx+1,true);else if(dx>40)goTo(idx-1,true);startAuto();},{passive:true});
  slider.addEventListener('mouseenter',stopAuto);
  slider.addEventListener('mouseleave',startAuto);
  goTo(0,false);startAuto();
}
function initSlides(){
  var c=document.getElementById('slides');if(!c)return;
  var f=c.getAttribute('data-first');slideTo(Number(f)||0,false);updSlideCount(c);
}

function payLogo(cls){
  if(cls==='bkash') return '<img src="assets/images/bkash.png" alt="bKash logo" loading="lazy" decoding="async">';
  if(cls==='nagad') return '<img src="assets/images/nagad.png" alt="Nagad (নগদ) logo" loading="lazy" decoding="async">';
  if(cls==='rocket') return '<img src="assets/images/rocket.png" alt="Rocket (রকেট) logo" loading="lazy" decoding="async">';
  return '<svg width="104" height="30" viewBox="0 0 110 32" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Bank logo"><path d="M14 4L26 10L2 10Z" fill="#0E5B46"/><rect x="4" y="12" width="3" height="10" fill="#0E5B46"/><rect x="10" y="12" width="3" height="10" fill="#0E5B46"/><rect x="16" y="12" width="3" height="10" fill="#0E5B46"/><rect x="22" y="12" width="3" height="10" fill="#0E5B46"/><rect x="2" y="24" width="24" height="3" rx="1" fill="#0E5B46"/><text x="30" y="21" font-family="Arial,Helvetica,sans-serif" font-size="15" font-weight="800" fill="#0E5B46">Bank</text></svg>';
}
var PAY_APPS={bkash:'com.bKash.customerapp',nagad:'com.konasl.nagad',rocket:'com.dbbl.mbs.apps.main'};
/* অ্যান্ড্রয়েড ফোনে অ্যাপ খোলার বোতাম। অ্যাপ না খুললে Play Store-এ যাবে, যেখানে ইনস্টল থাকলে "Open" দেখায়। */
function payOpenBtn(key,label,num){
  var pkg=PAY_APPS[key];
  if(!pkg||!/Android/i.test(navigator.userAgent||''))return '';
  var fb=encodeURIComponent('https://play.google.com/store/apps/details?id='+pkg);
  return '<a class="btn sm" data-a="openPay" data-v="'+esc(num)+'" href="intent://#Intent;package='+pkg+';S.browser_fallback_url='+fb+';end">Open '+esc(label)+'</a>';
}
function payCard(key,label,sub,badgeCls,note){
  var num=DONATE[key];
  return '<section class="card pay-card pay-'+badgeCls+'"><div class="pay-top"><span class="pay-logo '+badgeCls+'">'+payLogo(badgeCls)+'</span><div><b>'+esc(label)+'</b><span>'+esc(sub)+'</span></div></div>'
    +'<div class="pay-row"><div><div class="small muted">Account Number</div><div class="pay-num">'+esc(num)+'</div><div class="small muted">'+esc(note)+'</div></div>'
    +'<div class="pay-btns">'+payOpenBtn(badgeCls,label,num)+'<button class="btn sm primary" data-a="copyDonate" data-v="'+esc(num)+'">Copy Number</button></div></div></section>';
}

/* View: Donation */

/* ===== নথিপত্র - Nothipotro ===== */
function nothiById(id){return (S.nothipotro||[]).filter(function(x){return x.id===id;})[0]||null;}
function nothiIcon(){return '<div class="nothi-ic"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 13h6"/><path d="M10 17h6"/></svg></div>';}
function viewNothipotro(){
  var list=(S.nothipotro||[]).filter(function(x){return x.active!==false;});
  var head='<h2>নথিপত্র</h2>'
    +'<section class="card stack"><p class="eyebrow">ফাউন্ডেশনের দরকারি কাগজ</p><p>প্রয়োজনীয় ফরম ও কাগজ এখান থেকে দেখুন, প্রিন্ট করুন বা শেয়ার করুন। শেয়ার করলে পুরা পিডিএফ ফাইলটাই যাবে, শুধু লিংক নয়।</p><p class="small muted">পিডিএফ ফাইলটি ফায়ারবেসে থাকে, অ্যাপে শুধু লিস্ট থাকে — তাই অ্যাপ ভারী হয় না।</p></section>';
  if(!list.length) return head+'<section class="card"><p class="muted">এখনো কোনো নথি যোগ করা হয়নি। অ্যাডমিন প্যানেল থেকে যোগ করুন।</p></section>';
  var cards=list.map(function(d){
    var hasPdf=!!(d.pdfUrl||'').trim();
    var btns='<div class="nothi-actions">'
      +'<button class="btn primary sm" data-a="nothiView" data-id="'+d.id+'">দেখুন</button>'
      +'<button class="btn sm" data-a="nothiPrint" data-id="'+d.id+'">প্রিন্ট</button>'
      +'<button class="btn sm nothi-share" data-a="nothiShare" data-id="'+d.id+'">শেয়ার</button>'
      +'</div>';
    if(!hasPdf) btns='<div class="nothi-actions"><span class="small muted">এই কাগজের পিডিএফ এখনো যোগ করা হয়নি। অ্যাডমিন প্যানেল থেকে যোগ করুন।</span></div>';
    return '<section class="card"><div class="nothi-card">'+nothiIcon()+'<div class="grow"><b>'+esc(d.title)+'</b><p class="small muted" style="margin-top:4px">'+esc(d.desc||'')+'</p>'+btns+'</div></div></section>';
  }).join('');
  return head+cards;
}
function nothiBump(id,field){
  var d=nothiById(id);if(!d)return;
  d[field]=(Number(d[field])||0)+1;
  if(FB.cfg&&FB.db){
    if(FB.isAdmin){save();}
    else{
      try{
        var inc=1;
        if(window.firebase&&firebase.firestore&&firebase.firestore.FieldValue) inc=firebase.firestore.FieldValue.increment(1);
        var upd={};upd[field]=inc;
        FB.db.collection('nothipotro').doc(d.id).set(upd,{merge:true}).catch(function(){});
      }catch(e){}
    }
  }else{save();}
}
function nothiOpen(id){
  var d=nothiById(id);if(!d)return;
  if(!(d.pdfUrl||'').trim()){toast('এই কাগজের পিডিএফ এখনো যোগ করা হয়নি।');return;}
  nothiBump(id,'views');
  window.open(d.pdfUrl,'_blank','noopener');
}
function nothiPrint(id){
  var d=nothiById(id);if(!d)return;
  if(!(d.pdfUrl||'').trim()){toast('এই কাগজের পিডিএফ এখনো যোগ করা হয়নি।');return;}
  nothiBump(id,'prints');
  var old=document.getElementById('nothi-print-frame');
  if(old) old.remove();
  var fr=document.createElement('iframe');
  fr.id='nothi-print-frame';fr.style.cssText='position:fixed;right:0;bottom:0;width:0;height:0;border:0;';
  fr.src=d.pdfUrl;
  document.body.appendChild(fr);
  fr.onload=function(){try{fr.contentWindow.focus();fr.contentWindow.print();}catch(e){window.open(d.pdfUrl,'_blank','noopener');}};
  setTimeout(function(){try{fr.contentWindow.print();}catch(e){}},1200);
  toast('প্রিন্ট উইন্ডো খুলছে…');
}
function shareApp(){
  var _dm=document.getElementById('dotsMenu');if(_dm)_dm.hidden=true;var _db=document.getElementById('dotsBtn');if(_db)_db.setAttribute('aria-expanded','false');
  var _url=(location.protocol.indexOf('http')===0)?(location.origin+location.pathname):location.href.split('#')[0];
  var _title='আল হাসানা ফাউন্ডেশন';
  var _text='আল হাসানা ফাউন্ডেশন অ্যাপ - কর্জে হাসানা সহায়তা, ডোনেশন আর আবেদন সব এক জায়গায়। অ্যাপটি দেখুন:';
  function _copyFallback(){
    var _full=_text+' '+_url;
    function _done(){toast('অ্যাপের লিংক কপি হয়েছে। এখন হোয়াটসঅ্যাপ / মেসেঞ্জারে পেস্ট করে পাঠাতে পারবেন।');}
    if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(_full).then(_done).catch(function(){_taCopy();});}
    else{_taCopy();}
    function _taCopy(){var _ta=document.createElement('textarea');_ta.value=_full;document.body.appendChild(_ta);_ta.select();try{document.execCommand('copy');_done();}catch(e){toast(_full);}document.body.removeChild(_ta);}
  }
  if(navigator.share){
    navigator.share({title:_title,text:_text,url:_url}).catch(function(e){if(e&&e.name==='AbortError')return;_copyFallback();});
  }else{
    _copyFallback();
  }
}
function nothiShare(id){
  var d=nothiById(id);if(!d)return;
  if(!(d.pdfUrl||'').trim()){toast('এই কাগজের পিডিএফ এখনো যোগ করা হয়নি।');return;}
  nothiBump(id,'shares');
  var shareText='আল হাসানা ফাউন্ডেশন - '+d.title;
  if(navigator.share){
    fetch(d.pdfUrl).then(function(r){return r.blob();}).then(function(blob){
      var file=null;
      try{file=new File([blob],(d.title||'nothi')+'.pdf',{type:'application/pdf'});}catch(e){}
      if(file&&navigator.canShare&&navigator.canShare({files:[file]})){
        return navigator.share({title:shareText,text:shareText,files:[file]});
      }
      return navigator.share({title:shareText,text:shareText,url:d.pdfUrl});
    }).catch(function(){
      if(navigator.share) navigator.share({title:shareText,text:shareText,url:d.pdfUrl}).catch(function(){window.open('https://wa.me/?text='+encodeURIComponent(shareText+' '+d.pdfUrl),'_blank');});
      else window.open('https://wa.me/?text='+encodeURIComponent(shareText+' '+d.pdfUrl),'_blank');
    });
  }else{
    window.open('https://wa.me/?text='+encodeURIComponent(shareText+' '+d.pdfUrl),'_blank');
  }
}
function adminNothipotro(){
  var editing=nothiEditId?nothiById(nothiEditId):null;
  var form='<form data-form="nothipotro" class="card stack"><h3>'+(editing?'নথি এডিট করুন':'নতুন নথি যোগ করুন')+'</h3>'
    +'<div class="field"><label for="nt-title">নাম</label><input id="nt-title" autocomplete="off" value="'+esc(editing?editing.title:'')+'" placeholder="যেমন: সদস্য আবেদন ফরম"></div>'
    +'<div class="field"><label for="nt-desc">ছোট বর্ণনা (১ লাইন)</label><input id="nt-desc" autocomplete="off" value="'+esc(editing?editing.desc:'')+'" placeholder="এই কাগজটা কিসের"></div>'
    +'<div class="field"><label for="nt-url">পিডিএফ লিংক (Firebase Storage / Drive / সরাসরি PDF লিংক)</label><input id="nt-url" autocomplete="off" value="'+esc(editing?editing.pdfUrl:'')+'" placeholder="https://...pdf"></div>'
    +'<div class="field"><label for="nt-file">অথবা ফোন থেকে পিডিএফ ফাইল বাছুন</label><input id="nt-file" type="file" accept="application/pdf"></div>'
    +'<div class="field"><label><input id="nt-active" type="checkbox" '+(editing&&editing.active===false?'':'checked')+'> ইউজারদের দেখাবে</label></div>'
    +'<div class="actions"><button class="btn primary" type="submit">'+(editing?'আপডেট করুন':'যোগ করুন')+'</button>'+(editing?'<button class="btn" type="button" data-a="nothiCancel">বাতিল</button>':'')+'</div>'
    +'<p class="small muted">টিপস: পিডিএফটি Firebase Storage-এ আপলোড করে লিংক দিন। তাহলে অ্যাপ হালকা থাকবে। ফাইল বেছে দিলে ডেমোতে সরাসরি সেভ হবে।</p></form>';
  var list='<div class="stack tight">'+(S.nothipotro||[]).map(function(n){
    var cnt='<span class="nothi-count">দেখা: '+bn(n.views||0)+' • শেয়ার: '+bn(n.shares||0)+' • প্রিন্ট: '+bn(n.prints||0)+'</span>';
    var st=n.active===false?'<span class="small muted"> • বন্ধ আছে</span>':'';
    return '<div class="card"><div class="row" style="justify-content:space-between;align-items:flex-start"><div class="grow"><b>'+esc(n.title)+'</b><div class="small muted">'+esc(n.desc||'')+st+'</div><div style="margin-top:6px">'+cnt+'</div><div class="small muted" style="margin-top:4px">'+(n.pdfUrl?'পিডিএফ যোগ করা আছে':'পিডিএফ যোগ করা হয়নি')+'</div></div><div class="actions" style="flex:none"><button class="btn sm" data-a="nothiEdit" data-id="'+n.id+'">এডিট</button><button class="btn sm" data-a="nothiToggle" data-id="'+n.id+'">'+(n.active===false?'চালু করুন':'বন্ধ রাখুন')+'</button><button class="btn sm '+(pending==='nothi'+n.id?'danger':'')+'" data-a="nothiDel" data-id="'+n.id+'">'+(pending==='nothi'+n.id?'নিশ্চিত করুন':'মুছুন')+'</button></div></div></div>';
  }).join('')+'</div>';
  if(!(S.nothipotro||[]).length) list='<p class="muted">এখনো কোনো নথি নেই।</p>';
  return form+'<h3>সব নথি ('+bn((S.nothipotro||[]).length)+') <span class="small muted">— হিসাব শুধু অ্যাডমিন দেখতে পাবেন</span></h3>'+list;
}

function viewDonation(){
  var hero='<h2>ডোনেশন</h2>'
    +'<section class="card stack donate-hero"><p class="eyebrow">ভালো কাজের অংশ হোন</p><h3>'
    +'<p>আল হাসানা ফাউন্ডেশন একটি অলাভজনক ও সমাজকল্যাণমূলক উদ্যোগ। আর্থিকভাবে অসচ্ছল ও প্রয়োজনগ্রস্ত মানুষের পাশে দাঁড়ানো এবং কর্জে হাসানার মাধ্যমে তাদের স্বাবলম্বী হতে সহযোগিতা করাই আমাদের অন্যতম লক্ষ্য।</p>'
    +'<p>আপনার ছোট একটি সহযোগিতাও কারও জীবনে বড় পরিবর্তনের সুযোগ তৈরি করতে পারে। আসুন, মানবসেবায় অংশ নিই এবং আমাদের অনুদানকে সদকায়ে জারিয়ার একটি মাধ্যম হিসেবে গ্রহণ করি।</p></section>';
  var cta='<section class="card stack donate-cta"><p class="muted">আপনার সহযোগিতা এই কাজ চালিয়ে যেতে সাহায্য করবে।</p>'
    +'<button class="btn primary donate-big" data-a="donateShow">Donate Now</button>'
    +'<p class="small muted">পেমেন্ট অপশন দেখতে Donate Now চাপুন।</p></section>';
  if(!donateOpen) return hero+cta;
  var anyPay=!!(DONATE.bkash||DONATE.nagad||DONATE.rocket||DONATE.bankAcc);
  var methods='<section class="stack donate-methods" id="donate-methods"><div class="card stack" style="padding:18px"><h3>Choose Your Payment Method</h3><p class="muted">পেমেন্ট মাধ্যম বেছে নিন। Send Money করে পাঠান, রেফারেন্সে Payment লিখুন।</p></div>'
    +'<div class="pay-grid">'
    +(DONATE.bkash?payCard('bkash','bKash','bKash - Send Money','bkash','bKash অ্যাপ থেকে Send Money করুন'):'')
    +(DONATE.nagad?payCard('nagad','Nagad','Nagad - Send Money','nagad','Nagad অ্যাপ থেকে Send Money করুন'):'')
    +(DONATE.rocket?payCard('rocket','Rocket','Dutch-Bangla Rocket - Send Money','rocket','Rocket অ্যাপ থেকে Send Money করুন'):'')
    +'</div>'
    +(!DONATE.bankAcc?'':'<section class="card pay-card pay-bank"><div class="pay-top"><span class="pay-logo bank">'+payLogo('bank')+'</span><div><b>Bank Transfer</b><span>ব্যাংক থেকে ট্রান্সফার</span></div></div>'
    +'<table class="bank-kv">'+(DONATE.bankName?'<tr><td>Account Name</td><td><b>'+esc(DONATE.bankName)+'</b></td></tr>':'')
    +'<tr><td>Account Number</td><td><b class="pay-num" style="font-size:1.15rem">'+esc(DONATE.bankAcc)+'</b></td></tr>'
    +(DONATE.bank?'<tr><td>Bank</td><td><b>'+esc(DONATE.bank)+'</b></td></tr>':'')
    +(DONATE.branch?'<tr><td>Branch</td><td><b>'+esc(DONATE.branch)+'</b></td></tr>':'')+'</table>'
    +'<div class="actions" style="margin-top:12px"><button class="btn sm primary" data-a="copyDonate" data-v="'+esc(DONATE.bankAcc)+'">Copy Account Number</button></div></section>')
    +(anyPay?'':'<div class="card"><p class="muted">পেমেন্টের নম্বর শিগগিরই যোগ করা হবে।</p></div>')
    +'<div class="actions"><button class="btn sm" data-a="donateHide">ছোট করুন</button></div></section>';
  return hero+cta+methods;
}


/* View: My Loan */
function viewMyLoan(){

  if(!myLoanAuth){
    return '<h2>আমার ঋণ</h2>'+
    '<section class="card stack"><h3>আমার ঋণ দেখতে লগইন করুন</h3>'+
    '<p class="muted">শুধু আপনার ঋণ দেখতে মোবাইল নম্বর ও আবেদন নম্বর দিন। হোম ও আবেদন দেখতে লগইন লাগে না, শুধু আমার ঋণ দেখতে লাগে।</p>'+
    '<form data-form="myloan-login" class="stack tight">'+
    '<div class="field"><label for="ml-phone">মোবাইল নম্বর</label><input id="ml-phone" type="tel" inputmode="numeric" placeholder="01XXXXXXXXX" autocomplete="off" value="'+esc(myLoanPhone)+'"></div>'+
    '<div class="field"><label for="ml-no">আবেদন নম্বর</label><input id="ml-no" placeholder="AHF-2026-001" autocomplete="off" value="'+esc(myLoanNo)+'"></div>'+
    (myLoanErr?'<p class="err">'+esc(myLoanErr)+'</p>':'')+
    '<div class="actions"><button class="btn primary" type="submit">আমার ঋণ দেখুন</button></div></form>'+
    '<p class="small muted">আবেদন নম্বর আবেদন করার সময় পেয়েছিলেন। যেমন: AHF-2026-001</p>'+
    ''+
    '<p class="small">এখনো আবেদন করেননি? <a href="#apply">এখানে আবেদন করুন</a></p></section>';
  }
  var ml=myLoan(),t=todayStr();
  if(FB.cfg&&myLoanAuth&&myLoanAuth.fb&&(!ml||(!ml.l&&!ml.app))){return '<h2>আমার ঋণ</h2>'+myLoanHead()+'<section class="card stack"><p>আপনার এখনো কোনো আবেদন বা ঋণ নেই।</p><p class="small">আবেদন করতে <a href="#apply">এখানে যান</a>।</p></section>';}
  if(!ml||(!ml.l&&!ml.app)){
    return '<h2>আমার ঋণ</h2>'+myLoanHead()+'<section class="card stack"><p>এই মোবাইল ও আবেদন নম্বর দিয়ে কিছু পাওয়া যায়নি।</p><p class="small muted">নম্বর দুটি আবার মিলিয়ে দেখুন। আবেদন নম্বর বড় হাতের অক্ষরে লিখুন, যেমন AHF-2026-001।</p></section>';
  }
  if(!ml.l&&ml.app){
    var a=ml.app;
    var isSchApp=a.type==='শিক্ষা বৃত্তি';
    var statusText=a.status==='submitted'?'আপনার আবেদন জমা হয়েছে, কমিটি যাচাই করছে।':a.status==='under_review'?'আপনার আবেদন যাচাই চলছে।':a.status==='rejected'?'দুঃখিত, এই আবেদনটি বাতিল হয়েছে।':'আপনার আবেদন অনুমোদিত হয়েছে।';
    return '<h2>আমার ঋণ</h2>'+myLoanHead()+'<section class="card stack"><div class="row" style="justify-content:space-between"><b>'+esc(a.name)+'</b>'+pill(a.status)+'</div><p>'+statusText+'</p><p class="small muted">'+(isSchApp?money(a.amount)+' (এককালীন দান)':money(a.amount))+' · আবেদন '+esc(a.no)+' · জমা '+fmtDate(a.createdAt)+'</p>'+(isSchApp&&a.sSchool?'<p class="small">'+esc(a.sSchool)+' • '+esc(a.sClass||'')+'</p>':'')+(a.note?'<p class="small"><b>কমিটির মন্তব্য:</b> '+esc(a.note)+'</p>':'')+'<p class="small muted">'+(isSchApp?'বৃত্তি অনুমোদিত হলে এখানেই দেখা যাবে। এটা এককালীন দান, ফেরত দিতে হবে না।':'ঋণ অনুমোদিত হলে এখানেই কিস্তির তালিকা দেখা যাবে।')+'</p>'+copyBtns(a)+'</section>';
  }
  var l=ml.l,paidSum=0,overSum=0,overCnt=0,firstIdx=-1;
  l.ins.forEach(function(i,k){if(i.paidOn)paidSum+=i.amt;else{if(firstIdx<0)firstIdx=k;if(i.due<t){overSum+=i.amt;overCnt++;}}});
  var remaining=(isFinite(l.amount)?l.amount:0)-paidSum,paidCnt=l.ins.filter(function(i){return i.paidOn;}).length,pct=(l.amount&&isFinite(l.amount)&&l.amount>0)?Math.round(paidSum/l.amount*100):0;if(!isFinite(pct))pct=0;
  var nx=firstIdx>=0?l.ins[firstIdx]:null;
  var sum='<section class="card stack"><div class="small muted">'+esc(l.name)+'-এর ঋণ</div>'+
    '<div class="row" style="justify-content:space-between;align-items:flex-end"><div><div class="small muted">বাকি ঋণ</div><div class="amt" style="font-size:2rem;line-height:1.2">'+money(remaining)+'</div></div><div style="text-align:right"><div class="small muted">নেওয়া ঋণ</div><div class="amt">'+money(l.amount)+'</div></div></div>'+
    '<div class="bar" aria-hidden="true"><i style="width:'+pct+'%"></i></div>'+
    '<div class="small muted">পরিশোধ '+money(paidSum)+' \u00b7 '+bn(paidCnt)+'টি কিস্তি দেওয়া হয়েছে, বাকি '+bn(l.n-paidCnt)+'টি</div></section>';
  var dues='<div class="dues2"><div class="card"><div class="small muted">বকেয়া কিস্তি</div>'+(overCnt?'<div class="amt" style="color:var(--bad);font-size:1.4rem">'+money(overSum)+'</div><div class="small">'+bn(overCnt)+'টি কিস্তি বকেয়া</div>':'<div class="amt" style="color:var(--accent);font-size:1.2rem">কোনো বকেয়া নেই</div><div class="small muted">ধন্যবাদ, সময়মতো দিচ্ছেন</div>')+'</div>'+
    '<div class="card"><div class="small muted">পরের কিস্তি</div>'+(nx?'<div class="amt" style="font-size:1.4rem">'+money(nx.amt)+'</div><div class="small">'+fmtDate(nx.due)+'</div>':'<div class="amt" style="color:var(--accent);font-size:1.2rem">সব পরিশোধ</div><div class="small muted">আলহামদুলিল্লাহ</div>')+'</div></div>';
  var slides=l.ins.map(function(i,k){
    var cls,stat,note;
    if(i.paidOn){cls='paid';stat='<span class="pill green">পরিশোধিত</span>';note='দেওয়া হয়েছে '+fmtDate(i.paidOn)+' \u00b7 '+METHODS[i.method]+(i.txn?' \u00b7 Trx: '+esc(i.txn):'');}
    else if(i.due<t){var dd=dayDiff(i.due,t);cls='overdue';stat='<span class="pill red">বকেয়া</span>';note=bn(dd)+' দিন আগে দেওয়ার কথা ছিল';}
    else{var du=dayDiff(t,i.due);cls=(k===firstIdx?'next':'');stat='<span class="pill '+(k===firstIdx?'gold':'gray')+'">'+(k===firstIdx?'পরের কিস্তি':'আসছে')+'</span>';note=du===0?'আজ দেওয়ার দিন':bn(du)+' দিন পরে';}
    return '<div class="slide '+cls+'"><div class="row" style="justify-content:space-between"><span class="small muted">কিস্তি '+bn(k+1)+' / '+bn(l.n)+'</span>'+stat+'</div><div class="amt" style="font-size:1.9rem">'+money(i.amt)+'</div><div><b>'+fmtDate(i.due)+'</b></div><div class="small muted">'+note+'</div>'+(i.paidOn?'<div style="margin-top:10px"><button class="btn sm" data-a="receipt" data-id="'+l.id+'" data-idx="'+k+'">PDF রসিদ</button></div>':'')+'</div>';
  }).join('');
  var car='<h3>কিস্তির সময়সূচি</h3><div class="slides" id="slides" data-first="'+Math.max(firstIdx,0)+'" tabindex="0" aria-label="কিস্তির তালিকা, পাশে সরিয়ে দেখুন">'+slides+'</div>'+
    '<div class="row" style="justify-content:center;gap:16px"><button class="btn sm" data-a="slprev" aria-label="আগের কিস্তি">\u2190</button><span class="amt" id="sl-count" style="min-width:4.5em;text-align:center"></span><button class="btn sm" data-a="slnext" aria-label="পরের কিস্তি">\u2192</button></div>';
  var cp=ml.app?'<section class="card stack"><h3>আমার আবেদন কপি</h3><p class="small muted">কোন মাসে কত কিস্তি দিতে হবে সেই সময়সূচিসহ কপি PDF করে রাখুন।</p>'+copyBtns(ml.app)+'</section>':'';
  return '<h2>আমার ঋণ</h2>'+myLoanHead()+sum+dues+car+cp;
}

var /* ================= MENU: সব ভিউ / রাউট ম্যাপিং - START ================= */
/* View Routing: Maps route -> view function */
VIEWS={home:viewHome,seba:viewSeba,apply:viewApply,beneficiaries:viewBen,committee:viewCommittee,donation:viewDonation,myloan:viewMyLoan,admin:viewAdmin,als:viewAls,nothipotro:viewNothipotro,muslim:function(){return window.MuslimView?window.MuslimView.html():'';}};
function slipBn(n){return String(n==null?'':n).replace(/\d/g,function(d){return '০১২৩৪৫৬৭৮৯'[d];});}
function slipMoney(n){var _n=Number(n);if(!isFinite(_n))return '৳০';return '৳'+slipBn(Math.round(_n).toLocaleString('en-IN'));}
var BN_W=['শূন্য','এক','দুই','তিন','চার','পাঁচ','ছয়','সাত','আট','নয়','দশ','এগারো','বারো','তেরো','চৌদ্দ','পনেরো','ষোলো','সতেরো','আঠারো','উনিশ','বিশ','একুশ','বাইশ','তেইশ','চব্বিশ','পঁচিশ','ছাব্বিশ','সাতাশ','আটাশ','ঊনত্রিশ','ত্রিশ','একত্রিশ','বত্রিশ','তেত্রিশ','চৌত্রিশ','পঁয়ত্রিশ','ছত্রিশ','সাঁইত্রিশ','আটত্রিশ','ঊনচল্লিশ','চল্লিশ','একচল্লিশ','বিয়াল্লিশ','তেতাল্লিশ','চুয়াল্লিশ','পঁয়তাল্লিশ','ছেচল্লিশ','সাতচল্লিশ','আটচল্লিশ','ঊনপঞ্চাশ','পঞ্চাশ','একান্ন','বায়ান্ন','তিপ্পান্ন','চুয়ান্ন','পঞ্চান্ন','ছাপ্পান্ন','সাতান্ন','আটান্ন','ঊনষাট','ষাট','একষট্টি','বাষট্টি','তেষট্টি','চৌষট্টি','পঁয়ষট্টি','ছেষট্টি','সাতষট্টি','আটষট্টি','ঊনসত্তর','সত্তর','একাত্তর','বাহাত্তর','তিয়াত্তর','চুয়াত্তর','পঁচাত্তর','ছিয়াত্তর','সাতাত্তর','আটাত্তর','ঊনআশি','আশি','একাশি','বিরাশি','তিরাশি','চুরাশি','পঁচাশি','ছিয়াশি','সাতাশি','আটাশি','ঊননব্বই','নব্বই','একানব্বই','বিরানব্বই','তিরানব্বই','চুরানব্বই','পঁচানব্বই','ছিয়ানব্বই','সাতানব্বই','আটানব্বই','নিরানব্বই'];
function bnWords(n){
  n=Math.floor(Number(n)||0);if(n<=0)return BN_W[0];
  var o=[],cr=Math.floor(n/10000000);n%=10000000;
  var lk=Math.floor(n/100000);n%=100000;
  var hz=Math.floor(n/1000);n%=1000;
  var sh=Math.floor(n/100);n%=100;
  if(cr)o.push(bnWords(cr)+' কোটি');
  if(lk)o.push(BN_W[lk]+' লক্ষ');
  if(hz)o.push(BN_W[hz]+' হাজার');
  if(sh)o.push(BN_W[sh]+' শত');
  if(n)o.push(BN_W[n]);
  return o.join(' ');
}
function bnTaka(n){return bnWords(n)+' টাকা মাত্র';}
/* d = স্লিপের তথ্য। ওপরে সদস্যের কপি, কাটার দাগ, নিচে ফাউন্ডেশনের কপি */

function slipSheet(d){
  var left=d.instCount-d.instNo,ph=slipBn(d.phone||''),R=esc(d.receiptNo);
  return '<div class="sl-sheet">'
  +'<section class="sl-copy-a"><div class="sl-tag">সদস্যের কপি</div><div class="sl-inner">'
  +'<div class="sl-wm"><span class="sl-display">আল হাসানা</span></div>'
  +'<div class="sl-z sl-hdr"><img class="sl-logo" src="'+LOGO+'" alt="">'
  +'<div class="sl-hc"><div class="sl-kick">সুদমুক্ত • স্বচ্ছ • আস্থা</div><h1 class="sl-display">আল হাসানা ফাউন্ডেশন</h1><div class="sl-sub">কর্জে হাসানা • সুদমুক্ত ঋণ — কিস্তি পরিশোধের রসিদ</div></div>'
  +'<div class="sl-paid"><b>✓ PAID</b><small>পরিশোধিত</small></div></div>'
  +'<div class="sl-z sl-rule1"></div><div class="sl-z sl-rule2"></div>'
  +'<div class="sl-z sl-metas"><div class="sl-meta sl-strong"><p>রসিদ নম্বর</p><div>'+R+'</div></div><div class="sl-meta"><p>আদায়ের তারিখ</p><div>'+esc(d.paidOn)+'</div></div><div class="sl-meta"><p>কিস্তি নম্বর</p><div>'+slipBn(d.instNo)+' / '+slipBn(d.instCount)+'</div></div></div>'
  +'<div class="sl-z sl-parties">'
  +'<section class="sl-party"><h2>প্রদানকারী</h2><dl><div><dt>নাম</dt><dd>'+esc(d.name)+'</dd></div><div><dt>মোবাইল</dt><dd>'+ph+'</dd></div><div><dt>উদ্দেশ্য</dt><dd>কর্জে হাসানা কিস্তি</dd></div></dl></section>'
  +'<section class="sl-party"><h2>গ্রহণকারী</h2><dl><div><dt>প্রতিষ্ঠান</dt><dd>আল হাসানা ফাউন্ডেশন</dd></div><div><dt>পক্ষে</dt><dd>ফাউন্ডেশন কমিটি</dd></div><div><dt>মাধ্যম</dt><dd>'+esc(d.method)+'</dd></div></dl></section></div>'
  +'<div class="sl-z sl-det"><h3>পেমেন্ট বিবরণ</h3><table class="sl-t">'
  +'<tr><td>মোট ঋণ</td><td>'+slipMoney(d.loanTotal)+'</td></tr>'
  +'<tr><td>কিস্তি নম্বর</td><td>'+slipBn(d.instNo)+' / '+slipBn(d.instCount)+'</td></tr>'
  +'<tr><td>কিস্তির তারিখ</td><td>'+esc(d.dueDate)+'</td></tr>'
  +'<tr class="sl-hl"><td>এই কিস্তির পরিমাণ</td><td>'+slipMoney(d.instAmt)+'</td></tr>'
  +'<tr><td>মোট পরিশোধিত</td><td>'+slipMoney(d.paidTotal)+'</td></tr>'
  +'<tr><td>বাকি ('+slipBn(left)+' কিস্তি)</td><td>'+slipMoney(d.remain)+'</td></tr>'
  +(left>0&&d.nextDue?'<tr><td>পরবর্তী কিস্তির তারিখ</td><td>'+esc(d.nextDue)+'</td></tr>':'')
  +(d.txn?'<tr><td>Transaction ID / রেফারেন্স</td><td>'+esc(d.txn)+'</td></tr>':'')
  +'</table></div>'
  +'<div class="sl-z sl-words"><b>কথায়:</b> '+bnTaka(d.instAmt)+'</div>'
  +'<div class="sl-z sl-sign"><div><div class="sl-ln">প্রদানকারীর স্বাক্ষর<br><b>'+esc(d.name)+'</b></div></div><div style="flex:.55"><span class="sl-seal">সিল</span></div><div><div class="sl-ln">অনুমোদিত স্বাক্ষর ও সিল<br><b>আল হাসানা ফাউন্ডেশন কমিটি</b></div></div></div>'
  +'<div class="sl-z sl-foot">এটি সুদবিহীন কর্জে হাসানার রসিদ। ধন্যবাদ।</div>'
  +'</div></section>'
  +'<div class="sl-cut">✂ এখান থেকে কাটুন</div>'
  +'<section class="sl-copy-b"><div class="sl-inner">'
  +'<div class="sl-b-hdr"><img src="'+LOGO+'" alt=""><div><h2 class="sl-display">আল হাসানা ফাউন্ডেশন</h2><p>ফাউন্ডেশনের কপি (অফিস সংরক্ষণ)</p></div><div class="sl-rt">রসিদ নম্বর<b>'+R+'</b></div></div>'
  +'<div class="sl-grid">'
  +'<div><span>আদায়ের তারিখ</span><b>'+esc(d.paidOn)+'</b></div><div><span>কিস্তির তারিখ</span><b>'+esc(d.dueDate)+'</b></div>'
  +'<div><span>সদস্যের নাম</span><b>'+esc(d.name)+'</b></div><div><span>মোবাইল</span><b>'+ph+'</b></div>'
  +'<div><span>মোট ঋণ</span><b>'+slipMoney(d.loanTotal)+'</b></div><div><span>কিস্তি নম্বর</span><b>'+slipBn(d.instNo)+' / '+slipBn(d.instCount)+'</b></div>'
  +'<div><span>মোট পরিশোধিত</span><b>'+slipMoney(d.paidTotal)+'</b></div><div><span>বাকি</span><b>'+slipMoney(d.remain)+' ('+slipBn(left)+' কিস্তি)</b></div>'
  +'<div><span>মাধ্যম</span><b>'+esc(d.method)+(d.txn?' • '+esc(d.txn):'')+'</b></div><div><span>পরবর্তী কিস্তি</span><b>'+(left>0&&d.nextDue?esc(d.nextDue):'—')+'</b></div>'
  +'</div>'
  +'<div class="sl-b-amt"><strong>'+slipMoney(d.instAmt)+'</strong><span>কথায়: '+bnTaka(d.instAmt)+'</span></div>'
  +'<div class="sl-b-sign"><div><div class="sl-ln">প্রদানকারীর স্বাক্ষর</div></div><div><div class="sl-ln">গ্রহণকারীর স্বাক্ষর</div></div></div>'
  +'</div></section></div>';
}

function fitCopies(){var sh=document.querySelector('#receipt-print .sl-sheet');if(!sh)return;var z=sh.style.zoom;sh.style.zoom='';
  sh.querySelectorAll('.sl-inner').forEach(function(inn){var kids=[].slice.call(inn.children).filter(function(c){return !c.classList.contains('sl-wm');});var s=1;kids.forEach(function(c){c.style.zoom='';});
    while(inn.scrollHeight>inn.clientHeight+1&&s>0.6){s-=0.02;kids.forEach(function(c){c.style.zoom=s;});}});
  sh.style.zoom=z;}

function showReceipt(loanId,idx){
  var l=findLoan(loanId);if(!l)return;idx=Number(idx);var inst=l.ins[idx];if(!inst||!inst.paidOn)return;
  var rp=document.getElementById('receipt-print');if(!rp)return;
  var paidTotal=0,remain=0;
  l.ins.forEach(function(x,k){var a=Number(x.amt)||0;if(k<=idx)paidTotal+=a;else remain+=a;});
  var nx=l.ins[idx+1];
  var d={receiptNo:'AHF-REC-'+l.id+'-'+(idx+1),paidOn:slipBn(fmtDate(inst.paidOn)),name:l.name,phone:l.phone,method:METHODS[inst.method]||inst.method||'',txn:inst.txn||'',loanTotal:l.amount,instNo:idx+1,instCount:l.n,instAmt:inst.amt,paidTotal:paidTotal,remain:remain,dueDate:slipBn(fmtDate(inst.due)),nextDue:nx?slipBn(fmtDate(nx.due)):''};
  rp.hidden=false;
  rp.innerHTML='<div class="sl-wrap"><div class="sl-bar noprint"><button class="btn primary" data-a="printReceipt">প্রিন্ট / PDF সেভ (A4)</button><button class="btn" data-a="closeReceipt">বন্ধ করুন</button></div>'+slipSheet(d)+'</div>';
  var _ps=document.getElementById('slipPageStyle');if(!_ps){_ps=document.createElement('style');_ps.id='slipPageStyle';_ps.textContent='@page{size:A4;margin:0}';document.head.appendChild(_ps);}
  var _sh=rp.querySelector('.sl-sheet');if(_sh){var _k=Math.min(1,(window.innerWidth-24)/794);if(_k<1)_sh.style.zoom=_k;}
  fitCopies();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fitCopies);
  copyTitle='কিস্তি-রসিদ-'+d.receiptNo;
  window.scrollTo(0,0);
}

function appLoan(a){return S.loans.find(function(l){return l.appNo===a.no;})||null;}
var copyTitle='';
function copyText(a,kind){
  var l=kind==='final'?appLoan(a):null;
  var isSch=a.type==='শিক্ষা বৃত্তি';
  if(isSch){
    var m='আসসালামু আলাইকুম '+a.name+'।\nআল হাসানা ফাউন্ডেশন - শিক্ষা বৃত্তি (এককালীন দান)\nআবেদন নম্বর: '+a.no+'\nবৃত্তির পরিমাণ: '+money(a.amount)+' (এককালীন, ফেরত দিতে হবে না)\nশিক্ষা প্রতিষ্ঠান: '+(a.sSchool||'')+' • '+ (a.sClass||'')+'\nকী কাজে: '+(a.sNeed||a.purpose||'')+'\nতারিখ: '+fmtDate(a.createdAt)+'\nঅবস্থা: '+STATUS[a.status][0];
    return m+'\n\nএই বার্তাটি সংরক্ষণ করুন।\n— আল হাসানা ফাউন্ডেশন';
  }
  var m2='আসসালামু আলাইকুম '+a.name+'।\nআল হাসানা ফাউন্ডেশন - '+(l?'চূড়ান্ত আবেদন কপি (অনুমোদিত)':'প্রাথমিক আবেদন কপি')+'\nআবেদন নম্বর: '+a.no+'\nঋণের পরিমাণ: '+money(a.amount)+'\nসময়কাল: '+bn(a.months)+' মাস\nতারিখ: '+fmtDate(a.createdAt)+'\nঅবস্থা: '+STATUS[a.status][0];
  if(l){m2+='\n\nকিস্তির সময়সূচি:\n'+l.ins.map(function(i,k){return bn(k+1)+'. '+fmtDate(i.due)+' - '+money(i.amt);}).join('\n');}
  return m2+'\n\nএই বার্তাটি সংরক্ষণ করুন।\n— আল হাসানা ফাউন্ডেশন';
}
function showAppCopy(appId,kind){
  var a=findApp(appId);if(!a)return;
  var l=(kind==='final'&&a.status==='approved')?appLoan(a):null;
  var isSch=a.type==='শিক্ষা বৃত্তি';
  var rp=document.getElementById('receipt-print');if(!rp)return;
  var title=l?'চূড়ান্ত আবেদন কপি':'প্রাথমিক আবেদন কপি';
  copyTitle=a.no+(l?'-final':'-copy');
  var sched='';
  if(isSch){
    sched='<p class="small" style="margin-top:10px">এককালীন দান - ফেরত দিতে হবে না, কিস্তি নেই।'+(a.status==='rejected'?' এই আবেদনটি বাতিল হয়েছে।':'')+'</p>';
  } else if(l){
    sched='<h3 style="margin:14px 0 4px;font-size:1rem">কিস্তির সময়সূচি (কোন মাসে কত টাকা)</h3><table class="sch"><tr><th>কিস্তি</th><th>মাস</th><th>তারিখ</th><th>টাকা</th><th>অবস্থা</th></tr>'+
      l.ins.map(function(i,k){var mm=Number(i.due.split('-')[1]);return '<tr><td>'+bn(k+1)+'</td><td>'+MONTHS[mm-1]+'</td><td>'+fmtDate(i.due)+'</td><td>'+money(i.amt)+'</td><td>'+(i.paidOn?'পরিশোধিত':'বাকি')+'</td></tr>';}).join('')+
      '<tr><th colspan="3">মোট</th><th colspan="2">'+money(l.ins.reduce(function(x,i){return x+i.amt;},0))+'</th></tr></table>';
  }else{
    sched='<p class="small" style="margin-top:10px">'+(a.status==='rejected'?'এই আবেদনটি বাতিল হয়েছে।':'আবেদন অনুমোদিত হলে কিস্তির সময়সূচিসহ চূড়ান্ত কপি পাবেন। প্রস্তাবিত কিস্তি: মাসে প্রায় '+money(Math.ceil(a.amount/(a.months||1)))+'।')+'</p>';
  }
  rp.hidden=false;
  var dlHtml='';
  if(isSch){
    dlHtml='<dl class="kv"><dt>আবেদন নম্বর</dt><dd><b>'+esc(a.no)+'</b></dd><dt>নাম</dt><dd>'+esc(a.name)+'</dd><dt>মোবাইল</dt><dd>'+bn(esc(a.phone))+'</dd>'+
    '<dt>বৃত্তির পরিমাণ</dt><dd>'+money(a.amount)+' (এককালীন দান)</dd><dt>শিক্ষা প্রতিষ্ঠান</dt><dd>'+esc(a.sSchool||'')+'</dd><dt>শ্রেণি</dt><dd>'+esc(a.sClass||'')+'</dd><dt>কী কাজে</dt><dd>'+esc(a.sNeed||a.purpose||'')+'</dd><dt>আবেদনের তারিখ</dt><dd>'+fmtDate(a.createdAt)+'</dd>'+
    '<dt>অবস্থা</dt><dd>'+STATUS[a.status][0]+'</dd></dl>';
  } else {
    dlHtml='<dl class="kv"><dt>আবেদন নম্বর</dt><dd><b>'+esc(a.no)+'</b></dd><dt>নাম</dt><dd>'+esc(a.name)+'</dd><dt>মোবাইল</dt><dd>'+bn(esc(a.phone))+'</dd>'+
    '<dt>ঋণের পরিমাণ</dt><dd>'+money(a.amount)+'</dd><dt>সময়কাল</dt><dd>'+bn(a.months)+' মাস</dd><dt>আবেদনের তারিখ</dt><dd>'+fmtDate(a.createdAt)+'</dd>'+
    '<dt>অবস্থা</dt><dd>'+STATUS[a.status][0]+'</dd>'+(l?'<dt>ঋণ প্রদানের তারিখ</dt><dd>'+fmtDate(l.disbursed)+'</dd>':'')+'</dl>';
  }
  rp.innerHTML='<div class="receipt"><div class="rhead"><img src="'+LOGO+'" alt=""><div><h2 style="margin:0">আল হাসানা ফাউন্ডেশন</h2><div class="rmeta" style="margin:0">'+(isSch?'শিক্ষা বৃত্তি - এককালীন দান':'কর্জে হাসানা - সুদবিহীন ঋণ')+'</div></div></div>'+
    '<div class="rtitle">'+title+'</div>'+ppWrap(dlHtml)+sched+
    '<div class="signs"><div>'+(a.sig?'<img src="'+a.sig+'" alt="">':'')+'<div class="line">আবেদনকারীর স্বাক্ষর</div></div><div><div class="line">কমিটির স্বাক্ষর</div></div></div>'+
    '<div class="keep">এই কপিটি সংরক্ষণ করুন।</div>'+
    '<div class="actions noprint cprow" style="margin-top:14px"><button class="btn primary" data-a="imgcopy" data-id="'+a.id+'" data-v="'+(l?'final':'pre')+'">ছবি সেভ</button><button class="btn" data-a="printReceipt">PDF / প্রিন্ট</button><button class="btn" data-a="closeReceipt">বন্ধ করুন</button></div>'+
    '<p class="small muted noprint">ফোনে PDF সেভ করতে: PDF ডাউনলোড চাপুন, তারপর প্রিন্ট উইন্ডোতে "Save as PDF" / "PDF হিসেবে সংরক্ষণ" বেছে নিন।</p></div>';
  rp.scrollTop=0;
}
function loadImg(src){return new Promise(function(res){if(!src)return res(null);var im=new Image();im.onload=function(){res(im);};im.onerror=function(){res(null);};im.src=src;});}
function wrapLines(ctx,txt,maxW){var out=[],cur='';String(txt).split(' ').forEach(function(w){var t=cur?cur+' '+w:w;if(ctx.measureText(t).width>maxW&&cur){out.push(cur);cur=w;}else cur=t;});if(cur)out.push(cur);return out;}
async function buildCopyCanvas(a,kind){
  var l=(kind==='final'&&a.status==='approved')?appLoan(a):null;
  var isSch=a.type==='শিক্ষা বৃত্তি';
  var W=900,F='"Noto Sans Bengali","Hind Siliguri","Kalpurush",system-ui,sans-serif';
  var rows;
  if(isSch){
    rows=[['আবেদন নম্বর',a.no],['নাম',a.name],['মোবাইল',bn(a.phone)],['বৃত্তির পরিমাণ',money(a.amount)+' (এককালীন দান)'],['শিক্ষা প্রতিষ্ঠান',a.sSchool||''],['শ্রেণি',a.sClass||''],['আবেদনের তারিখ',fmtDate(a.createdAt)],['অবস্থা',STATUS[a.status][0]]];
  } else {
    rows=[['আবেদন নম্বর',a.no],['নাম',a.name],['মোবাইল',bn(a.phone)],['ঋণের পরিমাণ',money(a.amount)],['সময়কাল',bn(a.months)+' মাস'],['আবেদনের তারিখ',fmtDate(a.createdAt)],['অবস্থা',STATUS[a.status][0]]];
  }
  if(l)rows.push(['ঋণ প্রদানের তারিখ',fmtDate(l.disbursed)]);
  var H=330+rows.length*52+(l?(l.ins.length+3)*50+40:130)+300;
  var c=document.createElement('canvas');c.width=W;c.height=H;var x=c.getContext('2d');
  x.fillStyle='#fff';x.fillRect(0,0,W,H);
  x.fillStyle='#0f5c45';x.fillRect(0,0,W,12);
  var lg=await loadImg(LOGO);if(lg){x.save();x.beginPath();x.arc(80,90,48,0,7);x.clip();x.drawImage(lg,32,42,96,96);x.restore();}
  x.fillStyle='#111';x.textBaseline='alphabetic';x.font='bold 38px '+F;x.fillText('আল হাসানা ফাউন্ডেশন',150,88);
  x.fillStyle='#555';x.font='24px '+F;x.fillText(isSch?'শিক্ষা বৃত্তি - এককালীন দান':'কর্জে হাসানা - সুদবিহীন ঋণ',150,124);
  x.fillStyle='#0f5c45';x.fillRect(40,158,W-80,3);
  x.fillStyle='#e8f3ee';x.fillRect(40,184,W-80,64);x.fillStyle='#0f5c45';x.font='bold 32px '+F;x.textAlign='center';x.fillText(l?'চূড়ান্ত আবেদন কপি':'প্রাথমিক আবেদন কপি',W/2,228);x.textAlign='left';
  var y=300;
  rows.forEach(function(r,i){x.fillStyle='#666';x.font='26px '+F;x.fillText(r[0],50,y);x.fillStyle='#111';x.font=(i===0?'bold ':'')+'28px '+F;x.fillText(String(r[1]),330,y);y+=52;});
  y+=10;
  if(l){
    x.fillStyle='#111';x.font='bold 28px '+F;x.fillText('কিস্তির সময়সূচি (কোন মাসে কত টাকা)',50,y);y+=24;
    var cols=[50,150,300,540,700],hd=['কিস্তি','মাস','তারিখ','টাকা','অবস্থা'];
    x.fillStyle='#f2f2f2';x.fillRect(40,y,W-80,46);x.strokeStyle='#ccc';x.lineWidth=1;
    x.fillStyle='#111';x.font='bold 24px '+F;hd.forEach(function(h,i){x.fillText(h,cols[i],y+31);});y+=46;
    x.font='24px '+F;
    l.ins.forEach(function(i,k){var mm=Number(i.due.split('-')[1]);x.strokeRect(40,y,W-80,46);x.fillStyle='#111';
      [bn(k+1),MONTHS[mm-1],fmtDate(i.due),money(i.amt),i.paidOn?'পরিশোধিত':'বাকি'].forEach(function(t,j){x.fillText(t,cols[j],y+31);});y+=46;});
    x.fillStyle='#f2f2f2';x.fillRect(40,y,W-80,46);x.strokeRect(40,y,W-80,46);x.fillStyle='#111';x.font='bold 24px '+F;x.fillText('মোট',cols[0],y+31);x.fillText(money(l.ins.reduce(function(s2,i){return s2+i.amt;},0)),cols[3],y+31);y+=70;
  }else{
    x.fillStyle='#333';x.font='24px '+F;
    var footTxt=isSch?(a.status==='rejected'?'এই আবেদনটি বাতিল হয়েছে।':'এককালীন দান - ফেরত দিতে হবে না, কিস্তি নেই।'):(a.status==='rejected'?'এই আবেদনটি বাতিল হয়েছে।':'আবেদন অনুমোদিত হলে কিস্তির সময়সূচিসহ চূড়ান্ত কপি পাবেন। প্রস্তাবিত কিস্তি: মাসে প্রায় '+money(Math.ceil(a.amount/(a.months||1)))+'।');
    wrapLines(x,footTxt,W-100).forEach(function(t){x.fillText(t,50,y);y+=36;});
    y+=40;
  }
  y+=70;
  var sg=await loadImg(a.sig);if(sg){var r=Math.min(260/sg.width,90/sg.height);x.drawImage(sg,100,y-90,sg.width*r,sg.height*r);}
  x.strokeStyle='#333';x.lineWidth=2;x.beginPath();x.moveTo(60,y);x.lineTo(400,y);x.moveTo(500,y);x.lineTo(840,y);x.stroke();
  x.fillStyle='#444';x.font='22px '+F;x.textAlign='center';x.fillText('আবেদনকারীর স্বাক্ষর',230,y+32);x.fillText('কমিটির স্বাক্ষর',670,y+32);
  y+=80;x.setLineDash([8,6]);x.strokeStyle='#999';x.lineWidth=1.5;x.strokeRect(40,y,W-80,56);x.setLineDash([]);x.fillStyle='#444';x.fillText('এই কপিটি সংরক্ষণ করুন।  |  '+a.no,W/2,y+37);x.textAlign='left';
  var out=document.createElement('canvas');out.width=W;out.height=y+90;out.getContext('2d').drawImage(c,0,0);return out;
}
async function saveCopyImage(appId,kind){
  var a=findApp(appId);if(!a)return;
  try{
    var cv=await buildCopyCanvas(a,kind);
    var blob=await new Promise(function(r){cv.toBlob(r,'image/png');});
    var name=a.no+(kind==='final'?'-final':'-copy')+'.png';
    var ios=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
    if(ios&&navigator.canShare){var f=new File([blob],name,{type:'image/png'});if(navigator.canShare({files:[f]})){try{await navigator.share({files:[f],title:'আবেদন কপি'});return;}catch(e){if(e&&e.name==='AbortError')return;}}}
    var u=URL.createObjectURL(blob),el=document.createElement('a');el.href=u;el.download=name;document.body.appendChild(el);el.click();el.remove();setTimeout(function(){URL.revokeObjectURL(u);},4000);
    toast('ছবি সেভ হয়েছে। গ্যালারি বা ডাউনলোডে দেখুন।');
  }catch(e){toast('ছবি বানানো যায়নি। PDF বাটন ব্যবহার করুন।');}
}
function copyBtns(a){
  var b='<button class="btn sm" data-a="appcopy" data-id="'+a.id+'" data-v="pre">আবেদন কপি (PDF)</button>';
  if(a.status==='approved'&&appLoan(a))b+='<button class="btn sm primary" data-a="appcopy" data-id="'+a.id+'" data-v="final">চূড়ান্ত কপি (কিস্তিসহ)</button>';
  return '<div class="actions">'+b+'</div>';
}
function doAdminLogin(){
  var emEl=document.getElementById('al-em'), pwEl=document.getElementById('al-pw');
  var em=(emEl?emEl.value.trim().toLowerCase():''); var pw=(pwEl?pwEl.value:'');
  adminAuthEmail=em;
  if(!em||!pw){adminAuthMsg='ইমেইল ও পাসওয়ার্ড দিন।';render();return;}
  if(FB.cfg && FB.on){
    FB.auth.signInWithEmailAndPassword(em,pw).catch(function(e){adminAuthMsg=fbAuthMsg(e);render();});
    return;
  }
  var adm=(S.admins||[]).filter(function(x){return x.email.toLowerCase()===em;})[0];
  if(!adm){adminAuthMsg='এই ইমেইলে কোনো Admin নেই। Super Admin-কে বলুন যোগ করতে।';render();return;}
  if(!adm.pwHash){adminAuthMsg='এই Admin-এর পাসওয়ার্ড সেট হয়নি। "পাসওয়ার্ড সেট"-এ গিয়ে পাসওয়ার্ড বানান।';adminAuthMode='setpw';render();return;}
  if(adm.pwHash!==hashPw(pw)){adminAuthMsg='পাসওয়ার্ড ঠিক নয়।';render();return;}
  curAdmin={name:adm.name,email:adm.email,role:(adm.email.toLowerCase()===SUPER_ADMIN_EMAIL?'super':normRole(adm.role))};authed=true;adminAuthMsg='';adminAuthMode='login';
  addHistory('login','Admin Panel','লগইন করলেন');
  save();render();window.scrollTo(0,0);toast('স্বাগতম, '+adm.name);
}
function doAdminSetPw(){
  var emEl=document.getElementById('sp-em'), pwEl=document.getElementById('sp-pw'), pw2El=document.getElementById('sp-pw2');
  var em=(emEl?emEl.value.trim().toLowerCase():'');
  adminAuthEmail=em;
  if(FB.cfg && FB.on){adminAuthMsg='Firebase মোডে "ইমেইলে লিংক পাঠান" চাপলে ইমেইলে লিংক যাবে।';render();return;}
  var pw=(pwEl?pwEl.value:''); var pw2=(pw2El?pw2El.value:'');
  if(!em){adminAuthMsg='ইমেইল দিন।';render();return;}
  var adm=(S.admins||[]).filter(function(x){return x.email.toLowerCase()===em;})[0];
  if(!adm){adminAuthMsg='এই ইমেইলে কোনো Admin নেই।';render();return;}
  if(pw.length<6){adminAuthMsg='পাসওয়ার্ড কমপক্ষে ৬ অক্ষর দিন।';render();return;}
  if(pw!==pw2){adminAuthMsg='দুইবার একই পাসওয়ার্ড দিন।';render();return;}
  adm.pwHash=hashPw(pw);adm.status='active';
  addHistory('password_set','Admin','পাসওয়ার্ড সেট করলেন');
  save();adminAuthMsg='';adminAuthMode='login';render();toast('পাসওয়ার্ড সেট হয়েছে। এখন লগইন করুন।');
}
function doAdminSendLink(){
  var em=(document.getElementById('sp-em')?document.getElementById('sp-em').value.trim().toLowerCase():'')||adminAuthEmail;
  if(!em){adminAuthMsg='ইমেইল দিন।';render();return;}
  if(!FB.on){adminAuthMsg='Firebase সংযোগ নেই।';render();return;}
  FB.auth.sendPasswordResetEmail(em).then(function(){adminAuthMsg='';toast('ইমেইলে লিংক গেছে। Gmail খুলে লিংকে ক্লিক করে পাসওয়ার্ড বানান।');adminAuthMode='login';render();}).catch(function(e){adminAuthMsg=fbAuthMsg(e);render();});
}
/* "NaN" শুধু দেখানো লেখা ও ঘরের মান থেকে মুছবে। ছবির কোড (src) ছোঁবে না। */
function stripNaN(root){
  var w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,null),n,list=[];
  while((n=w.nextNode())){if(n.nodeValue.indexOf('NaN')!==-1)list.push(n);}
  list.forEach(function(t){t.nodeValue=t.nodeValue.replace(/NaN/g,'');});
  root.querySelectorAll('[value]').forEach(function(e){var v=e.getAttribute('value');if(v&&v.indexOf('NaN')!==-1){e.setAttribute('value',v.replace(/NaN/g,''));if('value' in e&&String(e.value).indexOf('NaN')!==-1)e.value=String(e.value).replace(/NaN/g,'');}});
}
function render(){
  if(window._picking){window._pendRender=true;return;}
  var gated=(LOGIN_ENABLED&&!user);
  var fbInline=!gated&&FB.cfg&&!FB.uid&&(route==='apply'||route==='myloan');
  document.body.classList.toggle('gate-inline',fbInline);
  document.body.classList.toggle('gating',gated);
  document.getElementById('gate').hidden=!gated;
  document.querySelector('header.top').hidden=gated||route==='muslim';
  document.getElementById('nav').hidden=gated;
  document.querySelector('main').hidden=gated;
  if(gated){renderGate();return;}
  renderNav();
  if(fbInline){document.getElementById('app').innerHTML=fbGatePage();return;}
  var _sw=document.getElementById('themeSwitch');if(_sw)_sw.setAttribute('aria-checked',document.documentElement.getAttribute('data-theme')==='dark'?'true':'false');
  try{var _appEl=document.getElementById('app');_appEl.innerHTML=VIEWS[route]();stripNaN(_appEl);}
  catch(err){document.getElementById('app').innerHTML='<section class="card stack"><h3>পেজ খুলতে সমস্যা হয়েছে</h3><p class="muted">ফোনে জমা থাকা পুরোনো ডেমো ডেটার সাথে নতুন ভার্সন মিলছে না। নিচের বাটনে ডেটা রিসেট করে আবার চেষ্টা করুন।</p><p class="small muted">'+esc(String(err&&err.message||err))+'</p><div class="actions"><button class="btn primary" data-a="hardreset">ডেটা রিসেট করুন</button></div></section>';}
  if(window._dotsTarget){var _dt=window._dotsTarget;window._dotsTarget=null;setTimeout(function(){var _de=document.getElementById(_dt);if(_de)_de.scrollIntoView({behavior:'smooth',block:'start'});},100);}
  if(route==='myloan'){initSlides();}
  if(route==='home'){initHomeSlider();}
  if(route==='muslim'&&window.MuslimView){window.MuslimView.init();}
  if(route==='apply'&&step===4&&!lastApp)initSig();
  if(route==='apply'&&step===2&&!lastApp)updPreview();
}
function readHash(){var h=location.hash.slice(1);route=VIEWS[h]?h:'home';}
function toast(m,ms){var t=document.getElementById('toast');t.textContent=m;t.hidden=false;clearTimeout(toast.t);toast.t=setTimeout(function(){t.hidden=true;},ms||2400);}
function findApp(id){return S.apps.find(function(a){return a.id===id;});}
function findLoan(id){return S.loans.find(function(l){return l.id===id;});}

document.addEventListener('click',function(e){
  if(panelOpen&&!e.target.closest('#npanel')&&!e.target.closest('#bell'))closePanel();
  var _dmC=document.getElementById('dotsMenu');if(_dmC&&!_dmC.hidden&&!e.target.closest('#dotsMenu')&&!e.target.closest('#dotsBtn')){_dmC.hidden=true;var _dbC=document.getElementById('dotsBtn');if(_dbC)_dbC.setAttribute('aria-expanded','false');}
  var el=e.target.closest('[data-a]');if(!el||el.type==='checkbox')return;
  var a=el.dataset.a,id=el.dataset.id,t=todayStr();
  if(a!=='del'&&a!=='reset')pending=null;
  switch(a){
    case 'ulogout':fbSignOut();user=null;myLoanAuth=null;myLoanErr='';try{sessionStorage.removeItem('ahf-user');sessionStorage.removeItem('ahf-myloan');}catch(x){}authed=false;gs=newGate();render();window.scrollTo(0,0);break;
    case 'myloan-logout':fbSignOut();myLoanAuth=null;myLoanErr='';myLoanPhone='';myLoanNo='';pending=null;try{sessionStorage.removeItem('ahf-myloan');}catch(x){}render();window.scrollTo(0,0);toast('আপনি বের হয়ে গেছেন।');break;
    case 'gfbopen':gs.open=true;gs.mode=el.dataset.m==='reg'?'reg':'login';gs.err={};renderGate();break;
    case 'gfbclose':gs.open=false;gs.err={};renderGate();break;
    case 'gfbmode':gs.mode=gs.mode==='reg'?'login':'reg';gs.err={};renderGate();break;
    case 'gfbhome':route='home';try{history.replaceState(null,'','#home');}catch(x){}render();window.scrollTo(0,0);break;
    case 'gfbseba':route='seba';try{history.replaceState(null,'','#seba');}catch(x){}render();window.scrollTo(0,0);break;
    case 'gback':gs.step=1;gs.err={};renderGate();break;
    case 'gresend':if(Date.now()-gs.sentAt>=30000){gs.code=newCode();gs.sentAt=Date.now();toast('নতুন কোড পাঠানো হয়েছে');renderGate();}break;
    case 'sigclear':draft.sig='';render();break;
    case 'pickloan':myLoanId=el.dataset.v||null;render();break;
    case 'slprev':var sc=document.getElementById('slides');if(sc)slideTo(Math.max(0,curSlide(sc)-1),true);break;
    case 'slnext':var sn=document.getElementById('slides');if(sn)slideTo(Math.min(sn.children.length-1,curSlide(sn)+1),true);break;
    case 'tdetail':typeOpen=Number(el.dataset.v);renderSheet();break;
    case 'tclose':typeOpen=-1;renderSheet();break;
    case 'open-als':typeOpen=-1;renderSheet();route='als';try{history.replaceState(null,'','#als');}catch(x){}render();window.scrollTo(0,0);break;
    case 'alsopen':alsOpen=(alsOpen===id)?'':id;render();break;
    case 'alsf':alsF=el.dataset.v||'all';render();break;
    case 'alsc':alsC=el.dataset.v||'all';render();break;
    case 'als-st':alsSetStatus(id,el.dataset.v);break;
    case 'als-del':alsDelete(id);break;
    case 'als-copy':showAlsCopy(id);break;
    case 'als-img':saveAlsImage(id);break;
    case 'als-csv':alsCsv();break;
    case 'loantype':typeOpen=-1;renderSheet();draft.type=el.dataset.v;lastApp=null;step=1;location.hash='#apply';break;
    case 'applyGeneral':lastApp=null;step=1;location.hash='#apply';break;
    case 'dotsMenu':var _dm=document.getElementById('dotsMenu');var _db=document.getElementById('dotsBtn');if(_dm){var _o=_dm.hidden;_dm.hidden=!_o;if(_db)_db.setAttribute('aria-expanded',_o?'true':'false');}break;
    case 'memOpen':openMemPopup(id);break;
    case 'memBio':if(!canManageCommittee()){toast('কমিটি ম্যানেজ শুধু Admin / Super Admin করতে পারবেন।');break;}var _mb=S.committee.find(function(x){return x.id===id;});var _bi=document.getElementById('mem-bio-'+id);if(_mb&&_bi){_mb.bio=_bi.value.trim();addHistory('committee_edit',_mb.name,'পরিচিতি বদলালেন');save();toast('পরিচিতি সেভ হয়েছে।');}break;
    case 'memGender':if(!canManageCommittee()){toast('কমিটি ম্যানেজ শুধু Admin / Super Admin করতে পারবেন।');break;}var _mg=S.committee.find(function(x){return x.id===id;});if(_mg){_mg.gender=memGender(_mg)==='f'?'m':'f';addHistory('committee_edit',_mg.name,'লিঙ্গ বদলালেন');save();render();}break;
    case 'memPhotoRemove':if(!canManageCommittee()){toast('ছবি বাতিল শুধু Admin / Super Admin করতে পারবেন।');break;}var _mr=S.committee.find(function(x){return x.id===id;});if(_mr){_mr.photo='';addHistory('committee_edit',_mr.name,'ছবি বাদ দিলেন');save();render();toast('ছবি বাদ দেওয়া হয়েছে।');}break;
    case 'donateShow':donateOpen=true;render();setTimeout(function(){var _dm=document.getElementById('donate-methods');if(_dm)_dm.scrollIntoView({behavior:'smooth',block:'start'});},80);break;
    case 'donateHide':donateOpen=false;render();window.scrollTo(0,0);break;
    case 'openPay':(function(){var _v=el.dataset.v||'';try{if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(_v);}catch(x){}toast('নম্বর কপি হয়েছে: '+_v+'। অ্যাপ খোলা হচ্ছে…');})();break;
    case 'copyDonate':(function(){var _v=el.dataset.v||'';function _done(){toast('নম্বর কপি হয়েছে: '+_v);}if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(_v).then(_done).catch(function(){var _ta=document.createElement('textarea');_ta.value=_v;document.body.appendChild(_ta);_ta.select();try{document.execCommand('copy');_done();}catch(e){toast(_v);}document.body.removeChild(_ta);});}else{var _ta2=document.createElement('textarea');_ta2.value=_v;document.body.appendChild(_ta2);_ta2.select();try{document.execCommand('copy');_done();}catch(e){toast(_v);}document.body.removeChild(_ta2);}})();break;
    case 'dotsGo':if(el.dataset.v==='admin'){var _dm0=document.getElementById('dotsMenu');if(_dm0)_dm0.hidden=true;location.hash='#admin';break;}if(el.dataset.v==='donation'){var _dmD=document.getElementById('dotsMenu');if(_dmD)_dmD.hidden=true;var _dbD=document.getElementById('dotsBtn');if(_dbD)_dbD.setAttribute('aria-expanded','false');location.hash='#donation';break;}if(el.dataset.v==='nothipotro'){var _dmN=document.getElementById('dotsMenu');if(_dmN)_dmN.hidden=true;var _dbN=document.getElementById('dotsBtn');if(_dbN)_dbN.setAttribute('aria-expanded','false');location.hash='#nothipotro';break;}var _tgt='sec-'+el.dataset.v;var _dm2=document.getElementById('dotsMenu');if(_dm2)_dm2.hidden=true;var _db2=document.getElementById('dotsBtn');if(_db2)_db2.setAttribute('aria-expanded','false');if(route!=='home'){window._dotsTarget=_tgt;location.hash='#home';}else{var _el=document.getElementById(_tgt);if(_el)_el.scrollIntoView({behavior:'smooth',block:'start'});}break;
    case 'fabToggle':var _fm=document.getElementById('fabMenu');var _fb=document.getElementById('fabBtn');if(_fm&&_fb){var _open=_fm.hidden;_fm.hidden=!_open;_fb.setAttribute('aria-expanded',_open?'true':'false');_fb.innerHTML=_open?'✕':'<svg viewBox="0 0 24 24" width="24" height="24" fill="#fff" aria-hidden="true"><path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"/></svg>';}break;
    case 'theme':var _cur=document.documentElement.getAttribute('data-theme');var _nxt=_cur==='dark'?'light':'dark';document.documentElement.setAttribute('data-theme',_nxt);try{localStorage.setItem('ahf-theme',_nxt);}catch(e){}el.setAttribute('aria-checked',_nxt==='dark'?'true':'false');break;
    case 'receipt':showReceipt(id,el.dataset.idx);break;
    case 'nothiView':nothiOpen(id);break;
    case 'nothiPrint':nothiPrint(id);break;
    case 'nothiShare':nothiShare(id);break;
    case 'appShare':shareApp();break;
    case 'nothiEdit':nothiEditId=id;adminTab='nothipotro';render();window.scrollTo(0,0);break;
    case 'nothiCancel':nothiEditId='';render();break;
    case 'nothiToggle':var _nt=nothiById(id);if(_nt){_nt.active=_nt.active===false?true:false;addHistory('nothi_toggle',_nt.title,_nt.active?'নথি চালু করলেন':'নথি বন্ধ রাখলেন');save();render();toast(_nt.active?'নথি চালু হয়েছে।':'নথি বন্ধ রাখা হয়েছে।');}break;
    case 'nothiDel':if(!isAdminRole()){toast('নথি মোছা শুধু Admin / Super Admin করতে পারবেন।');break;}if(pending==='nothi'+id){var _nd=nothiById(id);S.nothipotro=S.nothipotro.filter(function(x){return x.id!==id;});addHistory('nothi_delete',_nd?_nd.title:id,'নথি মুছলেন');save();pending=null;toast('নথি মুছে ফেলা হয়েছে');}else{pending='nothi'+id;}render();break;
    case 'adminGoSetPw':adminAuthMode='setpw';adminAuthMsg='';render();break;
    case 'adminBackLogin':adminAuthMode='login';adminAuthMsg='';render();break;
    case 'adminSendLink':doAdminSendLink();break;
    case 'adminDel':var _tad=(S.admins||[]).filter(function(x){return x.id===id;})[0];if(!_tad)break;var _tr=normRole(_tad.role);if(_tr==='super'){toast('Super Admin-কে সরানো যাবে না।');break;}if(_tr==='admin'&&!canManageAdmins()){toast('শুধু Super Admin, Admin সরাতে পারবেন।');break;}if(_tr==='moderator'&&!canManageModerators()){toast('শুধু Admin / Super Admin, Moderator সরাতে পারবেন।');break;}if(_tad.email===curAdmin.email){toast('নিজের অ্যাকাউন্ট সরানো যাবে না।');break;}if(pending==='admin'+id){S.admins=S.admins.filter(function(x){return x.id!==id;});addHistory(_tr==='moderator'?'moderator_remove':'admin_remove',_tad?_tad.email:id,(_tr==='moderator'?'Moderator':'Admin')+' সরানো হলো');save();pending=null;toast((_tr==='moderator'?'Moderator':'Admin')+' সরানো হয়েছে');}else{pending='admin'+id;}render();break;
    case 'hardreset':try{localStorage.removeItem(KEY);sessionStorage.clear();}catch(x){}location.reload();break;
    case 'imgcopy':saveCopyImage(id,el.dataset.v);break;
    case 'appcopy':showAppCopy(id,el.dataset.v);break;
    case 'wacopy':var wa=findApp(id);if(wa)window.open(waLink(wa.phone,copyText(wa,el.dataset.v)),'_blank');break;
    case 'printReceipt':var _ot=document.title;if(copyTitle)document.title=copyTitle;window.print();setTimeout(function(){document.title=_ot;},1500);break;
    case 'closeReceipt':var _rp=document.getElementById('receipt-print');if(_rp){_rp.hidden=true;_rp.innerHTML='';}var _pps=document.getElementById('slipPageStyle');if(_pps)_pps.remove();copyTitle='';break;
    case 'bell':var _dmB=document.getElementById('dotsMenu');if(_dmB)_dmB.hidden=true;var _dbB=document.getElementById('dotsBtn');if(_dbB)_dbB.setAttribute('aria-expanded','false');if(panelOpen)closePanel();else openPanel();break;
    case 'enable-push':fcmRequestPermission();break;
    case 'next':if(validate()){step++;window.scrollTo(0,0);}render();break;
    case 'back':step--;errs={};window.scrollTo(0,0);render();break;
    case 'submit':if(validate()){submitApp();window.scrollTo(0,0);}render();break;
    case 'newapp':lastApp=null;lookupHtml='';step=1;render();break;
    case 'year':benYear=el.dataset.v;render();break;
    case 'logout':fbSignOut();authed=false;curAdmin=null;pending=null;adminAuthMode='login';render();toast('অ্যাডমিন থেকে বের হয়ে গেছেন।');break;
    case 'loanopen':loanOpen=(loanOpen===id)?'':id;render();break;
    case 'loanf':loanF=el.dataset.v;loanOpen='';render();break;
    case 'atab':var _nt=el.dataset.v;if(isModerator()&&(_nt==='mem'||_nt==='history'||_nt==='admins')){toast('Moderator-রা এই ট্যাব দেখতে পারবেন না।');break;}if((_nt==='pay'||_nt==='hijri')&&!isSuperAdmin()){toast('এই ট্যাব শুধু Super Admin দেখতে পারবেন।');break;}if(!isSuperRole()&&(_nt==='fund'||_nt==='history'||_nt==='admins')){toast('এই ট্যাব শুধু Super Admin দেখতে পারবেন।');break;}adminTab=_nt;render();break;
    case 'review':var ra=findApp(id);ra.status='under_review';addHistory('app_review',ra?ra.no:id,'Abedon jachai shuru');var n1=document.getElementById('note-'+id);if(n1)ra.note=n1.value;save();toast('যাচাই শুরু হয়েছে');render();break;
    case 'reject':if(!canApprove()){toast('অনুমোদন / বাতিল শুধু Admin / Super Admin করতে পারবেন।');break;}var rj=findApp(id);var n2=document.getElementById('note-'+id);rj.note=n2?n2.value:'';rj.status='rejected';addHistory('app_reject',rj?rj.no:id,'আবেদন বাতিল');save();toast('আবেদন বাতিল হয়েছে');render();break;
    case 'saveProposal':{
      var _sa=findApp(id);if(!_sa)break;
      if(_sa.type==='শিক্ষা বৃত্তি'){toast('বৃত্তিতে কিস্তি নেই।');break;}
      var _pa=document.getElementById('prop-amt-'+id),_pm=document.getElementById('prop-months-'+id),_pf=document.getElementById('prop-first-'+id);
      var _va=Number(toEn(_pa?_pa.value:'')),_vm=parseInt(toEn(_pm?_pm.value:''),10),_vf=_pf?_pf.value:'';
      if(!(_va>=1000)){toast('কমপক্ষে ১,০০০ টাকা লিখুন।');break;}
      if(!(_vm>=1&&_vm<=36)){toast('১ থেকে ৩৬ কিস্তির মধ্যে লিখুন।');break;}
      if(!_vf){toast('প্রথম কিস্তির তারিখ দিন।');break;}
      if(_vf<t){toast('প্রথম কিস্তির তারিখ আজকের আগের হতে পারবে না।');break;}
      _sa.proposal={amount:_va,months:_vm,firstDate:_vf,by:curAdmin?curAdmin.name:'',byEmail:curAdmin?curAdmin.email:'',at:Date.now()};
      if(_sa.status==='submitted')_sa.status='under_review';
      var _nP=document.getElementById('note-'+id);if(_nP)_sa.note=_nP.value;
      addHistory('app_proposal',_sa?_sa.no:id,'Jachai proposal: '+money(_va)+' / '+bn(_vm)+' কিস্তি / প্রথম '+_vf+' (Abedon: '+money(_sa.amount)+' / '+bn(_sa.months)+' কিস্তি)');
      save();toast('প্রস্তাব সেভ হয়েছে। ফাইনাল অ্যাপ্রুভ করবে Admin / Super Admin।');render();break;}
    case 'clearProposal':{
      var _ca=findApp(id);if(!_ca)break;
      _ca.proposal=null;
      addHistory('app_proposal_clear',_ca?_ca.no:id,'প্রস্তাব বাতিল - আবেদনকারীর চাওয়া মান ফিরিয়ে আনা হলো');
      save();toast('আবেদনকারীর আগের শর্ত ফিরিয়ে আনা হয়েছে।');render();break;}
    case 'approve':
      if(!canApprove()){toast('অনুমোদন শুধু Admin / Super Admin করতে পারবেন।');break;}
      var ap=findApp(id);var n3=document.getElementById('note-'+id);ap.note=n3?n3.value:'';
      var _finalAmt=ap.amount,_finalMonths=ap.months,_finalFirst=addMonths(t,1),_usedProposal=false;
      if(ap.proposal){_finalAmt=ap.proposal.amount;_finalMonths=ap.proposal.months;_finalFirst=ap.proposal.firstDate||_finalFirst;_usedProposal=true;}
      var _pAmtEl=document.getElementById('prop-amt-'+id),_pMonEl=document.getElementById('prop-months-'+id),_pFirstEl=document.getElementById('prop-first-'+id);
      if(_pAmtEl&&_pMonEl&&_pFirstEl){
        var _la=Number(toEn(_pAmtEl.value)),_lm=parseInt(toEn(_pMonEl.value),10),_lf=_pFirstEl.value;
        if(_la>=1000&&_lm>=1&&_lm<=36&&_lf){
          if(_la!==ap.amount||_lm!==ap.months||_lf!==_finalFirst){
            _finalAmt=_la;_finalMonths=_lm;_finalFirst=_lf;_usedProposal=true;
            ap.proposal={amount:_la,months:_lm,firstDate:_lf,by:curAdmin?curAdmin.name:'',byEmail:curAdmin?curAdmin.email:'',at:Date.now()};
          }
        }
      }
      if(!_finalFirst||_finalFirst<t){toast('প্রথম কিস্তির তারিখ আজকের আগের হতে পারবে না।');break;}
      ap.status='approved';ap.finalAmount=_finalAmt;ap.finalMonths=_finalMonths;ap.finalFirst=_finalFirst;
      if(isScholarshipType(ap.type)){addHistory('app_approve',ap?ap.no:id,'শিক্ষা বৃত্তি অনুমোদন - এককালীন দান');save();toast('শিক্ষা বৃত্তি অনুমোদিত হয়েছে। এটি ঋণ নয়, তাই কিস্তির তালিকা তৈরি হবে না।');render();break;}
      S.loans.push({id:'L'+Date.now(),uid:ap.uid||'',appNo:ap.no,name:ap.name,phone:toWa(ap.wa||ap.phone),amount:_finalAmt,n:_finalMonths,disbursed:t,ins:schedule(_finalAmt,_finalMonths,_finalFirst),consent:false,origAmount:ap.amount,origMonths:ap.months});
      addHistory('app_approve',ap?ap.no:id,_usedProposal?'আবেদন অনুমোদন - চূড়ান্ত: '+money(_finalAmt)+' / '+bn(_finalMonths)+' কিস্তি / প্রথম '+_finalFirst+' (আবেদনকারী চেয়েছিলেন: '+money(ap.amount)+' / '+bn(ap.months)+' কিস্তি)':'আবেদন অনুমোদন করলেন');
      save();toast('অনুমোদিত। ফাইনাল শর্তে কিস্তির সময়সূচি তৈরি হয়েছে।');render();break;
    case 'payin':
      var ln=findLoan(id),nx=nextUnpaid(ln);if(nx){nx.paidOn=t;nx.method=document.getElementById('m-'+id).value;var _tx=document.getElementById('txn-'+id);if(_tx)nx.txn=_tx.value.trim();addHistory('pay_in',ln&&ln.name?ln.name:id,money(nx.amt)+' কিস্তি আদায় এন্ট্রি');save();toast(money(nx.amt)+' আদায় এন্ট্রি হয়েছে');}render();break;
    case 'del':
      if(isModerator()&&(el.dataset.k==='don'||el.dataset.k==='noti'||el.dataset.k==='mem')){toast('Moderator-রা মুছতে পারবেন না। শুধু Admin / Super Admin মুছতে পারবেন।');break;}
      var key=el.dataset.k+id;
      if(pending!==key){pending=key;render();return;}
      if(el.dataset.k==='don'){S.donations=S.donations.filter(function(d){return d.id!==id;});addHistory('fund_delete',id,'অনুদান মুছলেন');}
      else if(el.dataset.k==='noti'){delNoti(id);addHistory('notification_delete',id,'নোটিফিকেশন মুছলেন');}
      else{var _cmd=S.committee.find(function(m){return m.id===id;});S.committee=S.committee.filter(function(m){return m.id!==id;});addHistory('committee_delete',_cmd?_cmd.name:id,'কমিটি সদস্য মুছলেন');}
      pending=null;save();toast('মুছে ফেলা হয়েছে');render();break;
    case 'reset':
      if(FB.cfg){toast('লাইভ ডাটা রিসেট করা যায় না।');return;}
      if(pending!=='reset'){pending='reset';render();return;}
      S=seed();save();pending=null;toast('ডেমো ডেটা ফিরে এসেছে');render();break;
  }
});
document.addEventListener('input',function(e){var t=e.target;if(t&&/^m-(name|role|phone|bio)$/.test(t.id)){(window._memDraft=window._memDraft||{})[t.id]=t.value;}},true);
document.addEventListener('change',function(e){var t=e.target;if(t&&t.name==='m-gender'){(window._memDraft=window._memDraft||{}).g=t.value;}},true);
document.addEventListener('click',function(e){var t=e.target;if(t&&t.closest&&(t.closest('label.mem-upload-label')||t.type==='file')){window._picking=true;clearTimeout(window._pickT);window._pickT=setTimeout(function(){window._picking=false;},120000);}},true);
window.addEventListener('focus',function(){if(window._picking){clearTimeout(window._pickT);window._pickT=setTimeout(function(){window._picking=false;if(window._pendRender){window._pendRender=false;render();}},4000);}});
document.addEventListener('input',function(e){
  var el=e.target;if(el&&el.id==='loan-q'){var pos=el.selectionStart;loanQ=el.value;loanOpen='';render();var n=document.getElementById('loan-q');if(n){n.focus();try{n.setSelectionRange(pos,pos);}catch(x){}}}
  if(el&&el.id&&el.id.indexOf('prop-')===0){
    var _pid=el.id.replace('prop-amt-','').replace('prop-months-','').replace('prop-first-','');
    var _aEl=document.getElementById('prop-amt-'+_pid),_mEl=document.getElementById('prop-months-'+_pid),_fEl=document.getElementById('prop-first-'+_pid);
    var _pv=document.getElementById('prop-prev-'+_pid),_pfv=document.getElementById('prop-prev-first-'+_pid);
    if(_aEl&&_mEl&&_pv){var _av=Number(toEn(_aEl.value)),_mv=parseInt(toEn(_mEl.value),10);if(_av>0&&_mv>0)_pv.textContent=money(Math.ceil(_av/_mv));}
    if(_fEl&&_pfv&&_fEl.value)_pfv.textContent=fmtDate(_fEl.value);
  }
});
document.addEventListener('keydown',function(e){var el=e.target;if(el&&el.classList&&el.classList.contains('lrow')&&(e.key==='Enter'||e.key===' ')){e.preventDefault();el.click();}});
document.addEventListener('change',function(e){
  var el=e.target;
  if(el.dataset&&el.dataset.a==='consent'){var l=findLoan(el.dataset.id);l.consent=el.checked;save();toast(l.consent?'তালিকায় নাম দেখানো হবে':'তালিকায় নাম গোপন থাকবে');}
  if(el.type==='file'){window._picking=false;clearTimeout(window._pickT);}
  if(el.id==='m-photo'&&el.files&&el.files[0]){
    if(!canManageCommittee()){toast('ছবি যোগ শুধু Admin / Super Admin করতে পারবেন।');return;}
    readMemPhoto(el.files[0],function(url){
      if(!url)return;
      window._newMemPhoto=url;
      var pv=document.getElementById('m-photo-preview');if(pv)pv.innerHTML='<img src="'+url+'" alt="নতুন সদস্যের ছবি">';
      toast('ছবি বেছে নেওয়া হয়েছে।');
    });
    return;
  }
  if(el.dataset&&el.dataset.a==='memPhoto'&&el.files&&el.files[0]){
    if(!canManageCommittee()){toast('ছবি বদলানো শুধু Admin / Super Admin করতে পারবেন।');return;}
    (function(_id,_file){
      readMemPhoto(_file,function(url){
        if(!url)return;
        var mm=S.committee.find(function(x){return x.id===_id;});
        if(mm){mm.photo=url;addHistory('committee_edit',mm.name,'ছবি বদলালেন');save();render();toast('ছবি বদলে গেছে।');}
      });
    })(el.dataset.id,el.files[0]);
    return;
  }
});
document.addEventListener('input',function(e){
  var el=e.target;
  if(el.dataset.f){draft[el.dataset.f]=el.type==='checkbox'?el.checked:el.value;if(errs[el.dataset.f]){delete errs[el.dataset.f];var p=el.parentNode.querySelector('.err');if(!p){var lb=el.closest('label');if(lb&&lb.nextElementSibling&&lb.nextElementSibling.classList.contains('err'))p=lb.nextElementSibling;}if(p)p.remove();}if(el.dataset.f==='amount'||el.dataset.f==='months')updPreview();if(el.dataset.f==='method'||el.dataset.f==='same'){render();}}
  else if(el.dataset.g){gs[el.dataset.g]=el.value;}
});
document.addEventListener('submit',function(e){
  var f=e.target.dataset.form;if(!f)return;e.preventDefault();
  if(f==='gfb'){fbGateSubmit();return;}
  if(f==='adminfb'){fbAdminSubmit();return;}
  if(f==='adminLogin'){doAdminLogin();return;}
  if(f==='adminSetPw'){doAdminSetPw();return;}
  if(f==='nothipotro'){
    var _tt=document.getElementById('nt-title').value.trim(),_dd=document.getElementById('nt-desc').value.trim(),_uu=document.getElementById('nt-url').value.trim(),_ac=document.getElementById('nt-active').checked;
    if(!_tt){toast('নথির নাম লিখুন।');return;}
    var _fileEl=document.getElementById('nt-file');
    var _file=_fileEl&&_fileEl.files&&_fileEl.files[0]?_fileEl.files[0]:null;
    function nothiSaveFinal(pdfUrl){
      if(nothiEditId){
        var _e=nothiById(nothiEditId);
        if(_e){_e.title=_tt;_e.desc=_dd;_e.pdfUrl=pdfUrl;_e.active=_ac;_e.updatedAt=todayStr();addHistory('nothi_edit',_tt,'নথি এডিট করলেন');}
        nothiEditId='';
      }else{
        var _nn={id:'NT'+Date.now(),title:_tt,desc:_dd,pdfUrl:pdfUrl,active:_ac,views:0,shares:0,prints:0,createdAt:todayStr()};
        if(!Array.isArray(S.nothipotro))S.nothipotro=[];S.nothipotro.unshift(_nn);addHistory('nothi_add',_tt,'নতুন নথি যোগ করলেন');
      }
      save();render();toast('নথি সেভ হয়েছে। সবার ফোনে চলে যাবে।');
    }
    if(_file){
      toast('পিডিএফ আপলোড হচ্ছে…');
      if(FB.cfg&&window.firebase&&firebase.storage){
        try{
          var _ref=firebase.storage().ref('nothipotro/'+Date.now()+'_'+_file.name);
          _ref.put(_file).then(function(){return _ref.getDownloadURL();}).then(function(url){nothiSaveFinal(url);}).catch(function(){toast('আপলোড হয়নি, লিংক ব্যবহার করুন।');});
          return;
        }catch(e){}
      }
      var _rd=new FileReader();
      _rd.onload=function(){nothiSaveFinal(_rd.result);};
      _rd.readAsDataURL(_file);
      return;
    }
    nothiSaveFinal(_uu);
    return;
  }
  if(f==='adminAdd'){
    if(!canManageAdmins()){toast('শুধু Super Admin, Admin যোগ করতে পারবেন।');return;}
    var _an=document.getElementById('aa-name').value.trim(),_ae=document.getElementById('aa-email').value.trim().toLowerCase();
    if(_an.length<2||!_ae||_ae.indexOf('@')<0){toast('সঠিক নাম ও ইমেইল দিন।');return;}
    if((S.admins||[]).some(function(x){return x.email.toLowerCase()===_ae;})){toast('এই ইমেইলে আগেই Admin আছে।');return;}
    if(!Array.isArray(S.admins))S.admins=[];
    S.admins.push({id:'AD'+Date.now(),name:_an,email:_ae,role:'admin',pwHash:'',status:'pending',createdAt:todayStr()});
    addHistory('admin_add',_ae,'নতুন Admin যোগ করলেন ('+_an+')');
    save();render();toast('Admin যোগ হয়েছে। তাকে বলুন "পাসওয়ার্ড সেট" করতে।');return;
  }
  if(f==='moderatorAdd'){
    if(!canManageModerators()){toast('শুধু Admin / Super Admin, Moderator যোগ করতে পারবেন।');return;}
    var _mn=document.getElementById('mo-name').value.trim(),_me=document.getElementById('mo-email').value.trim().toLowerCase();
    if(_mn.length<2||!_me||_me.indexOf('@')<0){toast('সঠিক নাম ও ইমেইল দিন।');return;}
    if((S.admins||[]).some(function(x){return x.email.toLowerCase()===_me;})){toast('এই ইমেইলে আগেই Admin / Moderator আছে।');return;}
    if(!Array.isArray(S.admins))S.admins=[];
    S.admins.push({id:'MO'+Date.now(),name:_mn,email:_me,role:'moderator',pwHash:'',status:'pending',createdAt:todayStr()});
    addHistory('moderator_add',_me,'নতুন Moderator যোগ করলেন ('+_mn+')');
    save();render();toast('Moderator যোগ হয়েছে। তাকে বলুন "পাসওয়ার্ড সেট" করতে।');return;
  }
  if(f==='g1'){
    gs.name=document.getElementById('g-name').value;gs.phone=document.getElementById('g-phone').value;gs.err={};
    if(gs.name.trim().length<2)gs.err.name='আপনার নাম লিখুন।';
    if(!/^01[3-9]\d{8}$/.test(toEn(gs.phone)))gs.err.phone='সঠিক মোবাইল নম্বর দিন (যেমন 01712345678)।';
    if(Object.keys(gs.err).length){renderGate();var fe=document.getElementById(gs.err.name?'g-name':'g-phone');if(fe)fe.focus();return;}
    gs.step=2;gs.code=newCode();gs.sentAt=Date.now();renderGate();var ci=document.getElementById('g-code');if(ci)ci.focus();return;
  }
  if(f==='g2'){
    var c=toEn(document.getElementById('g-code').value);
    if(c!==gs.code){gs.err={code:'কোড ঠিক নয়। আবার চেষ্টা করুন।'};renderGate();var cf=document.getElementById('g-code');if(cf)cf.focus();return;}
    user={name:gs.name.trim(),phone:toEn(gs.phone)};
    try{sessionStorage.setItem('ahf-user',JSON.stringify(user));}catch(x){}
    if(!draft.name)draft.name=user.name;if(!draft.phone)draft.phone=user.phone;
    gs=newGate();render();window.scrollTo(0,0);toast('স্বাগতম, '+user.name);return;
  }
  if(f==='nsend'){
    var nt=document.getElementById('n-title').value.trim(),nb=document.getElementById('n-body').value.trim();
    if(!nt){toast('শিরোনাম লিখুন।');return;}
    if(!dbRef){if(!Array.isArray(S.notifs))S.notifs=[];S.notifs.unshift({id:'N'+Date.now(),title:nt,body:nb,at:Date.now()});addHistory('notification_send',nt,'নোটিফিকেশন পাঠালেন');save();notifs=localList();document.getElementById('n-title').value='';document.getElementById('n-body').value='';updNotif();render();toast('নোটিফিকেশন পাঠানো হয়েছে');return;}
    dbRef.collection('notifications').add({title:nt,body:nb,createdAt:Date.now()}).then(function(){document.getElementById('n-title').value='';document.getElementById('n-body').value='';addHistory('notification_send',nt,'নোটিফিকেশন পাঠালেন');save();toast('নোটিফিকেশন পাঠানো হয়েছে');}).catch(function(){toast('পাঠানো যায়নি। অনুমতি নেই।');});
    return;
  }
  if(f==='myloan-login'){
    var mlPh=toEn(document.getElementById('ml-phone').value);
    var mlNo=document.getElementById('ml-no').value.trim().toUpperCase();
    myLoanPhone=mlPh;myLoanNo=mlNo;myLoanErr='';pending=null;
    if(!/^01[3-9]\d{8}$/.test(mlPh)){myLoanErr='সঠিক মোবাইল নম্বর দিন (যেমন 01712345678)।';render();return;}
    if(!mlNo){myLoanErr='আবেদন নম্বর দিন। যেমন AHF-2026-001।';render();return;}
    var fApp=S.apps.find(function(x){return String(x.no||'').toUpperCase()===mlNo&&toEn(x.phone)===mlPh;});
    var fLoan=S.loans.find(function(x){return x.appNo&&String(x.appNo).toUpperCase()===mlNo&&toWa(x.phone)===toWa(mlPh);});
    if(!fApp&&!fLoan){myLoanErr='এই মোবাইল ও আবেদন নম্বর দিয়ে কিছু পাওয়া যায়নি। নম্বর দুটি আবার মিলিয়ে দেখুন।';render();return;}
    var fName=fApp?fApp.name:(fLoan?fLoan.name:'');
    myLoanAuth={name:fName,phone:mlPh,appNo:mlNo};
    try{sessionStorage.setItem('ahf-myloan',JSON.stringify(myLoanAuth));}catch(x){}
    myLoanErr='';render();window.scrollTo(0,0);toast('স্বাগতম, '+fName);return;
  }
  if(f==='lookup'){
    var no=document.getElementById('l-no').value.trim().toUpperCase(),ph=toEn(document.getElementById('l-ph').value);
    var a=S.apps.find(function(x){return x.no===no&&x.phone===ph;});
    lookupHtml=a?'<div class="card" style="background:var(--surface2);border-color:transparent"><div class="row" style="justify-content:space-between"><b>'+esc(a.name)+'</b>'+pill(a.status)+'</div><p class="small muted">'+money(a.amount)+' · জমা '+fmtDate(a.createdAt)+'</p>'+(a.note?'<p class="small"><b>কমিটির মন্তব্য:</b> '+esc(a.note)+'</p>':'')+copyBtns(a)+'</div>':'<p class="err">এই নম্বর ও মোবাইল দিয়ে কোনো আবেদন পাওয়া যায়নি।</p>';
    render();
  }
  else if(f==='don'){
    if(!canEditFund()){toast('ফান্ড শুধু Super Admin পরিচালনা করতে পারবেন।');return;}
    var amt=Number(toEn(document.getElementById('d-amt').value));
    if(amt>0){S.donations.unshift({id:'D'+Date.now(),amt:amt,on:todayStr(),note:document.getElementById('d-note').value.trim()});addHistory('fund_add',String(amt),'অনুদান যোগ করলেন');save();toast('অনুদান যোগ হয়েছে');render();}
  }
  else if(f==='pay'){
    if(!isSuperAdmin()){toast('পেমেন্ট নম্বর শুধু Super Admin বদলাতে পারবেন।');return;}
    var po={},bad='';
    ['bkash','nagad','rocket','bankName','bankAcc','bank','branch'].forEach(function(k){var v=(document.getElementById('pay-'+k)||{value:''}).value;po[k]=(k==='bkash'||k==='nagad'||k==='rocket'||k==='bankAcc')?toEn(v).replace(/[\s-]/g,''):v.trim();});
    ['bkash','nagad','rocket'].forEach(function(k){if(po[k]&&!/^\d{11,12}$/.test(po[k]))bad=k;});
    if(bad){toast('মোবাইল নম্বর ঠিক নেই। ১১ বা ১২ সংখ্যার নম্বর দিন।',4500);return;}
    if(po.bankAcc&&!/^\d{6,25}$/.test(po.bankAcc)){toast('ব্যাংক অ্যাকাউন্ট নম্বর ঠিক নেই।',4500);return;}
    savePay(po);
  }
  else if(f==='hijri'){
    if(!isSuperAdmin()){toast('হিজরি সমন্বয় শুধু Super Admin বদলাতে পারবেন।');return;}
    saveHijri(parseInt((document.getElementById('hj-off')||{value:'0'}).value,10)||0);
  }
  else if(f==='mem'){
    if(!canManageCommittee()){toast('কমিটি যোগ শুধু Admin / Super Admin করতে পারবেন।');return;}
    var nm=document.getElementById('m-name').value.trim(),rl=document.getElementById('m-role').value.trim();
    if(!nm||!rl){toast('নাম ও পদবি দুটোই লিখুন।',4000);return;}
    if(nm&&rl){window._memDraft={};S.committee.push({id:'M'+Date.now(),name:nm,role:rl,phone:toEn(document.getElementById('m-phone').value),gender:(document.querySelector('input[name=m-gender]:checked')||{value:'m'}).value,bio:((document.getElementById('m-bio')||{}).value||'').trim(),photo:window._newMemPhoto||''});window._newMemPhoto='';addHistory('committee_add',nm,'কমিটি সদস্য যোগ করলেন ('+rl+')');save();toast('সদস্য যোগ হয়েছে');render();}
  }
});
document.addEventListener('scroll',function(e){var c=e.target;if(c&&c.id==='slides')updSlideCount(c);},true);
document.addEventListener('keydown',function(e){if(e.key==='Escape'){if(typeOpen>=0){typeOpen=-1;renderSheet();}else if(panelOpen)closePanel();}});
document.addEventListener('click',function(ev){var _w=document.getElementById('fabWrap');if(!_w)return;if(!(ev.composedPath?ev.composedPath().indexOf(_w)>-1:_w.contains(ev.target))){var _m=document.getElementById('fabMenu');var _b=document.getElementById('fabBtn');if(_m&&!_m.hidden){_m.hidden=true;if(_b){_b.setAttribute('aria-expanded','false');_b.innerHTML='<svg viewBox="0 0 24 24" width="24" height="24" fill="#fff" aria-hidden="true"><path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"/></svg>';}}}});
window.addEventListener('hashchange',function(){readHash();pending=null;if(panelOpen)closePanel();window.scrollTo(0,0);render();});
if(user){draft.name=user.name;draft.phone=user.phone;}
document.getElementById('hlogo').src=LOGO;
/* ====== Firebase যোগ (ফ্রি প্ল্যান: ফোন নম্বর + পাসওয়ার্ড, অ্যাডমিন ইমেইল লগইন) ====== */
var FB_VER='10.12.2';
var fbAdminErr='',fbAdminEm='';
function sj(o){if(o===null||typeof o!=='object')return JSON.stringify(o);if(Array.isArray(o))return '['+o.map(sj).join(',')+']';return '{'+Object.keys(o).sort().map(function(k){return JSON.stringify(k)+':'+sj(o[k]);}).join(',')+'}';}
function numId(x){return parseInt(String(x.id).replace(/\D/g,''),10)||0;}
function fbMsg(e){var c=(e&&e.code)||'';if(c==='permission-denied')return 'অনুমতি নেই';if(c==='unavailable'||c==='auth/network-request-failed')return 'ইন্টারনেট নেই';return c||'ত্রুটি';}
function fbAuthMsg(e){
  var c=(e&&e.code)||'';
  if(c==='auth/invalid-credential'||c==='auth/user-not-found'||c==='auth/wrong-password'||c==='auth/invalid-login-credentials')return 'নম্বর বা পাসওয়ার্ড ঠিক নয়।';
  if(c==='auth/email-already-in-use')return 'এই নম্বরে আগেই অ্যাকাউন্ট খোলা আছে। লগইন করুন।';
  if(c==='auth/weak-password')return 'পাসওয়ার্ড আরও শক্ত দিন (কমপক্ষে ৬ অক্ষর)।';
  if(c==='auth/network-request-failed')return 'ইন্টারনেট সংযোগ নেই। আবার চেষ্টা করুন।';
  if(c==='auth/too-many-requests')return 'অনেকবার ভুল হয়েছে। কিছুক্ষণ পরে চেষ্টা করুন।';
  if(c==='auth/operation-not-allowed')return 'Firebase-এ Email/Password লগইন চালু করা হয়নি।';
  if(c==='auth/invalid-email')return 'ইমেইল সঠিক নয়।';
  return 'সমস্যা হয়েছে ('+c+')।';
}
/* ডাটা বদলালে স্ক্রিন নতুন করে আঁকা। কেউ লিখতে থাকলে অপেক্ষা করে */
function fbRender(){
  var ae=document.activeElement;
  if(route==='apply'&&!lastApp&&FB.uid)return;
  if(ae&&/^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName)){clearTimeout(FB.rt);FB.rt=setTimeout(fbRender,2500);return;}
  render();
}
function fbWatch(list,col,q,cb){
  list.push(q.onSnapshot(function(snap){
    var arr=[],sent={};
    snap.docs.forEach(function(d){var x=d.data()||{};x.id=d.id;arr.push(x);sent[d.id]=sj(x);});
    FB.sent[col]=sent;FB.loaded[col]=true;cb(arr);fbRender();
  },function(e){toast('ডাটা আনা যায়নি ('+col+'): '+fbMsg(e));}));
}
function fbDetach(){
  FB.unsubs.forEach(function(f){try{f();}catch(e){}});FB.unsubs=[];
  ['apps','loans','donations','nothipotro','admins','history','alsApps'].forEach(function(c){FB.sent[c]={};FB.loaded[c]=false;});
  if(FB.cfg&&typeof ALS_APPS!=='undefined')ALS_APPS=[];
}
function watchNotifs(){
  var timer=setTimeout(function(){if(dbState==='loading'){dbState='slow';updNotif();}},10000);
  FB.db.collection('notifications').orderBy('createdAt','desc').limit(50).onSnapshot(function(snap){
    clearTimeout(timer);dbState='ok';
    notifs=snap.docs.map(function(d){var x=d.data()||{};return {id:d.id,title:String(x.title||''),body:String(x.body||''),at:Number(x.createdAt)||0};});
    if(!firstSnap){snap.docChanges().forEach(function(ch){if(ch.type==='added'){var x=ch.doc.data()||{};if(Number(x.createdAt)>seenAt&&!panelOpen)toast('নতুন নোটিফিকেশন: '+String(x.title||''));}});}
    firstSnap=false;
    if(panelOpen){seenAt=Date.now();saveSeen();}
    updNotif();
    var ae=document.activeElement;
    if(route==='admin'&&authed&&adminTab==='notif'&&!(ae&&ae.closest&&ae.closest('[data-form="nsend"]')))render();
  },function(){clearTimeout(timer);dbState='err';updNotif();});
}
function fbWatchPublic(){
  fbWatch(FB.pub,'committee',FB.db.collection('committee'),function(a){S.committee=a.sort(function(x,y){return numId(x)-numId(y);});});
  FB.pub.push(FB.db.doc('settings/payments').onSnapshot(function(d){applyPay(d.exists?d.data():{});fbRender();},function(e){}));
  FB.pub.push(FB.db.doc('settings/hijri').onSnapshot(function(d){applyHijri(d.exists?d.data():{});fbRender();},function(e){}));
  fbWatch(FB.pub,'beneficiaries',FB.db.collection('beneficiaries'),function(a){S.pubBen=a.sort(function(x,y){return x.disbursed<y.disbursed?1:-1;});});
  fbWatch(FB.pub,'nothipotro',FB.db.collection('nothipotro'),function(a){if(a.length)S.nothipotro=a;});
}
function fbWatchMine(){
  fbWatch(FB.unsubs,'apps',FB.db.collection('apps').where('uid','==',FB.uid),function(a){S.apps=a.sort(function(x,y){return numId(y)-numId(x);});});
  fbWatch(FB.unsubs,'loans',FB.db.collection('loans').where('uid','==',FB.uid),function(a){S.loans=a.sort(function(x,y){return numId(x)-numId(y);});});
}
function fbWatchAdmin(){
  fbWatch(FB.unsubs,'apps',FB.db.collection('apps'),function(a){S.apps=a.sort(function(x,y){return numId(y)-numId(x);});});
  fbWatch(FB.unsubs,'loans',FB.db.collection('loans'),function(a){S.loans=a.sort(function(x,y){return numId(x)-numId(y);});});
  if(isSuperRole())fbWatch(FB.unsubs,'donations',FB.db.collection('donations'),function(a){S.donations=a.sort(function(x,y){return (x.on<y.on)?1:(x.on>y.on?-1:numId(y)-numId(x));});});
  fbWatch(FB.unsubs,'nothipotro',FB.db.collection('nothipotro'),function(a){if(a.length)S.nothipotro=a;});
  if(isSuperRole())fbWatch(FB.unsubs,'admins',FB.db.collection('admins'),function(a){if(a.length)S.admins=a;});
  fbWatch(FB.unsubs,'alsApps',FB.db.collection('alsApps'),function(a){ALS_APPS=a.sort(function(x,y){return (x.createdAt||0)-(y.createdAt||0);});});
  if(isSuperRole())fbWatch(FB.unsubs,'history',FB.db.collection('history').orderBy('at','desc').limit(100),function(a){if(a.length)S.history=a;});
}
/* ডাটা বদলালে শুধু বদলানো অংশ ক্লাউডে লেখা হয় */
function fbSave(){
  if(!FB.on||!FB.uid)return;
  function push(col,arr,canDel){
    if(!FB.loaded[col]){toast('ডাটা লোড হচ্ছে। একটু পরে আবার চেষ্টা করুন।');return;}
    var sent=FB.sent[col]||(FB.sent[col]={}),seen={};
    arr.forEach(function(it){
      seen[it.id]=1;
      var o=JSON.parse(JSON.stringify(it)),j=sj(o);
      if(sent[it.id]!==j){sent[it.id]=j;FB.db.collection(col).doc(it.id).set(o).then(function(){if(col==='committee')toast('✔ কমিটির তথ্য সার্ভারে সেভ হয়েছে');}).catch(function(e){delete sent[it.id];toast('সেভ হয়নি ('+col+'): '+fbMsg(e),8000);});}
    });
    if(canDel)Object.keys(sent).forEach(function(id){if(!seen[id]){delete sent[id];FB.db.collection(col).doc(id).delete().catch(function(e){toast('মোছা যায়নি: '+fbMsg(e));});}});
  }
  if(FB.isAdmin){
    push('committee',S.committee,true);
    push('apps',S.apps,false);
    push('loans',S.loans,false);
    if(isSuperRole())push('donations',S.donations,true);
    push('nothipotro',S.nothipotro,true);
    if(isSuperRole())push('admins',S.admins,true);
    if(isSuperRole())push('history',S.history.slice(0,100),true);
    if(FB.loaded.alsApps)push('alsApps',ALS_APPS,true);
    if(FB.loaded.loans){
      var ben=S.loans.map(function(l){return {id:l.id,name:l.consent?l.name:'',amount:l.amount,disbursed:l.disbursed,consent:!!l.consent};});
      var sentB=FB.sent.beneficiaries||(FB.sent.beneficiaries={}),seenB={};
      ben.forEach(function(b){seenB[b.id]=1;var j=sj(b);if(sentB[b.id]!==j){sentB[b.id]=j;FB.db.collection('beneficiaries').doc(b.id).set(b).catch(function(e){delete sentB[b.id];toast('সেভ হয়নি: '+fbMsg(e));});}});
      Object.keys(sentB).forEach(function(id){if(!seenB[id]){delete sentB[id];FB.db.collection('beneficiaries').doc(id).delete().catch(function(){});}});
    }
  }else{
    var sentA=FB.sent.apps||(FB.sent.apps={});
    S.apps.forEach(function(a){
      if(a.uid!==FB.uid||sentA[a.id])return;
      var o=JSON.parse(JSON.stringify(a));sentA[a.id]=sj(o);
      FB.db.collection('apps').doc(a.id).set(o).catch(function(e){delete sentA[a.id];toast('আবেদন সেভ হয়নি: '+fbMsg(e));});
    });
  }
}
/* আবেদন নম্বর: সবার জন্য একটাই গণনা, তাই নম্বর দ্বিগুণ হয় না */
function fbNextNo(cb){
  var ref=FB.db.doc('meta/counter');
  FB.db.runTransaction(function(tx){return tx.get(ref).then(function(d){var n=(d.exists?Number(d.data().apps)||0:0)+1;tx.set(ref,{apps:n});return n;});})
    .then(cb).catch(function(e){FB.busy=false;toast('জমা দেওয়া যায়নি: '+fbMsg(e));});
}
function submitApp(){
  if(!FB.cfg){submitAppCore();return;}
  if(FB.busy)return;
  if(!FB.on||!FB.uid){toast('আগে লগইন করুন।');return;}
  FB.busy=true;toast('জমা হচ্ছে…');
  fbNextNo(function(n){S.nextApp=n;FB.busy=false;submitAppCore();render();window.scrollTo(0,0);});
}
function fbSignOut(){if(FB.auth)FB.auth.signOut();}
function benSrc(){return (FB.cfg&&!FB.isAdmin)?(S.pubBen||[]):S.loans;}
function fbAuthChanged(u){
  fbDetach();
  FB.uid=null;FB.isAdmin=false;canPost=false;authed=false;curAdmin=null;
  if(!u){
    user={name:'',phone:''};myLoanAuth=null;S.apps=[];S.loans=[];S.donations=[];
    FB.ready=true;render();return;
  }
  var em=u.email||'';
  if(/@ahf\.app$/.test(em)){
    FB.uid=u.uid;
    var ph=em.replace('@ahf.app','');
    user={name:u.displayName||'',phone:ph};
    myLoanAuth={name:user.name||ph,phone:ph,appNo:'',fb:true};
    if(!draft.name)draft.name=user.name;if(!draft.phone)draft.phone=ph;
    fbWatchMine();FB.ready=true;render();fcmSyncAfterAuth();
  }else{
    FB.db.doc('admins/'+u.uid).get().then(function(d){
      if(d.exists){
        var ad=d.data()||{};
        var em2=(u.email||'').toLowerCase();
        var role2 = (em2===SUPER_ADMIN_EMAIL)?'super':normRole(ad.role);
        FB.uid=u.uid;FB.isAdmin=true;canPost=true;authed=true;fbAdminErr='';
        curAdmin={name:ad.name||u.displayName||'অ্যাডমিন',email:u.email||'',role:role2};
        user={name:curAdmin.name,phone:''};myLoanAuth=null;
        fbWatchAdmin();
      }else{fbAdminErr='এই অ্যাকাউন্টের অ্যাডমিন অনুমতি নেই।';FB.auth.signOut();}
      FB.ready=true;render();fcmSyncAfterAuth();
    }).catch(function(e){fbAdminErr='অ্যাডমিন যাচাই করা যায়নি ('+fbMsg(e)+')।';FB.auth.signOut();FB.ready=true;render();});
  }
}

/* ===== FCM Push - Token save + Foreground handle ===== */
function fcmSaveToken(token){
  if(!token) return;
  try{ localStorage.setItem(FCM_TOKEN_KEY, token); }catch(e){}
  // FCM token Firestore-এ শুধু authenticated user-এর জন্য save হবে।
  // Login হওয়ার আগে token পাওয়া গেলেও localStorage-এ থাকবে;
  // auth complete হলে fcmSyncAfterAuth() আবার token save করবে।
  if(!FB.db || !FB.auth || !FB.auth.currentUser) return;
  // Token টা Firestore এ সেভ হবে, Cloud Function এই token গুলোতে পুশ পাঠাবে
  FB.db.collection('fcmTokens').doc(token).set({
    token: token,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    platform: 'web',
    ua: (navigator.userAgent||'').slice(0,200)
  }, {merge:true}).catch(function(e){ console.log('FCM token save fail', e); });
}
function fcmSyncAfterAuth(){
  if(!FB.auth || !FB.auth.currentUser) return;
  if(!('Notification' in window)) return;
  if(Notification.permission !== 'granted') return;
  fcmGetToken();
}
function fcmShowForeground(title, body){
  // অ্যাপ খোলা থাকলে ভিতরে toast + bell badge দেখাবে
  try{ toast(title + (body ? ': ' + body : '')); }catch(e){}
  try{ updNotif(); }catch(e){}
}
function fcmInit(){
  if(!FB.cfg) return;
  if(!('Notification' in window)) return;
  if(!firebase.messaging || !firebase.messaging.isSupported || !firebase.messaging.isSupported()) return;
  try{
    FB.messaging = firebase.messaging();
    // Foreground - অ্যাপ খোলা থাকলে
    FB.messaging.onMessage(function(payload){
      var n = (payload && payload.notification) || {};
      var d = (payload && payload.data) || {};
      var title = n.title || d.title || 'আল হাসানা ফাউন্ডেশন';
      var body = n.body || d.body || '';
      fcmShowForeground(title, body);
      // নতুন notification এলে bell refresh - Firestore listener এমনিতেই আপডেট করবে
    });
    // আগে থেকে permission দেওয়া থাকলে চুপচাপ token নাও
    if(Notification.permission === 'granted'){
      fcmGetToken();
    }
  }catch(e){ console.log('FCM init fail', e); }
}
function fcmGetToken(){
  if(!FB.messaging) return Promise.resolve(null);
  if(!('serviceWorker' in navigator)) return Promise.resolve(null);
  // তোমার আগের sw.js টাই ব্যবহার হবে, আলাদা SW দিয়ে overwrite হবে না
  return navigator.serviceWorker.ready.then(function(reg){
    return FB.messaging.getToken({ vapidKey: FCM_VAPID_KEY, serviceWorkerRegistration: reg });
  }).then(function(token){
    if(token) fcmSaveToken(token);
    return token;
  }).catch(function(e){
    console.log('FCM getToken fail', e);
    // একই registered sw.js ব্যবহার করা হবে; fallback SW দিয়ে duplicate registration হবে না।
    return null;
  });
}
function fcmRequestPermission(){
  if(!('Notification' in window)){ toast('এই ব্রাউজারে Notification সাপোর্ট করে না।'); return; }
  if(!FB.cfg){ toast('Firebase কনফিগ নেই, তাই Notification চালু করা যাবে না।'); return; }
  if(!FB.messaging){ toast('FCM রেডি হয়নি, ২ সেকেন্ড পরে আবার চেষ্টা করুন।'); return; }
  Notification.requestPermission().then(function(perm){
    if(perm === 'granted'){
      return fcmGetToken().then(function(token){
        if(token){ toast('Notification চালু হয়েছে। এখন থেকে ফোনে পুশ আসবে।'); render(); }
        else toast('Token পাওয়া যায়নি, আবার চেষ্টা করুন।');
      });
    } else if(perm === 'denied'){
      toast('তুমি Notification Block করে দিয়েছো। ব্রাউজার Settings > Site settings > Notifications থেকে Allow করতে হবে।');
    } else {
      toast('Notification অনুমতি দেওয়া হয়নি।');
    }
  });
}
function fcmIsEnabled(){
  try{ return Notification.permission === 'granted' && !!localStorage.getItem(FCM_TOKEN_KEY); }catch(e){ return false; }
}

function fbLoadScript(src){return new Promise(function(res,rej){var s=document.createElement('script');s.src=src;s.onload=res;s.onerror=rej;document.head.appendChild(s);});}
function fbBoot(){
  var base='https://www.gstatic.com/firebasejs/'+FB_VER+'/firebase-';
  fbLoadScript(base+'app-compat.js').then(function(){return Promise.all([fbLoadScript(base+'auth-compat.js'),fbLoadScript(base+'firestore-compat.js'),fbLoadScript(base+'messaging-compat.js')]);}).then(function(){
    firebase.initializeApp(FB.cfg);
    FB.auth=firebase.auth();FB.db=firebase.firestore();FB.on=true;dbRef=FB.db;
    watchNotifs();fbWatchPublic();fcmInit();
    FB.auth.onAuthStateChanged(fbAuthChanged);
  }).catch(function(){FB.ready=true;toast('Firebase-এর সাথে সংযোগ হয়নি। ইন্টারনেট দেখুন।');render();});
}
/* ---- সদস্য লগইন / নতুন অ্যাকাউন্ট ---- */
function renderFbGate(){
  var el=document.getElementById('app');if(el)el.innerHTML=fbGatePage();
}
function fbGatePage(){
  var isApply=route==='apply';
  var gateCloseA=isApply?'gfbseba':'gfbhome';
  var head='<h2 class="gp-title">'+(isApply?'ঋণের আবেদন':'আমার ঋণ')+'</h2>';
  var preview='<div class="gp-prev"><div class="gp-blur"><div class="small muted">মোট ঋণ</div><div class="gp-amt">৳ ০০,০০০</div><div class="gp-bar"><i></i></div><div class="small muted">পরবর্তী কিস্তি: ০০ ডিসেম্বর</div></div><div class="gp-blur" style="margin-top:12px;height:110px"></div></div>';
  var mh='<div class="gm-head"><img src="'+LOGO+'" alt=""><div class="gm-name">আল হাসানা ফাউন্ডেশন</div><div class="gm-tag">Together we work for the hereafter</div></div>';
  var body;
  if(!FB.ready){
    body='<div class="gm-body"><p class="muted">অপেক্ষা করুন…</p><div class="gp-links"><button class="btn sm" type="button" data-a="'+gateCloseA+'">✕ বন্ধ করুন</button></div></div>';
  }else{
    var reg=gs.mode==='reg';
    body='<form data-form="gfb" class="gm-body" novalidate><h3 class="gp-h">'+(reg?'নতুন অ্যাকাউন্ট খুলুন':(isApply?'ঋণের আবেদন করতে প্রবেশ করুন':'আপনার ঋণের হিসাব দেখতে প্রবেশ করুন'))+'</h3>'+
    (reg?'<p class="muted small">আপনার নাম, মোবাইল নম্বর ও একটি পাসওয়ার্ড দিন।</p>':'')+
    (reg?gfield('g-name','আপনার নাম','name','<input id="g-name" data-g="name" autocomplete="name" placeholder="নাম লিখুন" value="'+esc(gs.name)+'">','name'):'')+
    gfield('g-phone','মোবাইল নম্বর','phone','<div class="phonebox"><span class="cc"><i class="flag"></i>+88</span><input id="g-phone" data-g="phone" type="tel" inputmode="numeric" autocomplete="tel-national" placeholder="01X XXXX XXXX" value="'+esc(gs.phone)+'"></div>','phone')+
    gfield('g-pass','পাসওয়ার্ড','pass','<input id="g-pass" data-g="pass" type="password" autocomplete="'+(reg?'new-password':'current-password')+'" placeholder="কমপক্ষে ৬ অক্ষর" value="'+esc(gs.pass)+'">','pass')+
    (reg?gfield('g-pass2','পাসওয়ার্ড আবার লিখুন','pass2','<input id="g-pass2" data-g="pass2" type="password" autocomplete="new-password" value="'+esc(gs.pass2)+'">','pass2'):'')+
    (gs.err.form?'<p class="err">'+esc(gs.err.form)+'</p>':'')+
    '<button class="btn primary block" type="submit"'+(gs.busy?' disabled':'')+'>'+(gs.busy?'অপেক্ষা করুন…':(reg?'অ্যাকাউন্ট খুলুন':'প্রবেশ করুন'))+'</button>'+
    '<div class="gm-links"><button class="gm-link" type="button" data-a="gfbmode">'+(reg?'অ্যাকাউন্ট আছে':'নতুন অ্যাকাউন্ট')+'</button><button class="gm-link" type="button" data-a="'+gateCloseA+'">✕ বন্ধ করুন</button></div>'+
    (reg?'':'<p class="small muted">⚠️ পাসওয়ার্ড মনে রাখুন, কাউকে দেবেন না। হারিয়ে গেলে আপনার তথ্য দেখতে পারবেন না।</p>')+
    '</form>';
  }
  return '<div class="gate-page">'+head+preview+'</div><div class="gm-back" role="dialog" aria-modal="true"><div class="gm">'+mh+body+'</div></div>';
}
function fbGateSubmit(){
  var reg=gs.mode==='reg';
  function v(id){var e=document.getElementById(id);return e?e.value:'';}
  if(reg)gs.name=v('g-name');
  gs.phone=v('g-phone');gs.pass=v('g-pass');gs.pass2=reg?v('g-pass2'):'';gs.err={};
  var ph=toEn(gs.phone).replace(/[\s-]/g,'');
  if(reg&&gs.name.trim().length<2)gs.err.name='আপনার নাম লিখুন।';
  if(!/^01[3-9]\d{8}$/.test(ph))gs.err.phone='সঠিক মোবাইল নম্বর দিন (যেমন 01712345678)।';
  if(gs.pass.length<6)gs.err.pass='পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।';
  if(reg&&gs.pass2!==gs.pass)gs.err.pass2='দুটি পাসওয়ার্ড মেলেনি।';
  if(Object.keys(gs.err).length){renderGate();return;}
  gs.busy=true;renderGate();
  var em=ph+'@ahf.app',p;
  if(reg){
    var nm=gs.name.trim();
    p=FB.auth.createUserWithEmailAndPassword(em,gs.pass).then(function(c){return c.user.updateProfile({displayName:nm}).then(function(){user.name=nm;if(myLoanAuth)myLoanAuth.name=nm;if(!draft.name)draft.name=nm;});});
  }else p=FB.auth.signInWithEmailAndPassword(em,gs.pass);
  p.then(function(){gs=newGate();render();toast('স্বাগতম');}).catch(function(e){gs.busy=false;gs.err={form:fbAuthMsg(e)};renderGate();});
}
/* ---- অ্যাডমিন লগইন ---- */
function fbAdminLoginView(){ return adminLoginView(); }
function fbAdminSubmit(){
  if(!FB.on){adminAuthMsg='Firebase-এর সাথে সংযোগ নেই।';render();return;}
  var emEl=document.getElementById('al-em')||document.getElementById('ad-em'); var pwEl=document.getElementById('al-pw')||document.getElementById('ad-pw');
  var em=emEl?emEl.value.trim():'' ,pw=pwEl?pwEl.value:'';
  fbAdminErr='';fbAdminEm=em;
  if(!em||!pw){fbAdminErr='ইমেইল ও পাসওয়ার্ড দিন।';render();return;}
  FB.auth.signInWithEmailAndPassword(em,pw).catch(function(e){fbAdminErr=fbAuthMsg(e);render();});
}

document.addEventListener('click', function(e){
  var b = e.target.closest && e.target.closest('[data-a="enable-push"]');
  if(b){ e.preventDefault(); fcmRequestPermission(); }
});

/* ===== আলোকিত সমাজ প্রতিযোগিতা ফরম - আলাদা মডিউল, ঋণের কোডে হাত দেওয়া হয়নি ===== */
var ALS_KEY='ahf-als-v1';
var ALS_APPS=[];
try{ALS_APPS=JSON.parse(localStorage.getItem(ALS_KEY)||'[]');if(!Array.isArray(ALS_APPS))ALS_APPS=[];}catch(e){ALS_APPS=[];}
if(FB.cfg)ALS_APPS=[];
var ALS_STATE={competition:'',other:'',applicant:'',name:'',childName:'',dobSelf:'',dobChild:'',mobile:'',village:'',postOffice:'',upazila:'',district:'',school:'',className:'',guardianName:'',guardianMobile:'',agreed:false,submitted:null,err:''};
function alsCalcAge(dob){if(!dob)return null;var b=new Date(dob+'T00:00:00');if(isNaN(b.getTime()))return null;var t=new Date();if(b>t)return null;var age=t.getFullYear()-b.getFullYear();var m=t.getMonth()-b.getMonth();if(m<0||(m===0&&t.getDate()<b.getDate()))age--;return age;}
function alsSave(){try{localStorage.setItem(ALS_KEY,JSON.stringify(ALS_APPS));}catch(e){}}
function alsCompTitle(id){var m={'moktob':'মক্তব','quran-shikkha':'কুরআন শিক্ষা','quiz':'ইসলামিক কুইজ','namaz':'নামাজ প্রতিযোগিতা','hifz':'কুরআন হিফজ','other':'অন্যান্য'};return m[id]||'';}
function alsReset(){ALS_STATE={competition:'',other:'',applicant:'',name:'',childName:'',dobSelf:'',dobChild:'',mobile:'',village:'',postOffice:'',upazila:'',district:'',school:'',className:'',guardianName:'',guardianMobile:'',agreed:false,submitted:null,err:''};ALS_CHK={rec:null,err:'',busy:false};ALS_CHK_OPEN=false;render();window.scrollTo(0,0);}
var ALS_CHK={rec:null,err:'',busy:false};var ALS_CHK_OPEN=false;
function alsCheck(){
  var no=toEn(String(ALS_STATE.chkNo||'')).toUpperCase().replace(/\s+/g,''),mob=alsDigits(ALS_STATE.chkMobile);
  ALS_CHK.rec=null;ALS_CHK.err='';
  if(!no||mob.length<10){ALS_CHK.err='আবেদন নম্বর ও মোবাইল নম্বর দুটোই ঠিকভাবে লিখুন।';render();return;}
  if(FB.cfg){
    if(!FB.db){ALS_CHK.err='সংযোগ হয়নি। ইন্টারনেট দেখে আবার চেষ্টা করুন।';render();return;}
    if(ALS_CHK.busy)return;ALS_CHK.busy=true;render();
    FB.db.collection('alsApps').doc(no+'_'+mob).get().then(function(d){
      ALS_CHK.busy=false;
      if(d.exists){var x=d.data()||{};x.id=d.id;ALS_CHK.rec=x;}else ALS_CHK.err='এই নম্বর ও মোবাইলে কোনো আবেদন পাওয়া যায়নি। আবেদনের সময় যে মোবাইল নম্বর দিয়েছিলেন সেটা দিন।';
      render();
    }).catch(function(e){ALS_CHK.busy=false;ALS_CHK.err='দেখা যায়নি ('+fbMsg(e)+')। আবার চেষ্টা করুন।';render();});
  }else{
    var r=ALS_APPS.find(function(x){return String(x.num).toUpperCase()===no&&alsDigits(x.mobile)===mob;});
    if(r)ALS_CHK.rec=r;else ALS_CHK.err='এই নম্বর ও মোবাইলে কোনো আবেদন পাওয়া যায়নি।';
    render();
  }
}
function alsCheckHtml(){   var r=ALS_CHK.rec,res='';   if(ALS_CHK.busy)res='<p class="muted">খোঁজা হচ্ছে…</p>';   else if(ALS_CHK.err)res='<div class="card" style="background:#FEE2E2;color:#991B1B"><b>'+esc(ALS_CHK.err)+'</b></div>';   else if(r){     var st=r.status||'submitted',k=esc(alsKey(r));     res='<div class="card stack" style="background:var(--surface2)"><div class="row" style="justify-content:space-between"><b>'+esc(r.name||'')+'</b>'+pill(st)+'</div>'       +'<div class="small"><b>আবেদন নম্বর:</b> '+esc(r.num||'')+'</div><div class="small"><b>প্রতিযোগিতা:</b> '+esc(r.competition||'')+'</div>'       +(st==='approved'?'<p><b>আপনার আবেদন অনুমোদিত হয়েছে।</b> ফাউন্ডেশন থেকে যোগাযোগ করা হবে।</p>'+(r.reason?'<p class="small"><b>মন্তব্য:</b> '+esc(r.reason)+'</p>':''):st==='rejected'?'<p><b>দুঃখিত, আবেদনটি বাতিল হয়েছে।</b></p>'+(r.reason?'<p class="small"><b>কারণ:</b> '+esc(r.reason)+'</p>':''):st==='under_review'?'<p>আপনার আবেদন কমিটি যাচাই করছে।</p>':'<p>আপনার আবেদন জমা হয়েছে। শিগগির যাচাই শুরু হবে।</p>')       +'<div class="actions"><button class="btn sm" data-a="als-copy" data-id="'+k+'">আবেদন কপি (PDF)</button><button class="btn sm" data-a="als-img" data-id="'+k+'">ছবি সেভ</button></div></div>';   }   var trigger='<section class="card stack"><h3>আবেদনের অবস্থা দেখুন</h3><p class="small muted">আগে আবেদন করে থাকলে এখানে ক্লিক করে আবেদন নম্বর ও মোবাইল দিয়ে অবস্থা দেখুন।</p><div class="actions"><button class="btn primary" data-als="chk-open">আবেদনের অবস্থা দেখুন</button></div></section>';   if(!ALS_CHK_OPEN)return trigger;   var pop='<div class="mp-back" data-als="chk-backdrop" style="z-index:80"><div class="mp" role="dialog" aria-modal="true" aria-label="আবেদনের অবস্থা দেখুন"><button type="button" class="mp-x" aria-label="বন্ধ করুন" data-als="chk-close">×</button><div class="mp-body"><h3 style="margin:0 32px 0 0">আবেদনের অবস্থা দেখুন</h3><p class="small muted">আবেদন নম্বর ও আবেদনে দেওয়া মোবাইল নম্বর দিয়ে অবস্থা দেখুন।</p><div class="field"><label>আবেদন নম্বর</label><input data-als-field="chkNo" value="'+esc(ALS_STATE.chkNo||'')+'" placeholder="ALS-2026-001"></div><div class="field"><label>মোবাইল নম্বর</label><input data-als-field="chkMobile" value="'+esc(ALS_STATE.chkMobile||'')+'" placeholder="০১XXXXXXXXX" inputmode="tel"></div><div class="actions"><button class="btn primary" data-als="check">অবস্থা দেখুন</button><button class="btn" data-als="chk-close">বন্ধ করুন</button></div>'+res+'</div></div></div>';   return trigger+pop; }
function alsShowErr(){
  render();
  var m=ALS_STATE.err;
  setTimeout(function(){var e=document.getElementById('als-err');if(e&&e.scrollIntoView)e.scrollIntoView({behavior:'smooth',block:'center'});},60);
  if(m)toast(m,6000);
}
function alsScrollTo(id){setTimeout(function(){var e=document.getElementById(id);if(e&&e.scrollIntoView)e.scrollIntoView({behavior:'smooth',block:'start'});},80);}
function alsSubmitRec(base){
  var mk=alsDigits(base.mobile);
  function done(rec){ALS_STATE.busy=false;ALS_LAST=rec;ALS_STATE.submitted={num:rec.num,id:alsKey(rec),competition:rec.competition,applicantLabel:rec.applicantLabel,name:rec.name};render();window.scrollTo(0,0);}
  function mkNum(n){return 'ALS-2026-'+String(n).padStart(3,'0');}
  if(FB.cfg){
    if(!FB.db){ALS_STATE.err='সংযোগ হয়নি। ইন্টারনেট দেখে আবার চেষ্টা করুন।';alsShowErr();return;}
    if(ALS_STATE.busy)return;ALS_STATE.busy=true;toast('জমা হচ্ছে…');
    var ref=FB.db.doc('meta/alsCounter'),out=null;
    FB.db.runTransaction(function(tx){return tx.get(ref).then(function(d){
      var n=(d.exists?Number(d.data().n)||0:0)+1,num=mkNum(n),id=num+'_'+mk;
      var rec=JSON.parse(JSON.stringify(Object.assign({},base,{num:num,id:id,mobileKey:mk,status:'submitted',reason:'',createdAt:Date.now()})));
      tx.set(ref,{n:n});tx.set(FB.db.collection('alsApps').doc(id),rec);out=rec;
    });}).then(function(){done(out);}).catch(function(e){ALS_STATE.busy=false;ALS_STATE.err=(e&&e.code==='permission-denied')?'জমা দেওয়া যায়নি: সার্ভারের অনুমতি নেই। (অ্যাডমিন: Firestore Rules-এ আলোকিত সমাজের অংশটা Publish করা হয়েছে কি না দেখুন।)':'জমা দেওয়া যায়নি ('+fbMsg(e)+')। আবার চেষ্টা করুন।';alsShowErr();});
  }else{
    var mx=0;ALS_APPS.forEach(function(x){var n=parseInt(String(x.num||'').replace(/\D/g,'').slice(4),10)||0;if(n>mx)mx=n;});
    var num=mkNum(mx+1);
    var rec=Object.assign({},base,{num:num,id:num+'_'+mk,mobileKey:mk,status:'submitted',reason:'',createdAt:Date.now()});
    ALS_APPS.push(rec);alsSave();done(rec);
  }
}

/* View: Alokito Somaj (Competition) */
function viewAls(){
  if(ALS_STATE.submitted){
    var s=ALS_STATE.submitted;
    return '<h2>আলোকিত সমাজ উদ্যোগ</h2><p class="muted" style="margin-top:-6px">আল হাসানা ফাউন্ডেশন</p><section class="card stack" style="text-align:center"><div style="font-size:42px">✓</div><h3>ধন্যবাদ, আবেদন জমা হয়েছে</h3><p class="muted">ফাউন্ডেশন থেকে যোগাযোগ করা হবে।</p><p class="small"><b>আবেদন নম্বরটি লিখে রাখুন বা ছবি সেভ করুন।</b> পরে আবেদন নম্বর ও মোবাইল নম্বর দিয়ে অবস্থা দেখতে পারবেন।</p><div class="card stack" style="background:var(--surface2);text-align:left"><div><b>আবেদন নম্বর: </b>'+esc(s.num)+'</div><div><b>প্রতিযোগিতা: </b>'+esc(s.competition)+'</div><div><b>কার জন্য: </b>'+esc(s.applicantLabel)+'</div><div><b>নাম: </b>'+esc(s.name)+'</div></div><div class="actions"><button class="btn primary" data-a="als-img" data-id="'+esc(s.id||'')+'">ছবি সেভ</button><button class="btn" data-a="als-copy" data-id="'+esc(s.id||'')+'">কপি (PDF)</button><button class="btn" data-als="reset">আরেকটি আবেদন</button><button class="btn" data-als="back">বন্ধ করুন</button></div></section>'+alsCheckHtml();
  }
  var comps=[['moktob','মক্তব','মক্তবের শিক্ষার্থীদের জন্য।'],['quran-shikkha','কুরআন শিক্ষা','কুরআন পড়া ও শেখার প্রতিযোগিতা।'],['quiz','ইসলামিক কুইজ','ইসলাম নিয়ে মজার প্রশ্নোত্তর।'],['namaz','নামাজ প্রতিযোগিতা','নামাজ শেখা ও আদায়ের প্রতিযোগিতা।'],['hifz','কুরআন হিফজ','মুখস্থ করা অংশ শোনানোর প্রতিযোগিতা।'],['other','অন্যান্য','উপরের তালিকায় না থাকলে এখানে লিখুন।']];
  var compHtml=comps.map(function(c){var sel=ALS_STATE.competition===c[0];return '<button type="button" data-als="comp" data-v="'+c[0]+'" class="card" style="text-align:left;cursor:pointer;'+(sel?'border-color:var(--accent);background:var(--accent-soft)':'')+'"><b>'+c[1]+'</b><div class="small muted">'+c[2]+'</div>'+(sel?'<div class="small" style="color:var(--accent)"><b>✓ বাছাই করা</b></div>':'')+'</button>';}).join('');
  var ageSelf=alsCalcAge(ALS_STATE.dobSelf);
  var ageChild=alsCalcAge(ALS_STATE.dobChild);
  var ageShow=ALS_STATE.applicant==='self'?ageSelf:ALS_STATE.applicant==='child'?ageChild:null;
  var otherHtml='';
  if(ALS_STATE.competition==='other'){otherHtml='<div class="field"><label>কোন প্রতিযোগিতা চান লিখুন</label><input data-als-field="other" value="'+esc(ALS_STATE.other)+'" placeholder="যেমন: সিরাত আলোচনা"></div>';}
  var appHtml='';
  if(ALS_STATE.competition){
    appHtml='<div class="card stack" id="als-step2" style="scroll-margin-top:80px"><h3>২. কার জন্য আবেদন</h3><div class="actions"><button type="button" data-als="applicant" data-v="self" class="btn '+(ALS_STATE.applicant==='self'?'primary':'')+'">আমার জন্য</button><button type="button" data-als="applicant" data-v="child" class="btn '+(ALS_STATE.applicant==='child'?'primary':'')+'">আমার সন্তানের জন্য</button></div></div>';
  }
  var formHtml='';
  if(ALS_STATE.applicant==='self'){
    formHtml='<div class="card stack" id="als-step3" style="scroll-margin-top:80px"><h3>৩. তথ্য</h3>'
    +'<div class="field"><label>নিজের নাম</label><input data-als-field="name" value="'+esc(ALS_STATE.name)+'" placeholder="পুরো নাম"></div>'
    +'<div class="field"><label>জন্ম তারিখ</label><input type="date" data-als-field="dobSelf" value="'+esc(ALS_STATE.dobSelf)+'"></div>'
    +'<div class="card" style="background:var(--surface2)"><b>বয়স: </b><span id="als-age">'+(ageSelf===null?'জন্ম তারিখ দিলে বয়স এখানে অটো হিসাব হয়ে দেখা যাবে':ageSelf+' বছর')+'</span></div>'
    +'<div class="field"><label>মোবাইল নম্বর</label><input data-als-field="mobile" value="'+esc(ALS_STATE.mobile)+'" placeholder="০১XXXXXXXXX" inputmode="tel"></div>'
    +'<div class="field"><label>গ্রাম</label><input data-als-field="village" value="'+esc(ALS_STATE.village)+'" placeholder="গ্রামের নাম"></div>'
    +'<div class="field"><label>ডাকঘর</label><input data-als-field="postOffice" value="'+esc(ALS_STATE.postOffice)+'" placeholder="ডাকঘরের নাম"></div>'
    +'<div class="field"><label>উপজেলা</label><input data-als-field="upazila" value="'+esc(ALS_STATE.upazila)+'" placeholder="উপজেলার নাম"></div>'
    +'<div class="field"><label>জেলা</label><input data-als-field="district" value="'+esc(ALS_STATE.district)+'" placeholder="জেলার নাম"></div>'
    +'</div>';
  }
  if(ALS_STATE.applicant==='child'){
    formHtml='<div class="card stack" id="als-step3" style="scroll-margin-top:80px"><h3>৩. তথ্য</h3>'
    +'<div class="field"><label>শিশুর নাম</label><input data-als-field="childName" value="'+esc(ALS_STATE.childName)+'" placeholder="শিশুর পুরো নাম"></div>'
    +'<div class="field"><label>শিশুর জন্ম তারিখ</label><input type="date" data-als-field="dobChild" value="'+esc(ALS_STATE.dobChild)+'"></div>'
    +'<div class="card" style="background:var(--surface2)"><b>বয়স: </b><span id="als-age">'+(ageChild===null?'জন্ম তারিখ দিলে বয়স এখানে অটো হিসাব হয়ে দেখা যাবে':ageChild+' বছর')+'</span></div>'
    +'<div class="field"><label>স্কুল বা মাদ্রাসার নাম</label><input data-als-field="school" value="'+esc(ALS_STATE.school)+'" placeholder="প্রতিষ্ঠানের নাম"></div>'
    +'<div class="field"><label>শ্রেণি</label><input data-als-field="className" value="'+esc(ALS_STATE.className)+'" placeholder="যেমন: ৪র্থ শ্রেণি"></div>'
    +'<div class="field"><label>অভিভাবকের নাম</label><input data-als-field="guardianName" value="'+esc(ALS_STATE.guardianName)+'" placeholder="বাবা / মায়ের নাম"></div>'
    +'<div class="field"><label>অভিভাবকের মোবাইল নম্বর</label><input data-als-field="guardianMobile" value="'+esc(ALS_STATE.guardianMobile)+'" placeholder="০১XXXXXXXXX" inputmode="tel"></div>'
    +'<div class="field"><label>গ্রাম</label><input data-als-field="village" value="'+esc(ALS_STATE.village)+'" placeholder="গ্রামের নাম"></div>'
    +'<div class="field"><label>ডাকঘর</label><input data-als-field="postOffice" value="'+esc(ALS_STATE.postOffice)+'" placeholder="ডাকঘরের নাম"></div>'
    +'<div class="field"><label>উপজেলা</label><input data-als-field="upazila" value="'+esc(ALS_STATE.upazila)+'" placeholder="উপজেলার নাম"></div>'
    +'<div class="field"><label>জেলা</label><input data-als-field="district" value="'+esc(ALS_STATE.district)+'" placeholder="জেলার নাম"></div>'
    +'</div>';
  }
  var agreeHtml='';
  if(ALS_STATE.applicant){
    agreeHtml='<div class="card stack"><h3>ঘোষণা ও অঙ্গীকার</h3><p class="small">আমি জেনে বুঝে ঘোষণা করছি যে, আমার দেওয়া সকল তথ্য সঠিক। কোনো তথ্য ভুল প্রমাণিত হলে আমার আবেদন বাতিল হবে। আমি আল হাসানা ফাউন্ডেশনের আলোকিত সমাজ উদ্যোগের সকল নিয়ম কানুন মেনে চলবো। প্রতিযোগিতার সময় শৃঙ্খলা বজায় রাখবো। নির্ধারিত সময়ে উপস্থিত থাকবো। কোনো কারণে উপস্থিত হতে না পারলে আগেই ফাউন্ডেশনকে জানাবো। প্রতিযোগিতার ব্যাপারে বিচারক ও ফাউন্ডেশনের সিদ্ধান্তই চূড়ান্ত বলে মেনে নিবো। সন্তানের জন্য আবেদন হলে, আমি অভিভাবক হিসেবে সম্মতি দিচ্ছি যে, আমার সন্তান এই প্রতিযোগিতায় অংশ নিবে এবং আমি তার উপস্থিতি ও শৃঙ্খলার দায়িত্ব নিবো। আমি উপরোক্ত সকল শর্ত পড়ে বুঝে মেনে নিয়ে আবেদন করছি।</p><label style="display:flex;gap:10px;align-items:flex-start;cursor:pointer"><input type="checkbox" data-als-field="agreed" '+(ALS_STATE.agreed?'checked':'')+' style="width:20px;height:20px;margin-top:2px"><b>আমি সকল শর্ত মেনে নিলাম।</b></label><p class="small" style="color:'+(ALS_STATE.agreed?'#15803D':'#991B1B')+'">'+(ALS_STATE.agreed?'✓ টিক দেওয়া হয়েছে। এখন জমা দিন বাটনে চাপ দিন।':'টিক না দিলে জমা হবে না।')+'</p></div>';
  }
  var errHtml=ALS_STATE.err?'<div id="als-err" class="card" style="background:#FEE2E2;color:#991B1B"><b>'+esc(ALS_STATE.err)+'</b></div>':'';
  var submitHtml='';
  if(ALS_STATE.applicant){submitHtml='<div class="actions"><button class="btn primary" data-als="submit">জমা দিন</button><button class="btn" data-als="back">পিছনে</button></div>';}
  return '<div style="display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:12px"><h2 style="margin:0">প্রতিযোগিতায় অংশ নিন</h2><button class="btn sm" type="button" data-als="back" aria-label="বন্ধ করুন">✕ বন্ধ করুন</button></div><div class="card stack"><h3>১. কোন প্রতিযোগিতায় অংশ নিতে চান?</h3><div class="grid2" style="display:grid;gap:10px">'+compHtml+'</div>'+otherHtml+'</div>'+appHtml+formHtml+agreeHtml+errHtml+submitHtml+alsCheckHtml();
}

document.addEventListener('click',function(e){
  var b=e.target.closest&&e.target.closest('[data-als]');
  if(!b)return;
  var act=b.getAttribute('data-als');
  if(act==='comp'){ALS_STATE.competition=b.getAttribute('data-v')||'';ALS_STATE.err='';render();alsScrollTo('als-step2');}
  else if(act==='applicant'){ALS_STATE.applicant=b.getAttribute('data-v')||'';ALS_STATE.err='';render();alsScrollTo('als-step3');}
  else if(act==='chk-open'){ALS_CHK_OPEN=true;render();}
  else if(act==='chk-close'){ALS_CHK_OPEN=false;render();}
  else if(act==='chk-backdrop'){if(e.target!==b)return;ALS_CHK_OPEN=false;render();}
  else if(act==='back'){ALS_STATE={competition:'',other:'',applicant:'',name:'',childName:'',dobSelf:'',dobChild:'',mobile:'',village:'',postOffice:'',upazila:'',district:'',school:'',className:'',guardianName:'',guardianMobile:'',agreed:false,submitted:null,err:''};ALS_CHK={rec:null,err:'',busy:false};ALS_CHK_OPEN=false;route='seba';try{history.replaceState(null,'','#seba');}catch(x){}render();window.scrollTo(0,0);}
  else if(act==='reset'){alsReset();}
  else if(act==='check'){alsCheck();}
  else if(act==='submit'){
    ALS_STATE.err='';
    var compLabel=ALS_STATE.competition==='other'?ALS_STATE.other.trim():alsCompTitle(ALS_STATE.competition);
    if(!ALS_STATE.competition){ALS_STATE.err='প্রতিযোগিতা বাছুন।';alsShowErr();return;}
    if(ALS_STATE.competition==='other'&&!ALS_STATE.other.trim()){ALS_STATE.err='কোন প্রতিযোগিতা চান লিখুন।';alsShowErr();return;}
    if(!ALS_STATE.applicant){ALS_STATE.err='কার জন্য আবেদন বাছুন।';alsShowErr();return;}
    if(ALS_STATE.applicant==='self'){
      if(!ALS_STATE.name.trim()){ALS_STATE.err='নাম লিখুন।';alsShowErr();return;}
      if(!ALS_STATE.dobSelf){ALS_STATE.err='জন্ম তারিখ বাছুন।';alsShowErr();return;}
      if(!ALS_STATE.mobile.trim()){ALS_STATE.err='মোবাইল নম্বর লিখুন।';alsShowErr();return;}
      if(!ALS_STATE.village.trim()||!ALS_STATE.postOffice.trim()||!ALS_STATE.upazila.trim()||!ALS_STATE.district.trim()){ALS_STATE.err='ঠিকানা পুরো লিখুন।';alsShowErr();return;}
    } else {
      if(!ALS_STATE.childName.trim()){ALS_STATE.err='শিশুর নাম লিখুন।';alsShowErr();return;}
      if(!ALS_STATE.dobChild){ALS_STATE.err='শিশুর জন্ম তারিখ বাছুন।';alsShowErr();return;}
      if(!ALS_STATE.school.trim()){ALS_STATE.err='স্কুল বা মাদ্রাসার নাম লিখুন।';alsShowErr();return;}
      if(!ALS_STATE.className.trim()){ALS_STATE.err='শ্রেণি লিখুন।';alsShowErr();return;}
      if(!ALS_STATE.guardianName.trim()){ALS_STATE.err='অভিভাবকের নাম লিখুন।';alsShowErr();return;}
      if(!ALS_STATE.guardianMobile.trim()){ALS_STATE.err='অভিভাবকের মোবাইল নম্বর লিখুন।';alsShowErr();return;}
      if(!ALS_STATE.village.trim()||!ALS_STATE.postOffice.trim()||!ALS_STATE.upazila.trim()||!ALS_STATE.district.trim()){ALS_STATE.err='ঠিকানা পুরো লিখুন।';alsShowErr();return;}
    }
    if(!ALS_STATE.agreed){ALS_STATE.err='শর্তে টিক দিতে হবে।';alsShowErr();return;}
    var _mk=alsDigits(ALS_STATE.applicant==='self'?ALS_STATE.mobile:ALS_STATE.guardianMobile);
    if(_mk.length<10){ALS_STATE.err='সঠিক মোবাইল নম্বর লিখুন (১১ সংখ্যা)।';alsShowErr();return;}
    var recBase={competition:compLabel,competition_id:ALS_STATE.competition,applicant:ALS_STATE.applicant,applicantLabel:ALS_STATE.applicant==='self'?'আমার জন্য':'আমার সন্তানের জন্য',name:ALS_STATE.applicant==='self'?ALS_STATE.name.trim():ALS_STATE.childName.trim(),dob:ALS_STATE.applicant==='self'?ALS_STATE.dobSelf:ALS_STATE.dobChild,age:alsCalcAge(ALS_STATE.applicant==='self'?ALS_STATE.dobSelf:ALS_STATE.dobChild),mobile:ALS_STATE.applicant==='self'?ALS_STATE.mobile.trim():ALS_STATE.guardianMobile.trim(),village:ALS_STATE.village.trim(),postOffice:ALS_STATE.postOffice.trim(),upazila:ALS_STATE.upazila.trim(),district:ALS_STATE.district.trim(),school:ALS_STATE.school.trim(),className:ALS_STATE.className.trim(),guardianName:ALS_STATE.guardianName.trim(),at:new Date().toISOString()};
    alsSubmitRec(recBase);
  }
});
document.addEventListener('input',function(e){
  var t=e.target;if(!t||!t.getAttribute)return;var f=t.getAttribute('data-als-field');if(!f)return;
  if(t.type==='checkbox'){ALS_STATE[f]=!!t.checked;if(f==='agreed'){render();}}
  else {ALS_STATE[f]=t.value;}
  if(f==='dobSelf'||f==='dobChild'){var ageEl=document.getElementById('als-age');if(ageEl){var a=alsCalcAge(t.value);ageEl.textContent=a===null?'জন্ম তারিখ দিলে বয়স এখানে অটো হিসাব হয়ে দেখা যাবে':a+' বছর';}}
});
 document.addEventListener('change',function(e){var t=e.target;if(!t||!t.getAttribute)return;var f=t.getAttribute('data-als-field');if(f==='agreed'){ALS_STATE.agreed=!!t.checked;render();}});
document.addEventListener('input',function(e){var t=e.target;if(!t||!t.hasAttribute||!t.hasAttribute('data-als-q'))return;alsQ=t.value;var l=document.getElementById('als-list');if(l)l.innerHTML=alsListHtml();});
/* ===== আলোকিত সমাজ মডিউল শেষ ===== */


readHash();render();
if(FB.cfg)fbBoot();else initDb();

/* tab bar: hash-er upor nirbhor na kore sorasori route change (iframe/preview-e o kaj korbe) */
document.addEventListener('click',function(e){
  var a=e.target.closest&&e.target.closest('#nav a.tab');if(!a)return;
  var h=(a.getAttribute('href')||'').replace('#','');if(!VIEWS[h])return;
  e.preventDefault();
  if(route==='als'&&h!=='als'){ALS_STATE={competition:'',other:'',applicant:'',name:'',childName:'',dobSelf:'',dobChild:'',mobile:'',village:'',postOffice:'',upazila:'',district:'',school:'',className:'',guardianName:'',guardianMobile:'',agreed:false,submitted:null,err:''};ALS_CHK={rec:null,err:'',busy:false};ALS_CHK_OPEN=false;}
  route=h;pending=null;if(h==='donation')donateOpen=false;if(typeof panelOpen!=='undefined'&&panelOpen)closePanel();
  try{history.replaceState(null,'','#'+h);}catch(x){}
  window.scrollTo(0,0);render();
},true);
document.addEventListener('keydown',function(e){if(e.key!=='Escape')return;var m=document.getElementById('fabMenu'),b=document.getElementById('fabBtn');if(m&&!m.hidden&&b)b.click();});
/* ====== জেসচার: (১) পাতা বদলাতে আড়াআড়ি swipe (২) নিচে টেনে রিফ্রেশ (৩) পপআপ নিচে টেনে বন্ধ ====== */
(function(){
  var g=null,ind=null,busy=false;
  function $(id){return document.getElementById(id);}
  function gated(){var e=$('gate');return !!(e&&!e.hidden);}
  function recOpen(){var e=$('receipt-print');return !!(e&&!e.hidden);}
  function anyOverlay(){return !!($('memPop')||typeOpen>=0||panelOpen||recOpen());}
  function kindOf(t){
    var m=$('memPop');if(m&&m.contains(t))return 'mem';
    var s=$('tsheet');if(typeOpen>=0&&s&&!s.hidden&&s.contains(t))return 'sheet';
    return '';
  }
  function hScroll(el){
    while(el&&el!==document.body){
      if(el.nodeType===1){var cs=getComputedStyle(el);if(/(auto|scroll)/.test(cs.overflowX)&&el.scrollWidth>el.clientWidth+2)return true;}
      el=el.parentNode;
    }
    return false;
  }
  function atTop(el){
    while(el&&el!==document.body){
      if(el.nodeType===1){var cs=getComputedStyle(el);if(/(auto|scroll)/.test(cs.overflowY)&&el.scrollHeight>el.clientHeight+2&&el.scrollTop>0)return false;}
      el=el.parentNode;
    }
    return true;
  }
  function isField(el){return !!(el&&el.closest&&el.closest('input,textarea,select,canvas,[contenteditable="true"]'));}
  function tabIndex(){for(var i=0;i<TABS.length;i++)if(TABS[i][0]===route)return i;return -1;}
  function showInd(h,ready){
    if(!ind){ind=document.createElement('div');ind.className='ptr';ind.setAttribute('aria-hidden','true');document.body.appendChild(ind);}
    ind.textContent=ready?'ছেড়ে দিন, রিফ্রেশ হবে':'রিফ্রেশ করতে নিচে টানুন';
    ind.style.transition='none';
    ind.style.transform='translate(-50%,'+(Math.min(h,70)-60)+'px)';
    ind.style.opacity=String(Math.min(1,h/40));
  }
  function hideInd(){if(ind){ind.style.transition='transform .15s,opacity .15s';ind.style.transform='translate(-50%,-80px)';ind.style.opacity='0';}}
  function resetCard(c){if(!c)return;c.style.transition='transform .2s,opacity .2s';c.style.transform='';c.style.opacity='';setTimeout(function(){c.style.transition='';},230);}
  function closeKind(k){
    if(k==='mem'){closeMemPopup();}
    else if(k==='sheet'){typeOpen=-1;renderSheet();}
  }
  document.addEventListener('touchstart',function(e){
    g=null;
    if(busy||e.touches.length!==1||gated())return;
    var p=e.touches[0],t=e.target,k=kindOf(t);
    if(!k&&anyOverlay())return;
    g={x:p.clientX,y:p.clientY,t:Date.now(),el:t,kind:k,dx:0,dy:0,ptr:undefined};
    if(k){
      var root=$(k==='mem'?'memPop':'tsheet'),c=t;
      while(c&&c.parentNode!==root)c=c.parentNode;
      g.card=(c&&c.nodeType===1)?c:null;
      g.top=atTop(t);
    }
  },{passive:true});
  document.addEventListener('touchmove',function(e){
    if(!g||e.touches.length!==1)return;
    var p=e.touches[0];g.dx=p.clientX-g.x;g.dy=p.clientY-g.y;
    if(g.kind){
      if(g.top&&g.card&&g.dy>0&&g.dy>Math.abs(g.dx)){
        g.card.style.transition='none';
        g.card.style.transform='translateY('+g.dy+'px)';
        g.card.style.opacity=String(Math.max(.4,1-g.dy/400));
      }
      return;
    }
    if(g.ptr===undefined){
      if(Math.abs(g.dy)<8&&Math.abs(g.dx)<8)return;
      g.ptr=(g.dy>0&&g.dy>Math.abs(g.dx)*1.2&&(window.scrollY||0)<=0&&route!=='apply'&&route!=='admin'&&!isField(g.el));
    }
    if(g.ptr&&g.dy>0)showInd(g.dy*0.5,g.dy>=120);
  },{passive:true});
  document.addEventListener('touchcancel',function(){
    if(g){if(g.card)resetCard(g.card);if(g.ptr)hideInd();}
    g=null;
  },{passive:true});
  document.addEventListener('touchend',function(){
    if(!g)return;
    var d=g;g=null;
    if(d.kind){
      if(d.top&&d.dy>110&&d.dy>Math.abs(d.dx)*1.5){closeKind(d.kind);if(d.card){d.card.style.transform='';d.card.style.opacity='';}}
      else resetCard(d.card);
      return;
    }
    if(d.ptr){
      hideInd();
      if(d.dy>=120){busy=true;showInd(70,true);ind.textContent='রিফ্রেশ হচ্ছে…';ind.style.opacity='1';setTimeout(function(){location.reload();},150);}
      return;
    }
    var ti=tabIndex();
    if(ti<0||Date.now()-d.t>800)return;
    if(Math.abs(d.dx)<80||Math.abs(d.dx)<Math.abs(d.dy)*2)return;
    if(isField(d.el)||hScroll(d.el)||(d.el.closest&&d.el.closest('#homeSlider,#slides,.tbl,.subtabs')))return;
    var ni=d.dx<0?ti+1:ti-1;
    if(ni<0||ni>=TABS.length)return;
    var a=document.querySelector('#nav a.tab[href="#'+TABS[ni][0]+'"]');
    if(a)a.click();
  },{passive:true});
})();
})();

if ('serviceWorker' in navigator) {
  window.addEventListener('load', function() {
    navigator.serviceWorker.register('sw.js').catch(function(e){ console.log('SW fail', e); });
  });
}

/* Sticky Header: নিচে স্ক্রল করলে লুকায়, উপরে স্ক্রল করলে দেখায় */
(function(){
  var hdr=document.querySelector('header.top');if(!hdr)return;
  var root=document.documentElement,last=window.pageYOffset||0,ticking=false,hidden=false;
  function setH(){root.style.setProperty('--hh',hdr.offsetHeight+'px');}
  function setHidden(v){if(hidden===v)return;hidden=v;root.classList.toggle('hdr-hide',v);}
  function onScroll(){
    var y=window.pageYOffset||0,d=y-last,m=document.getElementById('dotsMenu');
    if(y<=hdr.offsetHeight||(m&&!m.hidden)){setHidden(false);}
    else if(d>6){setHidden(true);}
    else if(d<-6){setHidden(false);}
    last=y;ticking=false;
  }
  window.addEventListener('scroll',function(){if(!ticking){ticking=true;requestAnimationFrame(onScroll);}},{passive:true});
  window.addEventListener('resize',setH);window.addEventListener('load',setH);setH();
})();
/* ===== Muslim সেকশন (আগে index.html-এ ছিল) ===== */
/* Muslim — ডেমো থেকে অ্যাপে: নামাজের সময়, কাউন্টডাউন, আবহাওয়া, জুমা, কিবলা, রমজান */
(function(){
  var muslimTimer = null;
  /* ===== 5 WAQT AUTO BG - Added ===== */
  var MUSLIM_BG = {
    fajr: 'assets/images/bg-fajr.jpg',
    dhuhr: 'assets/images/bg-dhuhr.jpg',
    juma: 'assets/images/bg-dhuhr.jpg',
    asr: 'assets/images/bg-asr.jpg',
    maghrib: 'assets/images/bg-maghrib.jpg',
    isha: 'assets/images/bg-isha.jpg'
  };
  /* ফজরের ছবি ফজর থেকে যোহর পর্যন্ত থাকবে (সূর্যোদয়, ইশরাক/চাশত, নিষিদ্ধ সময়ও) */
  var MUSLIM_BG_FAJR_GROUP = {sunrise:1, ishraq:1, zawal:1, morning:1};
  function muslimBgKey(key){ if(key==='juma') return 'dhuhr'; if(MUSLIM_BG_FAJR_GROUP[key]) return 'fajr'; return MUSLIM_BG[key] ? key : 'isha'; }
  function preloadMuslimBg(){ try{ Object.keys(MUSLIM_BG).forEach(function(k){ var im=new Image(); im.src=MUSLIM_BG[k]; }); }catch(e){} }
  preloadMuslimBg();
  function applyMuslimBg(hero, key){
    if(!hero) return;
    var bgKey = muslimBgKey(key);
    if(hero.getAttribute('data-bg') !== bgKey){
      hero.setAttribute('data-bg', bgKey);
      hero.style.backgroundImage = '';
    }
  }

  var muslimSelectedDate = new Date();
  var muslimCalViewY = new Date().getFullYear();
  var muslimCalViewM = new Date().getMonth();
  var muslimCalShareDate = null;
  var muslimLocName = 'Dhaka';
  var muslimLocLatLng = '';

  /* ===== লোকেশন ও নামাজের সময় =====
     সময় ফোনেই হিসাব হয় (সূর্যের অবস্থান থেকে, ইন্টারনেট ছাড়াই)।
     পদ্ধতি: Karachi (ফজর ১৮°, এশা ১৮°), আসর: হানাফি (ছায়া ২ গুণ)।
     লোকেশন বাছাই: GPS অথবা ৬৪ জেলা; Save দিলে localStorage-এ থাকে। */
  var MUSLIM_DISTRICTS=[
    ['ঢাকা','Dhaka',23.81,90.41,'ঢাকা'],['গাজীপুর','Gazipur',24.00,90.42,'ঢাকা'],['নারায়ণগঞ্জ','Narayanganj',23.63,90.50,'ঢাকা'],['নরসিংদী','Narsingdi',23.92,90.72,'ঢাকা'],['মানিকগঞ্জ','Manikganj',23.86,90.00,'ঢাকা'],['মুন্সিগঞ্জ','Munshiganj',23.55,90.53,'ঢাকা'],['টাঙ্গাইল','Tangail',24.25,89.92,'ঢাকা'],['কিশোরগঞ্জ','Kishoreganj',24.43,90.78,'ঢাকা'],['ফরিদপুর','Faridpur',23.60,89.84,'ঢাকা'],['রাজবাড়ী','Rajbari',23.76,89.64,'ঢাকা'],['গোপালগঞ্জ','Gopalganj',23.01,89.83,'ঢাকা'],['মাদারীপুর','Madaripur',23.17,90.20,'ঢাকা'],['শরীয়তপুর','Shariatpur',23.24,90.43,'ঢাকা'],
    ['চট্টগ্রাম','Chattogram',22.36,91.78,'চট্টগ্রাম'],['কক্সবাজার',"Cox's Bazar",21.43,92.01,'চট্টগ্রাম'],['কুমিল্লা','Cumilla',23.46,91.18,'চট্টগ্রাম'],['ফেনী','Feni',23.02,91.40,'চট্টগ্রাম'],['ব্রাহ্মণবাড়িয়া','Brahmanbaria',23.96,91.11,'চট্টগ্রাম'],['চাঁদপুর','Chandpur',23.23,90.67,'চট্টগ্রাম'],['লক্ষ্মীপুর','Lakshmipur',22.94,90.84,'চট্টগ্রাম'],['নোয়াখালী','Noakhali',22.87,91.10,'চট্টগ্রাম'],['খাগড়াছড়ি','Khagrachhari',23.12,91.98,'চট্টগ্রাম'],['রাঙ্গামাটি','Rangamati',22.65,92.17,'চট্টগ্রাম'],['বান্দরবান','Bandarban',22.20,92.22,'চট্টগ্রাম'],
    ['রাজশাহী','Rajshahi',24.37,88.60,'রাজশাহী'],['বগুড়া','Bogura',24.85,89.37,'রাজশাহী'],['জয়পুরহাট','Joypurhat',25.10,89.02,'রাজশাহী'],['নওগাঁ','Naogaon',24.80,88.94,'রাজশাহী'],['নাটোর','Natore',24.41,89.00,'রাজশাহী'],['চাঁপাইনবাবগঞ্জ','Chapainawabganj',24.60,88.28,'রাজশাহী'],['পাবনা','Pabna',24.00,89.25,'রাজশাহী'],['সিরাজগঞ্জ','Sirajganj',24.45,89.70,'রাজশাহী'],
    ['খুলনা','Khulna',22.82,89.55,'খুলনা'],['বাগেরহাট','Bagerhat',22.66,89.79,'খুলনা'],['চুয়াডাঙ্গা','Chuadanga',23.64,88.84,'খুলনা'],['যশোর','Jashore',23.17,89.21,'খুলনা'],['ঝিনাইদহ','Jhenaidah',23.54,89.17,'খুলনা'],['কুষ্টিয়া','Kushtia',23.90,89.12,'খুলনা'],['মাগুরা','Magura',23.49,89.42,'খুলনা'],['মেহেরপুর','Meherpur',23.76,88.63,'খুলনা'],['নড়াইল','Narail',23.17,89.50,'খুলনা'],['সাতক্ষীরা','Satkhira',22.72,89.07,'খুলনা'],
    ['বরিশাল','Barishal',22.70,90.37,'বরিশাল'],['বরগুনা','Barguna',22.15,90.13,'বরিশাল'],['ভোলা','Bhola',22.69,90.65,'বরিশাল'],['ঝালকাঠি','Jhalokati',22.64,90.20,'বরিশাল'],['পটুয়াখালী','Patuakhali',22.36,90.33,'বরিশাল'],['পিরোজপুর','Pirojpur',22.58,89.97,'বরিশাল'],
    ['সিলেট','Sylhet',24.90,91.87,'সিলেট'],['হবিগঞ্জ','Habiganj',24.38,91.42,'সিলেট'],['মৌলভীবাজার','Moulvibazar',24.48,91.77,'সিলেট'],['সুনামগঞ্জ','Sunamganj',25.07,91.40,'সিলেট'],
    ['রংপুর','Rangpur',25.75,89.25,'রংপুর'],['দিনাজপুর','Dinajpur',25.63,88.64,'রংপুর'],['গাইবান্ধা','Gaibandha',25.33,89.53,'রংপুর'],['কুড়িগ্রাম','Kurigram',25.81,89.64,'রংপুর'],['লালমনিরহাট','Lalmonirhat',25.99,89.28,'রংপুর'],['নীলফামারী','Nilphamari',25.93,88.86,'রংপুর'],['পঞ্চগড়','Panchagarh',26.34,88.55,'রংপুর'],['ঠাকুরগাঁও','Thakurgaon',26.03,88.47,'রংপুর'],
    ['ময়মনসিংহ','Mymensingh',24.75,90.40,'ময়মনসিংহ'],['জামালপুর','Jamalpur',24.92,89.94,'ময়মনসিংহ'],['নেত্রকোনা','Netrokona',24.87,90.73,'ময়মনসিংহ'],['শেরপুর','Sherpur',25.02,90.02,'ময়মনসিংহ']
  ];
  var muslimLoc = {name:'ঢাকা', en:'Dhaka', lat:23.81, lng:90.41, gps:false};
  try{
    var _sl = JSON.parse(localStorage.getItem('muslimLoc')||'null');
    if(_sl && typeof _sl.lat==='number' && typeof _sl.lng==='number' && _sl.name){ muslimLoc = _sl; }
  }catch(e){}
  muslimLocName = muslimLoc.name;

  function hhmm(m){ m=((Math.round(m)%1440)+1440)%1440; return pad(Math.floor(m/60))+':'+pad(m%60); }
  var _solarCache = {};
  // দিনের মিনিটে (০–১৪৩৯) ফজর, সূর্যোদয়, যোহর, আসর, মাগরিব, এশা
  function solarMins(date){
    var key = date.getFullYear()+'-'+date.getMonth()+'-'+date.getDate()+'|'+muslimLoc.lat+'|'+muslimLoc.lng;
    if(_solarCache[key]) return _solarCache[key];
    var R=Math.PI/180, G=180/Math.PI, y=date.getFullYear();
    var doy = Math.floor((Date.UTC(y,date.getMonth(),date.getDate())-Date.UTC(y,0,0))/864e5);
    var tz = -(new Date(y,date.getMonth(),date.getDate(),12)).getTimezoneOffset(); // ডিভাইসের টাইমজোন (মিনিট)
    var g = 2*Math.PI/365*(doy-1);
    var eq = 229.18*(0.000075+0.001868*Math.cos(g)-0.032077*Math.sin(g)-0.014615*Math.cos(2*g)-0.040849*Math.sin(2*g));
    var dec = 0.006918-0.399912*Math.cos(g)+0.070257*Math.sin(g)-0.006758*Math.cos(2*g)+0.000907*Math.sin(2*g)-0.002697*Math.cos(3*g)+0.00148*Math.sin(3*g);
    var noon = 720-4*muslimLoc.lng-eq+tz, phi = muslimLoc.lat*R;
    function ha(alt){
      var c=(Math.sin(alt*R)-Math.sin(phi)*Math.sin(dec))/(Math.cos(phi)*Math.cos(dec));
      c=Math.max(-1,Math.min(1,c));
      return Math.acos(c)*G*4;
    }
    var asrAlt = Math.atan(1/(2+Math.tan(Math.abs(phi-dec))))*G;
    var r = Math.round;
    var t = {fajr:r(noon-ha(-18)), sunrise:r(noon-ha(-0.833)), dhuhr:r(noon)+1, asr:r(noon+ha(asrAlt)), maghrib:r(noon+ha(-0.833))+1, isha:r(noon+ha(-18))};
    _solarCache[key] = t;
    return t;
  }
  function geoKm(a,b,c,d){
    var R=Math.PI/180, dl=(c-a)*R, dn=(d-b)*R;
    var x=Math.sin(dl/2)*Math.sin(dl/2)+Math.cos(a*R)*Math.cos(c*R)*Math.sin(dn/2)*Math.sin(dn/2);
    return 12742*Math.asin(Math.sqrt(x));
  }
  function nearestDistrict(lat,lng){
    var best=null, bd=1e9;
    MUSLIM_DISTRICTS.forEach(function(c){ var d=geoKm(lat,lng,c[2],c[3]); if(d<bd){ bd=d; best=c; } });
    return {c:best, km:bd};
  }
  // কিবলার দিক (উত্তর থেকে ঘড়ির কাঁটার দিকে ডিগ্রি) ও কাবার দূরত্ব
  function qiblaDeg(){
    var R=Math.PI/180, p1=muslimLoc.lat*R, p2=21.4225*R, dl=(39.8262-muslimLoc.lng)*R;
    var y=Math.sin(dl)*Math.cos(p2), x=Math.cos(p1)*Math.sin(p2)-Math.sin(p1)*Math.cos(p2)*Math.cos(dl);
    return Math.round((Math.atan2(y,x)*180/Math.PI+360)%360);
  }
  function kaabaKm(){ return Math.round(geoKm(muslimLoc.lat,muslimLoc.lng,21.4225,39.8262)/10)*10; }
  function sunHTML(date){
    var t=solarMins(date), a=to12(hhmm(t.sunrise)), b=to12(hhmm(t.maghrib));
    return 'Sunrise: <b>'+a.t+'</b> <span class="ampm">'+a.ap+'</span><span class="muslim-sun-sep">|</span>Sunset: <b>'+b.t+'</b> <span class="ampm pm">'+b.ap+'</span>';
  }

  /* ===== "Location" স্ক্রিন: GPS / জেলা বাছাই / Save ===== */
  function loadLeaflet(cb){
    if(window.L){ cb(); return; }
    var l=document.createElement('link'); l.rel='stylesheet'; l.href='https://unpkg.com/leaflet@1.9.4/dist/leaflet.css'; document.head.appendChild(l);
    var s=document.createElement('script'); s.src='https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
    s.onload=function(){ cb(); }; s.onerror=function(){ cb(true); };
    document.head.appendChild(s);
  }
  function openLocScreen(){
    if(document.getElementById('muslimLocScr')) return;
    var draft = {name:muslimLoc.name, en:muslimLoc.en, lat:muslimLoc.lat, lng:muslimLoc.lng, gps:!!muslimLoc.gps};
    var map=null, marker=null;
    var scr=document.createElement('div'); scr.id='muslimLocScr'; scr.className='mls';
    scr.setAttribute('role','dialog'); scr.setAttribute('aria-label','Location');
    scr.innerHTML=
      '<div class="mls-view" id="mlsMain">'+
        '<div class="mls-bar"><button type="button" id="mlsClose" aria-label="পেছনে">←</button>Location</div>'+
        '<div class="mls-body">'+
          '<div><h2>Set location</h2><p>আপনার শহর ধরে নামাজ ও রোজার সঠিক সময় হিসাব করা হবে।</p></div>'+
          '<div class="mls-map"><div id="mlsMapEl"></div><div class="mls-maplabel" id="mlsMapLabel"></div><div class="mls-mapfail" id="mlsMapFail" hidden>ম্যাপ লোড হয়নি (ইন্টারনেট নেই?)। তবুও লোকেশন বেছে Save করা যাবে।</div></div>'+
          '<button type="button" class="mls-opt" id="mlsGps"><span class="mls-ic">◎</span><span><b>Set GPS Location</b><small>আপনার লোকেশন অনুযায়ী নামাজের সময় দেখাব</small></span></button>'+
          '<div class="mls-status" id="mlsStatus" role="status"></div>'+
          '<div class="mls-or">Or</div>'+
          '<button type="button" class="mls-opt green" id="mlsCity"><span class="mls-ic">🌍</span><span><b>Choose city manually</b><small id="mlsCityLine"></small></span><span class="mls-go">→</span></button>'+
        '</div>'+
        '<button type="button" class="mls-save" id="mlsSave">Save</button>'+
      '</div>'+
      '<div class="mls-view" id="mlsCityV" hidden>'+
        '<div class="mls-bar"><button type="button" id="mlsCityBack" aria-label="পেছনে">←</button>জেলা বাছুন</div>'+
        '<div class="mls-body"><input class="mls-search" id="mlsQ" type="search" placeholder="জেলা খুঁজুন (যেমন: সিলেট)" aria-label="জেলা খুঁজুন"><div class="mls-clist" id="mlsList"></div></div>'+
      '</div>';
    document.body.appendChild(scr);
    var prevOverflow=document.body.style.overflow; document.body.style.overflow='hidden';
    function $(id){ return scr.querySelector('#'+id); }
    function closeScr(){
      try{ if(map) map.remove(); }catch(e){}
      scr.remove(); document.body.style.overflow=prevOverflow;
    }
    function updateDraft(){
      $('mlsMapLabel').innerHTML=draft.name+'<small>'+draft.en+'</small>';
      $('mlsCityLine').textContent=draft.name+', বাংলাদেশ';
      if(map && marker){ marker.setLatLng([draft.lat,draft.lng]); map.setView([draft.lat,draft.lng], draft.gps?13:11); }
    }
    function renderList(q){
      q=(q||'').trim().toLowerCase(); var last='', h='';
      MUSLIM_DISTRICTS.forEach(function(c,i){
        if(q && c[0].indexOf(q)<0 && c[1].toLowerCase().indexOf(q)<0) return;
        if(c[4]!==last){ h+='<div class="mls-divn">'+c[4]+' বিভাগ</div>'; last=c[4]; }
        h+='<button type="button" class="mls-city'+(c[0]===draft.name&&!draft.gps?' sel':'')+'" data-i="'+i+'"><span>'+c[0]+'</span><small>'+c[1]+'</small></button>';
      });
      $('mlsList').innerHTML = h || '<p class="mls-none">কিছু পাওয়া যায়নি</p>';
    }
    $('mlsClose').onclick=closeScr;
    $('mlsCity').onclick=function(){ $('mlsMain').hidden=true; $('mlsCityV').hidden=false; $('mlsQ').value=''; renderList(''); };
    $('mlsCityBack').onclick=function(){ $('mlsCityV').hidden=true; $('mlsMain').hidden=false; if(map) setTimeout(function(){ map.invalidateSize(); },50); };
    $('mlsQ').oninput=function(){ renderList(this.value); };
    $('mlsList').onclick=function(e){
      var b=e.target.closest('.mls-city'); if(!b) return;
      var c=MUSLIM_DISTRICTS[+b.getAttribute('data-i')];
      draft={name:c[0], en:c[1], lat:c[2], lng:c[3], gps:false};
      $('mlsStatus').textContent='';
      $('mlsCityV').hidden=true; $('mlsMain').hidden=false;
      updateDraft(); if(map) setTimeout(function(){ map.invalidateSize(); updateDraft(); },50);
    };
    $('mlsGps').onclick=function(){
      var st=$('mlsStatus');
      if(!('geolocation' in navigator)){ st.textContent='এই ডিভাইসে GPS সাপোর্ট নেই। জেলা বেছে নিন।'; return; }
      st.textContent='লোকেশন খোঁজা হচ্ছে…';
      navigator.geolocation.getCurrentPosition(function(pos){
        var lat=pos.coords.latitude, lng=pos.coords.longitude, n=nearestDistrict(lat,lng);
        if(n.km<=120){ draft={name:n.c[0], en:n.c[1], lat:lat, lng:lng, gps:true}; }
        else { draft={name:'আপনার লোকেশন', en:'Your location', lat:lat, lng:lng, gps:true}; }
        st.textContent='GPS থেকে পাওয়া • Lat '+lat.toFixed(2)+', Lng '+lng.toFixed(2);
        updateDraft();
      }, function(err){
        st.textContent = (err && err.code===1) ? 'লোকেশনের অনুমতি দেওয়া হয়নি। ফোনের সেটিংস থেকে চালু করুন, অথবা জেলা বেছে নিন।' : 'GPS পাওয়া যায়নি। জেলা বেছে নিন।';
      }, {timeout:8000, maximumAge:60000});
    };
    $('mlsSave').onclick=function(){
      muslimLoc={name:draft.name, en:draft.en, lat:draft.lat, lng:draft.lng, gps:draft.gps};
      try{ localStorage.setItem('muslimLoc', JSON.stringify(muslimLoc)); }catch(e){}
      muslimLocName=muslimLoc.name;
      var nm=document.getElementById('muslimLocName'); if(nm) nm.textContent=muslimLocName;
      var gi=document.getElementById('muslimGpsInfo'); if(gi) gi.hidden=true;
      closeScr();
      try{ tick(); }catch(e){}
      var t=document.createElement('div'); t.className='mls-toast'; t.textContent=muslimLoc.name+' লোকেশন সংরক্ষিত হয়েছে';
      document.body.appendChild(t); setTimeout(function(){ t.remove(); },2200);
    };
    updateDraft();
    loadLeaflet(function(err){
      if(err || !window.L || !document.getElementById('mlsMapEl')){ var f=document.getElementById('mlsMapFail'); if(f) f.hidden=false; return; }
      map=L.map('mlsMapEl',{zoomControl:true}).setView([draft.lat,draft.lng], draft.gps?13:11);
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19, attribution:'&copy; OpenStreetMap'}).addTo(map);
      marker=L.marker([draft.lat,draft.lng]).addTo(map);
      setTimeout(function(){ if(map) map.invalidateSize(); },80);
    });
  }
  // প্রতি ওয়াক্তের অ্যালার্ম (ফোনে মনে থাকে; ডিফল্ট সব চালু)
  var muslimAlarms = {};
  try{ muslimAlarms = JSON.parse(localStorage.getItem('muslimAlarms')||'{}') || {}; }catch(e){ muslimAlarms = {}; }
  function alarmOn(key){ return muslimAlarms[key] !== false; }
  function saveAlarms(){ try{ localStorage.setItem('muslimAlarms', JSON.stringify(muslimAlarms)); }catch(e){} }
  var BELL_ON='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>';
  var BELL_OFF='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/><path d="M3 3l18 18"/></svg>';
  var muslimTasbih = 0;
  var muslimHeading = 0;

  function pad(n){ return (n<10?'0':'')+n; }
  // দেখানোর জন্য ১২ ঘণ্টা: '15:36' -> {t:'3:36', ap:'PM'} (ভেতরের হিসাব ২৪ ঘণ্টাতেই থাকে)
  function to12(s){ var a=s.split(':'), h=parseInt(a[0],10)%24; return {t:((h%12)||12)+':'+a[1], ap:(h<12?'AM':'PM')}; }
  function fmt12(s){ var x=to12(s); return x.t+' '+x.ap; }
  // ৫ ওয়াক্তের আইকন (নিজস্ব SVG, রঙ = লেখার রঙ; .acc অংশ হালকা)
  var PRAYER_ICONS={
    fajr:'<path d="M6.5 16a5.5 5.5 0 0 1 11 0z" fill="currentColor"/><g stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M12 6.5v2M5.3 9.3l1.4 1.4M18.7 9.3l-1.4 1.4M2.5 16h2M19.5 16h2"/><path d="M2.5 19.5h19"/></g>',
    dhuhr:'<circle cx="12" cy="12" r="4.6" fill="currentColor"/><g stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 1.8v2.6M12 19.6v2.6M1.8 12h2.6M19.6 12h2.6M4.8 4.8l1.8 1.8M17.4 17.4l1.8 1.8M4.8 19.2l1.8-1.8M17.4 6.6l1.8-1.8"/></g>',
    asr:'<circle cx="12" cy="11" r="4.3" fill="none" stroke="currentColor" stroke-width="2"/><g stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M12 3v1.4M4 11h1.4M18.6 11h1.4M6.4 5.4l1 1M17.6 5.4l-1 1"/></g><path class="acc" d="M3 19.5h18" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
    maghrib:'<circle class="acc" cx="9" cy="9" r="4" fill="currentColor"/><g class="acc" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M9 2.3v1.2M2.3 9h1.2M4.3 4.3l.9.9M13.7 4.3l-.9.9"/></g><path d="M7.5 20.5h10a4 4 0 0 0 .4-7.98A5.5 5.5 0 0 0 7.4 14 3.25 3.25 0 0 0 7.5 20.5z" fill="currentColor"/>',
    isha:'<path d="M15.5 3.2A8.3 8.3 0 1 0 20.8 15 6.6 6.6 0 0 1 15.5 3.2z" fill="currentColor"/><path class="acc" d="M19 4.2l.5 1.3 1.3.5-1.3.5-.5 1.3-.5-1.3-1.3-.5 1.3-.5z" fill="currentColor"/><path class="acc" d="M10.5 21h7.2a2.6 2.6 0 0 0 .2-5.2 3.7 3.7 0 0 0-7 1.1 2.05 2.05 0 0 0-.4 4.1z" fill="currentColor"/>'
  };
  PRAYER_ICONS.juma=PRAYER_ICONS.dhuhr; // জুমা যোহরের জায়গায়, তাই একই আইকন
  function prayerIcon(key){ return '<svg viewBox="0 0 24 24" aria-hidden="true">'+(PRAYER_ICONS[key]||PRAYER_ICONS.dhuhr)+'</svg>'; }
  function range12(s,e){ var a=to12(s), b=to12(e); return a.ap===b.ap ? a.t+' - '+b.t+' '+b.ap : a.t+' '+a.ap+' - '+b.t+' '+b.ap; }
  function toMin(s){ var a=s.split(':'); return parseInt(a[0],10)*60+parseInt(a[1],10); }
  function fmtCountdown(ms){
    if(ms<0) ms=0;
    var s=Math.floor(ms/1000);
    var h=Math.floor(s/3600), m=Math.floor((s%3600)/60), ss=s%60;
    return pad(h)+':'+pad(m)+':'+pad(ss);
  }
  function bnDate(d){
    var days=['রবিবার','সোমবার','মঙ্গলবার','বুধবার','বৃহস্পতিবার','শুক্রবার','শনিবার'];
    var months=['জানুয়ারি','ফেব্রুয়ারি','মার্চ','এপ্রিল','মে','জুন','জুলাই','আগস্ট','সেপ্টেম্বর','অক্টোবর','নভেম্বর','ডিসেম্বর'];
    return days[d.getDay()]+', '+d.getDate()+' '+months[d.getMonth()]+' '+d.getFullYear();
  }
  function getPrayers(date){
    var isFri = date.getDay()===5;
    var t = solarMins(date);
    return [
      {key:'fajr', name:'ফজর', en:'Fajr', start:hhmm(t.fajr), end:hhmm(t.sunrise-1), icon:'🌅'},
      {key:isFri?'juma':'dhuhr', name:isFri?'জুমা':'যোহর', en:isFri?'Juma':'Dhuhr', start:hhmm(t.dhuhr), end:hhmm(t.asr-1), icon:isFri?'🕌':'☀️'},
      {key:'asr', name:'আসর', en:'Asr', start:hhmm(t.asr), end:hhmm(t.maghrib-1), icon:'🌇'},
      {key:'maghrib', name:'মাগরিব', en:'Maghrib', start:hhmm(t.maghrib), end:hhmm(t.isha-1), icon:'🌆'},
      {key:'isha', name:'এশা', en:'Isha', start:hhmm(t.isha), end:hhmm(t.fajr-1), icon:'🌙'}
    ];
  }
  function getWeather(key){
    var m={
      fajr:{w:'fajr', label:'ভোর • ঠান্ডা বাতাস', temp:'22°C', icon:'🌅'},
      dhuhr:{w:'dhuhr', label:'দুপুর • কড়া রোদ', temp:'31°C', icon:'☀️'},
      juma:{w:'dhuhr', label:'দুপুর • কড়া রোদ', temp:'31°C', icon:'☀️'},
      asr:{w:'asr', label:'বিকাল • সোনালি আলো', temp:'29°C', icon:'🌇'},
      maghrib:{w:'maghrib', label:'সূর্যাস্ত', temp:'26°C', icon:'🌆'},
      isha:{w:'isha', label:'রাত • পরিষ্কার আকাশ', temp:'24°C', icon:'🌙'},
      morning:{w:'morning', label:'সকাল • রোদ', temp:'28°C', icon:'☀️'},
      sunrise:{w:'fajr', label:'সূর্যোদয়', temp:'22°C', icon:'🌅'},
      ishraq:{w:'morning', label:'সকাল • রোদ', temp:'26°C', icon:'☀️'},
      zawal:{w:'morning', label:'দুপুর • কড়া রোদ', temp:'31°C', icon:'☀️'}
    };
    return m[key]||m.asr;
  }
  function getCurrent(now){
    var mins = now.getHours()*60+now.getMinutes();
    var pr = getPrayers(now);
    // ফজর শেষ -> যোহর শুরু: সূর্যোদয় (নিষিদ্ধ) -> ইশরাক/চাশত (নফল) -> দুপুরের নিষিদ্ধ সময়
    // সময়গুলো লোকেশন থেকে হিসাব হয়: সূর্যোদয় +১৫ মিনিট নিষিদ্ধ, যোহরের আগের ১০ মিনিট নিষিদ্ধ
    var t = solarMins(now);
    var sr=t.sunrise, ish=sr+15, zw=t.dhuhr-10;
    if(mins>=sr && mins<ish) return {p:{key:'sunrise', name:'সূর্যোদয়', en:'Sunrise', start:hhmm(sr), end:hhmm(ish)}, startMin:sr, endMin:ish, label:'নামাজ নিষিদ্ধ, শেষ হতে বাকি'};
    if(mins>=ish && mins<zw) return {p:{key:'ishraq', name:'ইশরাক / চাশত', en:'Ishraq / Chasht', start:hhmm(ish), end:hhmm(zw)}, startMin:ish, endMin:zw, label:'', marquee:true};
    if(mins>=zw && mins<t.dhuhr) return {p:{key:'zawal', name:'নিষিদ্ধ সময়', en:'Forbidden time', start:hhmm(zw), end:hhmm(t.dhuhr)}, startMin:zw, endMin:t.dhuhr, label:'নামাজ নিষিদ্ধ, শেষ হতে বাকি'};
    for(var i=0;i<pr.length;i++){
      var s=toMin(pr[i].start), e=toMin(pr[i].end);
      if(pr[i].key==='isha'){
        if(mins>=s || mins<t.fajr) return {p:pr[i], endMin:t.fajr};
      } else if(mins>=s && mins<=e){
        return {p:pr[i], endMin:e};
      }
    }
    // ফজরের আগে: এশা চলছে
    if(mins<t.fajr) return {p:pr[4], endMin:t.fajr};
    return {p:pr[2], endMin:toMin(pr[2].end)};
  }
  function sehriIftarFor(date){
    var _st = solarMins(date);
    var sehriMin = _st.fajr;
    var iftarMin = _st.maghrib;
    function fm(m){ m=((m%1440)+1440)%1440; return pad(Math.floor(m/60))+':'+pad(m%60); }
    return {sehri:fm(sehriMin), iftar:fm(iftarMin), sehriMin:sehriMin, iftarMin:iftarMin};
  }

  function muslimHTML(){
    return ''+
    '<div class="muslim-wrap" data-muslim-view>'+
      '<div class="muslim-hero" id="muslimHero" data-weather="asr" data-bg="asr">'+
        '<div class="muslim-hero-top"><span class="muslim-hero-chip" id="muslimWeatherPill"><span class="ic">🌇</span>29°C</span><span class="muslim-hero-chip" id="muslimDate">'+bnDate(new Date())+'</span></div>'+
        '<div class="muslim-arc-wrap"><svg class="muslim-arc-svg" viewBox="0 0 260 150"><path d="M20 140 A110 110 0 0 1 240 140" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="10" stroke-linecap="round"/><path id="muslimArcProg" d="M20 140 A110 110 0 0 1 240 140" fill="none" stroke="#0B6B3A" stroke-width="10" stroke-linecap="round" stroke-dasharray="345" stroke-dashoffset="120"/></svg>'+
        '<div class="muslim-arc-center"><div class="muslim-arc-name" id="muslimCurrentName">আসর</div><div class="muslim-arc-name muslim-mq" id="muslimMq" role="img" aria-label="ইশরাক ও চাশত"><span>ইশরাক</span><span>চাশত</span></div><div class="muslim-arc-label" id="muslimArcLabel">ওয়াক্ত শেষ হতে বাকি</div><div class="muslim-countdown" id="muslimCountdown">01:13:39</div></div></div>'+
        '<div class="muslim-meta">'+
          '<button class="muslim-pill" id="muslimLocBtn" type="button"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="width:18px;height:18px;vertical-align:-3px;margin-right:4px"><path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="1.2" fill="currentColor"/><circle cx="12" cy="9.5" r="3.2"/></svg><span id="muslimLocName">'+muslimLocName+'</span> ▾</button>'+
        '</div>'+
        '<div class="muslim-loc-menu" id="muslimLocMenu" hidden><button type="button" data-loc="Dhaka" class="active">ঢাকা</button><button type="button" data-loc="Chattogram">চট্টগ্রাম</button><button type="button" data-loc="Sylhet">সিলেট</button><button type="button" data-loc="Khulna">খুলনা</button><button type="button" data-loc="Rajshahi">রাজশাহী</button></div>'+
        '<div class="muslim-gps-info" id="muslimGpsInfo" hidden></div>'+
        '<div class="muslim-sun-pill" style="margin-top:10px"><span class="muslim-sun-item" id="muslimSunItem">'+sunHTML(new Date())+'</span></div>'+
      '</div>'+
      '<div class="muslim-prayer-card" id="muslimPrayerList"></div>'+
      '<h3 class="muslim-sec-title">ফিচার</h3>'+
      '<div class="muslim-grid">'+
        '<div class="muslim-feat" data-feat="quran"><span class="muslim-feat-ic" style="background:#E0E7FF"><img src=\"assets/icons/muslim/quran.png\" alt=\"\" class=\"feat-img\"></span><b>কুরআন</b><small>সূরা ফাতিহা</small></div>'+
        '<div class="muslim-feat" data-feat="dua"><span class="muslim-feat-ic" style="background:#DBEAFE"><img src=\"assets/icons/muslim/dua.png\" alt=\"\" class=\"feat-img\"></span><b>দোয়া</b><small>৬টি ক্যাটাগরি • ডেমোসহ</small></div>'+
        '<div class="muslim-feat" data-feat="hadith"><span class="muslim-feat-ic" style="background:#EDE9FE"><img src=\"assets/icons/muslim/hadith.png\" alt=\"\" class=\"feat-img\"></span><b>হাদিস</b><small>আজকের হাদিস</small></div>'+
        '<div class="muslim-feat" data-feat="zikir"><span class="muslim-feat-ic" style="background:#DCEFE7"><img src=\"assets/icons/muslim/zikir.png\" alt=\"\" class=\"feat-img\"></span><b>জিকির</b><small>তাসবিহ গুনুন</small></div>'+
        '<div class="muslim-feat" data-feat="nasihat"><span class="muslim-feat-ic" style="background:#FEF3C7"><img src=\"assets/icons/muslim/nasihat.png\" alt=\"\" class=\"feat-img\"></span><b>নসিহত</b><small>উপদেশ ও শিক্ষা</small></div>'+
        '<div class="muslim-feat" data-feat="ramadan"><span class="muslim-feat-ic" style="background:#FEF3C7"><img src=\"assets/icons/muslim/ramadan.png\" alt=\"\" class=\"feat-img\"></span><b>রমজান</b><small>সেহরি • ইফতার • রোজার সময়সূচি</small></div>'+
        '<div class="muslim-feat" data-feat="qibla"><span class="muslim-feat-ic" style="background:#FEF3C7"><img src=\"assets/icons/muslim/qibla.png\" alt=\"\" class=\"feat-img\"></span><b>কিবলা</b><small>কম্পাস খুলতে ট্যাপ করো</small></div>'+
        '<div class="muslim-feat" data-feat="calendar"><span class="muslim-feat-ic" style="background:#DCEFE7"><img src=\"assets/icons/muslim/calendar.png\" alt=\"\" class=\"feat-img\"></span><b>ক্যালেন্ডার</b><small>নামাজের মাসিক সময়সূচি</small></div>'+
      '</div>'+
      '<div id="muslimFeatPanel"></div>'+
    '</div>';
  }

  function renderPrayers(){
    var list = document.getElementById('muslimPrayerList');
    if(!list) return;
    var now = new Date();
    var cur = getCurrent(now);
    var pr = getPrayers(muslimSelectedDate);
    var html='';
    pr.forEach(function(p){
      var isActive = (p.key===cur.p.key);
      var on = alarmOn(p.key);
      html += '<div class="muslim-prayer-row'+(isActive?' active':'')+'"><span class="muslim-p-ic">'+prayerIcon(p.key)+'</span><span><span class="muslim-p-name">'+p.name+'</span></span><span class="muslim-p-time">'+range12(p.start,p.end)+'</span><button type="button" class="muslim-bell'+(on?' on':'')+'" data-alarm="'+p.key+'" data-name="'+p.name+'" aria-label="'+p.name+' অ্যালার্ম '+(on?'চালু':'বন্ধ')+'">'+(on?BELL_ON:BELL_OFF)+'</button></div>';
    });
    list.innerHTML = html;
  }
  function tick(){
    var now = new Date();
    var cur = getCurrent(now);
    var hero = document.getElementById('muslimHero');
    var w = getWeather(cur.p.key);
    if(hero){ hero.setAttribute('data-weather', w.w); applyMuslimBg(hero, cur.p.key); }
    var pill = document.getElementById('muslimWeatherPill'); if(pill) pill.innerHTML = '<span class="ic">'+w.icon+'</span>'+w.temp;
    var nm = document.getElementById('muslimCurrentName'); if(nm) nm.textContent = cur.p.name;
    if(hero){ if(cur.marquee) hero.setAttribute('data-mq','1'); else hero.removeAttribute('data-mq'); }
    var lb = document.getElementById('muslimArcLabel');
    if(lb){ lb.textContent = (cur.label!==undefined) ? cur.label : 'ওয়াক্ত শেষ হতে বাকি'; lb.hidden = !lb.textContent; }
    var cd = document.getElementById('muslimCountdown');
    if(cd){
      var end = new Date(now); end.setHours(Math.floor(cur.endMin/60), cur.endMin%60, 0, 0);
      if(cur.p.key==='isha' && now.getHours()>=18) end.setDate(end.getDate()+1);
      if(end<now) end.setDate(end.getDate()+1);
      cd.textContent = fmtCountdown(end-now);
      var prog = document.getElementById('muslimArcProg');
      if(prog){
        var left = end-now;
        if(cur.startMin!=null){
          /* সূর্যোদয়/ইশরাক-চাশত/নিষিদ্ধ সময়: আর্ক ডান থেকে বামে কমবে */
          var totalS = (cur.endMin-cur.startMin)*60*1000;
          var rem = Math.max(0, Math.min(1, left/totalS));
          prog.setAttribute('stroke-dasharray', (rem*345)+' 700');
          prog.setAttribute('stroke-dashoffset', 0);
        } else {
          var total = 120*60*1000;
          var off = 345 - Math.max(0, Math.min(1, 1-left/total))*345;
          prog.setAttribute('stroke-dasharray', '345');
          prog.setAttribute('stroke-dashoffset', off);
        }
      }
    }
    var sunEl=document.getElementById('muslimSunItem'); if(sunEl) sunEl.innerHTML=sunHTML(now);
    renderPrayers();
    // রমজান প্যানেল খোলা থাকলে সেহরি-ইফতার কাউন্টডাউন আপডেট
    var sehriCd = document.getElementById('muslimSehriCd');
    var iftarCd = document.getElementById('muslimIftarCd');
    if(sehriCd || iftarCd){
      var si = sehriIftarFor(muslimSelectedDate);
      var nowMin = now.getHours()*60+now.getMinutes();
      var toSehri = (si.sehriMin-nowMin+1440)%1440;
      var toIftar = (si.iftarMin-nowMin+1440)%1440;
      if(sehriCd) sehriCd.textContent = 'সেহরি হতে বাকি '+pad(Math.floor(toSehri/60))+':'+pad(toSehri%60)+':'+pad(59-now.getSeconds());
      if(iftarCd) iftarCd.textContent = 'ইফতার হতে বাকি '+pad(Math.floor(toIftar/60))+':'+pad(toIftar%60)+':'+pad(59-now.getSeconds());
    }
    // অ্যালার্ম: ওয়াক্তের শুরুতে বাজবে (ডেমো: মিনিট মিললে)
    {
      var pr2 = getPrayers(now);
      for(var i=0;i<pr2.length;i++){
        if(alarmOn(pr2[i].key) && now.getHours()*60+now.getMinutes()===toMin(pr2[i].start) && now.getSeconds()<2){
          try{ var ac=new (window.AudioContext||window.webkitAudioContext)(); var o=ac.createOscillator(); o.connect(ac.destination); o.start(); o.stop(ac.currentTime+0.6); }catch(e){}
        }
      }
    }
  }
  function bnCal(s){ return String(s==null?'':s).replace(/[0-9]/g, function(d){ return String.fromCharCode(0x09E6 + parseInt(d,10)); }); }
  function fmtTimeBn(s){ var a=s.split(':'); var h=parseInt(a[0],10), m=a[1]; var hh=((h%12)||12); return bnCal(String(hh).padStart(2,'0')+':'+m); }
  function fmtTimeBn24(s){ var a=s.split(':'); return bnCal(a[0]+':'+a[1]); }
  function addMin(s, k){ var m=toMin(s)+k; m=((m%1440)+1440)%1440; return pad(Math.floor(m/60))+':'+pad(m%60); }
  var HIJRI_MONTHS=['মুহাররম','সফর','রবিউল আউয়াল','রবিউস সানি','জুমাদাল উলা','জুমাদাল আখিরাহ','রজব','শাবান','রমজান','শাওয়াল','জিলকদ','জিলহজ'];
  var _hijriFmt=null;
  function hijriParts(date){
    // Intl (উম্মুল কুরা) + Super Admin-এর সমন্বয়; দুপুর ১২টা ধরে হিসাব, যাতে টাইমজোনে দিন না সরে
    var off=window.AHF_HOFF||0;
    var d=new Date(Date.UTC(date.getFullYear(),date.getMonth(),date.getDate()+off,12));
    try{
      if(!_hijriFmt)_hijriFmt=new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn',{day:'numeric',month:'numeric',year:'numeric',timeZone:'UTC'});
      var o={};_hijriFmt.formatToParts(d).forEach(function(x){if(x.type!=='literal')o[x.type]=x.value;});
      var dd=parseInt(o.day,10),mm=parseInt(o.month,10),yy=parseInt(o.year,10);
      if(dd&&mm&&yy)return {day:dd,mi:mm-1,year:yy};
    }catch(e){}
    return null;
  }
  function calHijri(date){
    var h=hijriParts(date);
    if(!h)return {day:0,month:'',year:0,mi:-1,text:''};
    return {day:h.day, month:HIJRI_MONTHS[h.mi], year:h.year, mi:h.mi, text: bnCal(h.day)+' '+HIJRI_MONTHS[h.mi]+', '+bnCal(h.year)};
  }
  window.AHF_HIJRI_TODAY=function(){return calHijri(new Date()).text;};
  // রমজানের অবস্থা: এখন রমজান কিনা, কত তম দিন, না হলে কত দিন বাকি
  function ramadanInfo(date){
    var h=hijriParts(date); if(!h)return null;
    var y=date.getFullYear(),m=date.getMonth(),d=date.getDate();
    if(h.mi===8){
      var e=hijriParts(new Date(y,m,d+(30-h.day)));
      var len=(e&&e.mi===8)?30:29;
      return {now:true,day:h.day,len:len,left:0,pct:Math.min(100,Math.round(h.day/len*100))};
    }
    for(var i=1;i<=400;i++){
      var t=hijriParts(new Date(y,m,d+i));
      if(t&&t.mi===8&&t.day===1){
        return {now:false,day:0,left:i,pct:Math.max(0,Math.min(100,Math.round((354-i)/354*100)))};
      }
    }
    return null;
  }
  function calBengali(date){
    var bnMonths=['বৈশাখ','জ্যৈষ্ঠ','আষাঢ়','শ্রাবণ','ভাদ্র','আশ্বিন','কার্তিক','অগ্রহায়ণ','পৌষ','মাঘ','ফাল্গুন','চৈত্র'];
    // বাংলাদেশের সংশোধিত পঞ্জিকা: ১ বৈশাখ = ১৪ এপ্রিল; বৈশাখ–আশ্বিন ৩১ দিন, কার্তিক–চৈত্র ৩০ দিন, ফাল্গুন ২৯ (লিপ ইয়ারে ৩০)
    var gy=date.getFullYear();
    var startY=(date.getMonth()>3||(date.getMonth()===3&&date.getDate()>=14))?gy:gy-1;
    var diff=Math.round((Date.UTC(gy,date.getMonth(),date.getDate())-Date.UTC(startY,3,14))/86400000);
    var ly=startY+1, leap=(ly%4===0&&ly%100!==0)||ly%400===0;
    var bnLens=[31,31,31,31,31,31,30,30,30,30,leap?30:29,30];
    var mi=0;
    while(mi<11&&diff>=bnLens[mi]){diff-=bnLens[mi];mi++;}
    var day=diff+1, yr=startY-593;
    return {day:day, month:bnMonths[mi], year:yr, text: bnCal(day)+' '+bnMonths[mi]+', '+bnCal(yr)};
  }
  function calPrayerFor(date){
    var fajrBase=['05:20','05:15','05:05','04:50','04:30','04:15','04:20','04:30','04:40','04:55','05:05','05:06'];
    var maghribBase=['17:30','17:50','18:05','18:20','18:35','18:50','18:55','18:45','18:25','18:05','17:40','17:12'];
    var m=date.getMonth(), d=date.getDate();
    var _t=solarMins(date), fajr=hhmm(_t.fajr), maghrib=hhmm(_t.maghrib);
    // দিন অনুযায়ী ১ মিনিট করে সামান্য শিফট (ডিসেম্বরে ডেমোর মতো)
    var dhuhr=hhmm(_t.dhuhr);
    var asr=hhmm(_t.asr);
    var isha=hhmm(_t.isha);
    var sunrise=hhmm(_t.sunrise);
    var sunset=maghrib;
    var sehri=fajr, iftar=maghrib;
    var isFri=date.getDay()===5;
    return {
      fajr:fajr, dhuhr:dhuhr, asr:asr, maghrib:maghrib, isha:isha,
      sunrise:sunrise, sunset:sunset, sehri:sehri, iftar:iftar,
      isFri:isFri,
      ranges:[
        {name:'ফজর', start:fajr, end:addMin(sunrise,-1)},
        {name:isFri?'জুমা':'যোহর', start:dhuhr, end:addMin(asr,-1)},
        {name:'আসর', start:asr, end:addMin(maghrib,-1)},
        {name:'মাগরিব', start:maghrib, end:addMin(isha,-1)},
        {name:'এশা', start:isha, end:addMin(fajr,-1)}
      ],
      prohibited:[
        {label:'সকাল', time: fmtTimeBn(sunrise)+' - '+fmtTimeBn(addMin(sunrise,15))},
        {label:'দুপুর', time: fmtTimeBn(addMin(dhuhr,-9))+' - '+fmtTimeBn(addMin(dhuhr,-1))},
        {label:'সন্ধ্যা', time: fmtTimeBn(addMin(maghrib,-15))+' - '+fmtTimeBn(addMin(maghrib,-1))}
      ]
    };
  }
  function calDayCard(date, isToday, isPinned){
    var pr=calPrayerFor(date);
    var hj=calHijri(date), bg=calBengali(date);
    var days=['রবিবার','সোমবার','মঙ্গলবার','বুধবার','বৃহস্পতিবার','শুক্রবার','শনিবার'];
    var monthsBn=['জানুয়ারি','ফেব্রুয়ারি','মার্চ','এপ্রিল','মে','জুন','জুলাই','আগস্ট','সেপ্টেম্বর','অক্টোবর','নভেম্বর','ডিসেম্বর'];
    var dayName=days[date.getDay()];
    var title=bnCal(date.getDate())+' '+monthsBn[date.getMonth()]+', '+bnCal(date.getFullYear())+' - '+dayName;
    var key=date.getFullYear()+'-'+(date.getMonth()+1)+'-'+date.getDate();
    var frBadge=pr.isFri?'<span class="ncal-juma">জুমা</span>':'';
    var todayBadge=isToday?'<span class="ncal-today">আজ</span>':'';
    var pinBadge=isPinned?'<span class="ncal-pin">আজ • '+bnCal(date.getDate())+' '+monthsBn[date.getMonth()]+'</span>':'';
    var rangeHtml='';
    pr.ranges.forEach(function(r){ rangeHtml+='<div class="ncal-range-row"><span>'+r.name+'</span><span>'+fmtTimeBn(r.start)+' - '+fmtTimeBn(r.end)+'</span></div>'; });
    var prohibHtml='';
    pr.prohibited.forEach(function(p){ prohibHtml+='<div class="ncal-pro-box"><span>'+p.label+'</span><b>'+p.time+'</b></div>'; });
    return '<article class="ncal-card'+(isToday?' is-today':'')+(pr.isFri?' is-friday':'')+'" data-cal-date="'+key+'">'+
      '<div class="ncal-head"><div><div class="ncal-title">'+title+'</div><div class="ncal-sub">'+hj.text+' • '+bg.text+'</div><div class="ncal-badges">'+frBadge+todayBadge+'</div></div>'+
      '<button class="ncal-share" type="button" data-share="'+key+'" aria-label="শেয়ার">↗</button></div>'+
      '<div class="ncal-pray5">'+
        '<div class="ncal-pbox"><span>ফজর</span><b>'+fmtTimeBn(pr.fajr)+'</b></div>'+
        '<div class="ncal-pbox"><span>'+(pr.isFri?'জুমা':'যোহর')+'</span><b>'+fmtTimeBn(pr.dhuhr)+'</b></div>'+
        '<div class="ncal-pbox"><span>আসর</span><b>'+fmtTimeBn(pr.asr)+'</b></div>'+
        '<div class="ncal-pbox hl"><span>মাগরিব</span><b>'+fmtTimeBn(pr.maghrib)+'</b></div>'+
        '<div class="ncal-pbox"><span>এশা</span><b>'+fmtTimeBn(pr.isha)+'</b></div>'+
      '</div>'+
      '<div class="ncal-sec-title"><b>নামাজ</b><span>শুরু • শেষ</span></div>'+
      '<div class="ncal-range">'+rangeHtml+'</div>'+
      '<div class="ncal-grid4">'+
        '<div class="ncal-mini"><span>সূর্যোদয়</span><b>'+fmtTimeBn(pr.sunrise)+'</b></div>'+
        '<div class="ncal-mini"><span>সূর্যাস্ত</span><b>'+fmtTimeBn(pr.sunset)+'</b></div>'+
        '<div class="ncal-mini"><span>সেহরি</span><b>'+fmtTimeBn(pr.sehri)+'</b></div>'+
        '<div class="ncal-mini hl"><span>ইফতার</span><b>'+fmtTimeBn(pr.iftar)+'</b></div>'+
      '</div>'+
      '<div class="ncal-sec-title"><b>নামাজের নিষিদ্ধ সময়</b></div>'+
      '<div class="ncal-pro">'+prohibHtml+'</div>'+
    '</article>';
  }
  function calShareText(date){
    var pr=calPrayerFor(date); var hj=calHijri(date), bg=calBengali(date);
    var days=['রবিবার','সোমবার','মঙ্গলবার','বুধবার','বৃহস্পতিবার','শুক্রবার','শনিবার'];
    var monthsBn=['জানুয়ারি','ফেব্রুয়ারি','মার্চ','এপ্রিল','মে','জুন','জুলাই','আগস্ট','সেপ্টেম্বর','অক্টোবর','নভেম্বর','ডিসেম্বর'];
    return bnCal(date.getDate())+' '+monthsBn[date.getMonth()]+', '+bnCal(date.getFullYear())+' - '+days[date.getDay()]+' | '+hj.text+' • '+bg.text+' | ফজর '+fmtTimeBn(pr.fajr)+', যোহর '+fmtTimeBn(pr.dhuhr)+', আসর '+fmtTimeBn(pr.asr)+', মাগরিব '+fmtTimeBn(pr.maghrib)+', এশা '+fmtTimeBn(pr.isha)+' | সেহরি '+fmtTimeBn(pr.sehri)+', ইফতার '+fmtTimeBn(pr.iftar)+' | আল হাসানা ফাউন্ডেশন';
  }
  function openCalShare(date){
    muslimCalShareDate=date;
    var old=document.getElementById('ncalShareSheet');
    if(old) old.remove();
    var txt=calShareText(date);
    var sheet=document.createElement('div');
    sheet.id='ncalShareSheet'; sheet.className='ncal-sheet';
    sheet.innerHTML='<div class="ncal-sheet-box"><div class="ncal-sheet-head"><b>এই তারিখ শেয়ার করো</b><button type="button" id="ncalShareClose">✕</button></div><p class="ncal-share-text">'+txt+'</p><div class="ncal-share-btns"><a target="_blank" rel="noopener" href="https://wa.me/?text='+encodeURIComponent(txt)+'">WhatsApp</a><a target="_blank" rel="noopener" href="https://www.facebook.com/sharer/sharer.php?u='+encodeURIComponent(location.href)+'&quote='+encodeURIComponent(txt)+'">Messenger / Facebook</a><button type="button" id="ncalCopyBtn">কপি করো</button><button type="button" id="ncalNativeBtn">ফোনের শেয়ার</button></div></div>';
    document.body.appendChild(sheet);
    sheet.addEventListener('click', function(e){ if(e.target===sheet) sheet.remove(); });
    var c=sheet.querySelector('#ncalShareClose'); if(c) c.addEventListener('click', function(){ sheet.remove(); });
    var cp=sheet.querySelector('#ncalCopyBtn'); if(cp) cp.addEventListener('click', function(){ try{ if(navigator.clipboard) navigator.clipboard.writeText(txt).then(function(){ cp.textContent='কপি হয়েছে ✓'; }); else { var ta=document.createElement('textarea'); ta.value=txt; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove(); cp.textContent='কপি হয়েছে ✓'; } }catch(e){} });
    var nb=sheet.querySelector('#ncalNativeBtn'); if(nb) nb.addEventListener('click', function(){ if(navigator.share){ navigator.share({text:txt}).catch(function(){}); } else { alert('এই ডিভাইসে ফোনের শেয়ার নেই, WhatsApp বা কপি ব্যবহার করো।'); } });
  }
  function openCalPicker(){
    var old=document.getElementById('ncalPicker'); if(old) old.remove();
    var monthsBn=['জানুয়ারি','ফেব্রুয়ারি','মার্চ','এপ্রিল','মে','জুন','জুলাই','আগস্ট','সেপ্টেম্বর','অক্টোবর','নভেম্বর','ডিসেম্বর'];
    var monthsEn=['January','February','March','April','May','June','July','August','September','October','November','December'];
    var pop=document.createElement('div'); pop.id='ncalPicker'; pop.className='ncal-sheet';
    var mini='';
    var y=muslimCalViewY, m=muslimCalViewM;
    var first=new Date(y,m,1), daysIn=new Date(y,m+1,0).getDate();
    var startOff=(first.getDay()+1)%7; // শনি থেকে শুরু
    mini+='<div class="ncal-mini-head"><span>শনি</span><span>রবি</span><span>সোম</span><span>মঙ্গল</span><span>বুধ</span><span>বৃহ</span><span>শুক্র</span></div><div class="ncal-mini-grid">';
    for(var i=0;i<startOff;i++) mini+='<span></span>';
    var today=new Date();
    for(var d=1; d<=daysIn; d++){
      var dt=new Date(y,m,d);
      var cls='ncal-mini-cell';
      if(dt.toDateString()===today.toDateString()) cls+=' today';
      if(dt.getDay()===5) cls+=' friday';
      mini+='<button type="button" class="'+cls+'" data-pick="'+d+'">'+bnCal(d)+'</button>';
    }
    mini+='</div>';
    var monthOpts=''; monthsEn.forEach(function(en, idx){ monthOpts+='<button type="button" data-month="'+idx+'" class="'+(idx===m?'active':'')+'">'+monthsBn[idx]+' • '+en+'</button>'; });
    var yearOpts=''; [2024,2025,2026,2027,2028,2029,2030].forEach(function(yy){ yearOpts+='<button type="button" data-year="'+yy+'" class="'+(yy===y?'active':'')+'">'+bnCal(yy)+'</button>'; });
    pop.innerHTML='<div class="ncal-picker-box"><div class="ncal-sheet-head"><b>তারিখ বাছুন</b><button type="button" id="ncalPickerClose">✕</button></div>'+
      '<div class="ncal-picker-selects"><div><label>মাস</label><button type="button" class="ncal-select-btn" id="ncalMonthBtn">'+monthsBn[m]+' ▾</button><div class="ncal-drop" id="ncalMonthDrop" hidden>'+monthOpts+'</div></div>'+
      '<div><label>সাল</label><button type="button" class="ncal-select-btn" id="ncalYearBtn">'+bnCal(y)+' ▾</button><div class="ncal-drop" id="ncalYearDrop" hidden>'+yearOpts+'</div></div></div>'+
      mini+
      '<div class="ncal-picker-foot"><button type="button" id="ncalGotoToday">আজকের দিন</button><button type="button" id="ncalPickerDone">এই মাস দেখুন</button></div></div>';
    document.body.appendChild(pop);
    pop.addEventListener('click', function(e){ if(e.target===pop) pop.remove(); });
    pop.querySelector('#ncalPickerClose').addEventListener('click', function(){ pop.remove(); });
    var mBtn=pop.querySelector('#ncalMonthBtn'), yBtn=pop.querySelector('#ncalYearBtn');
    var mDrop=pop.querySelector('#ncalMonthDrop'), yDrop=pop.querySelector('#ncalYearDrop');
    mBtn.addEventListener('click', function(){ mDrop.hidden=!mDrop.hidden; yDrop.hidden=true; });
    yBtn.addEventListener('click', function(){ yDrop.hidden=!yDrop.hidden; mDrop.hidden=true; });
    mDrop.querySelectorAll('[data-month]').forEach(function(b){ b.addEventListener('click', function(){ muslimCalViewM=parseInt(b.getAttribute('data-month'),10); pop.remove(); openCalPicker(); renderCalendar(); }); });
    yDrop.querySelectorAll('[data-year]').forEach(function(b){ b.addEventListener('click', function(){ muslimCalViewY=parseInt(b.getAttribute('data-year'),10); pop.remove(); openCalPicker(); renderCalendar(); }); });
    pop.querySelectorAll('[data-pick]').forEach(function(b){ b.addEventListener('click', function(){ var dd=parseInt(b.getAttribute('data-pick'),10); muslimSelectedDate=new Date(muslimCalViewY, muslimCalViewM, dd); pop.remove(); renderCalendar(); setTimeout(function(){ var el=document.querySelector('[data-cal-date="'+muslimCalViewY+'-'+(muslimCalViewM+1)+'-'+dd+'"]'); if(el){ el.scrollIntoView({behavior:'smooth', block:'start'}); el.classList.add('flash'); setTimeout(function(){ el.classList.remove('flash'); },1200); } renderPrayers(); tick(); },80); }); });
    pop.querySelector('#ncalGotoToday').addEventListener('click', function(){ var t=new Date(); muslimCalViewY=t.getFullYear(); muslimCalViewM=t.getMonth(); muslimSelectedDate=new Date(t); pop.remove(); renderCalendar(); setTimeout(function(){ var el=document.querySelector('.ncal-card.is-today'); if(el) el.scrollIntoView({behavior:'smooth', block:'start'}); renderPrayers(); tick(); },80); });
    pop.querySelector('#ncalPickerDone').addEventListener('click', function(){ pop.remove(); renderCalendar(); });
  }
  function renderCalendar(){
    var cal = document.getElementById('muslimCalendar');
    if(!cal) return;
    var y = muslimCalViewY, m = muslimCalViewM;
    var today = new Date();
    var daysIn = new Date(y,m+1,0).getDate();
    var monthsBn=['জানুয়ারি','ফেব্রুয়ারি','মার্চ','এপ্রিল','মে','জুন','জুলাই','আগস্ট','সেপ্টেম্বর','অক্টোবর','নভেম্বর','ডিসেম্বর'];
    var h='';
    h+='<div class="ncal-top"><div><b>ক্যালেন্ডার</b><span>'+monthsBn[m]+' '+bnCal(y)+' • ঢাকা</span></div><button type="button" id="ncalPickerBtn" aria-label="তারিখ বাছুন" class="ncal-calbtn"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="17" rx="3"/><path d="M3 9h18M8 2v4M16 2v4"/><text x="12" y="18" text-anchor="middle" font-size="9" fill="currentColor" stroke="none" font-weight="700">'+bnCal(today.getDate())+'</text></svg></button></div>';
    // পিন করা আজকের কার্ড
    h+='<div class="ncal-pinned-label">আজ • '+bnCal(today.getDate())+' '+monthsBn[today.getMonth()]+'</div>';
    h+=calDayCard(today, true, true);
    h+='<div class="ncal-sec-title big"><b>'+monthsBn[m]+' '+bnCal(y)+' — সব দিন</b></div>';
    for(var d=1; d<=daysIn; d++){
      var dt=new Date(y,m,d);
      var isT=dt.toDateString()===today.toDateString();
      h+=calDayCard(dt, isT, false);
    }
    cal.innerHTML=h;
    var pb=cal.querySelector('#ncalPickerBtn'); if(pb) pb.addEventListener('click', openCalPicker);
    cal.querySelectorAll('[data-share]').forEach(function(btn){
      btn.addEventListener('click', function(){
        var parts=btn.getAttribute('data-share').split('-');
        var dt=new Date(parseInt(parts[0],10), parseInt(parts[1],10)-1, parseInt(parts[2],10));
        openCalShare(dt);
      });
    });
    // কার্ডে ক্লিক করলে ওই দিন সিলেক্ট হবে (শেয়ার বাটন ছাড়া)
    cal.querySelectorAll('.ncal-card').forEach(function(card){
      card.addEventListener('click', function(e){
        if(e.target.closest('[data-share]')) return;
        var parts=card.getAttribute('data-cal-date').split('-');
        muslimSelectedDate=new Date(parseInt(parts[0],10), parseInt(parts[1],10)-1, parseInt(parts[2],10));
        renderPrayers(); tick();
        var panel=document.getElementById('muslimFeatPanel');
        if(panel && panel.querySelector('[data-ramadan-panel]')) openFeat('ramadan');
      });
    });
  }

  /* ===== দোয়া - ক্যাটাগরি (ডেমো সহ) =====
     ১ দৈনন্দিন জীবন | ২ সালাত-নামাজ | ৩ সকাল-সন্ধ্যা জিকির
     ৪ সাওম | ৫ কুরআন থেকে | ৬ বিবিধ */
  var DUA_CATS=[
    {id:'daily', no:1, title:'দৈনন্দিন জীবন', desc:'ঘুম, খাওয়া, ঘর থেকে বের হওয়া', color:'#1D4ED8', bg:'#DBEAFE', grad1:'#1E3A8A', grad2:'#60A5FA', svg:'<svg viewBox="0 0 24 24" fill="none" stroke="#1D4ED8" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 20h18"/><path d="M5 20V10l7-5 7 5v10"/><path d="M12 3v2"/><path d="M7 7l1.5 1.5"/><path d="M17 7l-1.5 1.5"/></svg>'},
    {id:'salat', no:2, title:'সালাত - নামাজ', desc:'আজান, মসজিদ, নামাজের পর', color:'#4338CA', bg:'#E0E7FF', grad1:'#312E81', grad2:'#A78BFA', svg:'<svg viewBox="0 0 24 24" fill="none" stroke="#4338CA" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 21h16"/><path d="M6 21V11a6 6 0 0 1 12 0v10"/><path d="M12 5V3"/><path d="M10 3h4"/><path d="M9 21v-3"/><path d="M15 21v-3"/></svg>'},
    {id:'sokal', no:3, title:'সকাল-সন্ধ্যা জিকির', desc:'সকাল-সন্ধ্যার জিকির ও দোয়া', color:'#B45309', bg:'#FEF3C7', grad1:'#92400E', grad2:'#FBBF24', svg:'<svg viewBox="0 0 24 24" fill="none" stroke="#B45309" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="M5 5l1.5 1.5"/><path d="M19 19l-1.5-1.5"/></svg>'},
    {id:'saom', no:4, title:'সাওম', desc:'সেহরি, ইফতার, রোজার দোয়া', color:'#047857', bg:'#DCEFE7', grad1:'#064E3B', grad2:'#34D399', svg:'<svg viewBox="0 0 24 24" fill="none" stroke="#047857" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 13A8 8 0 1 1 11 4a6.5 6.5 0 0 0 9 9Z"/><path d="M17 3l.6 1.6L19 5l-1.4.6L17 7l-.6-1.4L15 5l1.4-.4Z"/></svg>'},
    {id:'quran', no:5, title:'কুরআন থেকে', desc:'কুরআনের দোয়া', color:'#7C3AED', bg:'#EDE9FE', grad1:'#4C1D95', grad2:'#F472B6', svg:'<svg viewBox="0 0 24 24" fill="none" stroke="#7C3AED" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 5.5C4 4.5 6 4.5 8 5.5v13C6 17.5 4 17.5 2 18.5Z"/><path d="M22 5.5c-2-1-4-1-6 0v13c2-1 4-1 6 0Z"/><path d="M12 5.5v13"/></svg>'},
    {id:'bibid', no:6, title:'বিবিধ', desc:'সফর, বিপদ, অসুস্থতা ও অন্যান্য', color:'#BE123C', bg:'#FFE4E6', grad1:'#881337', grad2:'#FB923C', svg:'<svg viewBox="0 0 24 24" fill="none" stroke="#BE123C" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5Z"/></svg>'}
  ];
  var DUA_LIST=[
    {cat:'daily', title:'ঘুম থেকে উঠার দোয়া', text:'আলহামদুলিল্লাহিল্লাযি আহইয়ানা বাদা মা আমাতানা ওয়া ইলাইহিন নুশুর।', mean:'সব প্রশংসা আল্লাহর, যিনি মৃত্যুর পর আমাদের জীবিত করলেন, আর তাঁর কাছেই ফিরে যেতে হবে।', src:'বুখারি'},
    {cat:'daily', title:'ঘুমাতে যাওয়ার দোয়া', text:'আল্লাহুম্মা বিসমিকা আমুতু ওয়া আহইয়া।', mean:'হে আল্লাহ! তোমার নামেই মরছি, তোমার নামেই বাঁচব।', src:'বুখারি • ডেমো'},
    {cat:'daily', title:'খাবার আগে দোয়া', text:'বিসমিল্লাহি ওয়া আলা বারাকাতিল্লাহ।', mean:'আল্লাহর নামে শুরু করছি, আল্লাহর বরকতের উপর।', src:'তিরমিজি'},
    {cat:'daily', title:'খাবার পরে দোয়া', text:'আলহামদুলিল্লাহিল্লাযি আতআমানা ওয়া সাকানা ওয়া জাআলানা মিনাল মুসলিমিন।', mean:'সব প্রশংসা আল্লাহর, যিনি আমাদের খাওয়ালেন, পান করালেন, মুসলিম বানালেন।', src:'আবু দাউদ • ডেমো'},
    {cat:'daily', title:'ঘর থেকে বের হওয়ার দোয়া', text:'বিসমিল্লাহি তাওয়াক্কালতু আলাল্লাহি লা হাওলা ওয়া লা কুওয়াতা ইল্লা বিল্লাহ।', mean:'আল্লাহর নামে বের হলাম, আল্লাহর উপর ভরসা করলাম।', src:'আবু দাউদ • ডেমো'},
    {cat:'salat', title:'আজান শুনে দোয়া', text:'আল্লাহুম্মা রব্বা হাযিহিদ দাওয়াতিত তাম্মাহ ওয়াস সালাতিল কাইমাহ, আতি মুহাম্মাদানিল ওয়াসিলাতা ওয়াল ফাদিলাহ।', mean:'হে আল্লাহ! এই পরিপূর্ণ আহ্বান ও কায়েম হতে যাওয়া নামাজের রব, মুহাম্মদ (সা.)-কে ওসিলা ও মর্যাদা দাও।', src:'বুখারি • ডেমো'},
    {cat:'salat', title:'মসজিদে ঢোকার দোয়া', text:'আল্লাহুম্মাফতাহলি আবওয়াবা রহমাতিক।', mean:'হে আল্লাহ! তোমার রহমতের দরজাগুলো আমার জন্য খুলে দাও।', src:'মুসলিম • ডেমো'},
    {cat:'salat', title:'মসজিদ থেকে বের হওয়ার দোয়া', text:'আল্লাহুম্মা ইন্নি আসআলুকা মিন ফাদলিক।', mean:'হে আল্লাহ! আমি তোমার অনুগ্রহ চাই।', src:'মুসলিম • ডেমো'},
    {cat:'salat', title:'নামাজের পর দোয়া', text:'আস্তাগফিরুল্লাহ (৩ বার) — আল্লাহুম্মা আনতাস সালাম ওয়া মিনকাস সালাম, তাবারকতা ইয়া যাল জালালি ওয়াল ইকরাম।', mean:'আমি আল্লাহর কাছে ক্ষমা চাই। হে আল্লাহ! তুমিই শান্তি, তোমার কাছ থেকেই শান্তি।', src:'মুসলিম • ডেমো'},
    {cat:'sokal', title:'সকালের জিকির', text:'সুবহানাল্লাহি ওয়া বিহামদিহি — ১০০ বার', mean:'আল্লাহ পবিত্র, সব প্রশংসা তাঁরই। সকালে পড়লে সারাদিনের গুনাহ মাফ হয়।', src:'বুখারি • ডেমো'},
    {cat:'sokal', title:'সন্ধ্যার জিকির', text:'আউযু বিকালিমাতিল্লাহিত তাম্মাতি মিন শাররি মা খালাক।', mean:'আল্লাহর পরিপূর্ণ কালেমা দিয়ে তাঁর সৃষ্টির অনিষ্ট থেকে আশ্রয় চাই।', src:'মুসলিম • ডেমো'},
    {cat:'sokal', title:'আয়াতুল কুরসি — সকাল-সন্ধ্যা', text:'আল্লাহু লা ইলাহা ইল্লা হুয়াল হাইয়্যুল কাইয়্যুম...', mean:'সকাল-সন্ধ্যায় আয়াতুল কুরসি পড়লে আল্লাহ হেফাজত করেন।', src:'সূরা বাকারা : ২৫৫ • ডেমো'},
    {cat:'saom', title:'সেহরি — রোজার নিয়ত', text:'নাওয়াইতু আন আসুমা গাদাম মিন শাহরি রমাদান।', mean:'আমি আগামীকাল রমজান মাসের রোজা রাখার নিয়ত করলাম।', src:'ডেমো'},
    {cat:'saom', title:'ইফতারের দোয়া', text:'আল্লাহুম্মা লাকা সুমতু ওয়া আলা রিযকিকা আফতারতু।', mean:'হে আল্লাহ! তোমার জন্যই রোজা রেখেছি, তোমার রিজিক দিয়েই ইফতার করছি।', src:'আবু দাউদ • ডেমো'},
    {cat:'saom', title:'ইফতারের আরেকটি দোয়া', text:'যাহাবায যমাউ ওয়াবতাল্লাতিল উরুকু ওয়া সাবাতাল আজরু ইনশাআল্লাহ।', mean:'পিপাসা দূর হলো, শিরা-উপশিরা সিক্ত হলো, ইনশাআল্লাহ সওয়াব সাব্যস্ত হলো।', src:'আবু দাউদ • ডেমো'},
    {cat:'quran', title:'দুনিয়া ও আখিরাতের জন্য দোয়া', text:'রাব্বানা আতিনা ফিদ্দুনিয়া হাসানাহ ওয়া ফিল আখিরাতি হাসানাহ ওয়া কিনা আযাবান নার।', mean:'হে আমাদের রব! দুনিয়ায় কল্যাণ দাও, আখিরাতেও কল্যাণ দাও, জাহান্নামের আজাব থেকে বাঁচাও।', src:'সূরা বাকারা : ২০১ • ডেমো'},
    {cat:'quran', title:'বাবা-মায়ের জন্য দোয়া', text:'রাব্বির হামহুমা কামা রব্বায়ানি সগিরা।', mean:'হে আমার রব! বাবা-মাকে রহম করো, যেমন ছোটবেলায় তাঁরা আমাকে লালন করেছেন।', src:'সূরা বনি ইসরাঈল : ২৪ • ডেমো'},
    {cat:'quran', title:'হেদায়েতের জন্য দোয়া', text:'রাব্বানা লা তুযিগ কুলুবানা বাদা ইয হাদাইতানা ওয়া হাব লানা মিল্লাদুনকা রহমাহ।', mean:'হে আমাদের রব! হেদায়েতের পর আমাদের অন্তরকে বাঁকা করো না, তোমার পক্ষ থেকে রহমত দাও।', src:'সূরা আলে ইমরান : ৮ • ডেমো'},
    {cat:'bibid', title:'সফরের দোয়া', text:'সুবহানাল্লাযি সাখখারা লানা হাযা ওয়া মা কুন্না লাহু মুকরিনিন।', mean:'পবিত্র তিনি, যিনি এটাকে আমাদের বশীভূত করে দিয়েছেন, আমরা নিজে তা পারতাম না।', src:'সূরা যুখরুফ'},
    {cat:'bibid', title:'বিপদে পড়লে দোয়া', text:'ইন্না লিল্লাহি ওয়া ইন্না ইলাইহি রাজিউন।', mean:'নিশ্চয়ই আমরা আল্লাহর, আর তাঁর কাছেই ফিরে যাব।', src:'সূরা বাকারা : ১৫৬ • ডেমো'},
    {cat:'bibid', title:'অসুস্থ হলে দোয়া', text:'আল্লাহুম্মা রব্বান নাস, আযহিবিল বাস, ইশফি আনতাশ শাফি, লা শিফাআ ইল্লা শিফাউক।', mean:'হে মানুষের রব! কষ্ট দূর করে দাও, শেফা দাও, তুমিই শেফাদানকারী।', src:'বুখারি • ডেমো'},
    {cat:'bibid', title:'ঋণ থেকে মুক্তির দোয়া', text:'আল্লাহুম্মাকফিনি বিহালালিকা আন হারামিক, ওয়া আগনিনি বিফাদলিকা আম্মান সিওয়াক।', mean:'হে আল্লাহ! হালাল দিয়ে হারাম থেকে আমাকে যথেষ্ট করে দাও, তোমার অনুগ্রহ দিয়ে অন্যদের থেকে অমুখাপেক্ষী করে দাও।', src:'তিরমিজি • ডেমো'}
  ];
  function duaCountFor(catId){ var n=0; for(var i=0;i<DUA_LIST.length;i++){ if(DUA_LIST[i].cat===catId) n++; } return n; }
  function duaCatById(id){ for(var i=0;i<DUA_CATS.length;i++){ if(DUA_CATS[i].id===id) return DUA_CATS[i]; } return null; }
  function renderDuaCats(panel){
    var h='<div class="muslim-panel"><div class="muslim-panel-head"><button class="muslim-back" id="muslimBack" type="button">← ফিরে যাও</button><b>দোয়া</b></div>';
    h+='<p class="muslim-note" style="margin:2px 0 12px">ক্যাটাগরি বাছো — মোট ৬টি ক্যাটাগরি • '+DUA_LIST.length+'টি দোয়া (ডেমোসহ)</p>';
    h+='<div class="dua-cat-grid">';
    for(var i=0;i<DUA_CATS.length;i++){
      var c=DUA_CATS[i];
      h+='<button class="dua-cat" type="button" data-dua-cat="'+c.id+'" style="background:'+c.bg+'">';
      h+='<span class="dua-cat-top"><span class="dua-cat-ic">'+c.svg+'</span><span class="dua-cat-no">'+c.no+'</span></span>';
      h+='<b>'+c.title+'</b><small>'+c.desc+'</small>';
      h+='<span class="dua-cat-count">'+duaCountFor(c.id)+'টি দোয়া →</span>';
      h+='</button>';
    }
    h+='</div></div>';
    panel.innerHTML=h;
    var btns=panel.querySelectorAll('[data-dua-cat]');
    for(var j=0;j<btns.length;j++){
      btns[j].addEventListener('click', (function(id){ return function(){ renderDuaList(panel, id, ''); }; })(btns[j].getAttribute('data-dua-cat')));
    }
  }
  function renderDuaList(panel, catId, q){
    var cat=duaCatById(catId); if(!cat){ renderDuaCats(panel); return; }
    var query=(q||'').trim().toLowerCase();
    var all=[]; for(var k=0;k<DUA_LIST.length;k++){ if(DUA_LIST[k].cat===catId) all.push(DUA_LIST[k]); }
    var list=all;
    if(query){
      list=all.filter(function(it){ var hay=(it.title+' '+it.text+' '+(it.mean||'')+' '+(it.src||'')).toLowerCase(); return hay.indexOf(query)>-1; });
    }
    var h='<div class="muslim-panel"><div class="muslim-panel-head dua-head"><button class="muslim-back" id="muslimBack" type="button">← ফিরে যাও</button><b>'+cat.title+'</b><button class="dua-search-btn" id="duaSearchBtn" type="button" aria-label="খুঁজুন"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg></button></div>';
    h+='<div class="dua-search-wrap" id="duaSearchWrap" '+(query?'':'hidden')+'><input class="dua-search-input" id="duaSearchInput" type="search" placeholder="'+cat.title+'-এ খুঁজুন..." value="'+(q||'').replace(/"/g,'')+'"><button class="btn" id="duaSearchClear" type="button">✕</button></div>';
    h+='<button class="btn dua-back-all" id="duaBackAll" type="button">← সব ক্যাটাগরি</button>';
    h+='<p class="muslim-note" style="margin:10px 0 12px">'+cat.desc+' • '+list.length+'টি পাওয়া গেছে / মোট '+all.length+'টি</p>';
    h+='<div id="duaListWrap">';
    if(!list.length){
      h+='<div class="muslim-dua" style="text-align:center">এই ক্যাটাগরিতে কিছু পাওয়া যায়নি।<br><button class="btn" id="duaClearSearch2" type="button" style="margin-top:8px">সার্চ মুছুন</button></div>';
    } else {
      for(var d=0; d<list.length; d++){
        var it=list[d];
        var idx=DUA_LIST.indexOf(it);
        h+='<div class="muslim-dua dua-item"><b>'+(d+1)+'. '+it.title+'</b><span class="dua-ar">'+it.text+'</span>';
        if(it.mean) h+='<span class="dua-mean">'+it.mean+'</span>';
        if(it.src) h+='<span class="dua-src">— '+it.src+'</span>';
        h+='<button class="dua-share-btn" type="button" data-dua-share="'+idx+'"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 10.7l6.8-4.4"/><path d="M8.6 13.3l6.8 4.4"/></svg> শেয়ার</button>';
        h+='</div>';
      }
    }
    h+='</div></div>';
    panel.innerHTML=h;
    var backAll=panel.querySelector('#duaBackAll');
    if(backAll) backAll.addEventListener('click', function(){ renderDuaCats(panel); fixDuaHead(panel, 'দোয়া'); });
    var sBtn=panel.querySelector('#duaSearchBtn');
    var sWrap=panel.querySelector('#duaSearchWrap');
    var sInput=panel.querySelector('#duaSearchInput');
    if(sBtn && sWrap){
      sBtn.addEventListener('click', function(){ var hid=sWrap.hidden; sWrap.hidden=!hid; if(!hid){ /* বন্ধ */ } else { setTimeout(function(){ if(sInput) sInput.focus(); }, 30); } });
    }
    if(sInput){
      sInput.addEventListener('input', function(){ renderDuaList(panel, catId, sInput.value); var nw=panel.querySelector('#duaSearchWrap'); if(nw) nw.hidden=false; var ni=panel.querySelector('#duaSearchInput'); if(ni){ ni.focus(); var v=ni.value; ni.setSelectionRange(v.length, v.length); } });
    }
    var clearBtn=panel.querySelector('#duaSearchClear');
    if(clearBtn) clearBtn.addEventListener('click', function(){ renderDuaList(panel, catId, ''); });
    var clear2=panel.querySelector('#duaClearSearch2');
    if(clear2) clear2.addEventListener('click', function(){ renderDuaList(panel, catId, ''); });
    var shareBtns=panel.querySelectorAll('[data-dua-share]');
    for(var s=0;s<shareBtns.length;s++){
      shareBtns[s].addEventListener('click', (function(ix){ return function(){ openDuaShare(ix); }; })(parseInt(shareBtns[s].getAttribute('data-dua-share'),10)));
    }
    // উপরের ব্যাক বাটনটা এই পেজে সব ক্যাটাগরিতে ফিরবে, অ্যাপ থেকে বের হবে না
    var topBack=panel.querySelector('#muslimBack');
    if(topBack){
      topBack.addEventListener('click', function(e){ e.preventDefault(); e.stopPropagation(); renderDuaCats(panel); fixDuaHead(panel, 'দোয়া'); });
    }
  }
  function fixDuaHead(panel, title){
    var head=panel.querySelector('.muslim-panel-head');
    if(head){ head.innerHTML='<button class="muslim-back" id="muslimBack" type="button" aria-label="ফিরে যাও">←</button><span class="muslim-page-ic">'+(FEAT_IC['dua']||'')+'</span><b>'+title+'</b>';
      var b=head.querySelector('#muslimBack');
      if(b) b.addEventListener('click', function(){ if(history.state && history.state.muslimFeat) history.back(); else closeFeatPage(); });
    }
  }
  function duaWrapText(ctx, text, x, y, maxW, lh){
    var words=text.split(' '); var line=''; var yy=y;
    for(var i=0;i<words.length;i++){ var test=line?line+' '+words[i]:words[i]; if(ctx.measureText(test).width>maxW && line){ ctx.fillText(line, x, yy); line=words[i]; yy+=lh; } else { line=test; } }
    if(line) ctx.fillText(line, x, yy);
    return yy+lh;
  }
  function makeDuaPng(dua, cat, cb){
    try{
      var W=1080, H=1350;
      var cv=document.createElement('canvas'); cv.width=W; cv.height=H;
      var ctx=cv.getContext('2d');
      var g=ctx.createLinearGradient(0,0,W,H); g.addColorStop(0, cat.grad1); g.addColorStop(1, cat.grad2); ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
      ctx.fillStyle='rgba(255,255,255,0.12)'; ctx.beginPath(); ctx.arc(950, 180, 260, 0, Math.PI*2); ctx.fill();
      ctx.fillStyle='rgba(255,255,255,0.08)'; ctx.beginPath(); ctx.arc(120, 1150, 320, 0, Math.PI*2); ctx.fill();
      ctx.strokeStyle='rgba(255,215,0,0.7)'; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(60,60); ctx.lineTo(W-60,60); ctx.stroke();
      ctx.fillStyle='rgba(255,255,255,0.96)';
      var cardX=70, cardY=170, cardW=W-140, cardH=H-340;
      if(ctx.roundRect){ ctx.beginPath(); ctx.roundRect(cardX, cardY, cardW, cardH, 28); ctx.fill(); } else { ctx.fillRect(cardX, cardY, cardW, cardH); }
      ctx.fillStyle=cat.color; ctx.font='700 28px sans-serif'; ctx.textAlign='center'; ctx.fillText(cat.title.toUpperCase(), W/2, cardY+58);
      ctx.fillStyle='#111827'; ctx.font='800 46px sans-serif';
      var y=duaWrapText(ctx, dua.title, W/2, cardY+130, cardW-120, 58); ctx.textAlign='center';
      ctx.strokeStyle='#E5E7EB'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(W/2-80, y+10); ctx.lineTo(W/2+80, y+10); ctx.stroke();
      ctx.fillStyle='#1F2937'; ctx.font='600 38px sans-serif';
      y=duaWrapText(ctx, dua.text, W/2, y+70, cardW-120, 56);
      ctx.fillStyle='#6B7280'; ctx.font='400 30px sans-serif';
      y=duaWrapText(ctx, dua.mean||'', W/2, y+30, cardW-120, 44);
      ctx.fillStyle=cat.color; ctx.font='700 26px sans-serif'; ctx.fillText('— '+(dua.src||''), W/2, y+30);
      ctx.fillStyle='rgba(255,255,255,0.95)'; ctx.font='700 28px sans-serif'; ctx.fillText('আল হাসানা ফাউন্ডেশন  •  দোয়া', W/2, H-70);
      cv.toBlob(function(blob){ if(cb) cb(blob, cv.toDataURL('image/png')); }, 'image/png');
    }catch(e){ if(cb) cb(null, null); }
  }
  function openDuaShare(idx){
    var dua=DUA_LIST[idx]; if(!dua) return;
    var cat=duaCatById(dua.cat)||DUA_CATS[0];
    var old=document.getElementById('duaShareModal'); if(old) old.remove();
    var m=document.createElement('div'); m.id='duaShareModal'; m.className='dua-modal';
    m.innerHTML='<div class="dua-modal-box"><button class="dua-modal-close" id="duaModalClose" type="button">✕</button><div class="dua-modal-preview" id="duaModalPreview"><p class="muslim-note">ছবি বানানো হচ্ছে...</p></div><p class="muslim-note" id="duaModalNote" style="text-align:center;margin-top:10px"></p><button class="btn primary dua-modal-share" id="duaModalShare" type="button">শেয়ার করুন</button><button class="btn dua-modal-dl" id="duaModalDl" type="button">PNG ডাউনলোড</button></div>';
    document.body.appendChild(m);
    var closeBtn=m.querySelector('#duaModalClose'); if(closeBtn) closeBtn.addEventListener('click', function(){ m.remove(); });
    m.addEventListener('click', function(e){ if(e.target===m) m.remove(); });
    var shareBtn=m.querySelector('#duaModalShare'); var dlBtn=m.querySelector('#duaModalDl'); var note=m.querySelector('#duaModalNote'); var preview=m.querySelector('#duaModalPreview');
    var curBlob=null; var curName='dua-'+(idx+1)+'.png';
    makeDuaPng(dua, cat, function(blob, url){
      if(!blob){ if(note) note.textContent='ছবি বানানো যায়নি।'; return; }
      curBlob=blob;
      preview.innerHTML='<img src="'+url+'" alt="দোয়া ছবি" style="width:100%;border-radius:14px;display:block">';
      if(shareBtn){
        shareBtn.addEventListener('click', function(){
          if(!curBlob) return;
          shareBtn.disabled=true; shareBtn.textContent='শেয়ার হচ্ছে...';
          try{
            var file=new File([curBlob], curName, {type:'image/png'});
            if(navigator.share && navigator.canShare && navigator.canShare({files:[file]})){
              navigator.share({files:[file], title:dua.title, text:dua.title}).then(function(){ if(note) note.textContent='শেয়ার শিট খুলেছে।'; }).catch(function(){ if(note) note.textContent='শেয়ার বাতিল হয়েছে।'; }).finally(function(){ shareBtn.disabled=false; shareBtn.textContent='শেয়ার করুন'; });
            } else if(navigator.share){
              navigator.share({title:dua.title, text:dua.title+'\n'+dua.text}).then(function(){ if(note) note.textContent='শেয়ার শিট খুলেছে।'; }).catch(function(){ if(note) note.textContent='এই ডিভাইসে সরাসরি শেয়ার নেই। নিচের PNG ডাউনলোড থেকে ছবিটা নিয়ে পাঠিয়ে দাও।'; }).finally(function(){ shareBtn.disabled=false; shareBtn.textContent='শেয়ার করুন'; });
            } else {
              if(note) note.textContent='এই ডিভাইসে সরাসরি শেয়ার নেই। নিচের PNG ডাউনলোড থেকে ছবিটা নিয়ে পাঠিয়ে দাও।';
              shareBtn.disabled=false; shareBtn.textContent='শেয়ার করুন';
            }
          }catch(e){
            if(note) note.textContent='এই ডিভাইসে সরাসরি শেয়ার নেই। নিচের PNG ডাউনলোড থেকে ছবিটা নিয়ে পাঠিয়ে দাও।';
            shareBtn.disabled=false; shareBtn.textContent='শেয়ার করুন';
          }
        });
      }
      if(dlBtn){
        dlBtn.addEventListener('click', function(){
          var a=document.createElement('a'); a.href=url; a.download=curName; document.body.appendChild(a); a.click(); a.remove();
          if(note) note.textContent='PNG ডাউনলোড হয়ে গেছে।';
          if(typeof toast==='function') toast('PNG ডাউনলোড হয়ে গেছে।');
        });
      }
    });
  }

  function openFeat(name){
    var panel=document.getElementById('muslimFeatPanel');
    if(!panel) return;
    if(name==='calendar'){
      panel.innerHTML='<div class="muslim-panel"><div class="muslim-panel-head"><button class="muslim-back" id="muslimBack" type="button">← ফিরে যাও</button><b>ক্যালেন্ডার</b></div><div class="muslim-cal" id="muslimCalendar"></div></div>';
      renderCalendar();
    } else if(name==='qibla'){
      var qd=qiblaDeg();
      function qbSvg(){
        var s='<svg viewBox="0 0 300 300" role="img" aria-label="কিবলা কম্পাস"><defs><radialGradient id="qbBg" cx="50%" cy="45%" r="62%"><stop offset="0" stop-color="#16604f"/><stop offset="1" stop-color="#052820"/></radialGradient><linearGradient id="qbRing" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6e2a0"/><stop offset=".5" stop-color="#b58a2a"/><stop offset="1" stop-color="#f6e2a0"/></linearGradient></defs>';
        s+='<circle cx="150" cy="150" r="148" fill="url(#qbRing)"/><circle cx="150" cy="150" r="143" fill="#052820"/><circle cx="150" cy="150" r="140" fill="url(#qbBg)"/>';
        s+='<g id="muslimDial">';
        for(var i=0;i<72;i++){
          var a=i*5, maj=(a%30===0);
          s+='<line x1="150" y1="14" x2="150" y2="'+(maj?28:21)+'" stroke="'+(maj?'#ffffff':'rgba(255,255,255,.5)')+'" stroke-width="'+(maj?2.2:1.2)+'" transform="rotate('+a+' 150 150)"/>';
        }
        for(var d=30; d<360; d+=30){
          if(d%90===0) continue;
          s+='<text x="150" y="43" text-anchor="middle" font-size="10" fill="rgba(255,255,255,.7)" transform="rotate('+d+' 150 150)">'+d+'</text>';
        }
        var card=[['N',0,'#ef4444'],['E',90,'#ffffff'],['S',180,'#ffffff'],['W',270,'#ffffff']];
        for(var c=0;c<4;c++){
          s+='<text x="150" y="64" text-anchor="middle" font-size="21" font-weight="800" fill="'+card[c][2]+'" transform="rotate('+card[c][1]+' 150 150)">'+card[c][0]+'</text>';
        }
        for(var k=45;k<360;k+=90){ s+='<circle cx="150" cy="50" r="2.6" fill="#f6e2a0" transform="rotate('+k+' 150 150)"/>'; }
        s+='<circle cx="150" cy="150" r="78" fill="none" stroke="rgba(255,255,255,.14)" stroke-width="1"/>';
        s+='<g transform="rotate('+qd+' 150 150)"><line x1="150" y1="150" x2="150" y2="118" stroke="#f6e2a0" stroke-width="3.5" stroke-linecap="round"/><path d="M150 104 L140 122 L160 122Z" fill="#f6e2a0"/><rect x="139" y="76" width="22" height="22" rx="2.5" fill="#111" stroke="#f6e2a0" stroke-width="1.6"/><rect x="139" y="82" width="22" height="3.2" fill="#f6e2a0"/></g>';
        s+='</g>';
        s+='<path class="qb-mark" d="M141 3 L159 3 L150 22Z" fill="#ffffff" stroke="#052820" stroke-width="1.5" stroke-linejoin="round"/>';
        s+='<circle cx="150" cy="150" r="10" fill="#f6e2a0" stroke="#052820" stroke-width="2"/><circle cx="150" cy="150" r="3.5" fill="#052820"/>';
        return s+'</svg>';
      }
      panel.innerHTML='<div class="muslim-panel"><div class="muslim-panel-head"><button class="muslim-back" id="muslimBack" type="button">← ফিরে যাও</button><b>কিবলা কম্পাস</b></div><div class="qb-wrap"><div class="qb-compass" id="muslimCompass">'+qbSvg()+'</div><div class="qb-read"><div class="qb-deg" id="qbDeg">--°</div><div class="qb-dirname" id="qbDir">তোমার ফোনের দিক</div></div><div class="qb-pill" id="muslimQiblaStatus"></div><div class="qb-info"><div><span>কিবলার দিক</span><b>'+qd+'°</b></div><div><span>কাবার দূরত্ব</span><b>'+kaabaKm().toLocaleString('en-US')+' km</b></div><div><span>লোকেশন</span><b>'+muslimLoc.name+'</b></div></div><div class="qb-fallback" id="qbFallback" hidden><button class="btn primary" id="muslimCompassBtn" type="button">আবার চেষ্টা করো</button><input class="muslim-range" id="muslimHeadingRange" type="range" min="0" max="360" value="0" aria-label="হাতে দিক ঠিক করো"><span class="muslim-note">সেন্সর না পেলে স্লাইডার দিয়ে নিজের দিক ঠিক করো</span></div><p class="muslim-note">ফোন সমতলে ধরো। সাদা তীর চিহ্নের নিচে কাবার ঘর এলে তুমি কিবলামুখী। দিক ঠিক না এলে ফোনটা ৮-এর মতো ঘুরিয়ে ক্যালিব্রেট করো। কম্পাসের জন্য HTTPS লাগে।</p></div></div>';
      if(!document.getElementById('qiblaStyle2')){
        var qst=document.createElement('style'); qst.id='qiblaStyle2';
        qst.textContent='.qb-wrap{display:flex;flex-direction:column;align-items:center;gap:14px}.qb-compass{width:min(320px,86vw);aspect-ratio:1;filter:drop-shadow(0 10px 22px rgba(0,0,0,.3));transition:filter .25s}.qb-compass svg{width:100%;height:100%;display:block}.qb-compass.ok{filter:drop-shadow(0 0 18px rgba(34,197,94,.75))}.qb-compass.ok .qb-mark{fill:#22c55e}.qb-read{text-align:center}.qb-deg{font-size:2.4rem;font-weight:800;line-height:1;font-variant-numeric:tabular-nums}.qb-dirname{color:var(--muted);font-weight:600;margin-top:2px}.qb-pill{min-height:44px;padding:10px 20px;border-radius:999px;font-weight:700;text-align:center;background:var(--surface2);border:1px solid var(--line);max-width:100%}.qb-pill.ok{background:#16a34a;border-color:#16a34a;color:#fff}.qb-info{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;width:100%;max-width:380px}.qb-info div{background:var(--surface2);border:1px solid var(--line);border-radius:12px;padding:10px 6px;text-align:center;min-width:0}.qb-info span{display:block;font-size:.74rem;color:var(--muted)}.qb-info b{display:block;margin-top:2px;font-size:.92rem;overflow-wrap:anywhere}.qb-fallback{display:flex;flex-direction:column;align-items:center;gap:10px;width:100%;max-width:380px}.qb-fallback[hidden]{display:none}';
        document.head.appendChild(qst);
      }
      var DIRS=['উত্তর','উত্তর-পূর্ব','পূর্ব','দক্ষিণ-পূর্ব','দক্ষিণ','দক্ষিণ-পশ্চিম','পশ্চিম','উত্তর-পশ্চিম'];
      var range=panel.querySelector('#muslimHeadingRange');
      var dial=panel.querySelector('#muslimDial');
      var compass=panel.querySelector('#muslimCompass');
      var qstat=panel.querySelector('#muslimQiblaStatus');
      var qdeg=panel.querySelector('#qbDeg');
      var qdir=panel.querySelector('#qbDir');
      var fb=panel.querySelector('#qbFallback');
      var cb=panel.querySelector('#muslimCompassBtn');
      var shown=0, first=true, wasOk=false, got=false, absSeen=false, timer=null, listening=false;
      function setStatus(t, ok){ qstat.textContent=t; qstat.classList.toggle('ok', !!ok); }
      function screenAngle(){ return (screen.orientation && typeof screen.orientation.angle==='number') ? screen.orientation.angle : (typeof window.orientation==='number' ? window.orientation : 0); }
      function show(h){
        h=((h%360)+360)%360; muslimHeading=h;
        if(first){ shown=h; first=false; }
        else { var d=(((h-shown)%360)+540)%360-180; shown+=d*0.3; }
        dial.setAttribute('transform','rotate('+(-shown).toFixed(2)+' 150 150)');
        qdeg.textContent=Math.round(h)+'°';
        qdir.textContent=DIRS[Math.round(h/45)%8];
        var off=(((qd-h)%360)+540)%360-180, ab=Math.abs(off), ok=ab<=5;
        compass.classList.toggle('ok', ok);
        if(ok){ setStatus('কিবলামুখী ✓', true); if(!wasOk && navigator.vibrate){ try{ navigator.vibrate(60); }catch(e){} } }
        else { setStatus('কিবলা পেতে '+(off>0?'ডানে':'বামে')+' '+Math.round(ab)+'° ঘোরো', false); }
        wasOk=ok;
      }
      function handle(h){
        if(!document.body.contains(dial)){ stop(); return; }
        got=true; fb.hidden=true; show(h);
      }
      function onAbs(e){ if(e.alpha==null) return; absSeen=true; handle((360-e.alpha+screenAngle()+720)%360); }
      function onRel(e){
        if(e.webkitCompassHeading!=null && !isNaN(e.webkitCompassHeading)){ handle((e.webkitCompassHeading+screenAngle()+720)%360); }
        else if(!absSeen && e.absolute===true && e.alpha!=null){ handle((360-e.alpha+screenAngle()+720)%360); }
      }
      function stop(){
        if(timer){ clearTimeout(timer); timer=null; }
        if(listening){ window.removeEventListener('deviceorientationabsolute', onAbs, true); window.removeEventListener('deviceorientation', onRel, true); listening=false; }
      }
      function fail(msg){ setStatus(msg, false); fb.hidden=false; }
      function go(){
        stop(); got=false; absSeen=false;
        window.addEventListener('deviceorientationabsolute', onAbs, true);
        window.addEventListener('deviceorientation', onRel, true);
        listening=true;
        setStatus('কম্পাস চালু হচ্ছে…', false);
        timer=setTimeout(function(){ if(!got) fail('কম্পাস সেন্সর পাওয়া যাচ্ছে না (HTTPS বা সেন্সর দরকার)'); }, 2500);
      }
      function start(){
        if(window.__qiblaStop && window.__qiblaStop!==stop){ try{ window.__qiblaStop(); }catch(e){} }
        window.__qiblaStop=stop;
        if(window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission==='function'){
          DeviceOrientationEvent.requestPermission().then(function(r){
            if(r==='granted') go(); else fail('কম্পাসের অনুমতি দেওয়া হয়নি');
          }).catch(function(){ fail('কম্পাস চালু করা যায়নি'); });
        } else if('DeviceOrientationEvent' in window){ go(); }
        else { fail('এই ডিভাইসে কম্পাস সাপোর্ট নেই'); }
      }
      range.addEventListener('input', function(){ if(listening && got) return; show(parseInt(range.value,10)); });
      cb.addEventListener('click', start);
      start();
    } else if(name==='ramadan'){
      var si=sehriIftarFor(muslimSelectedDate);
      panel.innerHTML='<div class="muslim-panel" data-ramadan-panel><div class="muslim-panel-head"><button class="muslim-back" id="muslimBack" type="button">← ফিরে যাও</button><b>রমজান</b></div><p class="muslim-note">'+bnDate(muslimSelectedDate)+' • '+muslimLocName+'</p><div class="muslim-sehri-grid" style="margin-top:12px"><div class="muslim-sehri-card"><h3>🌙 সেহরি</h3><div class="muslim-sehri-time">'+fmt12(si.sehri)+'</div><div class="muslim-count" id="muslimSehriCd">সেহরি হতে বাকি --:--:--</div><small>সেহরি শেষ = ফজর শুরু</small></div><div class="muslim-sehri-card hl"><h3>🌇 ইফতার</h3><div class="muslim-sehri-time">'+fmt12(si.iftar)+'</div><div class="muslim-count" id="muslimIftarCd">ইফতার হতে বাকি --:--:--</div><small>ইফতার = মাগরিব / সূর্যাস্ত</small></div></div><p class="muslim-note" style="margin-top:10px">তারিখ বদলালে সেহরি-ইফতারও বদলাবে। ক্যালেন্ডার থেকে তারিখ বাছো।</p><div style="margin-top:10px">'+(function(){var r=ramadanInfo(new Date());if(!r)return '<b>রমজানের হিসাব পাওয়া যায়নি</b>';var hj=calHijri(new Date());return (r.now?'<b>রমজান চলছে • আজ '+bnCal(r.day)+' রমজান ('+bnCal(r.day)+'/'+bnCal(r.len)+')</b>':'<b>রমজান আসছে • আর '+bnCal(r.left)+' দিন বাকি</b>')+'<div class="muslim-progress" style="margin-top:8px"><i style="width:'+r.pct+'%"></i></div><small class="muslim-note">আজ: '+hj.text+'</small>';})()+'</div></div>';
    } else if(name==='dua'){
      renderDuaCats(panel);
    } else if(name==='nasihat'){
      panel.innerHTML='<div class="muslim-panel"><div class="muslim-panel-head"><button class="muslim-back" id="muslimBack" type="button">← ফিরে যাও</button><b>নসিহত</b></div><div class="muslim-dua"><b>১. নামাজ</b>নামাজকে কখনো দেরি করো না, নামাজই সফলতার চাবি।</div><div class="muslim-dua"><b>২. মা-বাবা</b>মা-বাবার সাথে ভালো ব্যবহার করো, এটাই জান্নাতের দরজা।</div><div class="muslim-dua"><b>৩. সত্য কথা</b>সবসময় সত্য বলো, মিথ্যা সব খারাপের শুরু।</div></div>';
    } else if(name==='zikir' || name==='tasbih'){
      panel.innerHTML='<div class="muslim-panel"><div class="muslim-panel-head"><button class="muslim-back" id="muslimBack" type="button">← ফিরে যাও</button><b>'+(name==='zikir'?'জিকির':'তাসবিহ')+'</b></div><p class="muslim-note">সুবহানাল্লাহ • আলহামদুলিল্লাহ • আল্লাহু আকবর</p><div class="muslim-tasbih-count" id="muslimTasbihCount">'+muslimTasbih+'</div><button class="muslim-tasbih-btn" id="muslimTasbihBtn" type="button">+ ১</button><p class="muslim-note" style="margin-top:10px"><button class="btn" id="muslimTasbihReset" type="button">রিসেট</button></p></div>';
      panel.querySelector('#muslimTasbihBtn').addEventListener('click', function(){ muslimTasbih++; panel.querySelector('#muslimTasbihCount').textContent=muslimTasbih; });
      panel.querySelector('#muslimTasbihReset').addEventListener('click', function(){ muslimTasbih=0; panel.querySelector('#muslimTasbihCount').textContent='0'; });
    } else if(name==='quran'){
      panel.innerHTML='<div class="muslim-panel"><div class="muslim-panel-head"><button class="muslim-back" id="muslimBack" type="button">← ফিরে যাও</button><b>কুরআন — সূরা ফাতিহা</b></div><p>বিসমিল্লাহির রাহমানির রাহিম<br>আলহামদুলিল্লাহি রাব্বিল আলামিন<br>আর রাহমানির রাহিম<br>মালিকি ইয়াওমিদ্দিন<br>ইয়্যাকা নাবুদু ওয়া ইয়্যাকা নাস্তাঈন<br>ইহদিনাস সিরাতাল মুস্তাকিম<br>সিরাতাল্লাযিনা আনআমতা আলাইহিম গাইরিল মাগদুবি আলাইহিম ওয়ালাদ্দল্লিন। আমিন।</p></div>';
    } else if(name==='hadith'){
      panel.innerHTML='<div class="muslim-panel"><div class="muslim-panel-head"><button class="muslim-back" id="muslimBack" type="button">← ফিরে যাও</button><b>হাদিস</b></div><div class="muslim-dua"><b>আজকের হাদিস</b>“তোমাদের মধ্যে সর্বোত্তম সে, যে কুরআন শেখে এবং শেখায়।” — বুখারি</div><div class="muslim-dua"><b>আরেকটি হাদিস</b>“পরিষ্কার-পরিচ্ছন্নতা ঈমানের অঙ্গ।” — মুসলিম</div></div>';
    }
    var head=panel.querySelector('.muslim-panel-head');
    if(head){
      var t=head.querySelector('b'); var title=t?t.textContent:'';
      head.innerHTML='<button class="muslim-back" id="muslimBack" type="button" aria-label="ফিরে যাও">←</button><span class="muslim-page-ic">'+(FEAT_IC[name]||'')+'</span><b>'+title+'</b>';
    }
    var wrap=document.querySelector('[data-muslim-view]');
    if(wrap && !wrap.classList.contains('muslim-page-open')){
      muslimPageScroll=window.scrollY||0;
      wrap.classList.add('muslim-page-open');
      try{ history.pushState({muslimFeat:1}, '', location.href); }catch(e){}
    }
    window.scrollTo(0,0);
    var back=panel.querySelector('#muslimBack');
    if(back) back.addEventListener('click', function(){
      if(history.state && history.state.muslimFeat) history.back(); else closeFeatPage();
    });
  }
var FEAT_IC={calendar:'<img src=\"assets/icons/muslim/calendar.png\" alt=\"\" class=\"feat-img-sm\">',dua:'<img src=\"assets/icons/muslim/dua.png\" alt=\"\" class=\"feat-img-sm\">',nasihat:'<img src=\"assets/icons/muslim/nasihat.png\" alt=\"\" class=\"feat-img-sm\">',zikir:'<img src=\"assets/icons/muslim/zikir.png\" alt=\"\" class=\"feat-img-sm\">',quran:'<img src=\"assets/icons/muslim/quran.png\" alt=\"\" class=\"feat-img-sm\">',qibla:'<img src=\"assets/icons/muslim/qibla.png\" alt=\"\" class=\"feat-img-sm\">',tasbih:'<img src=\"assets/icons/muslim/zikir.png\" alt=\"\" class=\"feat-img-sm\">',hadith:'<img src=\"assets/icons/muslim/hadith.png\" alt=\"\" class=\"feat-img-sm\">',ramadan:'<img src=\"assets/icons/muslim/ramadan.png\" alt=\"\" class=\"feat-img-sm\">'};
  var muslimPageScroll=0;
  function closeFeatPage(){
    var wrap=document.querySelector('[data-muslim-view]');
    var panel=document.getElementById('muslimFeatPanel');
    if(!wrap || !wrap.classList.contains('muslim-page-open')) return;
    wrap.classList.remove('muslim-page-open');
    if(panel) panel.innerHTML='';
    window.scrollTo(0, muslimPageScroll);
  }
  window.addEventListener('popstate', closeFeatPage);
  function initMuslim(){
    var locBtn=document.getElementById('muslimLocBtn');
    var locMenu=document.getElementById('muslimLocMenu');
    if(locBtn && locMenu){
      locBtn.addEventListener('click', function(){ openLocScreen(); });
      locMenu.querySelectorAll('[data-loc]').forEach(function(b){
        b.addEventListener('click', function(){
          muslimLocName=b.getAttribute('data-loc');
          document.getElementById('muslimLocName').textContent=muslimLocName;
          locMenu.querySelectorAll('button').forEach(function(x){ x.classList.remove('active'); });
          b.classList.add('active'); locMenu.hidden=true;
          document.getElementById('muslimGpsInfo').hidden=true;
        });
      });
    }
    var gpsBtn=document.getElementById('muslimGpsBtn');
    if(gpsBtn){
      gpsBtn.addEventListener('click', function(){
        openLocScreen(); return; /* GPS এখন "Location" স্ক্রিনে হয় (নিচের পুরনো কোড আর চলে না) */
        var info=document.getElementById('muslimGpsInfo');
        if(!('geolocation' in navigator)){ if(info){ info.hidden=false; info.textContent='GPS পাওয়া যায়নি, ঢাকা দেখানো হচ্ছে'; } return; }
        if(info){ info.hidden=false; info.textContent='GPS নেওয়া হচ্ছে...'; }
        navigator.geolocation.getCurrentPosition(function(pos){
          muslimLocLatLng='Lat: '+pos.coords.latitude.toFixed(2)+', Lng: '+pos.coords.longitude.toFixed(2);
          muslimLocName='আপনার লোকেশন';
          var nm=document.getElementById('muslimLocName'); if(nm) nm.textContent=muslimLocName;
          if(info){ info.textContent=muslimLocLatLng+' • GPS থেকে পাওয়া'; }
        }, function(){
          if(info) info.textContent='GPS পাওয়া যায়নি, ঢাকা দেখানো হচ্ছে';
        }, {timeout:8000});
      });
    }
    var plist=document.getElementById('muslimPrayerList');
    if(plist){
      plist.addEventListener('click', function(e){
        var b=e.target.closest('[data-alarm]'); if(!b) return;
        e.stopPropagation();
        var key=b.getAttribute('data-alarm'), nm=b.getAttribute('data-name');
        var on=!alarmOn(key);
        muslimAlarms[key]=on; saveAlarms();
        b.classList.toggle('on', on);
        b.innerHTML=on?BELL_ON:BELL_OFF;
        b.setAttribute('aria-label', nm+' অ্যালার্ম '+(on?'চালু':'বন্ধ'));
        if(typeof toast==='function') toast((on?'🔔 ':'🔕 ')+nm+(/া$/.test(nm)?'র':'ের')+' অ্যালার্ম '+(on?'চালু':'বন্ধ'));
      });
    }
    document.querySelectorAll('[data-feat]').forEach(function(el){
      el.addEventListener('click', function(){ openFeat(el.getAttribute('data-feat')); });
    });
    var dateEl=document.getElementById('muslimDate'); if(dateEl) dateEl.textContent=bnDate(new Date());
    if(muslimTimer) clearInterval(muslimTimer);
    tick();
    muslimTimer=setInterval(tick, 1000);
  }
  // Muslim এখন অ্যাপের সাধারণ ট্যাব (TABS / VIEWS-এ আছে)।
  // অ্যাপ পাতা বানানোর সময় html() নেয়, তারপর init() চালায়। সোয়াইপ, নিচের বারের রঙ সব সাধারণ নিয়মে চলে।
  window.MuslimView = {
    html: muslimHTML,
    init: function(){
      initMuslim();
      try{ var _h=document.getElementById('muslimHero'); if(_h){ var _c=getCurrent(new Date()); applyMuslimBg(_h, _c.p.key); } }catch(e){}
    }
  };
  // সরাসরি #muslim দিয়ে খুললে: অ্যাপ এই কোডের আগেই পাতা বানায়, তখন পাতা খালি থাকে — এখানে ভরে দাও
  if(location.hash.slice(1)==='muslim'){
    var _app=document.getElementById('app');
    if(_app && !_app.innerHTML.trim()) _app.innerHTML=muslimHTML();
    if(document.querySelector('[data-muslim-view]')) window.MuslimView.init();
  }
})();