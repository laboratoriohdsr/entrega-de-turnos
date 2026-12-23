import {app} from './firebase-config.js'
import {initializeFirestore,collection,doc,runTransaction,serverTimestamp,onSnapshot} from 'firebase/firestore'
const cacheKey='labturno.access.v2'
const info=document.querySelector('#info')
const setup=document.querySelector('#setup')
function startApp(){
 const script=document.createElement('script')
 script.src='main.js?v=interno2'
 script.onerror=()=>info.textContent='No se pudo cargar LabTurno. Recarga la página.'
 document.body.append(script)
}
function setupDevice(){
 info.textContent='Vincula este equipo para ver los registros compartidos.'
 setup.hidden=false
 document.querySelector('#file').onchange=async event=>{
 const file=event.target.files[0]
 if(!file)return
 const code=(await file.text()).match(/[a-f0-9]{64}/g)||[]
 for(const value of code){
 if(await valid(value)){setup.hidden=true;connect(value);return}
 }
 info.textContent='Selecciona LabTurno-interno.html o Acceso-LabTurno.html.'
 }
 document.querySelector('#local').onclick=()=>startApp()
}
async function valid(value){
 if(!value||!/^[a-f0-9]{64}$/.test(value))return false
 const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value))
 return Array.from(new Uint8Array(digest),x=>x.toString(16).padStart(2,'0')).join('')==='5caa491c6dfbbf6e3a9d9e7da3057fc0d0bb27eafde2c53eae5acaeb731e6688'
}
async function boot(){
 let room=bootKey
 try{room||=localStorage.getItem(cacheKey)}catch{}
 if(await valid(room))connect(room)
 else setupDevice()
}
function connect(room){
 try{localStorage.setItem(cacheKey,room)}catch{}
 info.textContent='Consultando los registros compartidos…'
 const store=initializeFirestore(app,{experimentalAutoDetectLongPolling:true})
const records=collection(store,'labturno',room,'registros')
const main=document.querySelector('main')
const bar=document.querySelector('#net')
function status(message,color='#236342'){bar.textContent=message;bar.style.color=color}
status('Conectando con el laboratorio…')
const timeout=setTimeout(()=>{if(!loaded)status('Esperando conexión con Firebase… Comprueba internet.','#a55a00')},10000)
 let loaded=false,busy=false,revision='',original={},pending=null
 async function update(snap){
 if(snap.metadata.hasPendingWrites)return
 if(snap.metadata.fromCache){status('Reconectando… No guardes hasta recuperar la conexión.','#a55a00');return}
 status('● Sincronizado · Laboratorio')
 if(busy){pending=snap;return}
 const result={days:{},turns:[],audit:[]},incoming={}
 for(const item of snap.docs){
 incoming[item.id]=item.data().content
 const part=JSON.parse(incoming[item.id])
 if(item.id==='config')Object.assign(result,part)
 else {Object.assign(result.days,part.days);result.turns.push(...part.turns)}
 }
 const version=JSON.stringify(incoming)
 if(loaded){
 if(version===revision)return
 if(window.applyRemote?.(result)){
 original=incoming;revision=version
 }else if(!document.querySelector('#changed')){
 const warning=document.createElement('button')
 warning.id='changed';warning.className='hint wide';warning.textContent='Otro equipo guardó cambios. Revisa tu borrador y pulsa para recargar.';warning.onclick=()=>location.reload()
 main.before(warning)
 }
 return
 }
 original=incoming
 loaded=true;revision=version
 window.initial=result.eq?JSON.stringify(result):null
 window.saveRemote=async(data,day)=>{
 if(busy)return
 if(day!==new Date(Date.now()-18000000).toISOString().slice(0,10))return location.reload()
 busy=true;status("Guardando…")
 document.body.inert=true
 const parts={config:{eq:data.eq,audit:data.audit}}
 function month(d){return parts[d.slice(0,7)]??={days:{},turns:[]}}
 for(const [d,rs] of Object.entries(data.days))month(d).days[d]=rs
 for(const t of data.turns)month(t.day).turns.push(t)
 try{
 await runTransaction(store,async tx=>{
 const head=await tx.get(doc(records,'config'))
 if(head.data()?.content!==original.config)throw Error('conflict')
 parts.config.version=Array.from(crypto.getRandomValues(new Uint32Array(4))).join('-')
 for(const [key,value] of Object.entries(parts)){
 const content=JSON.stringify(value)
 if(content!==original[key])tx.set(doc(records,key),{content,saved:serverTimestamp()})
 }
 })
 for(const [key,value] of Object.entries(parts))original[key]=JSON.stringify(value)
 revision=JSON.stringify(Object.fromEntries(Object.keys(original).sort().map(k=>[k,original[k]])))
 document.body.inert=false
 busy=false
 status('● Guardado y sincronizado');window.afterSave()
 if(pending){const next=pending;pending=null;if(next.docs.find(x=>x.id==='config')?.data().content!==original.config)await update(next)}
 return
 }catch(e){console.warn('save-error',e.code||e.name);alert(e.message==='conflict'?'Otro equipo guardó cambios. Este registro no se guardó. Revisa los datos actualizados.':'No se pudo confirmar el guardado. Verifica la conexión y los registros antes de repetir.')}
 location.reload()
 }

 startApp()
 }
 onSnapshot(records,{includeMetadataChanges:true},update,err=>{
 status('No se pudo conectar · '+err.code+' · Recarga la página.','#aa3131')
 setup.hidden=false
 })
}
boot().catch(()=>{info.textContent='No se pudo abrir la conexión. Vuelve a abrir el acceso privado.'})
