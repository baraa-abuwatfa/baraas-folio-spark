UPDATE public.content_items SET data=data || jsonb_build_object('links',jsonb_build_array(
 jsonb_build_object('id','github','type','github','label',jsonb_build_object('en','GitHub — Baraa-abuwatfa','ar','GitHub — Baraa-abuwatfa'),'value',data->>'github','published',true),
 jsonb_build_object('id','linkedin','type','linkedin','label',jsonb_build_object('en','LinkedIn — Baraa Abu Watfa','ar','LinkedIn — Baraa Abu Watfa'),'value',data->>'linkedin','published',true),
 jsonb_build_object('id','email','type','email','label',jsonb_build_object('en','Email','ar','البريد الإلكتروني'),'value',data->>'email','published',true)
)) WHERE kind='identity' AND NOT data ? 'links';
INSERT INTO public.content_items(kind,slug,sort_order,data) VALUES
('featured_skill','test-case-design',0,'{"title":{"en":"Test Case Design","ar":"تصميم حالات الاختبار"},"description":{"en":"Designing clear, structured, and reusable test cases to validate application behavior and organize test execution.","ar":"تصميم حالات اختبار واضحة ومنظمة وقابلة لإعادة الاستخدام للتحقق من سلوك التطبيق وتنظيم تنفيذ الاختبارات."}}'::jsonb),
('featured_skill','bug-reporting',1,'{"title":{"en":"Bug Reporting","ar":"تقارير الأخطاء"},"description":{"en":"Documenting software issues with clear steps to reproduce, expected and actual results, supporting evidence when available, and issue status.","ar":"توثيق مشكلات البرمجيات بخطوات واضحة لإعادة إنتاجها والنتائج المتوقعة والفعلية والأدلة عند توفرها وحالة المشكلة."}}'::jsonb)
ON CONFLICT(kind,slug) DO NOTHING;
