import { z } from 'zod';
export const bilingualSchema = z.object({ en:z.string().trim().min(1).max(12000), ar:z.string().trim().min(1).max(12000) });
const optionalBi = z.object({ en:z.string().max(12000), ar:z.string().max(12000) });
const url = z.string().refine(v => !v || /^https:\/\//i.test(v) && (()=>{try{return Boolean(new URL(v).hostname)}catch{return false}})(), 'Use an HTTPS URL');
const asset = z.string().uuid().optional();
export const linkSchema = z.object({ id:z.string().min(1), type:z.enum(['email','github','linkedin','other']), label:bilingualSchema, value:z.string().min(1).max(2048), published:z.boolean() }).superRefine((v,c)=>{ if(v.type==='email' ? !z.string().email().safeParse(v.value).success : !url.safeParse(v.value).success) c.addIssue({code:'custom',path:['value'],message:'Invalid email or HTTPS URL'}) });
export const cmsSchemas = {
 project:z.object({ id:z.string().min(1),title:bilingualSchema,shortTitle:bilingualSchema,description:bilingualSchema,category:z.number().int().min(0),cover:z.enum(['kaya','lawyer','audit','workflow','creative']),technologies:z.array(bilingualSchema).max(60),status:bilingualSchema,doc:url.optional(),github:url.optional(),demo:url.optional(),assetId:asset,alt:optionalBi.optional(),gallery:z.array(z.object({assetId:z.string().uuid(),alt:optionalBi.optional()})).max(30).optional(),sections:z.array(z.object({title:bilingualSchema,body:bilingualSchema,published:z.boolean().optional()})).max(60) }),
 service:z.object({name:bilingualSchema,description:bilingualSchema}),
 category:bilingualSchema,
 skill_group:z.object({title:bilingualSchema,description:bilingualSchema,categories:z.array(bilingualSchema).max(60),skills:z.array(bilingualSchema).max(100),note:optionalBi.optional()}),
 experience:z.object({title:bilingualSchema,org:bilingualSchema,period:z.union([z.string().min(1),bilingualSchema]),kind:z.enum(['work','training']),points:z.array(bilingualSchema).max(60)}),
 identity:z.object({email:z.string(),github:z.string(),linkedin:z.string(),links:z.array(linkSchema).max(30).optional(),cvAssetId:asset}),
 home:z.object({fields:z.array(z.object({key:z.string().min(1),value:bilingualSchema,published:z.boolean()})).max(100),assetId:asset,alt:optionalBi.optional(),metaTitle:bilingualSchema,metaDescription:bilingualSchema}),
 about:z.object({fields:z.array(z.object({key:z.string().min(1),value:bilingualSchema,published:z.boolean()})).max(100),metaTitle:bilingualSchema,metaDescription:bilingualSchema}),
 featured_skill:z.object({title:bilingualSchema,description:bilingualSchema}),
} as const;
export type CmsKind=keyof typeof cmsSchemas;
export const cmsKinds=Object.keys(cmsSchemas) as CmsKind[];
export type CmsValue=string|number|boolean|null|CmsData|CmsValue[];
export type CmsData={[key:string]:CmsValue};
const cmsValueSchema:z.ZodType<CmsValue>=z.lazy(()=>z.union([z.string(),z.number(),z.boolean(),z.null(),z.array(cmsValueSchema),z.record(cmsValueSchema)]));
export interface CmsRow {id:string;kind:string;slug:string;sort_order:number;published:boolean;data:CmsData;updated_at:string;category_id:string|null}
export function validateContent(kind:string,data:unknown){const schema=cmsSchemas[kind as CmsKind];if(!schema)throw new Error('Unsupported content section');return schema.parse(data)}
export const saveSchema=z.object({id:z.string().uuid().optional(),kind:z.enum(['project','service','category','skill_group','experience','identity','home','about','featured_skill']),slug:z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(120),published:z.boolean(),sort_order:z.number().int().min(0),category_id:z.string().uuid().nullable(),updated_at:z.string().optional(),data:z.record(cmsValueSchema)});
export const deleteSchema=z.object({id:z.string().uuid(),updated_at:z.string()});
export const reorderSchema=z.object({kind:z.string(),ids:z.array(z.string().uuid()).max(500),versions:z.record(z.string())});
export const MAX_UPLOAD_BYTES=20*1024*1024;
export function detectFileType(bytes:Uint8Array):string|null {
 if(bytes[0]===137 && bytes[1]===80 && bytes[2]===78 && bytes[3]===71 && bytes[4]===13 && bytes[5]===10 && bytes[6]===26 && bytes[7]===10)return 'image/png';
 if(bytes[0]===255 && bytes[1]===216 && bytes[2]===255)return 'image/jpeg';
 const prefix=new TextDecoder().decode(bytes.slice(0,12));
 if(prefix.startsWith('GIF87a') || prefix.startsWith('GIF89a'))return 'image/gif';
 if(prefix.startsWith('RIFF') && prefix.slice(8,12)==='WEBP')return 'image/webp';
 if(prefix.startsWith('%PDF-'))return 'application/pdf';
 return null;
}
export const blankBi=()=>({en:'',ar:''});
export function blankContent(kind:CmsKind):CmsData {
 const b=blankBi;
 switch(kind){case 'project':return {id:'',title:b(),shortTitle:b(),description:b(),category:1,cover:'creative',technologies:[],status:b(),doc:'',github:'',demo:'',sections:[],alt:b(),gallery:[]};case 'service':return {name:b(),description:b()};case 'category':return b();case 'skill_group':return {title:b(),description:b(),categories:[],skills:[],note:b()};case 'experience':return {title:b(),org:b(),period:b(),kind:'work',points:[]};case 'identity':return {email:'',github:'',linkedin:'',links:[]};case 'featured_skill':return {title:b(),description:b()};default:return {fields:[],metaTitle:b(),metaDescription:b()};}
}
