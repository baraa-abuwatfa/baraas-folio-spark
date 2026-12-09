import {useContent} from './content-query';
import {bi,type Bilingual} from './portfolio-data';
export interface PageContent { fields:{key:string;value:Bilingual;published:boolean}[];assetId?:string;alt?:Bilingual;metaTitle:Bilingual;metaDescription:Bilingual }
export function usePageText(kind:'home'|'about'){
 const content=useContent();const page=content.pages?.[kind];
 return {page,copy:(key:string)=>page?.fields.find(f=>f.key===key&&f.published)?.value??bi('','')};
}
export const mediaUrl=(id:string)=>`/api/public/media/${id}`;
