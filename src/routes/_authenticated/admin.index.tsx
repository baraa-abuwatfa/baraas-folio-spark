import {createFileRoute} from '@tanstack/react-router';
import {AdminOverview,adminHead} from '@/components/cms-admin';
export const Route=createFileRoute('/_authenticated/admin/')({head:()=>adminHead('Overview'),component:Page});
function Page(){return <AdminOverview/>;}
