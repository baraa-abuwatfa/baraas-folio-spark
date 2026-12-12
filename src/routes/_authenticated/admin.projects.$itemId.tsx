import {createFileRoute} from '@tanstack/react-router';
import {CmsCollection,adminHead} from '@/components/cms-admin';
export const Route=createFileRoute('/_authenticated/admin/projects/$itemId')({head:()=>adminHead('Edit Project'),component:Page});
function Page(){const {itemId}=Route.useParams();return <CmsCollection kind="project" initialId={itemId}/>;}
