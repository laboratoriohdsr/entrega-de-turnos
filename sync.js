import {app} from './firebase-config.js'
import {initializeFirestore,collection,doc,runTransaction,serverTimestamp,onSnapshot} from 'firebase/firestore'

const info=document.querySelector('#info')
let anchor,refreshing=false,lastAttempt=-Infinity
window.serverMillis=()=>anchor?anchor.epoch+performance.now()-anchor.tick:null
async function syncTime(){
 if(refreshing)return
 refreshing=true
 lastAttempt=performance.now()
 try{
 // readTime is the current server instant, independent of the last record change.
 const db='projects/'+app.options.projectId+'/databases/(default)/documents'
 const start=performance.now()
 const res=await fetch('https://firestore.googleapis.com/v1/'+db+':batchGet',{
 method:'POST',cache:'no-store',signal:AbortSignal.timeout(6000),
 headers:{'Content-Type':'application/json'},
 body:JSON.stringify({documents:[db+'/labturno/directo/registros/config'],mask:{fieldPaths:['saved']}})
 })
 if(!res.ok)throw Error()
 const epoch=Date.parse((await res.json())[0]?.readTime)
 if(!Number.isFinite(epoch))throw Error()
 anchor={epoch,tick:(start+performance.now())/2}
 }catch{
 try{
 const start=performance.now()
 const res=await fetch('mark.svg?time='+crypto.randomUUID(),{method:'HEAD',cache:'no-store',signal:AbortSignal.timeout(6500)})
 const end=performance.now(),dates=res.headers.get('date')?.match(/[^,]+?GMT/g)
 const epoch=Date.parse(dates?.at(-1)),age=Number(res.headers.get('age')||0)
 const corrected=epoch+500+1000*age
 if(res.ok&&Number.isFinite(corrected)&&(!anchor||corrected>=window.serverMillis()-1500))anchor={epoch:corrected,tick:(start+end)/2}
 }catch{}
 }finally{refreshing=false}
}
const firstClock=syncTime()
setInterval(()=>{if(!document.hidden)syncTime()},1800000)
// Use local time differences only to detect a suspended monotonic clock.
let lastWall=Date.now(),lastTick=performance.now()
function resumeClock(event){
 const wall=Date.now(),tick=performance.now()
 const suspended=Math.abs((wall-lastWall)-(tick-lastTick))>2500
 lastWall=wall;lastTick=tick
 if(!document.hidden&&(suspended||event?.type==='online'||event?.persisted||event&&tick-lastAttempt>60000))syncTime()
}
setInterval(resumeClock,5000)
document.addEventListener('visibilitychange',resumeClock)
for(const type of ['online','pageshow','focus'])window.addEventListener(type,resumeClock)

function startApp(){
 const script=document.createElement('script')
 script.src='main.js?v=lab81'
 script.onload=()=>window.retryRemote47?.()
 script.onerror=()=>info.textContent='No se pudo cargar LabTurno. Recarga la página.'
 document.body.append(script)
}
function parseRecord(key,content){
 const obj=JSON.parse(content,(key,v)=>{
 if(['__proto__','constructor','prototype'].includes(key))throw Error()
 return v
 })
 const equipment=e=>e&&typeof e.name==='string'&&['°C','%','°F','K','hPa','mmHg','ppm','mg/L','pH','lux','mL'].includes(e.unit)&&[e.min,e.max,e.factor].every(Number.isFinite)
 if(key==='config'){
 if(!Array.isArray(obj.eq)||obj.eq.length<5||!obj.eq.every(equipment)||!Array.isArray(obj.audit))throw Error()
 if(obj.people&&(!Array.isArray(obj.people)||!obj.people.every(p=>typeof p.name==='string'&&[0,1,2,3].includes(p.role))))throw Error()
 if(obj.modules){
 const {assets,sensors,shifts}=obj.modules
 if(!Array.isArray(assets)||!assets.every(a=>typeof a.name==='string'&&Array.isArray(a.jobs)&&a.jobs.every(j=>typeof j.name==='string'&&Number.isInteger(j.days)&&j.days>0&&Array.isArray(j.steps)))||!Array.isArray(sensors)||!sensors.every(equipment)||!Array.isArray(shifts)||shifts.length!==2)throw Error()
 }
 return {eq:obj.eq,audit:obj.audit,people:obj.people,passHash:obj.passHash,modules:obj.modules}
 }
 if(!obj.days||Array.isArray(obj.days)||typeof obj.days!=='object'||!Array.isArray(obj.turns))throw Error()
 for(const [d,rs] of Object.entries(obj.days)){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(d)||!d.startsWith(key)||!Array.isArray(rs)||rs.length>2)throw Error()
 for(const r of rs)if(r&&(!Array.isArray(r.items)||r.items.length<5||!r.items.every(v=>v===null||equipment(v)&&Number.isFinite(v.raw)&&Number.isFinite(v.value))||typeof r.time!=='string'))throw Error()
 }
 if(obj.missed!==undefined&&(!Array.isArray(obj.missed)||!obj.missed.every(m=>m&&typeof m.day==='string'&&m.day.startsWith(key)&&typeof m.who==='string'&&typeof m.time==='string')))throw Error()
 for(const [id,r] of Object.entries(obj.extra||{})){
 if(!/^\d{4}-\d{2}-\d{2}_(?:t[01]|m\d+_\d+)$/.test(id)||!id.startsWith(key)||typeof r.time!=='string'||typeof r.who!=='string')throw Error()
 if(id.includes('_t')&&(!Array.isArray(r.items)||!r.items.every(v=>v===null||equipment(v)&&Number.isFinite(v.raw)&&Number.isFinite(v.value))))throw Error()
 if(id.includes('_m')&&!Array.isArray(r.steps))throw Error()
 }
 for(const t of obj.turns){
 if(typeof t.day!=='string'||!t.day.startsWith(key)||!Array.isArray(t.stock)||!t.stock.every(Number.isSafeInteger)||!Array.isArray(t.checks)||!t.checks.every(c=>['Cumple','No cumple'].includes(c))||!Array.isArray(t.changes)||!Array.isArray(t.notes))throw Error()
 }
 return obj
}
// A month holds several independent records. Compare each against the version
// the editor saw, inside Firestore's retryable transaction.
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
function combine(base,local,latest){
 if(same(local,base))return latest
 if(same(latest,base)||same(latest,local))return local
 throw Error('conflict')
}
function mergeMonth(base,local,latest){
 const days={}
 for(const d of new Set([...Object.keys(base.days),...Object.keys(local.days),...Object.keys(latest.days)])){
 const slots=[0,1].map(i=>combine(base.days[d]?.[i]??null,local.days[d]?.[i]??null,latest.days[d]?.[i]??null))
 if(slots.some(Boolean))days[d]=slots[1]?slots:[slots[0]]
 }
 const turns=combine(base.turns,local.turns,latest.turns)
 const missed=combine(base.missed||[],local.missed||[],latest.missed||[])
 const merged=missed.length?{days,turns,missed}:{days,turns}
 for(const id of new Set([base,local,latest].flatMap(m=>Object.keys(m.extra||{})))){
 const row=combine(base.extra?.[id],local.extra?.[id],latest.extra?.[id])
 if(row)(merged.extra??={})[id]=row
 }
 return merged
}
function unpack(incoming){
 const result={extra:{},days:{},turns:[],missed:[],audit:[]}
 for(const key of Object.keys(incoming).sort()){
 const part=parseRecord(key,incoming[key])
 if(key==='config')Object.assign(result,part)
 else {Object.assign(result.extra,part.extra);Object.assign(result.days,part.days);result.turns.push(...part.turns);result.missed.push(...(part.missed||[]))}
 }
 return result
}
async function boot(){
 const room='directo'

 const store=initializeFirestore(app,{experimentalAutoDetectLongPolling:true})
const records=collection(store,'labturno',room,'registros')
// Shared handover draft. Generation changes atomically with a delivery.
const draftRef=doc(records,'config')
const cacheKey='labturno.unsentPending44'
function draftFrom(content){
 const value=content&&JSON.parse(content).pending44
 return value&&typeof value.text==='string'&&Number.isSafeInteger(value.rev)&&Number.isSafeInteger(value.gen)?value:{text:'',rev:0,gen:0}
}
let baseDraft,localText,conflict,request,timer,offline=false,cacheOK=true,firstEdit=0
function paintDraft(){
 paint70()
 window.drawPending44?.(localText,conflict,offline?(cacheOK?'Guardado en este equipo · Reintentando':'Sin sincronizar · No cierres la pestaña'):request||localText!==baseDraft.text?'Sincronizando pendientes…':localText?'Pendientes sincronizados':'',conflict||offline?'warning':request||localText!==baseDraft.text?'saving':localText?'saved':'')
}
function backupDraft(){
 try{
 if(localText===baseDraft.text&&!conflict)localStorage.removeItem(cacheKey)
 else localStorage.setItem(cacheKey,JSON.stringify({gen:baseDraft.gen,rev:baseDraft.rev,text:localText}))
 cacheOK=true
 }catch{cacheOK=false}
}
// Independent patches let two stations change different rows without
// invalidating the revision used for free-text conflict detection.
const fieldKey='labturno.fields49'
let fields={},edits={},seq=0,fieldGen,writing,fieldTimer
function displayFields(){
 window.drawFields49?.({...fields,...edits})
}
function cacheFields(){
 try{
 if(Object.keys(edits).length)localStorage.setItem(fieldKey,JSON.stringify({gen:fieldGen,seq,edits}))
 else localStorage.removeItem(fieldKey)
 }catch{}
}
function receiveFields(next){
 const first=fieldGen===undefined
 if(first||next.gen>fieldGen){
 fieldGen=next.gen;seq=0;fields={};edits={}
 if(first)try{
 const saved=JSON.parse(localStorage.getItem(fieldKey))
 if(saved?.gen===fieldGen&&saved.seq===(next.seq||0))edits=saved.edits||{}
 }catch{}
 if(Object.keys(edits).length)queueFields()
 else cacheFields()
 }
 if(next.gen!==fieldGen||(next.seq||0)<seq)return
 seq=next.seq||0;fields=next.fields||{}
 displayFields()
}
function queueFields(delay=100){
 clearTimeout(fieldTimer)
 fieldTimer=setTimeout(sendFields,delay)
}
function sendFields(){
 clearTimeout(fieldTimer)
 if(writing)return writing
 if(!Object.keys(edits).length)return
 const gen=fieldGen,patch={...edits}
 let retry=false
 writing=runTransaction(store,async tx=>{
 const raw=(await tx.get(draftRef)).data()?.content
 const shared=draftFrom(raw)
 if(shared.gen!==gen)return raw
 const config=raw?JSON.parse(raw):window.initialConfig
 if(!config)throw Error('not-ready')
 const pending44={...shared,seq:(shared.seq||0)+1,fields:{...shared.fields,...patch}}
 const content=JSON.stringify({...config,pending44})
 tx.set(draftRef,{content,saved:serverTimestamp()})
 return content
 }).then(content=>{
 if(fieldGen!==gen)return
 for(const key of Object.keys(patch))if(edits[key]===patch[key])delete edits[key]
 incomingDraft(content)
 cacheFields()
 }).catch(()=>{retry=true}).finally(()=>{
 failedFields=retry
 writing=null;paint70()
 if(Object.keys(edits).length)queueFields(retry?4000:50)
 })
 return writing
}
window.editField49=(key,value)=>{
 edits[key]=value;paint70()
 cacheFields();queueFields()
}
addEventListener('pagehide',sendFields)
addEventListener('online',sendFields)
document.addEventListener('visibilitychange',()=>{if(document.hidden)sendFields()})
function incomingDraft(content){
 const next=draftFrom(content)
 receiveFields(next)
 if(!baseDraft){
 baseDraft=next
 localText=next.text
 let copy
 try{copy=JSON.parse(localStorage.getItem(cacheKey))}catch{}
 if(copy&&copy.gen===next.gen&&typeof copy.text==='string'&&copy.text!==next.text){
 localText=copy.text
 if(copy.rev!==next.rev)conflict=next
 else scheduleDraft(100)
 }else if(copy)backupDraft()
 }else if(next.gen>baseDraft.gen){
 clearTimeout(timer)
 baseDraft=next;localText=next.text;conflict=null;offline=false
 backupDraft()
 window.resetPending44?.()
 }else if(next.gen===baseDraft.gen&&next.rev>baseDraft.rev){
 if(next.text===localText||localText===baseDraft.text&&!conflict){
 baseDraft=next;localText=next.text;conflict=null;offline=false
 }else if(next.id===request?.id){
 baseDraft=next
 }else conflict=next
 backupDraft()
 }
 paintDraft()
}
function scheduleDraft(delay=450){
 clearTimeout(timer)
 timer=setTimeout(pushDraft,delay)
}
async function pushDraft(){
 clearTimeout(timer)
 if(request)return request.promise
 if(!baseDraft||conflict||localText===baseDraft.text)return
 firstEdit=0
 const prev=baseDraft,next={gen:prev.gen,rev:prev.rev+1,text:localText,id:crypto.randomUUID()}
 const task=request={id:next.id}
 paintDraft()
 task.promise=runTransaction(store,async tx=>{
 const raw=(await tx.get(draftRef)).data()?.content
 const current=draftFrom(raw)
 if(current.gen!==prev.gen||current.rev!==prev.rev)return raw
 const config=raw?JSON.parse(raw):window.initialConfig
 if(!config)throw Error('not-ready')
 const content=JSON.stringify({...config,pending44:{...current,...next}})
 tx.set(draftRef,{content,saved:serverTimestamp()})
 return content
 }).then(content=>{
 offline=false
 if(baseDraft.gen===prev.gen)incomingDraft(content)
 }).catch(()=>{offline=true}).finally(()=>{
 request=null
 if(!conflict&&localText!==baseDraft.text)scheduleDraft(offline?5000:100)
 paintDraft()
 })
 return task.promise
}
window.editPending44=text=>{
 if(!baseDraft||localText===text)return
 localText=text
 firstEdit||=performance.now()
 backupDraft();scheduleDraft(Math.min(550,Math.max(0,1800-performance.now()+firstEdit)));paintDraft()
}
window.resolvePending44=useMine=>{
 if(!conflict)return
 baseDraft=conflict;conflict=null;offline=false
 if(!useMine)localText=baseDraft.text
 backupDraft();paintDraft();pushDraft()
}
window.restoreLegacy44=text=>{
 if(text&&!baseDraft.rev&&!baseDraft.gen&&!localText)window.editPending44(text)
}
window.refreshPending44=()=>{paintDraft();displayFields()}
window.readyPending44=async text=>{
 if(!baseDraft||conflict||text!==localText)return false
 const gen=baseDraft.gen
 await Promise.all([pushDraft(),sendFields()])
 if(!writing&&Object.keys(edits).length)await sendFields()
 if(writing||Object.keys(edits).length)return false
 if(!offline&&!conflict&&localText!==baseDraft.text)await pushDraft()
 return !conflict&&baseDraft.gen===gen&&text===localText&&text===baseDraft.text&&!request
}
addEventListener('pagehide',()=>{pushDraft()})
addEventListener('online',()=>{pushDraft()})
document.addEventListener('visibilitychange',()=>{if(document.hidden)pushDraft()})
const main=document.querySelector('main')
const bar=document.querySelector('#net'),tip=document.querySelector('#tip70')
let signal='wait',message70='',failedFields=false
function paint70(){
 let state=signal,text=message70
 if(signal!=='error'){
 if(!navigator.onLine){state='off';text='Sin conexión. Espera a que vuelva antes de guardar.'}
 else if(conflict||offline||failedFields){state='off';text=conflict?'Revisa el conflicto en los pendientes de la entrega.':'Hay cambios sin sincronizar. Mantén la aplicación abierta.'}
 else if(signal==='live'&&(request||writing||Object.keys(edits).length||baseDraft&&localText!==baseDraft.text)){state='saving';text='Sincronizando cambios…'}
 }
 bar.dataset.state=state
 bar.setAttribute('aria-label',text)
 if(tip.textContent!==text)tip.textContent=text
}
function status(message,color='#236342',state='live'){
 signal=color==='#aa3131'?'error':color==='#a55a00'?'off':state
 message70=message
 if(info.isConnected&&signal!=='live')info.textContent=message
 paint70()
}
addEventListener('offline',()=>status('Sin conexión. Espera a que vuelva antes de guardar.','#a55a00'))
addEventListener('online',()=>{if(signal==='off'){status('Reconectando con el laboratorio…','#236342','wait');unsubscribe();unsubscribe=listen()}})
new IntersectionObserver(([entry])=>bar.classList.toggle('float70',entry.boundingClientRect.bottom<=0)).observe(bar.parentElement)
bar.onclick=()=>bar.classList.toggle('show70')
bar.onblur=()=>bar.classList.remove('show70')
status('Conectando con el laboratorio…','#236342','wait')
const timeout=setTimeout(()=>{if(!loaded)status('Esperando conexión con Firebase… Comprueba internet.','#a55a00')},10000)
 let loaded=false,busy=false,revision='',original={},pending=null
 let deferred=null
 window.retryRemote47=()=>{
 if(!deferred||busy)return
 const snap=deferred
 update(snap).catch(()=>{main.inert=true;status('No se pudo actualizar. Recarga la página.','#aa3131')})
 }
 document.addEventListener('close',window.retryRemote47,true)
 async function update(snap){
 if(snap.metadata.hasPendingWrites)return status('Sincronizando cambios…','#236342','saving')
 if(snap.metadata.fromCache){status('Reconectando… No guardes hasta recuperar la conexión.','#a55a00');return}
 status('Sincronizado con el laboratorio')
 if(busy){pending=snap;return}
 deferred=null
 const incoming=Object.fromEntries(snap.docs.map(item=>[item.id,item.data().content]))
 if(loaded&&original.config&&incoming.config&&Object.keys(original).length===Object.keys(incoming).length&&Object.keys(incoming).every(k=>k==='config'||incoming[k]===original[k])){
 const previous=JSON.parse(original.config),next=JSON.parse(incoming.config)
 delete previous.pending44;delete next.pending44
 if(same(previous,next)){
 incomingDraft(incoming.config)
 original=incoming;revision=JSON.stringify(incoming)
 return
 }
 }
 const result=unpack(incoming)
 incomingDraft(incoming.config)
 const version=JSON.stringify(incoming)
 if(loaded){
 if(version===revision)return
 if(window.applyRemote?.(result)){
 original=incoming;revision=version
 }else deferred=snap
 return
 }
 original=incoming
 loaded=true;revision=version
 window.initial=result.eq?JSON.stringify(result):null
 window.saveRemote=async(data,day)=>{
 if(busy)return
 if(day!==new Date(window.serverMillis()-18000000).toISOString().slice(0,10))return location.reload()
 busy=true;status('Guardando…','#236342','saving')
 document.body.inert=true
 const delivery=window.isDelivery44?.()?{...baseDraft,seq}:null
 const parts={config:{eq:data.eq,audit:data.audit,people:data.people,passHash:data.passHash,modules:data.modules}}
 function month(d){return parts[d.slice(0,7)]??={days:{},turns:[]}}
 for(const [d,rs] of Object.entries(data.days))month(d).days[d]=rs
 for(const [id,r] of Object.entries(data.extra))(month(id).extra??={})[id]=r
 for(const m of data.missed)(month(m.day).missed??=[]).push(m)
 for(const t of data.turns)month(t.day).turns.push(t)
 for(const key of Object.keys(original))if(key!=='config')month(key)
 try{
 const committed=await runTransaction(store,async tx=>{
 const head=(await tx.get(doc(records,'config'))).data()?.content
 const config=head?parseRecord('config',head):null
 const stale=head!==original.config
 if(stale){
 const base=original.config?parseRecord('config',original.config):window.initialConfig
 // Administrative changes can affect every historical record.
 const normalize=c=>({...c,people:c.people??window.initialConfig.people,modules:window.normalize53?.(c.modules??window.initialConfig.modules)??c.modules??window.initialConfig.modules})
 if(!config||!same(normalize(config),normalize(base))||!same(normalize(parts.config),normalize(base)))throw Error('conflict')
 }
 const result={...original},writes={}
 // A concurrent visit may have been recorded while the absence was being confirmed.
 for(const d of Object.keys(data.modules.noVisit65||{})){
 if(config?.modules?.noVisit65?.[d])continue
 const key=d.slice(0,7)
 const current=(await tx.get(doc(records,key))).data()?.content
 if(current&&window.hasMicro65(d,parseRecord(key,current).extra||{}))throw Error('conflict')
 }
 const keys=Object.keys(parts).filter(k=>k!=='config'&&JSON.stringify(parts[k])!==original[k])
 const snapshots=await Promise.all(keys.map(k=>tx.get(doc(records,k))))
 for(const [i,key] of keys.entries()){
 const current=snapshots[i].data()?.content
 const empty={days:{},turns:[]}
 const base=original[key]?parseRecord(key,original[key]):empty
 const latest=current?parseRecord(key,current):empty
 const value=mergeMonth(base,parts[key],latest)
 writes[key]=JSON.stringify(value)
 }
 if(window.checkPendingDelivery?.(unpack({...result,...writes})))throw Error("conflict")
 let shared=draftFrom(head)
 if(delivery){
 if((shared.seq||0)!==delivery.seq||shared.gen!==delivery.gen||shared.rev!==delivery.rev||shared.text!==delivery.text)throw Error('conflict')
 shared={gen:shared.gen+1,rev:0,text:''}
 }
 writes.config=JSON.stringify({...parts.config,pending44:shared,version:Array.from(crypto.getRandomValues(new Uint32Array(4))).join('-')})
 for(const [key,content] of Object.entries(writes)){
 tx.set(doc(records,key),{content,saved:serverTimestamp()})
 result[key]=content
 }
 return result
 })
 if(deferred){pending=deferred;deferred=null}
 original=committed
 incomingDraft(committed.config)
 revision=JSON.stringify(Object.fromEntries(Object.keys(original).sort().map(k=>[k,original[k]])))
 window.applyRemote(unpack(original),true)
 document.body.inert=false
 busy=false
 status('Guardado y sincronizado');window.afterSave()
 // Reconnect after a race to discard snapshots queued before our commit.
 if(pending){pending=null;unsubscribe();unsubscribe=listen()}
 return
 }catch(e){console.warn('save-error',e.code||e.name);alert(e.message==='conflict'?'Se modificó el mismo registro o su configuración. Para evitar sobrescribir datos, revisa la versión actualizada antes de guardar de nuevo.':'No se pudo confirmar el guardado. Verifica la conexión y los registros antes de repetir.')}
 location.reload()
 }

 await firstClock
 while(!anchor){
 info.textContent='Esperando la hora del servidor. Comprueba tu conexión.'
 await new Promise(resolve=>setTimeout(resolve,4000))
 await syncTime()
 }
 startApp()
 }
 const listen=()=>onSnapshot(records,{includeMetadataChanges:true},snap=>update(snap).catch(()=>{main.inert=true;status('Hay un registro no válido. Se detuvo el guardado para proteger los datos.','#aa3131')}),err=>{
 status('No se pudo conectar · '+err.code+' · Recarga la página.','#aa3131')
 main.inert=true
 })
 let unsubscribe=listen()
}
boot().catch(()=>{info.textContent='No se pudo abrir la conexión. Recarga la página.'})
