import {createFileRoute} from '@tanstack/react-router';
import {CmsCollection,adminHead} from '@/components/cms-admin';
export const Route=createFileRoute('/_authenticated/admin/projects/new')({head:()=>adminHead('New Project'),component:Page});
function Page(){return <CmsCollection kind="project" create/>;}
