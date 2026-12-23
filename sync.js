import {app} from './firebase-config.js'
import {getAuth,GoogleAuthProvider,signInWithPopup,onAuthStateChanged,signOut,setPersistence,browserSessionPersistence} from 'firebase/auth'
import {getFirestore,collection,doc,runTransaction,serverTimestamp,onSnapshot} from 'firebase/firestore'
const main=document.querySelector('main')
const nav=document.querySelector('nav')
function screen(text,label,action){
 main.replaceChildren()
 const panel=document.createElement('article')
 panel.style.margin='40px auto'
 panel.style.maxWidth='480px'
 const title=document.createElement('h2')
 title.textContent=text
 panel.append(title)
 if(label){
 const b=document.createElement('button')
 b.className='primary'
 b.style.marginTop='20px'
 b.textContent=label
 b.onclick=action
 panel.append(b)
 }
 main.append(panel)
}
function load(src){return new Promise((resolve,reject)=>{
 const script=document.createElement('script')
 script.onload=resolve;script.onerror=reject;script.src=src;document.body.append(script)
})}
async function start(){
 screen('Conectando con Firebase…')
 const auth=getAuth(app),store=getFirestore(app)
 await setPersistence(auth,browserSessionPersistence)
 const logout=async()=>{await signOut(auth);location.replace(location.pathname)}
 onAuthStateChanged(auth,user=>{
 if(!user){
 if(window.saveRemote)return location.replace(location.pathname)
 screen('LabTurno · Laboratorio clínico','Ingresar con Google',async()=>{
 try{await signInWithPopup(auth,new GoogleAuthProvider())}catch{alert('No se pudo iniciar sesión. Revisa los permisos de ventanas emergentes.')}
 })
 return
 }
 screen('Consultando los registros del laboratorio…')
 const out=document.createElement('button')
 out.textContent='Salir';out.onclick=logout;nav.after(out)
 document.querySelector('main + button')?.remove()
 const records=collection(store,'labturno')
 let loaded=false,busy=false,revision='',original={},pending=null
 async function update(snap){
 if(snap.metadata.fromCache||snap.metadata.hasPendingWrites)return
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
 busy=true
 document.body.inert=true
 const parts={config:{eq:data.eq,audit:data.audit}}
 function month(d){return parts[d.slice(0,7)]??={days:{},turns:[]}}
 for(const [d,rs] of Object.entries(data.days))month(d).days[d]=rs
 for(const t of data.turns)month(t.day).turns.push(t)
 try{
 await runTransaction(store,async tx=>{
 const head=await tx.get(doc(records,'config'))
 if(head.data()?.content!==original.config)throw Error('conflict')
 parts.config.version=crypto.randomUUID()
 for(const [key,value] of Object.entries(parts)){
 const content=JSON.stringify(value)
 if(content!==original[key])tx.set(doc(records,key),{content,author:user.uid,saved:serverTimestamp()})
 }
 })
 for(const [key,value] of Object.entries(parts))original[key]=JSON.stringify(value)
 revision=JSON.stringify(Object.fromEntries(Object.keys(original).sort().map(k=>[k,original[k]])))
 document.body.inert=false
 busy=false
 window.afterSave()
 if(pending){const next=pending;pending=null;if(next.docs.find(x=>x.id==='config')?.data().content!==original.config)await update(next)}
 return
 }catch(e){alert(e.message==='conflict'?'Otro equipo guardó cambios. Este registro no se guardó. Revisa los datos actualizados.':'No se pudo confirmar el guardado. Verifica la conexión y los registros antes de repetir.')}
 location.reload()
 }
 await load('export.js');await load('main.js?v=sync1')
 }
 onSnapshot(records,{includeMetadataChanges:true},update,()=>{if(loaded)location.reload();else screen('Esta cuenta no tiene acceso a los registros.','Cambiar cuenta',logout)})
 })
}
if(location.hash==='#nube'||location.search==='?modo=compartido'){
 const back=document.createElement('button')
 back.className='link';back.textContent='Volver a registros locales';back.onclick=()=>location.replace(location.pathname)
 main.after(back)
 start().catch(()=>screen('No se pudo conectar con el proyecto del hospital.','Reintentar',()=>location.reload()))

}else{
 const enter=document.createElement('button')
 enter.textContent='Sincronizar';enter.className='soft link'
 enter.onclick=()=>{if(!window.dirtyLocal||confirm('Hay datos sin guardar. ¿Abrir los registros compartidos sin guardar este borrador?'))location.assign(location.pathname+'?modo=compartido#nube')}
 nav.after(enter)
 load('export.js').then(()=>load('main.js?v=sync1'))
}
