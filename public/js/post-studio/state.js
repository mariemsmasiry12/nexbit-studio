const F=['nmark','soc','f1','f2','tpl','lang','accent','size','badge','handle','kicker','title','body','code','foot','tscale','items','lstyle','theme','partner','rev'];
const $=id=>document.getElementById(id);
const esc=s=>s.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
const hl=s=>esc(s).replace(/\*(.+?)\*/g,'<em>$1</em>').replace(/\n/g,'<br>');
const blank=()=>({nmark:'0',soc:'0',rev:'0',tscale:'100',items:'',lstyle:'num',theme:'dark',partner:'0',f1:'',f2:'',icon:'',cicons:[],lang:'rtl',accent:'brand',img:'',tpl:'cover',size:'1080x1080',badge:'Session 01',handle:'nexbit.software',kicker:'NexBit Foundations · Level 1',title:'الكمبيوتر من *المدخل* للتنفيذ',body:'نفهم إزاي الجهاز بيستقبل الأمر وينفذه خطوة بخطوة.',code:'x = 5\nprint(x + 2)',foot:'سجّل الآن واحجز مقعدك'});
const mod=(b,k,t,body,accent,lang)=>({tpl:'edu',lang:lang||'rtl',accent,size:'1080x1080',badge:'Module '+b,handle:'nexbit.software',kicker:k,title:t,body,code:'',foot:''});
const THUMB={tpl:'thumb',size:'1280x720',accent:'cyan',badge:'',handle:'',code:'',foot:''};
const DI={exam:['البرنامج بيقف لوحده\nالبرنامج بيكمّل بلا نهاية\nيطلع Error قبل التشغيل\nالـ Loop بيتنفذ مرة واحدة','The program stops by itself\nIt runs forever\nError before running\nThe loop runs once'],how:['المتصفح بيبعت Request\nالسيرفر بيدوّر على الصفحة\nالسيرفر بيرجّع Response\nالمتصفح بيعرض الصفحة','The browser sends a Request\nThe server finds the page\nThe server sends a Response\nThe browser renders it'],map:['Computer Anatomy & Mindset | سيشن 1–4\nComputational Logic & Algorithms | سيشن 5–7\nLanguage Mechanics & Fundamentals | سيشن 8–11\nWeb Architecture Engineering | سيشن 12–15\nAI Styling & Capstone Expo | سيشن 16–17','Computer Anatomy & Mindset | Sessions 1–4\nComputational Logic & Algorithms | Sessions 5–7\nLanguage Mechanics & Fundamentals | Sessions 8–11\nWeb Architecture Engineering | Sessions 12–15\nAI Styling & Capstone Expo | Sessions 16–17']};
const PRE=[
 {tpl:'cover',size:'1080x1080',badge:'Foundations',handle:'nexbit.software',kicker:'NexBit Foundations · Level 1',title:'رحلتك البرمجية من *الصفر* للاحتراف',body:'17 سيشن في 5 محاور، بعيدًا عن الحفظ والتلقين.',code:'',foot:''},
 mod('01','سيشن 1 إلى 4','Computer Anatomy & *Mindset*','من تشريح الكمبيوتر وتمثيل البيانات والذاكرة لحد عقلية مهندس البرمجيات.','cyan'),
 mod('02','سيشن 5 إلى 7','Computational Logic & *Algorithms*','التحكم في سير البرنامج، الـ Loops، وأنماط حل المشكلات.','violet'),
 mod('03','سيشن 8 إلى 11','Language Mechanics & *Fundamentals*','Compilers و Interpreters، المتغيرات، الدوال، وأساسيات الـ OOP.','green'),
 mod('04','سيشن 12 إلى 15','Web Architecture *Engineering*','إزاي الويب بيشتغل: Clients وServers وHTTP وAPIs، وHTML5 والـ Forms.','amber'),
 mod('05','سيشن 16 إلى 17','AI Styling & *Capstone* Expo','CSS بمساعدة الذكاء الاصطناعي، ونشر مشروعك وعمل Code Review.','rose'),
 {tpl:'quote',size:'1080x1080',badge:'Tip',handle:'nexbit.software',kicker:'',title:'البرمجة مش *حفظ*، دي طريقة تفكير',body:'في NexBit بنبني معاك العقلية والهندسة الحقيقية، مش التلقين.',code:'',foot:''},
 {tpl:'code',size:'1080x1080',badge:'Basics',handle:'nexbit.software',kicker:'Variables',title:'أول سطر *كود*',body:'المتغير بيخزّن قيمة، والكمبيوتر بينفّذ السطور بالترتيب.',code:'x = 5\nprint(x + 2)',foot:''},
 {tpl:'cta',size:'1080x1080',badge:'Register',handle:'nexbit.software',kicker:'NexBit Foundations · Level 1',title:'احجز مقعدك في الدفعة *القادمة*',body:'سجّل بياناتك وفريق NexBit هيتواصل معاك.',code:'',foot:'سجّل الآن'},
 {...THUMB,kicker:'NexBit Foundations',title:'من *الصفر* للاحتراف في البرمجة',body:''},
 {tpl:'list',size:'1080x1080',badge:'Checklist',handle:'nexbit.software',kicker:'قبل أول كود',title:'4 خطوات لحل أي *مشكلة*',body:'',code:'',foot:'',items:'افهم المشكلة كويس\nقسّمها لخطوات صغيرة\nاكتب الحل خطوة خطوة\nجرّب وصلّح الأخطاء'},
 {tpl:'term',size:'1080x1080',accent:'cyan',badge:'Term',handle:'nexbit.software',kicker:'مصطلح اليوم',title:'المترجم اللي بيحوّل الكود لـ *لغة الجهاز* قبل التشغيل',body:'بتسمعه في كل محاضرة، وهنفهمه بالتجربة مش بالحفظ.',f1:'Compiler',f2:'زي مترجم بيترجم الكتاب كله قبل ما تقراه',code:'',foot:''},
 {tpl:'exam',size:'1080x1080',accent:'violet',badge:'Exam',handle:'nexbit.software',kicker:'سؤال امتحان',title:'جاوب قبل ما *تسحب*',body:'فكّر 10 ثواني، والإجابة في السلايد اللي بعده.',f1:'إيه اللي بيحصل لو شرط الـ Loop عمره ما بقى False؟',f2:'',code:'',foot:'',items:DI.exam[0]},
 {tpl:'how',size:'1080x1080',accent:'green',badge:'Web',handle:'nexbit.software',kicker:'إزاي ده بيشتغل',title:'إزاي الصفحة بتوصلك لما تكتب *لينك*؟',body:'',code:'',foot:'',items:DI.how[0]},
 {tpl:'map',size:'1080x1350',accent:'cyan',badge:'Foundations',handle:'nexbit.software',kicker:'NexBit Foundations · Level 1',title:'خريطة المنهج: 5 محاور و17 *سيشن*',body:'من تشريح الكمبيوتر لحد معرض الـ Capstone.',code:'',foot:'',items:DI.map[0]}
];
const L=o=>({lang:'ltr',size:'1080x1080',handle:'nexbit.software',code:'',foot:'',...o});
const PRE_EN=[
 L({tpl:'cover',badge:'Foundations',kicker:'NexBit Foundations · Level 1',title:'Your coding journey from *zero* to pro',body:'17 sessions across 5 modules. No memorization, just a real engineering mindset.'}),
 mod('01','Sessions 1–4','Computer Anatomy & *Mindset*','From computer anatomy, data representation and memory to the software engineer mindset.','cyan','ltr'),
 mod('02','Sessions 5–7','Computational Logic & *Algorithms*','Flow control, loops, and core algorithmic patterns for solving problems.','violet','ltr'),
 mod('03','Sessions 8–11','Language Mechanics & *Fundamentals*','Compilers vs interpreters, variables, functions, and OOP fundamentals.','green','ltr'),
 mod('04','Sessions 12–15','Web Architecture *Engineering*','How the web works: clients, servers, HTTP and APIs, plus semantic HTML5 and forms.','amber','ltr'),
 mod('05','Sessions 16–17','AI Styling & *Capstone* Expo','AI-assisted CSS workflows, production deployment, and code review.','rose','ltr'),
 L({tpl:'quote',badge:'Tip',kicker:'',title:'Coding isn’t *memorizing*, it’s a way of thinking',body:'At NexBit we build the real engineering mindset, not rote learning.'}),
 L({tpl:'code',badge:'Basics',kicker:'Variables',title:'Your first line of *code*',body:'A variable stores a value, and the computer runs lines in order.',code:'x = 5\nprint(x + 2)'}),
 L({tpl:'cta',badge:'Register',kicker:'NexBit Foundations · Level 1',title:'Reserve your seat in the *next* cohort',body:'Register and the NexBit team will get in touch.',foot:'Register now'}),
 L({...THUMB,kicker:'NexBit Foundations',title:'From *zero* to pro in coding',body:''}),
 L({tpl:'list',badge:'Checklist',kicker:'Before your first code',title:'4 steps to solve any *problem*',body:'',items:'Understand the problem\nBreak it into small steps\nSolve it step by step\nTest and fix the bugs'}),
 L({tpl:'term',accent:'cyan',badge:'Term',kicker:'Term of the day',title:'The translator that turns code into *machine language* before it runs',body:'Heard in every lecture. We learn it by doing.',f1:'Compiler',f2:'Like translating a whole book before you read it'}),
 L({tpl:'exam',accent:'violet',badge:'Exam',kicker:'Exam question',title:'Answer before you *swipe*',body:'Think for 10 seconds. The answer is on the next slide.',f1:'What happens if a loop condition never becomes False?',f2:'',items:DI.exam[1]}),
 L({tpl:'how',accent:'green',badge:'Web',kicker:'How it works',title:'How does a page reach you when you type a *URL*?',body:'',items:DI.how[1]}),
 L({tpl:'map',size:'1080x1350',accent:'cyan',badge:'Foundations',kicker:'NexBit Foundations · Level 1',title:'Curriculum map: 5 modules, 17 *sessions*',body:'From computer anatomy to the Capstone Expo.',items:DI.map[1]})
];
const ACL={cyan:'#0891b2',violet:'#6d28d9',green:'#15803d',amber:'#b45309',rose:'#be123c'};
const AC={cyan:['#00d2ff','rgba(0,210,255,.35)'],violet:['#9b5cff','rgba(112,0,255,.5)'],green:['#4ade80','rgba(74,222,128,.32)'],amber:['#fbbf24','rgba(251,191,36,.32)'],rose:['#fb7185','rgba(251,113,133,.32)']};const AXD=['cyan','violet','green','amber','rose'],ITM=['list','faq','exam','how','map'];
const ICONS={code:'<polyline points="8 6 2 12 8 18"/><polyline points="16 6 22 12 16 18"/><line x1="14" y1="4" x2="10" y2="20"/>',monitor:'<rect x="3" y="4" width="18" height="12" rx="2"/><line x1="8" y1="20" x2="16" y2="20"/><line x1="12" y1="16" x2="12" y2="20"/>',server:'<rect x="3" y="3" width="18" height="7" rx="1.5"/><rect x="3" y="14" width="18" height="7" rx="1.5"/><line x1="7" y1="6.5" x2="7.01" y2="6.5"/><line x1="7" y1="17.5" x2="7.01" y2="17.5"/>',db:'<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5"/><path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',globe:'<circle cx="12" cy="12" r="9"/><line x1="3" y1="12" x2="21" y2="12"/><ellipse cx="12" cy="12" rx="4" ry="9"/>',chip:'<rect x="6" y="6" width="12" height="12" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>',shield:'<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>'};
const ICON_AR={code:'كود',monitor:'شاشة',server:'سيرفر',db:'قاعدة بيانات',globe:'ويب',chip:'معالج',shield:'أمان'};
const LAB={testi:['اسم الطالب','الدور / الدفعة'],ach:['الرقم الكبير (مثال: 17)','وصف الرقم (مثال: سيشن)'],ba:['قبل','بعد'],tweet:['اسم الحساب','@اليوزر'],thread:['رقم التغريدة (مثال 1/5)',null],event:['التاريخ والوقت','المكان / الرابط'],qa:['السؤال',null],term:['المصطلح (بالإنجليزي)','تشبيه بسيط (جملة قصيرة)'],exam:['نص السؤال','الإجابة الصح A/B/C/D (فاضي = سلايد السؤال)']};
const DEF={testi:['اسم الطالب','دفعة 1','Student name','Cohort 1'],ach:['17','سيشن عملي','17','Sessions'],ba:['حفظ وتلقين','فهم وتطبيق','Memorizing','Understanding'],tweet:['NexBit','@nexbit.software','NexBit','@nexbit.software'],thread:['1/5','','1/5',''],event:['التاريخ هنا','المكان هنا','Date here','Place here'],qa:['إيه الفرق بين Compiler وInterpreter؟','','What is the difference between a compiler and an interpreter?',''],term:['Compiler','زي مترجم بيترجم الكتاب كله قبل ما تقراه','Compiler','Like translating a whole book before you read it'],exam:['إيه اللي بيحصل لو شرط الـ Loop عمره ما بقى False؟','','What happens if a loop condition never becomes False?','']};
const PH={1080:260,1350:460,1920:900};
(()=>{const i=document.querySelector('#ttl img');i.src=LOGO})();
let slides=[blank()],cur=0,pi=0;
const KEY='nexus-post-studio-v2';
function warn(b){const w=$('warn');if(w)w.classList.toggle('hide',!b)}
function put(k,v){try{localStorage.setItem(k,JSON.stringify(v));warn(false);return true}catch(e){warn(true);return false}}
function get(k,d){try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}}
const norm=x=>{const o={...blank(),...x};if(!/x/.test(o.size))o.size='1080x'+o.size;return o};
function save(){put(KEY,{slides,cur})}
let BRAND={partner:'',light:'',...get('nexus-brand',{})};
let ST={link:'https://nexbit.software',camp:'foundations',q:'1',...get('nexus-post-settings',{})};
let cal=get('nexus-post-cal',[]);
const DEFREP=[{t:'ميعاد ومكان الورشة',x:'أهلًا بيك! ميعاد الورشة [التاريخ والوقت] ومكانها [المكان أو الرابط]. للتسجيل: [لينك التسجيل]'},{t:'محتاج خبرة؟',x:'مش محتاج أي خبرة سابقة، الورشة بتبدأ من الصفر وبتتدرج معاك خطوة خطوة. [عدّلي حسب الورشة]'},{t:'السعر',x:'[اكتبي السعر أو إن الورشة مجانية]'},{t:'المتطلبات',x:'هتحتاج [لابتوب / إنترنت / أي حاجة تانية] عشان تحضر.'},{t:'الشهادة',x:'[اكتبي تفاصيل الشهادة لو فيه]'},{t:'التواصل',x:'تقدر تبعتلنا على [واتساب / إيميل] وهنرد عليك في أقرب وقت.'}];
let REP=get('nexus-post-replies',null)||JSON.parse(JSON.stringify(DEFREP));
function load(){try{const d=JSON.parse(localStorage.getItem(KEY));if(d&&d.slides&&d.slides.length){slides=d.slides.map(norm);cur=Math.min(d.cur||0,slides.length-1)}}catch(e){}}
function fill(){F.forEach(f=>$(f).value=slides[cur][f])}
function chips(){$('chips').innerHTML=slides.map((_,i)=>`<button draggable="true" class="${i===cur?'on':''}" data-i="${i}">${i+1}</button>`).join('')}
