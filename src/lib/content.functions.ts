import {createServerFn} from '@tanstack/react-start';
import type {PortfolioContent,Project,Identity} from './portfolio-data';
export const getPublicContent=createServerFn({method:'GET'}).handler(async():Promise<PortfolioContent>=>{
 const {publicClient}=await import('./public-client.server');const client=publicClient();
 const {data,error}=await client.from('content_items').select('id,kind,slug,data,category_id').eq('published',true).order('sort_order').order('id').limit(500);
 if(error)throw new Error('Portfolio content could not be loaded.');
 const rows=data??[];const of=<T,>(kind:string)=>rows.filter(r=>r.kind===kind).map(r=>r.data as unknown as T);
 const cats=rows.filter(r=>r.kind==='category');const orderedCats=[...cats.filter(c=>c.slug==='0'),...cats.filter(c=>c.slug!=='0')];
 const identity=of<Identity>('identity')[0]??{email:'',github:'',linkedin:'',links:[]};
 if(identity.links){identity.links=identity.links.filter(l=>l.published);identity.email=identity.links.find(l=>l.type==='email')?.value??'';identity.github=identity.links.find(l=>l.type==='github')?.value??'';identity.linkedin=identity.links.find(l=>l.type==='linkedin')?.value??'';}
 const home=of<NonNullable<PortfolioContent['pages']>['home']>('home')[0];
 const about=of<NonNullable<PortfolioContent['pages']>['about']>('about')[0];
 if(home)home.fields=home.fields.filter(f=>f.published);if(about)about.fields=about.fields.filter(f=>f.published);
 const projects=rows.filter(r=>r.kind==='project').map(r=>({...r.data as unknown as Project,sections:(r.data as unknown as Project).sections.filter(s=>s.published!==false),category:orderedCats.findIndex(c=>c.id===r.category_id)}));
 return {identity,categories:orderedCats.map(r=>r.data as unknown as PortfolioContent['categories'][number]),projects,services:rows.filter(r=>r.kind==='service').map(r=>({...r.data as unknown as PortfolioContent['services'][number],id:r.id})),skillGroups:of('skill_group'),experience:of('experience'),pages:{...(home?{home}:{}),...(about?{about}:{})},featuredSkills:of('featured_skill')};
});
