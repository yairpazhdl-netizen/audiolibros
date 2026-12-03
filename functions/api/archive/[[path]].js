// Intermediario hacia archive.org (solo búsqueda y metadatos) para evitar bloqueos de CORS.
export async function onRequest({request,params}){
  const path=Array.isArray(params.path)?params.path.join('/'):(params.path||'');
  if(!/^(advancedsearch\.php|metadata\/[\w.\-]+)$/.test(path))return new Response('No permitido',{status:403});
  const search=new URL(request.url).search;
  const r=await fetch('https://archive.org/'+path+search,{headers:{'User-Agent':'audiolibros-app'},cf:{cacheTtl:3600,cacheEverything:true}});
  return new Response(r.body,{status:r.status,headers:{'Content-Type':r.headers.get('Content-Type')||'application/json','Cache-Control':'public, max-age=3600'}});
}
