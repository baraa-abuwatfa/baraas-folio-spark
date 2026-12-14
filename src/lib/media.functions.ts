import {createServerFn} from '@tanstack/react-start';
import {requireSupabaseAuth} from '@/integrations/supabase/auth-middleware';
import {z} from 'zod';
import {detectFileType,MAX_UPLOAD_BYTES} from './cms-schema';
async function admin(client:any,id:string){const r=await client.rpc('has_role',{_user_id:id,_role:'admin'});if(r.error||!r.data)throw new Error('Administrator access required')}
export const listMedia=createServerFn({method:'GET'}).middleware([requireSupabaseAuth]).handler(async({context})=>{
 await admin(context.supabase,context.userId);
 const {data,error}=await context.supabase.from('media_assets').select('*, content_media(content_id, content_items(kind,slug))').order('created_at',{ascending:false}).limit(200);
 if(error)throw new Error('Files could not be loaded');
 return Promise.all((data??[]).map(async item=>{const result=await context.supabase.storage.from('portfolio-media').createSignedUrl(item.storage_path,120);return {...item,preview:result.data?.signedUrl.replace(process.env['SUPABASE_URL']??'',import.meta.env['VITE_SUPABASE_URL'])??''}}));
});
export const uploadMedia=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator((v:FormData)=>{if(!(v instanceof FormData))throw new Error('Choose a file');return v}).handler(async({data,context})=>{
 await admin(context.supabase,context.userId);
 const file=data.get('file');if(!(file instanceof File)||file.size===0||file.size>MAX_UPLOAD_BYTES)throw new Error('Choose an image or PDF up to 20 MB');
 const bytes=new Uint8Array(await file.arrayBuffer());const mime=detectFileType(bytes);
 if(!mime||mime!==file.type)throw new Error('File type is not supported');
 const ext:Record<string,string>={'image/png':'png','image/jpeg':'jpg','image/webp':'webp','image/gif':'gif','application/pdf':'pdf'};
 const path=`${crypto.randomUUID()}.${ext[mime]}`;
 const result=await context.supabase.storage.from('portfolio-media').upload(path,bytes,{contentType:mime,upsert:false});
 if(result.error)throw new Error('Upload failed. Please retry');
 const {data:record,error}=await context.supabase.from('media_assets').insert({storage_path:path,filename:file.name.slice(0,200),mime_type:mime,size_bytes:file.size}).select('*').single();
 if(error){await context.supabase.storage.from('portfolio-media').remove([path]);throw new Error('File could not be registered. Please retry')}
 return record;
});
export const updateMedia=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(v=>z.object({id:z.string().uuid(),updated_at:z.string(),alt:z.object({en:z.string().max(1000),ar:z.string().max(1000)})}).parse(v)).handler(async({data,context})=>{
 await admin(context.supabase,context.userId);const r=await context.supabase.from('media_assets').update({alt:data.alt}).eq('id',data.id).eq('updated_at',data.updated_at).select('id').maybeSingle();if(r.error||!r.data)throw new Error('File changed elsewhere or could not be saved');return {saved:true};
});
export const deleteMedia=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(v=>z.object({id:z.string().uuid()}).parse(v)).handler(async({data,context})=>{
 await admin(context.supabase,context.userId);
 const {data:item,error}=await context.supabase.from('media_assets').select('storage_path, content_media(content_id)').eq('id',data.id).single();
 if(error||!item)throw new Error('File not found');if(item.content_media.length)throw new Error('Replace this file in its content before deleting it');
 // First lock deletion through the foreign key; concurrent content attachment cannot target a removed asset.
 const removed=await context.supabase.from('media_assets').delete().eq('id',data.id).select('id');if(removed.error||!removed.data?.length)throw new Error('File is now in use');
 const storage=await context.supabase.storage.from('portfolio-media').remove([item.storage_path]);if(storage.error)throw new Error('File record removed but storage cleanup failed');return {deleted:true};
});
