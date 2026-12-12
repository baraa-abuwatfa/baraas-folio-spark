import { createServerFn } from '@tanstack/react-start';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { saveSchema, deleteSchema, reorderSchema, validateContent, type CmsRow } from './cms-schema';
import type { Json } from '@/integrations/supabase/types';
async function checkAdmin(client:any,userId:string){const {data,error}=await client.rpc('has_role',{_user_id:userId,_role:'admin'});if(error||!data)throw new Error('Administrator access required')}
export const listCmsContent=createServerFn({method:'GET'}).middleware([requireSupabaseAuth]).handler(async({context})=>{
 await checkAdmin(context.supabase,context.userId);
 const {data,error}=await context.supabase.from('content_items').select('*').order('kind').order('sort_order').order('id').limit(500);
 if(error)throw new Error('Content could not be loaded');
 return (data??[]) as unknown as CmsRow[];
});
export const saveCmsContent=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(v=>saveSchema.parse(v)).handler(async({data,context})=>{
 await checkAdmin(context.supabase,context.userId);
 const clean=validateContent(data.kind,data.data);
 if(data.kind==='project' && ('id' in clean ? clean.id : '')!==data.slug)throw new Error('Project ID must match its URL');
 if(data.id && !data.updated_at)throw new Error('Reload this item before saving');
 const payload={kind:data.kind,slug:data.slug,data:clean as NonNullable<Json>,sort_order:data.sort_order,published:data.published,category_id:data.category_id};
 const result=data.id ? await context.supabase.from('content_items').update(payload).eq('id',data.id).eq('updated_at',data.updated_at??'').select('*').maybeSingle() : await context.supabase.from('content_items').insert(payload).select('*').single();
 if(result.error){if(result.error.code==='23505')throw new Error('This URL is already in use');if(result.error.message.includes('category'))throw new Error('Reassign projects or choose a published category');if(result.error.code==='23503')throw new Error('Referenced category or file is unavailable');throw new Error('Content could not be saved')}
 if(!result.data)throw new Error('This item changed elsewhere. Reload before saving');
 return result.data as unknown as CmsRow;
});
export const deleteCmsContent=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(v=>deleteSchema.parse(v)).handler(async({data,context})=>{
 await checkAdmin(context.supabase,context.userId);
 const {data:rows,error}=await context.supabase.from('content_items').delete().eq('id',data.id).eq('updated_at',data.updated_at).select('id');
 if(error)throw new Error('Cannot delete an item that is reserved or still in use');if(!rows?.length)throw new Error('This item changed elsewhere. Reload before deleting');return {deleted:true};
});
export const reorderCmsContent=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(v=>reorderSchema.parse(v)).handler(async({data,context})=>{
 await checkAdmin(context.supabase,context.userId);const {error}=await context.supabase.rpc('cms_reorder',{_kind:data.kind,_ids:data.ids,_versions:data.versions});if(error)throw new Error('Order could not be saved. Reload the list and retry');return {saved:true};
});
