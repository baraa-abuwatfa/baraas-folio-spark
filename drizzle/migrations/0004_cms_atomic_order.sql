CREATE FUNCTION public.cms_reorder(_kind text, _ids uuid[], _versions jsonb) RETURNS void LANGUAGE plpgsql SECURITY INVOKER SET search_path=public AS $$
DECLARE r record; n integer;
BEGIN
 IF NOT public.has_role((SELECT auth.uid()),'admin') THEN RAISE EXCEPTION 'Forbidden'; END IF;
 PERFORM id FROM public.content_items WHERE kind=_kind ORDER BY id FOR UPDATE;
 SELECT count(*) INTO n FROM public.content_items WHERE kind=_kind;
 IF n <> cardinality(_ids) OR n <> (SELECT count(DISTINCT x) FROM unnest(_ids) x) THEN RAISE EXCEPTION 'Reload content list'; END IF;
 FOR r IN SELECT id,updated_at FROM public.content_items WHERE kind=_kind LOOP
  IF NOT r.id=ANY(_ids) OR (_versions->>r.id::text)::timestamptz IS DISTINCT FROM r.updated_at THEN RAISE EXCEPTION 'Content changed elsewhere'; END IF;
 END LOOP;
 UPDATE public.content_items c SET sort_order=o.position-1 FROM unnest(_ids) WITH ORDINALITY o(id,position) WHERE c.id=o.id AND c.kind=_kind;
END $$;
REVOKE EXECUTE ON FUNCTION public.cms_reorder(text,uuid[],jsonb) FROM public,anon;
GRANT EXECUTE ON FUNCTION public.cms_reorder(text,uuid[],jsonb) TO authenticated,service_role;