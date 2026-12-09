import {createFileRoute} from '@tanstack/react-router';
export const Route=createFileRoute('/api/public/media/$assetId')({server:{handlers:{GET:async({params})=>{
 if(!/^[0-9a-f-]{36}$/.test(params.assetId))return new Response('Not found',{status:404});
 const {publicClient}=await import('@/lib/public-client.server');const client=publicClient();
 const {data:item,error}=await client.from('media_assets').select('storage_path,mime_type').eq('id',params.assetId).maybeSingle();
 if(error||!item)return new Response('Not found',{status:404,headers:{'Cache-Control':'no-store'}});
 const result=await client.storage.from('portfolio-media').download(item.storage_path);if(result.error||!result.data)return new Response('Not found',{status:404});
 return new Response(result.data,{headers:{'Content-Type':item.mime_type,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Content-Disposition':item.mime_type==='application/pdf'?'inline; filename="Baraa_CV.pdf"':'inline'}});
}}}});
