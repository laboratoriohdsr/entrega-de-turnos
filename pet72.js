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
 const heart=path('M54 24C31 9 50 1 54 11C58 1 77 9 54 24',red,'#ad3859',1.6)+line('M46 12q0-3 3-3','#ffffffac',1.6)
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
 const tube=path('M47 24h11v23a5.5 5.5 0 0 1-11 0Z',white)+path('M49 37h7v10a3.5 3.5 0 0 1-7 0Z',red,'none')+line('M45 24h15',violet,5)+line('M49 28v14','#ffffffbb',1.6)+line('M55 30h2m-2 4h2','#839ac9',1)
 const watch=dot(52,40,11,white,navy)+line('M49 26h6',navy,4)
 const wings=path('M0 34Q13 37 19 50Q3 53 0 34M60 34Q47 37 41 50Q57 53 60 34',white)
 const leaf=path('M52 24Q31 19 38 6Q53 7 52 24Q52 7 65 5Q68 19 52 24',green)
 const shades=path('M12 24H48Q49 36 39 35Q32 35 30 28Q28 35 21 35Q12 35 12 24',navy)+line('M17 29l4-3m15 3 4-3',white,2)
 const props={
 microscope:line('M47 31C66 28 66 49 52 49M51 49v5M40 55h23',navy,5)+path('M46 20l8 4-8 15-8-4Z',sky)+line('M36 42h16')+dot(55,36,4,gold,navy)+line('M44 19l11 5',navy,4)+line('M41 33l5 2',white,1.5),
 flask:handle+path('M47 25h9v10l9 16H37l10-16Z',white)+path('M43 42q8 4 17 0l4 8H39Z','#26c9ac','none')+line('M45 25h13','#5691be',3)+line('M49 35l-6 12',white,1.8),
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
 camera:path('M14 33h32v19H14Z','#536180')+dot(30,42,8,sky,navy)+dot(30,42,5,navy)+dot(28,40,1.8,white)+dot(41,37,2,white),
 sketch:paper+line('M40 47q4-15 8-5l5-3',violet),
 mail:path('M14 34h32v19H14Z',white)+line('M14 34l16 12 16-12','#4584d6'),
 balloon:line('M51 37Q62 33 54 23')+dot(54,14,10,red,navy)+line('M48 12q1-4 4-5',white,1.6),
 kite:line('M47 37q16-8 7-14')+path('M53 2l11 9-9 14-9-12Z',gold)+line('M53 2l2 23',red),
 puzzle:path('M42 29h6q4-11 8 0h6v7q-9 3 0 6v8H42Z',violet),
 basket:ball+line('M45 32h18m-9-9v18m-6-15q10 6 0 12',navy,1.5),
 weight:line('M5 16h51',navy,4)+line('M7 9v14M54 9v14',violet,7),
 map:path('M11 34l13 4 12-4 13 4v16l-13-4-12 4-13-4Z','#fef0b6')+line('M17 43l12 3 9-5 6 4','#219f85'),
 fly:wings, magic:line('M45 40l8-18',violet,4)+star,
 gift:path('M13 34h34v20H13Z',red)+line('M30 33v20m-17-13h34',gold,4)+path('M30 34Q12 32 21 26Q26 24 30 34Q34 24 39 26Q48 32 30 34Z',gold,'none'),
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
 'coffee sway lift smile','toast tilt sip happy','comb nod slide focus','brush tilt slide smile',
 'sun stretch lift wink','jog hop lift happy','chef nod lift happy','lunch sway lift happy slide',
 'tea tilt sip closed float','bedtime nod lift tired','light sway shake focus','sleep rest lift closed',
 'wake stretch lift tired','point sway lift focus','rest rest lift sad','climb sway lift focus','glide rest lift happy','nod73 nod lift closed','wait73 tilt lift tired','look73 sway lift wink'
 ]
 const acts=new Map(routines.map(row=>{const [name,...rest]=row.split(' ');return [name,rest]}))
 let active='',animations=[],moodEnd=0,bag=[],phase='',lastAction='',stop=0
 function animate(el,frames,options){
 if(!el||reduce.matches)return
 animations.push(el.animate(frames,{iterations:Infinity,direction:'alternate',easing:'ease-in-out',...options}))
 }
 // Dos personajes con el mismo esqueleto para conservar las rutinas y los viajes.
 const bug=svg.querySelector('.bug71')
 const cup=bug.querySelector('.cup71').outerHTML
 const expressions=['cross72','tired72','closed71','yawn71','sad71'].map(k=>bug.querySelector('.'+k).outerHTML).join('')
 const gradients={
 mint:['#deffef','#66e0b5','#19977f'],blue:['#ecfaff','#91c9ff','#4371b2'],
 ivory:['#fffceb','#ffe9b3','#e0ac72'],eye:['#47505a','#231f28','#100e19'],
 iris:['#38516a','#123241','#4cd1d7'],pink:['#ffb6c6','#ff7899','#d53668']
 }
 svg.querySelector('defs').innerHTML+=Object.entries(gradients).map(([k,v])=>
 '<radialGradient id="pet74'+k+'" cx=".32" cy=".2" r=".85">'+v.map((c,i)=>'<stop offset="'+[0,.59,1][i]+'" stop-color="'+c+'"/>').join('')+'</radialGradient>').join('')
 const paint=k=>'url(#pet74'+k+')'
 function model(blue){
 const skin=paint(blue?'blue':'mint'),shade=blue?'#487ebb':'#239e88'
 const ball=(x,y,r)=>dot(x,y,r,skin)
 const oval=(x,y,w,h,c,cls='')=>'<ellipse class="'+cls+'" cx="'+x+'" cy="'+y+'" rx="'+w+'" ry="'+h+'" fill="'+c+'"/>'
 const antenna=(x,y,a,b)=>line('M'+x+' '+y+'Q'+x+' '+(b-4)+' '+a+' '+b,shade,2.6)+ball(a,b,3.6)
 const crown=blue?antenna(25,16,17,6)+antenna(35,14,44,5):
 [[30,13,30,6],[18,19,12,12],[42,19,48,12],[14,32,6,32],[46,32,54,32],[19,43,13,48],[41,43,47,48]].map(p=>line('M'+p.join(' '),shade,3)+ball(p[2],p[3],3.4)).join('')
 const tail=blue?'<g class="tail74" style="transform-origin:42px 42px">'+line('M42 42C66 64 69 14 55 22Q49 27 56 29','#679fe0',3)+'</g>':''
 const body=blue?path('M16 24C17 4 49 5 46 24C43 36 49 50 32 51Q11 52 16 24',skin,'none')+dot(21,40,2.3,'#619dd8')+dot(26,45,1.6,'#619dd8'):
 ball(30,31,20)+oval(30,44,10,6.6,paint('ivory'))
 const eyes=blue?oval(30,25,11,10.8,'#fafcff')+dot(30,25,8.6,paint('iris'))+dot(27,21,2.7,white)+dot(34,27,1,white):
 [22,38].map(x=>oval(x,26,3.6,4.8,paint('eye'))+dot(x-1,24,1.25,white)).join('')
 const mouth=blue?'<path class="smile71" d="M27 38q3 4 6 0"/>':'<g class="smile71" stroke="none">'+path('M25 31Q30 33 35 31C35 40 25 40 25 31','#5e242a','none')+oval(30,35.6,3,1.6,'#ff8c81')+'</g>'
 const features=blue?expressions.replace('M19 24l8 8m0-8-8 8m14-8 8 8m0-8-8 8','M24 20l12 12m0-12-12 12').replace('M20 29q3 3 6 0m8 0q3 3 6 0','M23 26q7 6 14 0').replace('M19 28h8m6 0h8m-20 4h4m10 0h4','M23 26h14m-10 4h6'):expressions
 const face='<g class="face71" stroke="#252738" stroke-width="2"><g stroke="none"><g class="eyes71">'+eyes+'</g>'+[18,42].map(x=>dot(x,blue?34:31,2.6,'#ffac99')).join('')+'</g>'+features+mouth+'</g>'
 return '<g stroke="none">'+tail+oval(22,50,6.4,6.8,skin,'foot71')+oval(38,50,6.4,6.8,skin,'foot71 other71')+
 '<g class="body71">'+crown+body+face+
 '<g class="arm71">'+path('M18 33C11 16 2 24 8 34Q18 44 18 33',skin,'none')+'</g>'+
 '<g class="right71">'+path('M42 33C49 16 58 24 52 34Q42 44 42 33',skin,'none')+'</g>'+cup.replace('#7df1c6',skin)+'</g></g>'
 }
 // Luz superior izquierda y bordes de color para los accesorios, incluidos los del calendario.
 const materials=new Map()
 const defs=svg.querySelector('defs')
 function material(color){
 if(materials.has(color))return materials.get(color)
 const id='mat75'+materials.size
 const tint=(target,k)=>'rgb('+target.map((end,i)=>{
 const start=parseInt(color.slice(1+2*i,3+2*i),16)
 return Math.round(start+(end-start)*k)
 }).join(',')+')'
 const light=k=>tint([255,255,255],k),shade=k=>tint([12,36,69],k)
 const stops=[light(.78),light(.31),color,shade(.33),shade(.18)]
 defs.insertAdjacentHTML('beforeend','<radialGradient id="'+id+'" cx=".32" cy=".21" r=".86">'+stops.map((c,i)=>'<stop offset="'+[0,.22,.5,.89,1][i]+'" stop-color="'+c+'"/>').join('')+'</radialGradient>')
 const result={fill:'url(#'+id+')',edge:shade(.46)}
 materials.set(color,result)
 return result
 }
 function finish(group){
 if(!group)return
 for(const el of group.querySelectorAll('path,circle,rect,ellipse')){
 const attr=k=>el.getAttribute(k)??el.parentElement.getAttribute(k)
 const raw=attr('fill')
 const fill=raw==='white'||raw==='#fff'?'#f2faff':raw
 const stroke=attr('stroke'),w=Number(attr('stroke-width')||1)
 if(/^#[0-9a-f]{6}$/i.test(fill)){
 const mat=material(fill)
 el.setAttribute('fill',mat.fill)
 if(stroke&&stroke!=='none'){
 el.setAttribute('stroke',mat.edge)
 el.setAttribute('stroke-width',Math.min(1.15,w*.51))
 }
 }else if((!fill||fill==='none')&&stroke&&stroke!=='none'&&w>=3){
 // Un trazo fino descentrado da relieve incluso a las barras verticales.
 const glint=el.cloneNode(false)
 glint.removeAttribute('class')
 glint.setAttribute('fill','none')
 glint.setAttribute('stroke','white')
 glint.setAttribute('stroke-width',w*.27)
 glint.setAttribute('opacity','.42')
 glint.setAttribute('transform','translate('+(-w*.16)+' '+(-w*.16)+')')
 el.after(glint)
 }
 }
 }
 for(const item of svg.querySelectorAll('.bed72,.book72,.lens72,.bubble71'))finish(item)
 const models=[model(false),model(true)]
 let lead=Math.random()<.5?0:1,scene=0,meeting=Math.floor(Math.random()*6)
 const duos=['highFive','passBall','shareHeart','relay','danceTogether','stargaze']
 const pair=document.createElementNS(svg.namespaceURI,'g')
 svg.append(pair)
 function cast(name){
 const both=duos.includes(name)
 bug.style.visibility=both?'hidden':''
 pet.dataset.cast=both?'both':lead?'bacilo':'coco'
 pair.replaceChildren()
 if(!both){
 bug.innerHTML=models[lead]
 finish(bug.querySelector(".cup71"))
 if(lead&&name!=='rest'&&name!=='sleep')animate(bug.querySelector('.tail74'),[{transform:'rotate(-10deg)'},{transform:'rotate(13deg)'}],{duration:850})
 return
 }
 // El segundo personaje aparece a la derecha del icono, dentro de la franja superior.
 const art={passBall:dot(65,30,6,paint('pink')),shareHeart:heart,relay:props.sample,stargaze:star}
 pair.innerHTML=models.map((m,i)=>'<g transform="translate('+(i?69:3)+' 6) scale(.87)"><g class="friend74" style="transform-origin:30px 54px">'+m+'</g></g>').join('')+'<g class="shared74">'+(art[name]||'')+'</g>'
 finish(pair.lastChild)
 const dance=name==='danceTogether',high=name==='highFive'
 pair.querySelectorAll('.friend74').forEach((g,i)=>{
 const sign=i?-1:1
 const move=dance?'translateY(-8px) rotate('+sign*13+'deg)':high?'translate('+sign*15+'px,-5px)':'rotate('+sign*8+'deg)'
 animate(g,[{transform:'none'},{transform:move}],{duration:dance?450:920,delay:i&&!high?320:0})
 animate(g.querySelector(i?'.arm71':'.right71'),[{transform:'none'},{transform:'rotate('+sign*(high?-22:30)+'deg)'}],{duration:920})
 })
 const frames={
 passBall:['translate(-17px,0)','translate(0,-21px)','translate(17px,0)'],
 relay:['translate(-9px,0)','translate(23px,-5px)'],
 shareHeart:['translate(9px,18px)','translate(9px,-7px)'],
 stargaze:['translate(-13px,0)','translate(29px,-6px)']
 }
 if(art[name])animate(pair.lastChild,frames[name].map(transform=>({transform})),{duration:1500})
 }

 function act(name){
 if(name===active&&(pet.dataset.cast==='both'||pet.dataset.cast===(lead?'bacilo':'coco')))return
 active=name
 animations.forEach(a=>a.cancel());animations=[]
 cast(name)
 if(duos.includes(name)){
 pet.dataset.mood=name;pet.dataset.face='happy';layer.replaceChildren();return
 }
 const [pose,motionName,face,extra]=acts.get(name)
 pet.dataset.mood=name;pet.dataset.face=face
 layer.innerHTML='<g class="prop72">'+(props[name]||'')+'</g><g class="effect72">'+(effects[name]||'')+'</g>'
 if(lead&&['scan','goggles','sun'].includes(name)){
 const visor=path('M17 21Q30 16 43 21L41 31Q30 40 19 31Z',name==='sun'?navy:'#b9f5ff55','#35668c',2)+line('M21 26l4-4m0 6 5-6','#ffffffbc',1.6)
 layer.firstChild.innerHTML=visor+(name==='scan'?props.scan.slice(glasses.length):'')
 }
 if(name==='point'&&lead)layer.querySelector('path').setAttribute('fill','#91c9ff')
 finish(layer)
 if(name==='rest'||name==='sleep')return
 const target=q=>pet.querySelector(q)
 const fast=['run','jog','skip','dance'].includes(name)
 const duration=fast?330:1050
 if(name!=='wave')animate(target('.bug71'),[{transform:'none'},{transform:moves[pose]}],{duration})
 if(props[name])animate(target('.prop72'),[{transform:'none'},{transform:motion[motionName]||moves.sway}],{duration:['brush','comb'].includes(name)?350:1300})
 if(effects[name]&&name!=='point')animate(target('.effect72'),[{transform:'none',opacity:1},{transform:motion[extra],opacity:extra==='spin'?1:.22}],{duration:900})
 if(['walk','skip','jog','dance','ballet'].includes(name)){
 for(const [i,leg] of pet.querySelectorAll('.foot71').entries())animate(leg,[{transform:'rotate(-30deg)'},{transform:'rotate(30deg)'}],{duration:fast?195:320,direction:i?'alternate':'alternate-reverse'})
 }
 if(['cheer','weight','juggle','stretch','dance','fly','ballet','wake'].includes(name)){
 animate(target('.arm71'),[{transform:'rotate(-45deg)'},{transform:'rotate(34deg)'}],{duration})
 animate(target('.right71'),[{transform:'rotate(45deg)'},{transform:'rotate(-40deg)'}],{duration})
 }
 if(name==='spin')animate(target('.body71'),[{transform:'rotateY(0)'},{transform:'rotateY(360deg)'}],{duration:1700})
 if(name==='wink'||name==='look73')animate(target(lead?'.eyes71':'.eyes71 ellipse'),[{transform:'scaleY(1)'},{transform:'scaleY(.08)'}],{duration:550})
 if(name==='wake')animate(target('.body71'),[{transform:'translateY(5px) rotate(9deg)'},{transform:'rotate(-6deg)'},{transform:'none'}],{duration:2200,iterations:1})
 }
 const common=routines.slice(0,routines.findIndex(x=>x.startsWith('coffee '))).map(x=>x.split(' ')[0])
 const blocks={morning:['coffee','toast','comb','brush','sun','jog'],day:['sun','chef','lunch','tea'],evening:['tea','light','bedtime','book']}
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
 // Accesorios del viaje, independientes de la animación del personaje.
 const gear=document.createElementNS(svg.namespaceURI,'g')
 gear.setAttribute('class','travel73')
 svg.insertBefore(gear,svg.firstChild)
 const ladder=line('M1 0V110M24 0V110','#754323',4)+line('M1 0V110M24 0V110','#efb55d',2)+Array.from({length:10},(_,i)=>line('M1 '+(5+i*11)+'h23','#b26d31',3.5)+line('M1 '+(4+i*11)+'h23','#ffe39c',1.6)).join('')
 const canopy=line('M-10 -16L8 25M69-16 53 25M16-16 8 25M43-16 53 25','#365976',1.7)+path('M-11-15Q-7-55 30-55T70-15Q57-26 43-15Q30-26 16-15Q2-26-11-15',red)+path('M16-15Q13-42 30-55Q47-42 43-15Q30-26 16-15',gold)
 const balloon=line('M29-12L8 25M29-12 53 25','#625577',1.8)+path('M30-9C-5-25-1-67 30-67S64-26 30-9L34-5H26Z',red)+line('M15-43Q14-54 23-57',white,4)
 const rocket=path('M15 40Q10 14 30-9Q52 14 46 40L57 58 40 52H20L4 58Z',red)+path('M18 45Q11 18 30 5Q49 18 42 45Z',white)+
 '<g class="flame73">'+path('M18 54Q21 69 30 80Q40 69 42 54Z',gold,'#e96523')+path('M25 54L30 70 36 54',white,'none')+'</g>'
 const trampoline=line('M4 54l-5 13m56-13 6 13',navy,4)+path('M-6 53Q30 46 66 53Q65 63 30 63T-6 53Z',sky)+line('M-4 53Q30 59 64 53',violet,4)
 const waitDots=[0,1,2].map(i=>dot(44+i*8,4,2.6,navy)).join('')
 const header=document.querySelector('header')
 const box=el=>el.getBoundingClientRect()
 const clamp=(v,min,max)=>Math.min(max,Math.max(min,v))
 const ease=x=>x*x*(3-2*x)
 const mix=(a,b,x)=>a+(b-a)*x
 const between=(a,b,u,arc=0)=>({x:mix(a.x,b.x,u),y:mix(a.y,b.y,u)-arc*Math.sin(Math.PI*u),size:mix(a.size,b.size,u)})
 const home=()=>{
 const b=box(header.querySelector('.flask'))
 return {x:b.left+b.width/2,y:Math.max(16,b.top-13),size:innerWidth<600?35:40}
 }
 let firstInput=0,lastInput=0,wakeAt=0,waveUntil=0,frame=0
 let lastScroll=0,lastTop=0,fastUntil=0,lastActionAt=0
 let position=null,journey=null,inCalendar=false,arrived=0,calendarDay='',lastScene='',gearName=''
 const flying=['balloon','parachute'],launchers=['rocket','trampoline']
 function accessory(name,art=''){
 if(gearName!==name){gear.innerHTML=art;finish(gear);gearName=name;pet.dataset.gear=name}
 gear.removeAttribute('transform')
 gear.removeAttribute('opacity')
 }
 function place(p,angle=0){
 position=p
 const s=p.size
 pet.style.width=s+'px';pet.style.height=s+'px'
 pet.style.transform='translate3d('+Math.round(p.x-s/2)+'px,'+Math.round(p.y-s/2)+'px,0) rotate('+angle+'deg)'
 }
 function startTrip(type,to,t){
 const choices=type==='enter'?flying:launchers
 const ride=choices[Math.floor(Math.random()*choices.length)]
 const from=position||home()
 const distance=Math.hypot(to.x-from.x,to.y-from.y)
 journey={type,from,to,start:t,ride,duration:type==='enter'?3350:type==='leave'?1900:clamp(550+distance*1.5,560,1250)}
 pet.dataset.trip=type
 }
 function cancelTrip(){
 journey=null;accessory('');delete pet.dataset.trip
 }
 function animateTrip(t){
 const {from,to,start,ride,duration,type}=journey
 const u=clamp((t-start)/duration,0,1)
 if(u>=1){place(to);cancelTrip();arrived=t;return false}
 if(type==='enter'){
 const step={x:from.x+12,y:from.y+clamp((to.y-from.y)*.32,38,104),size:36}
 if(u<.42){
 const phase=clamp((u-.09)/.33,0,1)
 const climb=(Math.floor(phase*6)+ease(phase*6%1))/6
 const p=between(from,step,climb)
 p.x+=Math.sin(phase*Math.PI*6)*2
 const ratio=68/p.size
 const height=(step.y-from.y+18)*ratio/110
 act('climb');place(p)
 accessory('ladder',ladder)
 gear.setAttribute('transform','translate('+(26+(step.x-p.x)*ratio)+' '+(29+(from.y-p.y)*ratio)+') scale(1 '+height*Math.min(1,u/.09)+')')
 }else{
 const v=(u-.42)/.58
 const p=between(step,to,ease(v),8)
 p.x+=Math.sin(v*Math.PI*3)*10*(1-v)
 place(p,Math.sin(v*4*Math.PI)*8*(1-v))
 act('glide');accessory(ride,ride==='balloon'?balloon:canopy)
 const scale=Math.min(1,v*7,(1-v)*10)
 gear.setAttribute('transform','translate(30 5) scale('+scale+') translate(-30 -5)')
 }
 }else if(type==='leave'){
 const spring=ride==='trampoline'
 const v=clamp((u-.28)/.72,0,1)
 if(u<.28){
 act('nod73')
 place({...from,y:from.y+(spring?6:2)*Math.sin(u/.28*Math.PI*3)})
 accessory(ride,spring?trampoline:rocket)
 }else{
 const p=between(from,to,ease(v),spring?Math.min(105,from.y*.23):0)
 p.y=Math.max(to.y,p.y)
 if(spring){accessory('');act('cheer')}
 else{accessory(ride,rocket);act('glide')}
 place(p,Math.sin(v*Math.PI)*(spring?360:from.x>to.x?-21:21))
 }
 }else{
 act('walk')
 const p=between(from,to,ease(u),Math.min(26,Math.abs(from.x-to.x)*.2+8))
 place(p,Math.sin(4*Math.PI*u)*5)
 }
 queue()
 return true
 }
 function visible(el,host){
 if(!el)return false
 const b=box(el),dialog=host.closest('dialog')
 const top=dialog?box(dialog.querySelector('.sticky57')).bottom:box(header).bottom
 return b.top>=top&&b.bottom<=(dialog?box(dialog).bottom:innerHeight)
 }
 function calendarTarget(host){
 const grid=host.querySelector('.dates61')
 const feed=host.querySelector('.scroll61')
 let target=grid?.querySelector('[aria-pressed=true]'),first
 if(feed){
 const offset=feed.scrollTop+Math.min(32,feed.clientHeight*.1)
 first=Array.from(feed.querySelectorAll('.group61')).find(el=>el.offsetTop+el.offsetHeight>offset)
 if(first)target=grid?.querySelector('[data-day="'+first.id.slice(4)+'"]')||target
 }
 if(!grid){
 const cells=Array.from(host.querySelectorAll('.grid50 .day')).filter(x=>visible(x,host))
 target=cells.find(x=>x.classList.contains('today'))||cells[0]
 }
 if(!visible(target,host))target=first?.firstElementChild
 if(!visible(target,host))target=Array.from(host.querySelectorAll('.dates61 button,.label61')).find(x=>visible(x,host))
 if(!target)return null
 const b=box(target.querySelector('.num63')||target)
 const label=target.classList.contains('label61')
 const size=innerWidth<600?27:34
 return {x:label?b.right-35:b.right+size*.34,y:label?b.top+12:b.top-size*.3,size,id:target.dataset.day||target.getAttribute('aria-label')||target.textContent}
 }
 function update(instant=false){
 if(document.hidden)return
 const t=performance.now(),ms=window.serverMillis?.()
 const hour=ms==null?12:new Date(ms-18000000).getUTCHours()
 const night=hour>=22||hour<5
 if(!night||t-lastInput>60000)wakeAt=0
 const asleep=night&&!wakeAt
 const host=document.querySelector('dialog[open] .home61')||document.querySelector('main .home61')
 const container=host?.closest('dialog')||document.body
 if(pet.parentNode!==container)container.append(pet)
 const down=!['live','saving'].includes(net.dataset.state)
 const h=home()
 if(down){
 cancelTrip();inCalendar=false;place(h);act('rest');return
 }
 const entering=!!host&&!inCalendar,leaving=!host&&inCalendar
 inCalendar=!!host
 if(entering||leaving){
 cancelTrip()
 const to=entering?calendarTarget(host):h
 if(to&&!reduce.matches){
 if(entering)calendarDay=to.id
 startTrip(entering?'enter':'leave',to,t)
 }
 }
 if(reduce.matches&&journey)cancelTrip()
 if(journey&&animateTrip(t))return
 if(host){
 if(t<fastUntil&&!instant)return
 const to=calendarTarget(host)
 if(!to){place(h);act('evening');return}
 const changed=calendarDay!==to.id
 if(changed&&position&&!reduce.matches){
 calendarDay=to.id
 startTrip('step',to,t);animateTrip(t);return
 }
 calendarDay=to.id;place(to)
 const wait=(t-arrived)%23000
 const idle=wait>12500&&wait<16700
 accessory(idle?'thinking':'',idle?waitDots:'')
 act(idle?'wait73':wait>19500?'look73':'point')
 lastScene='calendar'
 return
 }
 accessory('');place(h)
 const period=hour<10?'morning':hour<17?'day':'evening'
 if(!night&&(t>=moodEnd||phase!==period||lastScene!=='banner')){
 scene++
 const together=!reduce.matches&&scene%8===5
 if(together){
 lastAction=duos[meeting++%duos.length];moodEnd=t+6500
 }else{
 if(scene%8===6)lead=1-lead
 lastAction=nextAction(period);moodEnd=t+10500+Math.random()*7500
 }
 }
 lastScene=night?'sleep':'banner'
 act(net.dataset.state==='saving'?'run':asleep?'sleep':night&&t-wakeAt<4800?'wake':t<waveUntil?'wave':night?'bedtime':lastAction||'wave')
 }
 new ResizeObserver(()=>{
 document.documentElement.style.setProperty('--bar73',Math.ceil(box(header).height)+'px')
 queue()
 }).observe(header)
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
