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
 // La textura procede de la lámina elegida. Cada pieza pivota en su articulación.
 const atlas=document.createElementNS(svg.namespaceURI,'image')
 atlas.id='arcilla76'
 atlas.setAttribute('width',1536);atlas.setAttribute('height',1024)
 atlas.setAttribute('href','arcilla76.png')
 svg.querySelector('defs').append(atlas)
 const piece=(d,cls='',pivot='0 0')=>'<g class="'+cls+'" style="transform-origin:'+pivot.split(' ').join('px ')+'px"><use href="#arcilla76" style="clip-path:path(\''+d+'\')"/></g>'
 const rig=(cx,foot,scale,parts)=>'<g transform="translate(31 57) scale('+scale+') translate(-'+cx+' -'+foot+')">'+parts+'</g>'
 const front=[
 rig(356,341,.163,
 piece('M264 301H335Q338 347 278 340Q247 337 264 301Z','leg76','314 311')+
 piece('M376 301H445Q471 344 411 341Q370 341 376 301Z','leg76','401 312')+
 piece('M229 212Q184 227 188 270Q196 303 232 272Z','hand76','232 220')+
 piece('M480 182C498 115 588 155 486 231Z','hand76','481 210')+
 piece('M224 217C224 155 264 85 351 79Q355 57 369 45A28 26 0 1 1 378 60L371 80Q473 91 486 225Q487 320 356 318Q224 321 224 217Z')),
 rig(351,682,.166,
 piece('M321 610L316 662Q289 656 288 679Q330 686 331 675L330 615Z','leg76','325 615')+
 piece('M366 612L368 676Q410 688 411 676Q411 658 382 662L376 612Z','leg76','372 615')+
 piece('M306 520Q270 527 255 572A14 14 0 1 0 265 575Q272 546 305 532Z','hand76','303 526')+
 piece('M395 519Q422 517 440 484A15 15 0 1 1 450 488Q432 526 396 529Z','hand76','398 522')+
 piece('M300 563L304 462Q305 409 333 397Q316 355 335 366L340 394Q348 348 368 357L355 393Q381 362 389 376L370 397Q399 412 399 463L400 574C400 648 291 650 300 563Z'))
 ]
 const strides=[
 rig(779,345,.161,
 piece('M814 312Q856 248 900 291Q914 318 863 341Q829 354 814 312Z','leg76','803 312')+
 piece('M695 288Q663 339 717 340Q750 340 755 305Z','leg76','720 310')+
 piece('M661 211Q668 101 770 76L789 44A27 25 0 1 1 796 56L791 74Q901 75 919 206Q961 201 957 235Q950 257 908 247Q888 317 774 318Q694 318 671 269Q632 282 634 245Q638 224 661 211Z')),
 rig(794,684,.16,
 piece('M777 605Q808 642 817 677Q828 690 860 654Q861 626 825 655L789 596Z','leg76','786 610')+
 piece('M736 615Q722 637 690 634Q669 642 702 675Q741 685 710 648Q734 644 748 620Z','leg76','742 617')+
 piece('M717 574L742 510Q704 507 682 549A15 15 0 1 0 692 554Q707 519 739 521L755 440Q760 409 779 397Q740 386 744 395L787 395Q767 369 755 370Q759 357 797 392Q813 384 790 361Q808 351 812 392Q841 397 847 427Q872 424 862 461L853 467L836 532Q855 554 875 530A15 15 0 1 1 885 537Q852 567 831 543Q811 620 757 622Q716 619 717 574Z'))
 ]
 const naps=[
 rig(1250,346,.167,piece('M1094 277Q1103 151 1252 130L1277 103A29 27 0 1 1 1281 119L1270 132Q1401 152 1408 275Q1412 332 1364 337Q1310 352 1281 340L1227 341Q1157 355 1141 337Q1091 333 1094 277Z')),
 rig(1252,683,.16,piece('M1114 629Q1127 564 1231 560Q1284 556 1309 542Q1285 520 1281 523Q1296 510 1322 540Q1328 520 1308 505Q1312 489 1337 540Q1351 539 1345 505Q1368 514 1350 549Q1396 586 1380 639Q1419 681 1349 675Q1328 681 1305 675Q1240 692 1225 674Q1106 687 1114 629Z'))
 ]
 const duos=['highFive','passBall','shareHeart','relay','danceTogether','stargaze']
 let lead=Math.random()<.5?0:1,meeting=Math.floor(Math.random()*6)
 const pair=document.createElementNS(svg.namespaceURI,'g')
 svg.append(pair)
 const models=front
 function morph(old,inflate){
 const ghost=document.createElementNS(svg.namespaceURI,'g')
 ghost.innerHTML=old;svg.insertBefore(ghost,bug)
 const shape=inflate?'scale(1.4,.87)':'scale(.68,1.12)'
 const opt={fill:"forwards",duration:760,easing:'ease-in-out'}
 ghost.style.transformOrigin='31px 52px'
 const out=ghost.animate([{opacity:1,transform:'none'},{opacity:.95,transform:shape,offset:.38},{opacity:0,transform:shape,offset:.67},{opacity:0}],opt)
 out.onfinish=()=>ghost.remove()
 bug.querySelector('.form76').animate([{opacity:0,transform:shape},{opacity:0,transform:shape,offset:.33},{opacity:1,transform:'scale(1.05,.95)',offset:.74},{opacity:1,transform:'none'}],opt)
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
 function cast(name){
 const both=duos.includes(name)
 bug.style.visibility=both?'hidden':''
 const prev=pet.dataset.cast
 pet.dataset.cast=both?'both':lead?'bacilo':'coco'
 if(prev==='both'&&!both&&!reduce.matches){
 const merge=pair.cloneNode(true)
 svg.insertBefore(merge,bug)
 merge.firstChild.remove()
 merge.lastChild.remove()
 const shift=pair.getAttribute('transform')==='translate(0 0)'?-66:66
 for(const [i,part] of [...merge.children].entries()){
 part.animate([{translate:'0 0',opacity:1},{translate:((shift<0?i:1-i)*shift)+'px 0',opacity:0}],{duration:450,fill:'forwards',easing:'ease-in'})
 }
 setTimeout(()=>merge.remove(),470)
 bug.animate([{opacity:0},{opacity:1}],{duration:450})
 }
 pair.replaceChildren()
 if(!both){
 const walking=['walk','jog','run','skip'].includes(name)
 let art=(walking?strides:name==='sleep'?naps:front)[lead]
 const eyeX=lead?[28,34]:[24,38],eyeY=lead?18.5:32
 if(walking&&stroll&&stops()[station]?.x<stroll.from.x)art='<g transform="translate(62 0) scale(-1 1)">'+art+'</g>'
 if(['wink','look73','meditate','tired'].includes(name)){
 for(const x of eyeX.slice(name==='meditate'?0:1)){
 art+='<g class="lid76">'+dot(x,eyeY,lead?3.6:4.2,lead?'#d996e3':'#f8dcc6')+line('M'+(x-2.5)+' '+eyeY+'q2.5 3 5 0','#382236',1.4)+'</g>'
 }
 }
 const crosses=name==='rest'?eyeX.map(x=>line('M'+(x-3)+' '+(eyeY-3)+'l6 6m0-6-6 6','#372443',2)).join(''):''
 bug.innerHTML='<g class="form76" style="transform-origin:31px 52px"><g class="body71">'+art+crosses+'</g></g>'+cup.replace('#7df1c6','#cb8de2')
 finish(bug.querySelector('.cup71'))
 if(!reduce.matches&&prev&&prev!=='both'&&prev!==pet.dataset.cast)morph((walking?strides:front)[1-lead],!lead)
 if(name!=='meditate')bug.querySelectorAll('.lid76').forEach(lid=>animate(lid,[{opacity:0},{opacity:1},{opacity:1}],{duration:630}))
 if(walking)bug.querySelectorAll('.leg76').forEach((leg,i)=>animate(leg,[{transform:'rotate(-20deg)'},{transform:'rotate(20deg)'}],{duration:270,direction:i?'alternate':'alternate-reverse'}))
 if(['wave','cheer','dance','stretch','juggle','fly','wake','evening','climb','point'].includes(name))
 bug.querySelectorAll('.hand76').forEach((hand,i)=>animate(hand,[{transform:'rotate(-20deg)'},{transform:'rotate(25deg)'}],{duration:name==='wave'?330:650,direction:i?'alternate':'alternate-reverse'}))
 return
 }
 // El segundo personaje aparece a la derecha del icono, dentro de la franja superior.
 const art={passBall:dot(65,30,6,red),shareHeart:heart,relay:props.sample,stargaze:star}
 pair.innerHTML=models.map((m,i)=>'<g transform="translate('+(i?69:3)+' 6) scale(.87)"><g class="friend74" style="transform-origin:30px 54px">'+m+'</g></g>').join('')+'<g class="shared74">'+(art[name]||'')+'</g>'
 finish(pair.lastChild)
 const left=position?.x>innerWidth-75
 pair.setAttribute('transform',left?'translate(-64 0)':'translate(0 0)')
 const bridge=document.createElementNS(svg.namespaceURI,'path')
 bridge.setAttribute('d','M29 25Q63 39 96 25V43Q63 31 29 43Z')
 bridge.setAttribute('fill','#ce8bdf')
 bridge.style.transformOrigin='63px 34px'
 pair.prepend(bridge)
 pair.querySelectorAll('.friend74').forEach((actor,i)=>{
 const start=(left?1-i:-i)*66
 actor.parentNode.style.transformOrigin=(i?96:30)+'px 36px'
 actor.parentNode.animate([{translate:start+'px 0',opacity:i===lead?1:0,scale:'1 1'},{translate:start+'px 0',opacity:i===lead?1:0,scale:'1.14 .96',offset:.22},{translate:start*.5+'px 0',opacity:1,scale:'.86 1.06',offset:.61},{translate:'0 0',opacity:1,scale:'1 1'}],{duration:1250,easing:'ease-in-out'})
 })
 bridge.animate([{opacity:0},{opacity:0,offset:.32},{opacity:1,offset:.52},{opacity:0,transform:'scaleY(.06)'}],{duration:1150,fill:'forwards'})
 pair.lastChild.animate([{opacity:0},{opacity:0,offset:.75},{opacity:1}],{duration:1550})
 const dance=name==='danceTogether',high=name==='highFive'
 pair.querySelectorAll('.friend74').forEach((g,i)=>{
 const sign=i?-1:1
 const move=dance?'translateY(-8px) rotate('+sign*13+'deg)':high?'translate('+sign*15+'px,-5px)':'rotate('+sign*8+'deg)'
 animate(g,[{transform:'none'},{transform:move}],{duration:dance?450:920,delay:i&&!high?320:0})
 animate(g.querySelector('.hand76'),[{transform:'none'},{transform:'rotate('+sign*(high?-22:30)+'deg)'}],{duration:920})
 })
 const frames={
 passBall:['translate(-17px,0)','translate(0,-21px)','translate(17px,0)'],
 relay:['translate(-9px,0)','translate(23px,-5px)'],
 shareHeart:['translate(9px,18px)','translate(9px,-7px)'],
 stargaze:['translate(-13px,0)','translate(29px,-6px)']
 }
 if(art[name])animate(pair.lastChild,frames[name].map(transform=>({transform})),{duration:1500})
 }

 const extraProps='.cup71,.book72,.lens72,.bubble71,.bed72,.zzz71,.pop71'
 function soften(){
 if(!active||reduce.matches)return
 const old=document.createElementNS(svg.namespaceURI,'g')
 for(const node of [...layer.children,...svg.querySelectorAll(extraProps)]){
 const style=getComputedStyle(node)
 if(style.display==='none'||!node.childElementCount)continue
 const copy=node.cloneNode(true)
 copy.removeAttribute('class')
 copy.style.transform=style.transform
 copy.style.transformOrigin=style.transformOrigin
 old.append(copy)
 }
 if(!old.childElementCount)return
 svg.append(old)
 const fade=old.animate([{opacity:1},{opacity:0,transform:'translateY(3px)'}],{fill:"forwards",duration:170,easing:'ease-out'})
 fade.onfinish=()=>old.remove()
 }
 function act(name){
 if(name===active&&pet.dataset.cast===(duos.includes(name)?'both':lead?'bacilo':'coco'))return
 soften()
 active=name
 animations.forEach(a=>a.cancel());animations=[]
 cast(name)
 if(duos.includes(name)){pet.dataset.mood=name;pet.dataset.face='happy';layer.replaceChildren();return}
 const [pose,motionName,face,extra]=acts.get(name)
 pet.dataset.mood=name;pet.dataset.face=face
 layer.innerHTML='<g class="prop72">'+(props[name]||'')+'</g><g class="effect72">'+(effects[name]||'')+'</g>'
 if(name==='point')layer.querySelector('path').setAttribute('fill','#ca8adf')
 if(['sun','scan','goggles'].includes(name))layer.setAttribute('transform',lead?'translate(7 -1) scale(.8)':'translate(0 5)')
 else layer.removeAttribute('transform')
 finish(layer)
 if(!reduce.matches){
 for(const node of [layer,...svg.querySelectorAll(extraProps)]){
 if(node===layer||getComputedStyle(node).display!=='none')
 node.animate([{opacity:0},{opacity:1}],{duration:240,easing:'ease-in-out'})
 }
 }
 if(name==='rest'||name==='sleep')return
 const target=q=>pet.querySelector(q)
 const fast=['run','jog','skip','dance'].includes(name)
 const duration=fast?330:1050
 if(name!=='wave')animate(target('.bug71'),[{transform:'none'},{transform:moves[pose]}],{duration})
 if(props[name])animate(target('.prop72'),[{transform:'none'},{transform:motion[motionName]||moves.sway}],{duration:['brush','comb'].includes(name)?350:1300})
 if(effects[name]&&name!=='point')animate(target('.effect72'),[{transform:'none',opacity:1},{transform:motion[extra],opacity:extra==='spin'?1:.22}],{duration:900})
 if(name==='spin')animate(target('.body71'),[{transform:'rotateY(0)'},{transform:'rotateY(360deg)'}],{duration:1700})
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
 pet.style.transform='translate3d('+(p.x-s/2).toFixed(2)+'px,'+(p.y-s/2).toFixed(2)+'px,0) rotate('+angle+'deg)'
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
 // Recorrido limitado al encabezado. Las paradas se recalculan al cambiar el ancho.
 let stroll=null,station=0,nextWalk=0
 function stops(){
 const points=[home()]
 function add(el,fraction,base=false){
 if(!el)return
 const r=box(el)
 if(!r.width)return
 const size=innerWidth<600?34:40
 points.push({size,x:clamp(r.left+r.width*fraction,22,innerWidth-22),
 y:Math.max(size*.52,(base?r.bottom:r.top)-size*.36)})
 }
 add(header.querySelector('.bar strong>span:nth-child(2)'),.4)
 const buttons=[...header.querySelectorAll('nav button')].slice(0,5)
 for(const [i,b] of buttons.entries())add(b,innerWidth<850?(i<3?.08:.96):.5)
 const logo=header.querySelector('.bar>img')
 add(logo,.25);add(logo,.78)
 if(buttons.length)add(buttons.at(-1),.99,true)
 return points
 }
 function roam(t,h,allowed){
 if(!allowed||reduce.matches){
 stroll=null;station=0;nextWalk=0;place(h);return false
 }
 if(!nextWalk)nextWalk=t+8500
 if(!stroll&&t<nextWalk&&station===0){place(h);return false}
 const points=stops()
 if(station>=points.length)station=0
 if(!stroll&&t>=nextWalk){
 const from=position||h
 station=(station+1)%points.length
 const to=points[station]
 stroll={from,start:t,duration:clamp(Math.hypot(to.x-from.x,to.y-from.y)*8,1150,5500)}
 }
 const dest=points[station]
 if(!stroll){place(dest);return false}
 const u=clamp((t-stroll.start)/stroll.duration,0,1)
 if(u>=1){
 stroll=null;nextWalk=t+10500+Math.random()*6500
 place(dest);return false
 }
 const p=between(stroll.from,dest,ease(u))
 p.y-=Math.min(3,Math.max(0,p.y-p.size*.49))*Math.abs(Math.sin(u*Math.PI*Math.round(stroll.duration/290)))
 place(p);queue();return true
 }
 // Parejas de intervalos de 24 s en orden aleatorio. Pausa fuera del banner.
 let balance=[1-lead],elapsed=0,lastTick=null,slots=0,duet=''
 function turn(t,eligible){
 if(!eligible){lastTick=null;return ''}
 if(lastTick!==null)elapsed+=Math.min(600,t-lastTick)
 lastTick=t
 if(stroll&&!duet&&elapsed>=24000&&slots%4===3)return ''
 if(elapsed>=(duet?6500:24000)){
 elapsed-=duet?6500:24000
 if(!duet&&++slots%4===0&&!reduce.matches){
 duet=duos[meeting++%duos.length];stroll=null
 }else{
 duet=''
 if(!balance.length){const first=Math.random()<.5?1:0;balance=[1-first,first]}
 lead=balance.pop()
 }
 }
 return duet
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
 const meetingNow=turn(t,!down&&!host&&!journey&&!asleep&&net.dataset.state==='live')
 if(down||host){stroll=null;station=0;nextWalk=0}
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
 accessory('')
 if(meetingNow&&!asleep&&net.dataset.state==='live'&&!reduce.matches){
 nextWalk=t+1800;place(position||h);act(meetingNow);return
 }
 const walking=roam(t,h,!asleep)
 if(walking){act(net.dataset.state==='saving'?'run':'walk');lastScene='walking';return}
 const period=hour<10?'morning':hour<17?'day':'evening'
 if(!night&&(t>=moodEnd||phase!==period||lastScene!=='banner')){
 lastAction=nextAction(period);moodEnd=nextWalk>t?nextWalk:t+14000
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
