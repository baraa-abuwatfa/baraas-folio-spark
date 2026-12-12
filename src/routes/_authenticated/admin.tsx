import {createFileRoute} from '@tanstack/react-router';
import {AdminWorkspace,adminHead} from '@/components/cms-admin';
export const Route=createFileRoute('/_authenticated/admin')({head:()=>adminHead('Admin Dashboard'),component:AdminWorkspace});
