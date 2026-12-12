import {createFileRoute} from '@tanstack/react-router';
import {CmsCollection,adminHead} from '@/components/cms-admin';
export const Route=createFileRoute('/_authenticated/admin/services')({head:()=>adminHead('Services'),component:Page});
function Page(){return <CmsCollection kind="service"/>;}
