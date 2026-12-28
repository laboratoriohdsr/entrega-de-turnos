// Mascota original de LabTurno. No lee nombres, textos ni resultados clínicos.
(()=>{
 const pet=document.querySelector('#pet72'),net=document.querySelector('#net')
 const svg=pet.querySelector('svg'),reduce=matchMedia('(prefers-reduced-motion: reduce)')
 const layer=document.createElementNS(svg.namespaceURI,'g')
 svg.append(layer)
 const path=(d,c='none',stroke='#183b61',w=2.4)=>`<path d="${d}" fill="${c}" stroke="${stroke}" stroke-width="${w}"/>`
 const dot=(x,y,r,c,stroke='none')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${stroke}" stroke-width="2"/>`
 const navy='#183b61',gold='#ffca49',red='#fa6281',sky='#73dfff',white='#fff',violet='#ae96ff',green='#80e585'
 const line=(d,c=navy,w=2.5)=>path(d,'none',c,w)
 const star=path('M53 5l3 7 8 1-6 5 2 8-7-4-7 4 2-8-6-5 8-1Z',gold,'#b6750e',1.5)
 const heart=path('M54 24C31 9 50 1 54 11C58 1 77 9 54 24',red,'#ad3859',1.6)
 const drop=path('M54 21Q42 35 54 35Q66 35 54 21',sky)
 const lens=dot(52,40,10,'#c5eeff',navy)
 const handle=line('M44 35l9 5','#106363',4)
 const cap=path('M12 18Q16 0 34 5Q45 6 48 17Z',violet)+line('M11 18h41',navy,4)
 const paper=path('M35 29h23v26H35Z',white)
 const hat=path('M10 17Q4 8 16 9Q19-2 28 6Q40-2 45 9Q57 8 49 17L47 22H13Z',white)
 const bottle=path('M47 23h10v7l4 5v17H43V35l4-5Z',sky)+line('M46 23h12',navy,5)
 const ball=dot(54,32,9,gold,navy)
 const ear=line('M10 28V18C10-4 50-4 50 18v10',navy,4)+dot(11,29,6,violet,navy)+dot(49,29,6,violet,navy)
 const note=path('M52 17V5l11-3v11', 'none',navy,3)+dot(49,18,4,navy)+dot(60,14,4,navy)
 const glasses=line('M17 25h26')+dot(21,28,7,'#cdf5ff77',navy)+dot(39,28,7,'#cdf5ff77',navy)
 const tube=path('M47 24h11v23a5.5 5.5 0 0 1-11 0Z',white)+path('M49 37h7v10a3.5 3.5 0 0 1-7 0Z',red,'none')+line('M45 24h15',violet,5)
 const watch=dot(52,40,11,white,navy)+line('M49 26h6',navy,4)
 const wings=path('M0 34Q13 37 19 50Q3 53 0 34M60 34Q47 37 41 50Q57 53 60 34',white)
 const leaf=path('M52 24Q31 19 38 6Q53 7 52 24Q52 7 65 5Q68 19 52 24',green)
 const shades=path('M12 24H48Q49 36 39 35Q32 35 30 28Q28 35 21 35Q12 35 12 24',navy)+line('M17 29l4-3m15 3 4-3',white,2)
 const dog= `<g class="dog72" stroke="#653b2b" stroke-width="2.8">
 <path d="M52 36Q67 59 92 38" stroke="#bf5f46" fill="none"/>
 <g class="puppy72">
 <path d="M69 40q-13-2-8-12" stroke="#bc713c" stroke-width="5"/>
 <g stroke-width="5"><path class="paw72" d="M73 46v8h3m10-8v8h3"/><path class="paw72 back72" d="M79 46v8h3m9-8v8h3"/></g>
 <rect x="66" y="34" width="28" height="15" rx="8" fill="#eeaa5e"/>
 <g class="sniff72"><path d="M86 41l9-1" stroke="#da4862" stroke-width="5"/>
 <path d="M81 33Q80 18 95 21Q102 21 103 29L110 30Q111 41 94 40Q84 42 81 33Z" fill="#ffd392"/>
 <path d="M84 22Q76 22 76 37Q85 43 89 24Z" fill="#ad633e"/>
 <circle cx="98" cy="28" r="2.5" fill="#342324" stroke="none"/><circle cx="109" cy="31" r="3" fill="#342324" stroke="none"/></g></g></g>`
 const props={dog,
 microscope:line('M47 31C66 28 66 49 52 49M51 49v5M40 55h23',navy,5)+path('M46 20l8 4-8 15-8-4Z',sky)+line('M36 42h16')+dot(55,36,4,gold,navy),
 flask:handle+path('M47 25h9v10l9 16H37l10-16Z',white)+path('M44 43q6 4 14 0l3 6H42Z','#26c9ac','none')+line('M45 25h13'),
 pipette:path('M49 30l9-22 6 3-13 21Z',violet)+line('M50 31l-2 5')+path('M39 48h23v5H39Z',sky),
 tubes:tube+'<g transform="translate(-13 2)">'+tube+'</g>'+path('M31 41h31v12H31Z',gold),
 petri:lens+dot(48,38,3,red)+dot(55,44,2,green)+dot(56,36,2,violet),
 thermometer:path('M49 42V22a4 4 0 0 1 8 0v20a7 7 0 1 1-8 0',white)+dot(53,48,4,red)+line('M53 48V31',red,3),
 centrifuge:path('M37 36l5-8h18l5 8v17H37Z',white)+dot(52,39,9,sky,navy),
 clipboard:paper+line('M41 29h11',navy,5)+line('M40 36h12m-12 6h9m-9 6h12','#457fc6'),
 mask:path('M14 32q16-6 32 0l-5 10q-11 7-22 0Z','#d8f7ff','#167aa5')+line('M22 35h16m-15 4h14','#4ab7c6',1.7),
 goggles:glasses, sample:tube, timer:watch,
 graph:paper+line('M39 46l5-7 4 4 7-9','#148465',3),
 dna:path('M46 20C46 34 62 36 62 52M62 20C62 34 46 36 46 52','none',navy,3)+line('M47 23h14m-11 6h8m-8 14h8m-11 6h14',red),
 wash:line('M17 38l11 6m14-6-10 6','#118b7c',6)+dot(29,43,7,white,'#478ac8')+dot(37,41,5,sky),
 scan:glasses+paper+line('M39 35v12m5-12v12m4-12v12m6-12v12'),
 atom:dot(53,35,5,red,navy)+path('M41 23C29 36 64 61 65 46S39 12 41 23M65 23C77 36 42 61 41 46S67 12 65 23','none','#6243b5',1.7),
 blood:handle+path('M53 20Q32 45 53 50Q74 45 53 20',red)+line('M47 40l2 3',white),
 lunch:hat+path('M13 40h36Q47 56 31 55Q15 56 13 40',gold),
 toast:path('M39 51V38C31 29 43 24 50 28C60 23 68 33 60 38V51Z','#ffdb91','#9c571c')+dot(49,39,5,gold),
 water:bottle+line('M46 41h12',white,5),
 apple:dot(50,42,9,red,navy)+dot(56,42,9,red,navy)+path('M53 35q-11-13 3-9Z',green),
 tea:path('M36 36h22q1 17-11 17T36 36',green)+line('M58 38q14 2 0 9'),
 sun:shades, music:ear, sing:line('M46 35l9 16',navy,6)+dot(44,32,6,white,navy),
 dance:ear, cap, chef:hat, meditate:line('M12 41l-8 2m42-2 10 2','#106363',4),
 garden:path('M44 32h18l-4 18H48Z','#f59b65')+line('M52 34V20')+leaf,
 jog:line('M13 22h34',red,5)+line('M45 22l11-5m-11 5 10 2',red),
 rain:path('M19 19Q35-9 62 18Z',gold)+line('M40 17l8 24'), 
 camera:path('M14 33h32v19H14Z','#536180')+dot(30,42,8,sky,navy)+dot(41,37,2,white),
 sketch:paper+line('M40 47q4-15 8-5l5-3',violet),
 mail:path('M14 34h32v19H14Z',white)+line('M14 34l16 12 16-12','#4584d6'),
 balloon:line('M51 37Q62 33 54 23')+dot(54,14,10,red,navy),
 kite:line('M47 37q16-8 7-14')+path('M53 2l11 9-9 14-9-12Z',gold)+line('M53 2l2 23',red),
 puzzle:path('M42 29h6q4-11 8 0h6v7q-9 3 0 6v8H42Z',violet),
 basket:ball+line('M45 32h18m-9-9v18m-6-15q10 6 0 12',navy,1.5),
 weight:line('M5 16h51',navy,4)+line('M7 9v14M54 9v14',violet,7),
 map:path('M11 34l13 4 12-4 13 4v16l-13-4-12 4-13-4Z','#fef0b6')+line('M17 43l12 3 9-5 6 4','#219f85'),
 fly:wings, magic:line('M45 40l8-18',violet,4)+star,
 gift:path('M13 34h34v20H13Z',red)+line('M30 33v20m-17-13h34',gold,4),
 bedtime:cap, light:line('M42 39l14-6',navy,6)+path('M52 31l11-10 4 14-12 1',gold,'none'),
 comb:line('M44 15l15 9m-17-6 3-4m2 7 3-4m2 7 3-4',violet,3),
 brush:line('M29 36h24',red,4)+line('M28 33h10',white,5),
 guitar:dot(24,45,10,gold,navy)+dot(35,41,8,gold,navy)+line('M32 43l25-14',navy,4)+dot(26,45,4,navy),
 flower:line('M51 43V21','#0b8c69',3)+[0,1,2,3,4].map(i=>dot(51+8*Math.cos(i*1.257),17+8*Math.sin(i*1.257),5,red)).join('')+dot(51,17,5,gold)
 }
 const effects={
 flask:dot(52,18,3,sky)+dot(58,12,2,violet),pipette:dot(48,38,2.7,sky),
 centrifuge:line('M45 39h14m-7-7v14',navy,3),timer:line('M52 40V31',navy,2.6),
 wash:dot(15,30,4,sky)+dot(20,22,2,white,navy),scan:line('M39 36h16',red),
 tea:line('M48 32q-6-5 0-9','#658bb3'),lunch:line('M38 43l12-14',navy,3),
 music:note,sing:note,guitar:note,magic:dot(41,9,3,gold)+dot(61,26,2,red),
 fly:line('M2 43h8m-5 5h7','#4b90de'),camera:star,
 sketch:line('M47 43l12-15',gold,4),garden:dot(60,19,3,sky),
 love:heart,cheer:star,rain:line('M7 10l-2 6m10-9-2 6m48 14-2 6',sky),
 juggle:dot(6,17,5,red)+dot(30,3,4,gold)+dot(55,15,5,violet),
 rocket:path('M45 21l8-15 9 14-9-2Z',red)+line('M53 21v7',gold),
 point:path('M42 32q9-4 10 2l-1 11q-3 4-5 0v-6l-5-2Z','#91ffce','#106363'),
 surprise:line('M55 6v10m0 5v1',red,4)
 }
 const moves={
 tilt:'rotate(-13deg)',hop:'translateY(-6px) rotate(5deg)',nod:'translateY(2px) scaleY(.89)',
 stretch:'translateY(-3px) scale(1.06)',dance:'rotate(12deg) translateY(-3px)',sway:'rotate(-7deg)',rest:'scaleY(.95)'
 }
 const motion={
 sip:'translate(-14px,-7px) rotate(-14deg)',lift:'translateY(-7px)',shake:'rotate(17deg)',
 slide:'translateX(-10px)',toss:'translate(-15px,-18px) rotate(-80deg)',flip:'rotate(-17deg)',
 zoom:'scale(1.18)',float:'translateY(-10px)',fall:'translateY(10px)',flash:'scale(.15)',spin:'rotate(360deg)'
 }
 // Action, body pose, prop movement, expression, secondary movement.
 const routines=[
 'microscope tilt zoom focus','flask sway shake happy float','pipette nod lift focus fall','tubes sway flip focus',
 'petri tilt slide focus','thermometer nod lift focus','centrifuge sway zoom focus spin','clipboard tilt lift focus',
 'mask nod lift smile','goggles stretch zoom surprise','sample sway shake focus','timer nod lift focus spin',
 'graph hop zoom happy','dna sway flip smile','wash nod shake happy float','scan tilt slide focus fall',
 'atom dance zoom surprise','blood sway lift love','lens tilt slide focus','book nod lift focus',
 'love hop lift happy float','cheer dance shake happy spin','juggle sway lift focus shake','rocket hop lift surprise float',
 'wave hop lift happy','play sway lift smile','evening sway lift smile','surprise stretch lift surprise flash',
 'stretch stretch lift closed','bow nod lift closed','skip hop lift happy','spin dance lift happy',
 'wink tilt lift wink','ballet dance lift closed','walk sway lift smile','run hop lift happy',
 'garden tilt lift smile fall','camera nod zoom wink flash','sketch tilt lift focus slide',
 'mail sway lift surprise','balloon hop sway smile','kite dance shake happy','puzzle tilt flip focus',
 'basket hop toss focus','weight nod lift focus','map sway zoom focus','fly hop lift happy float',
 'magic stretch shake happy flash','gift hop zoom wink','flower tilt slide closed','rain sway flip smile fall',
 'music sway lift closed float','dance dance lift happy','sing stretch sip happy float','guitar dance shake closed float',
 'meditate rest lift closed','water tilt sip closed','apple sway sip happy','cap hop flip wink',
 'dog sway lift smile','coffee sway lift smile','toast tilt sip happy','comb nod slide focus','brush tilt slide smile',
 'sun stretch lift wink','jog hop lift happy','chef nod lift happy','lunch sway lift happy slide',
 'tea tilt sip closed float','bedtime nod lift tired','light sway shake focus','sleep rest lift closed',
 'wake stretch lift tired','point sway lift focus','rest rest lift sad'
 ]
 const acts=new Map(routines.map(row=>{const [name,...rest]=row.split(' ');return [name,rest]}))
 let active='',animations=[],moodEnd=0,bag=[],phase='',lastAction='',stop=0
 function animate(el,frames,options){
 if(!el||reduce.matches)return
 animations.push(el.animate(frames,{iterations:Infinity,direction:'alternate',easing:'ease-in-out',...options}))
 }
 function act(name){
 if(name===active)return
 active=name
 animations.forEach(a=>a.cancel());animations=[]
 const [pose,motionName,face,extra]=acts.get(name)
 pet.dataset.mood=name;pet.dataset.face=face
 layer.innerHTML='<g class="prop72">'+(props[name]||'')+'</g><g class="effect72">'+(effects[name]||'')+'</g>'
 if(name==='rest'||name==='sleep')return
 const target=q=>pet.querySelector(q)
 const fast=['run','jog','skip','dance'].includes(name)
 const duration=fast?330:1050
 if(name!=='wave')animate(target('.bug71'),[{transform:'none'},{transform:moves[pose]}],{duration})
 if(props[name]&&name!=='dog')animate(target('.prop72'),[{transform:'none'},{transform:motion[motionName]||moves.sway}],{duration:['brush','comb'].includes(name)?350:1300})
 if(effects[name]&&name!=='point')animate(target('.effect72'),[{transform:'none',opacity:1},{transform:motion[extra],opacity:extra==='spin'?1:.22}],{duration:900})
 if(['dog','walk','skip','jog','dance','ballet'].includes(name)){
 for(const [i,leg] of pet.querySelectorAll('.foot71').entries())animate(leg,[{transform:'rotate(-30deg)'},{transform:'rotate(30deg)'}],{duration:fast?195:320,direction:i?'alternate':'alternate-reverse'})
 }
 if(['cheer','weight','juggle','stretch','dance','fly','ballet','wake'].includes(name)){
 animate(target('.arm71'),[{transform:'rotate(-45deg)'},{transform:'rotate(34deg)'}],{duration})
 animate(target('.right71'),[{transform:'rotate(45deg)'},{transform:'rotate(-40deg)'}],{duration})
 }
 if(name==='spin')animate(target('.body71'),[{transform:'rotateY(0)'},{transform:'rotateY(360deg)'}],{duration:1700})
 if(name==='wink')animate(target('.eyes71 ellipse'),[{transform:'scaleY(1)'},{transform:'scaleY(.08)'}],{duration:550})
 if(name==='wake')animate(target('.body71'),[{transform:'translateY(5px) rotate(9deg)'},{transform:'rotate(-6deg)'},{transform:'none'}],{duration:2200,iterations:1})
 }
 const common=routines.slice(0,routines.findIndex(x=>x.startsWith('coffee '))).map(x=>x.split(' ')[0])
 const blocks={morning:['coffee','dog','toast','comb','brush','sun','jog'],day:['dog','sun','chef','lunch','tea'],evening:['dog','tea','light','bedtime','book']}
 function nextAction(period){
 if(period!==phase){bag=[];phase=period;stop=0}
 if(!bag.length){
 bag=[...new Set([...common,...blocks[period]])]
 for(let i=bag.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[bag[i],bag[j]]=[bag[j],bag[i]]}
 if(bag.at(-1)===lastAction)bag.unshift(bag.pop())
 }
 if(stop++%6===0){
 const options=blocks[period]
 const chosen=options[Math.floor((stop-1)/6)%options.length]
 if(chosen!==lastAction){bag=bag.filter(x=>x!==chosen);return chosen}
 }
 return bag.pop()
 }
 let flight,landAt=0,dest='',lastScroll=0,lastTop=0,fastUntil=0
 let firstInput=0,lastInput=0,wakeAt=0,waveUntil=0,frame=0,moving=false
 let stopIndex=-1,scene='',lastCalendar=null
 const box=el=>el.getBoundingClientRect()
 const visible=el=>el&&box(el).top>=0&&box(el).bottom<=innerHeight
 function travel(x,y,size,id,hop,instant=false){
 const tx=Math.round(Math.max(0,Math.min(innerWidth-size,x-size/2)))
 const ty=Math.round(Math.max(0,Math.min(innerHeight-size,y-size/2)))
 const key=[tx,ty,size,id].join('/')
 if(dest===key)return
 const old=box(pet)
 const startX=old.x+old.width/2-tx-size/2,startY=old.y+old.height/2-ty-size/2
 const distance=Math.hypot(startX,startY)
 flight?.cancel();moving=false
 pet.style.width=size+'px';pet.style.height=size+'px'
 const end='translate('+tx+'px,'+ty+'px)'
 pet.style.transform=end
 if(dest&&!instant&&!reduce.matches&&distance>4){
 const ms=hop?Math.min(800,310+distance*.65):Math.min(3600,500+distance*3.7)
 const arc=hop?Math.min(65,Math.max(9,distance*.21),ty+startY/2):0
 const transform=(x,y,z)=>end+' translate('+x+'px,'+y+'px) scale('+z+')'
 flight=pet.animate([{transform:transform(startX,startY,old.width/size)},{transform:transform(startX*.5,startY*.5-arc,1.04)},{transform:end}],{duration:ms,easing:'cubic-bezier(.34,0,.2,1)'})
 moving=true;landAt=performance.now()+ms
 flight.onfinish=()=>{moving=false;queue()}
 }
 dest=key
 }
 function dateTarget(grid,host){
 const feed=host.querySelector('.scroll61')
 let target=grid.querySelector('[aria-pressed=true]')
 if(feed){
 const offset=feed.scrollTop+Math.min(34,feed.clientHeight*.13)
 const groups=feed.querySelectorAll('.group61')
 const first=Array.from(groups).find(el=>el.offsetTop+el.offsetHeight>offset)
 if(first)target=grid.querySelector('[data-day="'+first.id.slice(4)+'"]')||target
 if(!visible(target)&&first&&visible(first.firstElementChild))return first.firstElementChild
 }
 return target
 }
 function calendarSpot(host,t,instant){
 const grid=host.querySelector('.dates61')
 if(t<fastUntil&&host===lastCalendar&&!instant)return true
 const target=grid?dateTarget(grid,host):Array.from(host.querySelectorAll('.grid50 .day')).find(el=>visible(el)&&el.classList.contains('today'))||Array.from(host.querySelectorAll('.grid50 .day')).find(visible)
 if(!visible(target))return false
 const b=box(target.querySelector('.num63')||target)
 const size=innerWidth<600?26:34
 const label=target.classList.contains('label61')
 travel(label?b.right-33:b.right+size*.36,label?b.top+12:b.top-size*.29,size,'date',true,instant)
 lastCalendar=host
 return true
 }
 function bannerSpot(sleep,instant){
 const head=box(document.querySelector('header')),brand=box(document.querySelector('header strong')),logo=box(document.querySelector('.bar>img'))
 const small=innerWidth<600
 const size=small?36:42
 const stay=sleep||stopIndex%5===0
 const sites=[[brand.left+25,18],[logo.left+logo.width*.46,18],[brand.left+brand.width*.59,18],[innerWidth*.26,head.bottom-15],[innerWidth*.78,head.bottom-15]]
 let [x,y]=sites[stay?0:stopIndex%5]
 if(lastAction==='dog'&&!sleep)x=Math.min(x,innerWidth-72)
 const top=stay||stopIndex%5<3
 if(head.bottom<40||top&&head.top< -6){
 travel(innerWidth-24,52,35,'corner',false,instant)
 return
 }
 travel(x,top?head.top+y:y,size,'banner',false,instant)
 }
 function update(instant=false){
 if(document.hidden)return
 const t=performance.now(),ms=window.serverMillis?.()
 const hour=ms==null?12:new Date(ms-18000000).getUTCHours()
 const night=hour>=22||hour<5
 if(!night||t-lastInput>60000)wakeAt=0
 const asleep=night&&!wakeAt
 const host=document.querySelector('dialog[open] .home61')||document.querySelector('main .home61')
 const modal=host?.closest('dialog')
 const container=modal||document.body
 if(container&&pet.parentNode!==container)container.append(pet)
 const down=!['live','saving'].includes(net.dataset.state)
 if(down){
 if(active!=='rest'||instant){
 const b=box(pet);flight?.cancel();moving=false;dest=''
 travel(b.width&&b.x>0?b.x+b.width/2:70,b.y>0?b.y+b.height/2:20,40,'offline',false,true)
 act('rest')
 }
 return
 }
 const period=hour<10?'morning':hour<17?'day':'evening'
 if(!asleep&&!host&&(t>=moodEnd||phase!==period||scene!=='banner')){
 lastAction=nextAction(period);moodEnd=t+10500+Math.random()*7500
 stopIndex=reduce.matches?0:(stopIndex+1)%5
 }
 let tracking=false
 if(host)tracking=calendarSpot(host,t,instant)
 if(!tracking)bannerSpot(asleep||stopIndex<0,instant)
 if(!host)lastCalendar=null
 scene=host?'calendar':asleep?'sleep':'banner'
 const walking=moving&&t<landAt
 const reaction=net.dataset.state==='saving'?'run':asleep?'sleep':
 night&&t-wakeAt<4800?'wake':walking?(lastAction==='dog'&&!host?'dog':'walk'):tracking?'point':
 t<waveUntil?'wave':night?'bedtime':host?'evening':lastAction||'wave'
 act(reaction)
 }
 function queue(){
 if(!frame)frame=requestAnimationFrame(()=>{frame=0;update()})
 }
 function input(e){
 const t=performance.now()
 if(document.hidden||e.isTrusted===false)return
 if(!firstInput||t-lastInput>6500)firstInput=t
 lastInput=t
 if(!wakeAt&&t-firstInput>=60000)wakeAt=t
 if(e.type==='pointerdown')waveUntil=t+1800
 if(e.type==='pointermove'&&!frame){
 const b=box(pet)
 pet.style.setProperty('--lookX',Math.max(-2,Math.min(2,(e.clientX-b.left)/55))+'px')
 pet.style.setProperty('--lookY',Math.max(-1,Math.min(1,(e.clientY-b.top)/85))+'px')
 }
 if(e.type!=='pointermove'||active==='sleep'&&wakeAt)queue()
 }
 for(const ev of ['pointermove','pointerdown','keydown','wheel','touchmove'])document.addEventListener(ev,input,{passive:true})
 document.addEventListener('scroll',e=>{
 if(e.target.classList?.contains('scroll61')){
 const time=performance.now(),pos=e.target.scrollTop
 if(Math.abs(pos-lastTop)>Math.max(40,(time-lastScroll)*1.2)||time<fastUntil)fastUntil=time+170
 lastScroll=time;lastTop=pos
 queue()
 }else if(e.target===document||e.target.tagName==='DIALOG')update(true)
 },{capture:true,passive:true})
 window.addEventListener('resize',()=>update(true))
 document.addEventListener('visibilitychange',()=>{firstInput=0;queue()})
 new MutationObserver(queue).observe(net,{attributes:true,attributeFilter:['data-state']})
 for(const el of document.querySelectorAll('main,dialog'))new MutationObserver(queue).observe(el,{childList:true,attributes:true,attributeFilter:['open']})
 setInterval(()=>{if(!document.hidden)queue()},300)
 update(true)
})()
