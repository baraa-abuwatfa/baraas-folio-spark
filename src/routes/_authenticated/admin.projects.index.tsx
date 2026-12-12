import {createFileRoute} from '@tanstack/react-router';
import {CmsCollection,adminHead} from '@/components/cms-admin';
export const Route=createFileRoute('/_authenticated/admin/projects/')({head:()=>adminHead('Projects'),component:Page});
function Page(){return <CmsCollection kind="project"/>;}
