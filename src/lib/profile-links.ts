import {bi,type Identity,type ProfileLink} from './portfolio-data';
export function visibleLinks(identity:Identity):ProfileLink[]{
 if(identity.links)return identity.links.filter(l=>l.published);
 return [{id:'github',type:'github' as const,label:bi('GitHub — Baraa-abuwatfa','GitHub — Baraa-abuwatfa'),value:identity.github,published:true},{id:'linkedin',type:'linkedin' as const,label:bi('LinkedIn — Baraa Abu Watfa','LinkedIn — Baraa Abu Watfa'),value:identity.linkedin,published:true},{id:'email',type:'email' as const,label:bi('Email','البريد الإلكتروني'),value:identity.email,published:true}].filter(l=>Boolean(l.value));
}
export function linkUrl(link:ProfileLink){return link.type==='email'?`mailto:${link.value}`:link.value}
