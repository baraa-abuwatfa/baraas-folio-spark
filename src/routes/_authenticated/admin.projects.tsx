import {createFileRoute,Outlet} from '@tanstack/react-router';
import {adminHead} from '@/components/cms-admin';
export const Route=createFileRoute('/_authenticated/admin/projects')({head:()=>adminHead('Projects'),component:Page});
function Page(){return <Outlet/>;}
