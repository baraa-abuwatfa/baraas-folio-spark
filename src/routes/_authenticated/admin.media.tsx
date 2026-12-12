import {createFileRoute} from '@tanstack/react-router';
import {MediaLibrary,adminHead} from '@/components/cms-admin';
export const Route=createFileRoute('/_authenticated/admin/media')({head:()=>adminHead('Media and CV'),component:Page});
function Page(){return <MediaLibrary/>;}
