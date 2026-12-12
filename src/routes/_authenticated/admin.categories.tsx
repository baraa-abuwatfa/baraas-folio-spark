import {createFileRoute} from '@tanstack/react-router';
import {CmsCollection,adminHead} from '@/components/cms-admin';
export const Route=createFileRoute('/_authenticated/admin/categories')({head:()=>adminHead('Categories'),component:Page});
function Page(){return <CmsCollection kind="category"/>;}
