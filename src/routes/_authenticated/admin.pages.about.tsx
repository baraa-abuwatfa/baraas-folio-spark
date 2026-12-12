import {createFileRoute} from '@tanstack/react-router';
import {CmsCollection,adminHead} from '@/components/cms-admin';
export const Route=createFileRoute('/_authenticated/admin/pages/about')({head:()=>adminHead('About Content'),component:Page});
function Page(){return <CmsCollection kind="about"/>;}
