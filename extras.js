/* extras.js — رَمْس بيعمل حركات خفيفة من نفسه. حاجة واحدة بس في المرة. */
addEventListener('load',()=>{
  const rnd=(a,b)=>a+Math.random()*(b-a), pick=a=>a[Math.random()*a.length|0];
  const still=matchMedia('(prefers-reduced-motion:reduce)');
  let busy=false, played=0, game=null;
  // يقف لو: الخضات مقفولة، تقليل الحركة، حد محتاج رعاية، بيكتب، أو الصفحة مستخبية
  const off=()=>{
    let no=false; try{no=localStorage.getItem('rams_noscare')==='1'}catch(e){}
    const ai=document.getElementById('ai'), f=document.activeElement;
    return no||still.matches||document.hidden||(ai&&ai.dataset.care)||document.getElementById('namegate')
      ||(f&&/INPUT|TEXTAREA/.test(f.tagName));
  };
  // بيفهم إنت بتعمل إيه: آخر لعبة لمستها وهي لسه قدامك
  const note=e=>{const g=e.target.closest&&e.target.closest('.game');if(g){game=g;played=Date.now()}};
  const playing=()=>{
    if(!game||!game.isConnected||Date.now()-played>45000)return null;
    const r=game.getBoundingClientRect();
    return r.height&&r.bottom>0&&r.top<innerHeight?game:null;
  };
  const name=g=>{const h=g.querySelector('h3');return h?[...h.childNodes].filter(n=>n.nodeName!=='SMALL').map(n=>n.textContent).join('').replace(/^[\s\d٠-٩.]+/,'').trim():''};
  // [علامة اللعبة، أشكال، رسالة غريبة، نصايح من قواعد اللعبة نفسها]
  const GAMES=[
    ['.doors',['🚪','🗝️'],'متأكد من الباب ده؟',['لافتة واحدة بس صادقة: افرض كل باب هو الآمن وعدّ اللافتات الصح. لازم تطلع واحدة.']],
    ['#dark',['👁️','👀'],'هما شايفينك برضو',['دوس العيون بس، الجمجمة بتاكل ٥ ثواني.']],
    ['.pads',['🕯️','🔯'],'الشمعة مالت لوحدها',['من الجولة السادسة كرر الترتيب بالعكس.','معاك غلطة واحدة، متستعجلش.']],
    ['#q',['💀','⚖️'],'القبر مستني',['الأسئلة من حكاية الراجل اللي كان بيطلع الشقة، اتفرج على الفيديو الأول.']],
    ['#who',['🌫️','🧞'],'واحد فيهم بيبص لك',['الجن دايمًا بيكدب والإنسان دايمًا بيصدق: افرض واحد هو الجن وشوف الكلام يركب ولا لأ.']],
    ['#climb',['👣','🪜'],'سامع خطوة زيادة؟',['أول ما تشوف 🚪 وقّف، ومتتحركش وهو بيبص 👁️.']],
    ['#tap',['✊','⚰️'],'الخبطة دي مش منك',['اسمع الإيقاع كله للآخر وبعدين رد بنفس المسافات.']],
    ['#rou',['⚰️','🎲'],'التابوت ده تقيل',['دي حظ بس: الملعون بياخد نص نقطك، فلو معاك كتير فكّر قبل ما تلعب.']],
    ['#spell',['🔤','🕯️'],'الحروف بتتحرك',['دوّر على «ال» أو أول حرف وركّب الباقي قبل ما الشمعة تخلص.']],
    ['#ng0',['👻','🔵'],'في إيد وراك؟',['لمّ الأرواح وخد المفتاح الأول وبعدين الباب.']],
    ['#ng1',['🏚️','📄'],'الدولاب ده كان مقفول',['لم الورق والمفتاح اللي ناقصينك، ولو الراجل قرب ابعد عنه.']],
    ['#ng2',['🌫️','🔦'],'في حد في الكرسي اللي ورا',['لو حسيت بحاجة وراك، فضّل دايس على «🔦 نوّر ورا» لحد ما تختفي.']],
    ['#ng3',['📹','👁️'],'الكاميرا شافت حاجة',['احفظ مكان كل حاجة قبل التشويش، حاجة واحدة بس هتتغير.']],
    ['#ng4',['🦶','🛏️'],'هشش...',['رجليه ظهرت؟ دوس واستمر. بِعِد؟ سيب وخد نفَس.']],
    ['#ng-cups',['👁️','🥤'],'العين بتغمز',['عينك على الكوباية اللي فيها 👁️ بس ومتبصش للباقي.']],
    ['#scene',['📖','🩸'],'اختار كويس يا أحمد',['اقرا المشهد كله قبل ما تختار، اختيارك بيحدد هتعيش ولا لأ.']]
  ];
  const theme=g=>GAMES.find(x=>g.matches(x[0])||g.querySelector(x[0]));
  const DEAD=['🥀','🍂','🕯️','🪦','🦴'];
  addEventListener('pointerdown',note,true); addEventListener('keydown',note,true);

  function show(text,css,frames,ms){
    const d=document.createElement('div');
    d.textContent=text; d.setAttribute('aria-hidden','true');
    d.style.cssText='position:fixed;pointer-events:none;z-index:9999;'+css;
    document.body.appendChild(d);
    const a=d.animate(frames,{duration:ms,easing:'ease-in-out'});
    busy=true; a.onfinish=a.oncancel=()=>{d.remove();busy=false};
  }
  const fade=(o,move='0,0')=>[{opacity:0,translate:'0 0'},{opacity:o,offset:.5},{opacity:0,translate:move.replace(',',' ')}];

  // حركات صغيرة: 20 شكل × 5 حركات × 4 أماكن = 400 تركيبة
  const ICONS='👻 🦇 🕷️ 🕸️ 👁️ 💀 🕯️ 🌑 🐈‍⬛ 🦉 ⚰️ 🗝️ 🌫️ 🩻 🐀 🪦 🔔 🕰️ 🪞 ✋'.split(' ');
  const MOVES=['0,-60px','0,60px','70px,0','-70px,0','30px,-30px'];
  const small=()=>{
    const side=pick(['left:3vw;top:','right:3vw;top:','left:30vw;top:','right:30vw;top:']);
    const g=playing(), t=g&&theme(g);
    const icon=g?pick(t?t[1]:ICONS):pick(Math.random()<.5?DEAD:ICONS);
    show(icon,side+rnd(10,80)+'vh;font-size:'+rnd(18,34)+'px',fade(rnd(.2,.45),pick(MOVES)),rnd(2500,4500));
  };
  // حركات أكبر شوية، برضو خفيفة
  const BIG=[
    ()=>show(pick(['👁️','👻','💀']),'left:50%;top:40%;transform:translate(-50%,-50%);font-size:90px',
      [{opacity:0,scale:.8},{opacity:.35,scale:1.05},{opacity:0,scale:1}],900),            // خضة خفيفة
    ()=>show('','left:0;width:100%;height:6px;top:'+rnd(20,80)+'%;background:#7fe9',
      fade(.35,'18px,0'),350),                                                            // جليتش
    ()=>show('','inset:0;background:radial-gradient(transparent 55%,#000)',fade(.5),3000), // ضلمة على الأطراف
    ()=>{ // مرجحة اللعبة وإنت بتلعب
      if(!playing())return small();
      busy=true;
      const a=game.animate([{translate:'0 0'},{translate:'4px 0'},{translate:'-4px 0'},{translate:'0 0'}],{duration:2000,iterations:3});
      a.onfinish=a.oncancel=()=>busy=false;
    }
  ];

  const say=m=>document.querySelector('.ghostsay')||show('💀 رَمْس: '+m,'top:calc(env(safe-area-inset-top,0px) + 14px);left:8vw;right:8vw;padding:10px 14px;border-radius:12px;background:#000c;color:#eee;text-align:center;font-size:18px',
    [{opacity:0},{opacity:1,offset:.1},{opacity:1,offset:.9},{opacity:0}],5000);
  // نصايح زيادة لكل لعبة (الفاصل | )
  const MORE={
  '.doors':'اكسب ٥ مرات ومعاك غلطة واحدة، فمتستعجلش|من التالتة الأبواب بتبقى أربعة، عدّ من جديد|اقرا اللافتات كلها قبل ما تدوس|لو افتراضك طلّع لافتتين صح، يبقى غلط|لو افتراضك ماطلّعش ولا لافتة صح، جرّب باب تاني',
  '#dark':'بص لنص المساحة وسيب طرف عينك يمسك الباقي|متدوسش عشوائي، الغلطة بوقت|في المرحلة الأخيرة استنى العين تقرب من صباعك|ركّز على العيون وانسى الجماجم|لو شكيت، استنى لحظة',
  '.pads':'قول الترتيب بصوت واطي|قسّم الترتيب لمجموعات من تلاتة|احفظ مكان كل زرار مش شكله بس|من السادسة ابدأ من آخر واحدة نورت|اقفل أي حاجة بتشتتك',
  '#q':'معاك ٣ قلوب، اقرا السؤال مرتين|استبعد الإجابة المستحيلة الأول|افتكر ترتيب أحداث الحكاية|الأسئلة بتصعب، خليك رايق|متغيرش إجابتك من غير سبب',
  '#who':'لازم تكشفه ٣ مرات ورا بعض، على مهلك|لو افتراضك خلّى إنسان يكدب، يبقى غلط|لو خلّى الجن يقول حاجة صح، يبقى غلط|جرّب المشتبه فيهم واحد واحد|اقرا كل الكلام قبل ما تحكم',
  '#climb':'خطوات قصيرة أضمن من جري طويل|لو شافك هتقع ٨ درجات، استنى|عينك على العلامة مش على السلم|أول ما يلف، ارفع صباعك|الاستعجال هنا هو العفريت',
  '#tap':'عدّ الخبطات في سرك|ركّز على السكتات اللي بينها|علّي الصوت شوية|قسّم الإيقاع لحتتين|استنى الخبط يخلص خالص',
  '#rou':'كل مرة بـ١٠ نقط، حدد هتقف امتى|كسبت؟ ممكن تقف وتحافظ على نقطك|مفيش تابوت «حظه حلو»، كله عشوائي|الخسارة مش معناها إن المكسب جاي',
  '#spell':'جرّب تبدأ بكل حرف وشوف أنهي يطلع كلمة|فكّر في كلمات من جو الرعب|خمس كلمات ورا بعض، متتوترش|قول الحروف بصوت عالي',
  '#ng0':'متنطش بدري على الشبح|وقّف لحظة واحسب النطة|في المرحلة التالتة متقفش كتير|على الكمبيوتر الأسهم والمسطرة أدق',
  '#ng1':'اقرا المكتوب تحت الشاشة، فيه المطلوب|احفظ الأماكن اللي دخلتها|لف قبل ما تمشي في الضلمة|اقرا الورق، ممكن تحتاجه بعدين',
  '#ng2':'عينك على الطريق قدامك|حركات صغيرة يمين وشمال أحسن من لفة كبيرة|معاك فرص قليلة، متخاطرش|متنساش تبص وراك',
  '#ng3':'قسّم الأوضة لأربع أجزاء واحفظهم|قول أسماء الحاجات في سرك|معاك قلبين، متدوسش تخمين بسرعة|قارن ركن ركن',
  '#ng4':'متسيبش بدري، استنى رجليه تختفي|صباعك جاهز على الزرار|٤٥ ثانية بس، استحمل|متكتمش طول الوقت، خد نفَسك لما يبعد',
  '#ng-cups':'تابع كوباية واحدة بس|متحركش عينك لمكان تاني وهي بتتنقل|لو تاهت منك، اختار آخر مكان شفتها فيه|معاك فرصتين',
  '#scene':'فكّر أحمد المفروض يخاف من إيه|التحذيرات في الكلام مش للزينة|خسرت؟ جرّب الاختيار التاني|الفضول ساعات بيكلف'
  };
  const tipsFor=t=>[...t[3],...(MORE[t[0]]||'').split('|').filter(Boolean)];
  let last='';
  const tip=g=>{const t=theme(g);if(!t)return'';last=pick(tipsFor(t).filter(x=>x!==last));return last};

  // بيتابع المكسب والخسارة
  let losses=0, lostAt=0, attempt=null;
  const lose=()=>{
    const g=playing(); if(!g||Date.now()-lostAt<5000)return;
    lostAt=Date.now(); losses++;
    if(attempt)attempt.done=true;
    if(Math.random()<.6)return;            // أغلب المرات بيسكت
    const devil=Math.random()<.4;
    setTimeout(()=>{
      if(off()||busy||!playing())return;
      if(!devil)return say(pick(['عادي، بتحصل.','واقف معاك المرة دي.','خد نفَس، إنت قريب.'])+' '+tip(g));
      // وش إبليس: أحمر خفيف على الأطراف وتريقة
      show('😈','inset:0;display:grid;place-items:center;font-size:90px;background:radial-gradient(transparent 45%,#900)',fade(.45),1800);
      setTimeout(()=>{if(!off()&&!busy)say('😈 '+pick(['خسرت تاني؟ يا سلام على المزاج.','التابوت بيسقف لك.','كمّل، أنا مستمتع جدًا.','إنت بتلعب ولا بتسلّم عليا؟','قرّبت... من الخسارة اللي بعدها.']))},2000);
    },2500);
  };
  const win=()=>{
    losses=0; if(attempt)attempt.done=true;
    if(Math.random()<.5)setTimeout(()=>{if(!off()&&!busy)say(pick(['برافو... بالصدفة طبعًا؟','كسبت! التابوت زعلان.','عاش يا وحش.','طيب، المرة الجاية أصعب عليك.']))},2500);
  };
  const oldScare=window.jumpscare, oldWin=window.finale;
  if(oldScare)window.jumpscare=(...a)=>{oldScare(...a);lose()};
  if(oldWin)window.finale=(...a)=>{oldWin(...a);win()};
  // ضغط «ابدأ» تاني من غير ما يكسب = خسر المحاولة اللي فاتت
  addEventListener('click',e=>{
    const b=e.target.closest&&e.target.closest('.game [data-go], .game .ctrl .go, .game .ctrl .again');
    if(!b)return;
    const g=b.closest('.game');
    if(attempt&&attempt.g!==g)losses=0;
    else if(attempt&&!attempt.done&&Date.now()-attempt.at>8000)lose();
    attempt={g,at:Date.now(),done:false};
  },true);

  // بيشوف اللعبة الأول. وساعات ينصح وساعات يسكت
  const advise=()=>{
    const g=playing(); if(!g||Math.random()<.45)return;
    const m=tip(g); if(m)say(m);
  };
  const themed=()=>{
    const g=playing(); if(!g)return false;
    const t=theme(g);
    say(t?t[2]:'بتلعب «'+name(g)+'»؟ خد بالك');
    return true;
  };
  // لما مفيش لعب: حاجات بتموت
  const DYING=[
    ()=>show('🥀','left:'+rnd(10,80)+'vw;top:-40px;font-size:44px',[{opacity:0},{opacity:.6,offset:.2},{opacity:0,translate:'20px 80vh',rotate:'120deg',filter:'grayscale(1)'}],6000),
    ()=>show('🕯️','left:8vw;bottom:12vh;font-size:54px',[{opacity:0},{opacity:.7,offset:.3},{opacity:.5,filter:'grayscale(1)',offset:.7},{opacity:0,scale:.6}],5000),
    ()=>show('','inset:0;background:#000',fade(.35),4000)
  ];
  const big=()=>{
    if(losses>=3&&playing())return;
    if(playing())return pick([themed,BIG[0],BIG[1],BIG[3]])();
    pick([...DYING,...BIG.slice(0,3)])();
  };
  const loop=(min,max,fn)=>setTimeout(()=>{if(!busy&&!off())fn();loop(min,max,fn)},rnd(min,max)*1000);
  loop(8,20,small);              // حاجة صغيرة كل كام ثانية
  loop(180,300,advise);          // نصيحة كل 3 لـ5 دقايق، وإنت بتلعب بس
  loop(120,300,big); // حاجة أكبر كل 2 لـ5 دقايق
});
