ALTER TABLE public.content_items ADD COLUMN category_id uuid REFERENCES public.content_items(id);
CREATE INDEX content_items_category_id_idx ON public.content_items(category_id);
CREATE INDEX content_items_kind_order_idx ON public.content_items(kind, sort_order, id);
UPDATE public.content_items p SET category_id = c.id FROM public.content_items c WHERE p.kind = 'project' AND c.kind = 'category' AND c.slug = p.data->>'category';
CREATE TABLE public.media_assets (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 storage_path text NOT NULL UNIQUE,
 filename text NOT NULL,
 mime_type text NOT NULL,
 size_bytes integer NOT NULL,
 alt jsonb NOT NULL DEFAULT '{"en":"","ar":""}'::jsonb,
 created_at timestamptz NOT NULL DEFAULT now(),
 updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.media_assets TO authenticated;
GRANT SELECT ON public.media_assets TO anon;
GRANT ALL ON public.media_assets TO service_role;
ALTER TABLE public.media_assets ENABLE ROW LEVEL SECURITY;
CREATE TABLE public.content_media (
 content_id uuid NOT NULL REFERENCES public.content_items(id) ON DELETE CASCADE,
 asset_id uuid NOT NULL REFERENCES public.media_assets(id),
 visible boolean NOT NULL DEFAULT true,
 PRIMARY KEY(content_id,asset_id)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.content_media TO authenticated;
GRANT SELECT ON public.content_media TO anon;
GRANT ALL ON public.content_media TO service_role;
ALTER TABLE public.content_media ENABLE ROW LEVEL SECURITY;
CREATE INDEX content_media_asset_id_idx ON public.content_media(asset_id);
CREATE POLICY "Visitors read published file references" ON public.content_media FOR SELECT TO anon USING (visible AND EXISTS(SELECT 1 FROM public.content_items c WHERE c.id=content_id AND c.published));
CREATE POLICY "Signed in read file references" ON public.content_media FOR SELECT TO authenticated USING ((SELECT public.has_role((SELECT auth.uid()),'admin')) OR (visible AND EXISTS(SELECT 1 FROM public.content_items c WHERE c.id=content_id AND c.published)));
CREATE POLICY "Admins insert file references" ON public.content_media FOR INSERT TO authenticated WITH CHECK ((SELECT public.has_role((SELECT auth.uid()),'admin')));
CREATE POLICY "Admins update file references" ON public.content_media FOR UPDATE TO authenticated USING ((SELECT public.has_role((SELECT auth.uid()),'admin'))) WITH CHECK ((SELECT public.has_role((SELECT auth.uid()),'admin')));
CREATE POLICY "Admins delete file references" ON public.content_media FOR DELETE TO authenticated USING ((SELECT public.has_role((SELECT auth.uid()),'admin')));
CREATE POLICY "Visitors read published media" ON public.media_assets FOR SELECT TO anon USING (EXISTS(SELECT 1 FROM public.content_media r WHERE r.asset_id=id));
CREATE POLICY "Signed in read media" ON public.media_assets FOR SELECT TO authenticated USING ((SELECT public.has_role((SELECT auth.uid()),'admin')) OR EXISTS(SELECT 1 FROM public.content_media r WHERE r.asset_id=id));
CREATE POLICY "Admins insert media" ON public.media_assets FOR INSERT TO authenticated WITH CHECK ((SELECT public.has_role((SELECT auth.uid()),'admin')));
CREATE POLICY "Admins update media" ON public.media_assets FOR UPDATE TO authenticated USING ((SELECT public.has_role((SELECT auth.uid()),'admin'))) WITH CHECK ((SELECT public.has_role((SELECT auth.uid()),'admin')));
CREATE POLICY "Admins delete media" ON public.media_assets FOR DELETE TO authenticated USING ((SELECT public.has_role((SELECT auth.uid()),'admin')));
CREATE POLICY "Admin portfolio upload read" ON storage.objects FOR SELECT TO authenticated USING (bucket_id='portfolio-media' AND (SELECT public.has_role((SELECT auth.uid()),'admin')));
CREATE POLICY "Visitor portfolio published downloads" ON storage.objects FOR SELECT TO anon USING (bucket_id='portfolio-media' AND EXISTS(SELECT 1 FROM public.media_assets m WHERE m.storage_path=name));
CREATE POLICY "Admin portfolio upload insert" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id='portfolio-media' AND (SELECT public.has_role((SELECT auth.uid()),'admin')));
CREATE POLICY "Admin portfolio upload delete" ON storage.objects FOR DELETE TO authenticated USING (bucket_id='portfolio-media' AND (SELECT public.has_role((SELECT auth.uid()),'admin')));
CREATE FUNCTION public.cms_asset_refs(payload jsonb) RETURNS TABLE(asset_id uuid, visible boolean) LANGUAGE sql IMMUTABLE SET search_path=public AS $$
 WITH RECURSIVE walk(node,shown) AS (
 SELECT payload, true
 UNION ALL
 SELECT child.value, walk.shown AND coalesce(walk.node->>'published','true') <> 'false'
 FROM walk CROSS JOIN LATERAL (
 SELECT value FROM jsonb_each(CASE WHEN jsonb_typeof(walk.node)='object' THEN walk.node ELSE '{}'::jsonb END)
 UNION ALL SELECT value FROM jsonb_array_elements(CASE WHEN jsonb_typeof(walk.node)='array' THEN walk.node ELSE '[]'::jsonb END)
 ) child
 ) SELECT (v.value)::uuid, bool_or(w.shown AND coalesce(w.node->>'published','true') <> 'false')
 FROM walk w CROSS JOIN LATERAL (VALUES(w.node->>'assetId'),(w.node->>'cvAssetId')) v(value)
 WHERE v.value ~ '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$' GROUP BY v.value;
$$;
CREATE FUNCTION public.cms_sync_media() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$ BEGIN
 DELETE FROM public.content_media WHERE content_id=NEW.id;
 INSERT INTO public.content_media(content_id,asset_id,visible) SELECT NEW.id,asset_id,visible FROM public.cms_asset_refs(NEW.data);
 RETURN NEW;
END $$;
CREATE TRIGGER cms_sync_media AFTER INSERT OR UPDATE OF data ON public.content_items FOR EACH ROW EXECUTE FUNCTION public.cms_sync_media();
CREATE FUNCTION public.cms_validate_category() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$ BEGIN
 IF TG_OP='DELETE' THEN
  IF OLD.kind='category' AND (OLD.slug='0' OR EXISTS(SELECT 1 FROM public.content_items WHERE category_id=OLD.id)) THEN RAISE EXCEPTION 'Category is reserved or still assigned to projects'; END IF;
  RETURN OLD;
 END IF;
 IF TG_OP='UPDATE' THEN
  IF OLD.kind <> NEW.kind OR OLD.slug <> NEW.slug THEN RAISE EXCEPTION 'Existing content kind and URL are immutable'; END IF;
  IF NEW.kind='category' AND NOT NEW.published AND (NEW.slug='0' OR EXISTS(SELECT 1 FROM public.content_items WHERE category_id=NEW.id)) THEN RAISE EXCEPTION 'Reassign projects before hiding this category'; END IF;
 END IF;
 IF NEW.kind='project' AND NEW.published AND (NEW.category_id IS NULL OR NOT EXISTS(SELECT 1 FROM public.content_items c WHERE c.id=NEW.category_id AND c.kind='category' AND c.slug<>'0' AND c.published)) THEN RAISE EXCEPTION 'Choose a published project category'; END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER cms_validate_category BEFORE INSERT OR UPDATE OR DELETE ON public.content_items FOR EACH ROW EXECUTE FUNCTION public.cms_validate_category();
CREATE TRIGGER media_updated_at BEFORE UPDATE ON public.media_assets FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
REVOKE ALL ON FUNCTION public.cms_sync_media() FROM public,anon;
REVOKE ALL ON FUNCTION public.cms_validate_category() FROM public,anon;
REVOKE ALL ON FUNCTION public.cms_asset_refs(jsonb) FROM public,anon;
GRANT EXECUTE ON FUNCTION public.cms_asset_refs(jsonb) TO authenticated,service_role;