import {createFileRoute} from '@tanstack/react-router';
import {CmsCollection,adminHead} from '@/components/cms-admin';
export const Route=createFileRoute('/_authenticated/admin/skills')({head:()=>adminHead('Skills'),component:Page});
function Page(){return <CmsCollection kind="skill_group"/>;}
