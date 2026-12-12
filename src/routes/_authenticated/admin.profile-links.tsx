import {createFileRoute} from '@tanstack/react-router';
import {CmsCollection,adminHead} from '@/components/cms-admin';
export const Route=createFileRoute('/_authenticated/admin/profile-links')({head:()=>adminHead('Profile Links'),component:Page});
function Page(){return <CmsCollection kind="identity"/>;}
