# Phase 3 — Functional Bilingual Portfolio CMS

## Confirmation and approval boundary

**Yes: Phase 3 will include all ten requested capabilities.** The current `/admin` is only an access-and-counts foundation. This phase replaces that limited screen with a fully usable content management dashboard, including real saved changes, not demonstration controls.

This is a plan only. Development starts after your approval. No existing public content, design, routes, or database records are changed while preparing this plan.

Approving this plan authorizes the minimum public-page connections needed to display CMS-managed content and uploads. Those connections will preserve the current text, blue identity, typography, layouts, animations, navigation, project URLs, and bilingual behavior. No copy rewrite, redesign, new achievement, or invented project material is included.

## 1. Admin pages and functionality

All pages below are private, administrator-only pages. Every listed destination will be implemented—not a disabled menu item or a future placeholder.

| Page | Functionality |
| --- | --- |
| `/admin` | Central dashboard with navigation to every section below, published/draft totals, create-project shortcut, recent saved content, links to the public website, language switch, and sign out. |
| `/admin/projects` | Searchable project list; category and publication filters; create, read, edit, delete, publish/unpublish, and display-order controls; cover thumbnails and status. |
| `/admin/projects/new` | Create a project with separate English/Arabic titles, short titles, descriptions, technologies and status; category; stable URL slug; existing abstract cover or uploaded image; bilingual image descriptions; documentation link; optional GitHub and live-demo links. New projects start unpublished. |
| `/admin/projects/$itemId` | Edit the same fields, replace/remove the cover, manage existing case-study sections as bilingual title/body pairs, reorder sections, save, publish/unpublish, and delete with confirmation. Preview the saved item privately; open its public page only when published. Existing project URLs remain unchanged. |
| `/admin/services` | Full CRUD for service names and descriptions in both languages, ordering, publication controls, and preview. Changes feed the assistant’s service choices as well as any existing public service display. Stable service identifiers preserve inquiry selections. |
| `/admin/skills` | Full CRUD for skill groups, bilingual titles/descriptions/notes, individual skill tags and subgroup labels; add/edit/remove/reorder tags and groups; publication controls. Also edit the existing featured skill titles and descriptions without adding ratings. |
| `/admin/categories` | Full CRUD for bilingual project categories, order and publication controls, plus usage counts. A category assigned to projects cannot be deleted or unpublished until its projects are reassigned in a confirmed operation. “All Projects” remains a system filter, not an assignable category. |
| `/admin/experience` | Full CRUD for work/training entries; bilingual role, organization, displayed period and bullet points; entry type; ordering; publication controls. Existing CV-backed entries are preserved exactly. |
| `/admin/profile-links` | Full CRUD for contact and social links, bilingual display labels/names, link type, email or URL, order, and publication controls. Updates appear consistently in existing header/footer/contact/assistant link locations. Email addresses and URLs stay literal, not translated. This page does not change the authorized administrator account or fixed inquiry recipient. |
| `/admin/pages/home` | Edit existing Home content: name display parts, professional-title parts, eyebrow/greeting, headline, introduction, button labels and approved internal destinations, portrait captions/alt text, focus-band items, selected-project heading/intro, and existing section labels. Separate English and Arabic fields; image selection; section/item ordering only where the existing layout permits it; publication switches for optional content blocks. |
| `/admin/pages/about` | Edit existing About headings, introduction, paragraphs, principle labels and their approved icon choices, and button labels. Separate English/Arabic fields; paragraph/principle ordering and publication switches. Changes also update the same About content reused on Home. |
| `/admin/media` | Upload and browse images and PDF files; search, thumbnail/file preview, file details, bilingual image descriptions, usage references, select for project covers or applicable page images, replace, and delete unused files with confirmation. Select/replace the downloadable CV while retaining the existing CV until a replacement is saved. |

Existing case-study text editing is included inside the Project editor because it already belongs to each project record. A separate advanced Case Study module, new case-study layouts, and new gallery/video features are not required for this phase.

## 2. Consistent editing experience

- Desktop: persistent admin navigation and spacious content lists/forms. Mobile/tablet: collapsible navigation and stacked forms with usable touch targets and no horizontal scrolling.
- Reuse the current blue design tokens and existing buttons, inputs, dialogs, menus, and icons. Admin pages get their own workspace without changing the public navigation or duplicating the public assistant.
- Separate, clearly labeled **English** and **Arabic** editing fields; English fields are LTR and Arabic fields RTL regardless of the admin interface language. No automatic translation or silent language fallback that hides a missing translation.
- Both admin interface languages include labels, validation, loading states, confirmation messages, empty states, permission errors, and upload errors. Switching interface language preserves unsaved values.
- Explicit Save controls; visible saving state; success only after confirmed database/storage completion. Failed saves preserve entered values and offer retry.
- Unsaved-change warning on leaving an editor. Detect concurrent edits and ask the administrator to reload/review rather than silently overwrite newer content.
- Delete confirmations name the item and explain dependency effects. Publish/unpublish actions show clear results and the resulting visibility.
- Use accessible **Move up / Move down** controls as the requested equivalent to drag-and-drop; persist list order and provide equivalent controls for nested sections, skills, and paragraphs.
- Private preview reads saved published or unpublished content through administrator permissions. Unsaved values never appear on the public website.

## 3. Data and integration

### Preserve one content source

Keep the existing `content_items` table and its `id`, `kind`, `slug`, bilingual `data`, `sort_order`, `published`, and timestamps. Do not create disconnected copies of projects, services, skills, categories, or experience.

- Add Home/About content kinds to the same table, seeded from the **exact existing bilingual text** before connecting their public displays. Retain the pre-migration backup and make a pre-Phase-3 snapshot.
- Extend the existing identity content in place for editable link entries and display names; migrate existing URLs without altering them. No user-profile table is needed for public portfolio content.
- Keep existing project IDs/slugs and fields; add optional media, GitHub and live-demo references only where needed. Empty optional fields remain empty.
- Replace category array-position assumptions with stable category references, using a compatibility mapping that preserves all existing assignments and URLs. Reordering/hiding categories must never relabel a project accidentally.
- Stable identifiers for service choices keep the assistant and inquiry validation synchronized. Do not introduce generative AI or change inquiry delivery behavior.
- A small `media_assets` table is justified for the separate concept of files: storage path, original filename, MIME type, size, bilingual descriptive metadata, and timestamps. Content records reference assets rather than duplicate files.
- Publication applies to each top-level content item and editable optional page block. Nested content supports visibility controls where applicable. Missing/unpublished identity or page content must not crash the site or fall back to displaying hidden content; essential navigation remains functional and unpublished blocks are omitted.

### Reflect saved changes publicly

Continue using `getPublicContent` + `useContent()` and SSR. Public reads return only published, safe content; private editor reads include drafts. Successful saves refresh the administrator’s lists and public-content cache in that browser. Other visitors receive current content on their next page load or bounded refresh, with refresh-on-focus and a maximum 60-second active-page refresh interval; no deployment or code edit is required for content changes.

Keep dynamic project titles/descriptions and existing shareable URLs. Add unique private page metadata with `noindex` for the admin pages. Preserve the public SEO structure; Home/About metadata can read their managed fields while initially retaining the exact current values.

## 4. Security and uploads

- Reuse the existing confirmed-owner account, `user_roles`, and `has_role`. Do not infer administrator rights from editable portfolio email fields or browser storage.
- Admin routes remain under the authenticated layout. Every private read/write/upload management operation also validates administrator permissions server-side; a signed-in non-admin is denied.
- Reuse authenticated server functions and existing bearer/CSRF handling. Ordinary reads and writes run with the user’s permissions, not a privileged client.
- Maintain RLS and explicit grants. Visitors can read only published content; administrators can read drafts and manage content. Any new table receives grants, RLS, appropriate policies, and indexes in the same migration.
- Apply schema changes through the migration tool. Create/configure storage buckets through the Storage API, not SQL.
- Uploaded originals and draft assets remain private and administrator-readable. Public media access is granted only for assets attached to published content; unpublishing/removing references revokes new public access. Use a checked delivery path or publication-aware storage arrangement rather than making all uploads public. Previously downloaded/cached files cannot be recalled.
- Validate actual allowed file types, MIME type and size; show limits in the uploader. Support common web images and PDF documents, reject executable/HTML/SVG uploads, use safe generated paths, and prevent replacement collisions.
- Prevent deletion of files still in use; offer replacement first. Failed uploads never replace the currently working cover/CV. Clean up orphaned uploads from failed saves without deleting referenced files.
- Validate bilingual fields, slugs, URLs, category/service references and ordering on both client and server. Render content as safe text, not arbitrary HTML. No secrets or unnecessary visitor information are logged or exposed.

## 5. Safe implementation sequence

1. Snapshot existing records/content; add shared validation and administrator-only read/write/order operations; test permissions before adding forms.
2. Add the admin workspace, bilingual navigation, Projects, Services, Skills, Categories, Experience, and Profile Links editors.
3. Seed exact Home/About text and connect their editors and existing public displays, including shared About content and assistant service/link consumers.
4. Add media uploads/library, image selection and CV replacement, with publication-aware access and safe deletion.
5. Complete publication/order/dependency behavior, confirmations, private previews, cache refresh, and error recovery.
6. Test every management section end to end and report verified results and any remaining setup requirements.

These are implementation steps within the approved Phase 3 scope, not permission to begin later phases.

## 6. Acceptance tests and completion criteria

Phase 3 is complete only when:

- An authorized admin can create, read back, edit, reorder, publish/unpublish and delete real test content in **every requested collection**, and edits persist after refresh/sign-in.
- Home and About edits save and appear in both languages without changing their layout; reusable content shows the same updates everywhere it appears.
- Existing five project URLs, category assignments, documentation links, English/Arabic details, portrait and CV remain intact after migration. Parity tests compare against preserved snapshots.
- Unpublished items remain readable/editable by the admin but cannot be fetched by signed-out visitors or signed-in non-admins. Direct unauthorized mutation/upload attempts fail.
- Category reorder/reassignment cannot corrupt projects; deletion dependencies and media-in-use checks work.
- Valid uploads can be selected and read back through the public page when published; draft media is inaccessible publicly; invalid/oversized uploads and network/storage failures preserve current content.
- Required bilingual fields, email/URL validation, failed saves, unsaved changes, duplicate slug handling, and stale-edit conflicts are exercised.
- The assistant uses managed services and contact links, preserves inquiry details across navigation/language changes, and still reports unavailable email sending honestly.
- Desktop, tablet and mobile admin flows work in English and Arabic, with keyboard access and no overlapping controls. Public regression checks cover existing routes, filters, navigation, RTL/LTR and portrait motion.
- Temporary test records/files are cleaned up; test permissions are removed. The final report names all pages delivered, data/security changes, test results, and any unverified flow.

## 7. Not included or changed

- No public redesign, content rewrite, new fabricated project, or automatic translation.
- No administrator-role editor, extra administrators, or change to the authorized email/inquiry recipient.
- No general website settings, Education/Certifications module, advanced standalone case-study module, or new media gallery layout; those remain later-phase work.
- No activation of email inquiry sending; the verified sender-domain requirement remains separate.

**Awaiting your approval before development.**