import cfg from './firebase-config.js';
const V='https://www.gstatic.com/firebasejs/10.14.1/';
if(!cfg.apiKey||cfg.apiKey.startsWith('PEGA')){
  console.info('Firebase sin configurar: la app guarda los datos solo en este dispositivo.');
}else start();
async function start(){
  window.fbOn=true;
  const [{initializeApp},A,F,S]=await Promise.all([import(V+'firebase-app.js'),import(V+'firebase-auth.js'),import(V+'firebase-firestore.js'),import(V+'firebase-storage.js')]);
  const app=initializeApp(cfg),auth=A.getAuth(app);
  const db=F.initializeFirestore(app,{localCache:F.persistentLocalCache()});
  const storage=S.getStorage(app);
  const $=i=>document.getElementById(i);
  let uid=null,t;
  const bk=()=>F.collection(db,'users',uid,'books'),pg=()=>F.doc(db,'users',uid,'meta','progress'),pr=()=>F.doc(db,'users',uid,'meta','profile');
  const clean=b=>b.ext
    ?{id:b.id,title:b.title,author:b.author||'',genre:b.genre||'',narrator:b.narrator||'',ext:true,dur:1,chapters:b.chapters||null}
    :{id:b.id,title:b.title,author:b.author||'',genre:b.genre||'',narrator:b.narrator||'',dur:b.dur||1,remote:b.remote};
  const pushBooks=()=>uid?Promise.all(books.filter(b=>b.ext||b.remote).map(b=>F.setDoc(F.doc(db,'users',uid,'books',b.id),clean(b)))).catch(e=>console.error('Guardar libros',e)):Promise.resolve();
  const pushProgress=()=>{if(!uid)return Promise.resolve();const durs={};books.forEach(b=>{if(b.remote)durs[b.id]=b.dur});
    return F.setDoc(pg(),{state:JSON.stringify(state),durs:JSON.stringify(durs)}).catch(e=>console.error('Guardar progreso',e))};
  const oSave=window.save,oExt=window.saveExt;
  window.save=function(){oSave();clearTimeout(t);t=setTimeout(pushProgress,2000)};
  window.saveExt=function(){oExt();pushBooks()};
  window.onUpload=async(f,b)=>{
    if(!uid)return;
    try{
      const r=S.ref(storage,`users/${uid}/audio/${b.id}-${f.name.replace(/[^\w.-]/g,'_')}`);
      await S.uploadBytes(r,f);b.remote=await S.getDownloadURL(r);await pushBooks();
      if(cur&&cur.id===b.id)$('sub').textContent=b.author+' · guardado en tu nube';
    }catch(e){console.error('Subida',e)}
  };
  async function attach(user){
    const changed=uid!==user.uid;uid=user.uid;
    if(changed){
      window.books=books.filter(b=>!(b.ext||b.remote||String(b.id)[0]==='u'));
      Object.keys(state).forEach(k=>delete state[k]);
      window.me=null;
    }
    const prov=(user.providerData&&user.providerData[0])||{};
    let p={};
    const mk=()=>({uid,anon:user.isAnonymous,name:p.name||user.displayName||prov.displayName||'',email:user.email||prov.email||'',photo:user.photoURL||prov.photoURL||''});
    window.me=mk();window.authErr=null;window.dbErr=null;render();
    try{
      const [snap,ps,pf]=await Promise.all([F.getDocs(bk()),F.getDoc(pg()),F.getDoc(pr())]);
      if(uid!==user.uid)return;
      snap.forEach(d=>{const x=d.data();if(!books.some(b=>b.id===x.id))books.push(x.remote?{...x,url:x.remote}:x)});
      if(ps.exists()){
        const r=ps.data(),rs=JSON.parse(r.state||'{}'),du=JSON.parse(r.durs||'{}');
        for(const id in rs){const l=state[id],n=rs[id];
          if(!l||(n.ci||0)>(l.ci||0)||((n.ci||0)===(l.ci||0)&&n.pos>l.pos))state[id]=n}
        books.forEach(b=>{if(b.remote&&du[b.id])b.dur=du[b.id]});
      }
      if(pf.exists())p=pf.data();
    }catch(e){console.error('Carga',e);window.dbErr=e.code||'error'}
    if(p.speed){window.speed=p.speed;$('speed').textContent=p.speed+'×'}
    window.me=mk();render();
  }
  const reattach=async()=>{await pushBooks();await pushProgress();await auth.currentUser.reload();await attach(auth.currentUser)};
  A.onAuthStateChanged(auth,u=>{if(u)attach(u);else A.signInAnonymously(auth).catch(e=>{console.error('Auth anónima',e);window.authErr=e.code||'error';if(window.tab==='pf')render()})});
  window.authApi={
    google:async()=>{
      const pv=new A.GoogleAuthProvider(),u=auth.currentUser;
      try{
        if(u&&u.isAnonymous){await A.linkWithPopup(u,pv);await reattach()}
        else await A.signInWithPopup(auth,pv);
      }catch(e){
        if(e.code==='auth/credential-already-in-use'){const c=A.GoogleAuthProvider.credentialFromError(e);if(!c)throw e;await A.signInWithCredential(auth,c)}
        else throw e;
      }
    },
    emailIn:async(e,p)=>{await A.signInWithEmailAndPassword(auth,e,p)},
    emailUp:async(e,p)=>{
      const u=auth.currentUser;
      if(u&&u.isAnonymous){await A.linkWithCredential(u,A.EmailAuthProvider.credential(e,p));await reattach()}
      else await A.createUserWithEmailAndPassword(auth,e,p);
    },
    out:async()=>{await A.signOut(auth)},
    saveProfile:async({name,speed})=>{
      await F.setDoc(pr(),{name,speed},{merge:true});
      if(auth.currentUser&&name)await A.updateProfile(auth.currentUser,{displayName:name});
      window.speed=speed;$('speed').textContent=speed+'×';$('au').playbackRate=speed;
      if(window.me){window.me.name=name}
      render();
    }
  };
}
