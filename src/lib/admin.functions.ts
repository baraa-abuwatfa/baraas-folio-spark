import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

/** Reports whether the signed-in user is the administrator, plus content counts for admins. */
export const getAdminStatus = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: isAdmin } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (!isAdmin) return { isAdmin: false as const, counts: {} as Record<string, number> };
    const kinds=['project','experience','skill_group','service','category','identity','home','about','featured_skill'];
    const counts:Record<string,number>={};
    await Promise.all(kinds.map(async kind=>{const result=await context.supabase.from('content_items').select('id',{count:'exact',head:true}).eq('kind',kind);if(result.error)throw new Error('Content totals unavailable');counts[kind]=result.count??0}));
    return { isAdmin: true as const, counts };
  });
