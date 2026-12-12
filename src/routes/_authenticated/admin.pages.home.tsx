import {createFileRoute} from '@tanstack/react-router';
import {CmsCollection,adminHead} from '@/components/cms-admin';
export const Route=createFileRoute('/_authenticated/admin/pages/home')({head:()=>adminHead('Home Content'),component:Page});
function Page(){return <CmsCollection kind="home"/>;}
