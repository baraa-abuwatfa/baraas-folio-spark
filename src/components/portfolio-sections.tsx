import {visibleLinks,linkUrl} from "@/lib/profile-links";
import {usePageText,mediaUrl} from "@/lib/page-content";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  ArrowUpRight,
  BrainCircuit,
  CheckCheck,
  Download,
  ChevronDown,
  Code2,
  FileText,
  GitBranch,
  Github,
  Linkedin,
  Mail,
  ShieldCheck,
  Target,
  Link as LinkIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { bi, cvFile } from "@/lib/portfolio-data";
import { useContent } from "@/lib/content-query";
import { useLanguage } from "./portfolio-language";
export function AboutSection({ standalone = false }: { standalone?: boolean }) {
  const { page, copy } = usePageText("about");
  const {identity} = useContent();
  const { t } = useLanguage();
  if (!page) return null;
  return (
    <section className={`section ${standalone ? "reveal" : "scroll-reveal"}`}>
      <div className="container about-grid">
        <div className="about-heading">
          <span className="section-kicker">{t(copy("a_little_about_me"))}</span>
          {standalone ? (
            <h1 className="page-title">
              {t(copy("thoughtful_by_nature_curious_by_choice"))}
            </h1>
          ) : (
            <h2>
              {t(copy("thoughtful_by_nature_curious_by_choice"))}
            </h2>
          )}
          <p>
            {t(
              copy("i_care_about_how_things_work_and_how_they_can_work_better"),
            )}
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-4">
            <Button asChild variant="outline">
              <a href={identity.cvAssetId ? mediaUrl(identity.cvAssetId) : cvFile} download="Baraa_AbuWatfa_CV.pdf">
                <Download size={16} />
                {t(copy("download_cv"))}
              </a>
            </Button>
          {!standalone && (
            <Link to="/about" className="text-link">
              {t(copy("more_about_me"))}
              <ArrowUpRight className="rtl-arrow" size={16} />
            </Link>
          )}
          </div>
        </div>
        <div className="about-body">
          {page.fields.filter(f=>f.key.startsWith('i_m_baraa_')||f.key.startsWith('my_qa_and_system_')||f.key.startsWith('i_also_explore_')).filter(f=>f.published).map(f=><p key={f.key}>{t(f.value)}</p>)}
          <div className="about-principles">
            {page.fields.filter(f=>['quality_comes_first','clarity_in_every_detail','curiosity_drives_progress','better_processes_better_outcomes'].includes(f.key)&&f.published).map(f=>{const Icon=({quality_comes_first:ShieldCheck,clarity_in_every_detail:Target,curiosity_drives_progress:BrainCircuit,better_processes_better_outcomes:GitBranch} as Record<string,typeof ShieldCheck>)[f.key]??ShieldCheck;return <div key={f.key} className="principle"><Icon/>{t(f.value)}</div>})}

          </div>
        </div>
      </div>
    </section>
  );
}
const icons = [ShieldCheck, BrainCircuit, FileText, Code2];
export function SkillsSection({ standalone = false }: { standalone?: boolean }) {
  const { t } = useLanguage();
  const { skillGroups, featuredSkills } = useContent();
  return (
    <section className={`section alternate ${standalone ? "reveal" : "scroll-reveal"}`}>
      <div className="container">
        <div className="section-heading">
          <div>
            <span className="section-kicker">{t(bi("WHAT I BRING TO THE TABLE", "ما أقدمه"))}</span>
            {standalone ? (
              <h1 className="page-title">
                {t(bi("Skills with purpose", "مهارات هادفة"))}
                <span className="text-primary">.</span>
              </h1>
            ) : (
              <h2>
                {t(bi("Skills with purpose", "مهارات هادفة"))}
                <span className="text-primary">.</span>
              </h2>
            )}
            <p>
              {t(
                bi(
                  "A testing-first mindset, supported by practical AI, organized analysis, and a foundation in software engineering.",
                  "عقلية تبدأ بالاختبار، تدعمها قدرات عملية في الذكاء الاصطناعي والتحليل المنظم وأساسيات هندسة البرمجيات.",
                ),
              )}
            </p>
          </div>
          {!standalone && (
            <Link to="/skills" className="text-link">
              {t(bi("Explore My Skills", "استكشف مهاراتي"))}
              <ArrowRight className="rtl-arrow" size={16} />
            </Link>
          )}
        </div>
        <div className="skills-grid">
          {skillGroups.map((group, index) => {
            const Icon = icons[index] ?? ShieldCheck;
            return (
              <details
                key={index}
                className={`skill-group ${index === 0 ? "primary-group" : ""}`}
                open={standalone || index === 0}
              >
                <summary>
                  <span className="skill-icon">
                    <Icon size={23} />
                  </span>
                  <div>
                    <h3>{t(group.title)}</h3>
                    <p>{t(group.description)}</p>
                  </div>
                  <ChevronDown className="expand-icon" />
                </summary>
                <div className="skill-categories">
                  {group.categories.map((category, index) => (
                    <span key={index} className="category-tag">
                      {t(category)}
                    </span>
                  ))}
                </div>
                <div className="skill-tags">
                  {group.skills.map((skill, index) => (
                    <span className="skill-tag" key={index}>
                      {t(skill)}
                    </span>
                  ))}
                </div>
                {group.note && <p className="skill-note">{t(group.note)}</p>}
              </details>
            );
          })}
        </div>
        <div className="featured-skills">{featuredSkills?.map((skill,index)=><div className="featured-skill" key={index}><h3>{index===0?<CheckCheck size={18}/>:<FileText size={18}/>} {t(skill.title)}</h3><p>{t(skill.description)}</p></div>)}</div>
      </div>
    </section>
  );
}
export function ContactPage() {
  const { identity } = useContent();
  const { t } = useLanguage();
  return (
    <div className="container reveal">
      <header className="page-header">
        <span className="eyebrow">{t(bi("LET’S START A CONVERSATION", "لنبدأ حوارًا"))}</span>
        <h1 className="page-title">
          {t(bi("Let’s build something meaningful", "لنصنع شيئًا ذا معنى"))}
          <span className="text-primary">.</span>
        </h1>
        <p className="page-intro">
          {t(
            bi(
              "A project, an opportunity, or simply a hello. I’d love to hear from you.",
              "مشروع أو فرصة أو مجرد تحية. يسعدني التواصل معك.",
            ),
          )}
        </p>
      </header>
      <div className="contact-grid">
        <div>
          <h2>{t(bi("Good work starts with a conversation.", "العمل الجيد يبدأ بحوار."))}</h2>
          <p>
            {t(
              bi(
                "For job opportunities, freelance collaboration, or a project idea, connect with me directly. For a detailed request, Baraa’s Assistant can help you organize and review your inquiry.",
                "لفرص العمل أو التعاون الحر أو أفكار المشاريع، تواصل معي مباشرة. للطلبات التفصيلية، يساعدك مساعد براء على تنظيم طلبك ومراجعته.",
              ),
            )}
          </p>
          <Button
            size="lg"
            onClick={() => document.querySelector<HTMLButtonElement>(".chat-launcher")?.click()}
          >
            {t(bi("Submit a Project Inquiry", "اطلب تنفيذ مشروع"))}
            <ArrowUpRight className="rtl-arrow" />
          </Button>
        </div>
        <div className="contact-links">
          {visibleLinks(identity).map(link=>({icon:link.type==='email'?Mail:link.type==='github'?Github:link.type==='linkedin'?Linkedin:LinkIcon,name:link.label,value:link.type==='email'?link.value:link.label.en.replace(/^(GitHub|LinkedIn) — /,''),url:linkUrl(link)})).map((item) => (
            <a
              className="contact-row"
              key={item.value}
              href={item.url}
              target={item.url.startsWith("mailto") ? undefined : "_blank"}
              rel={item.url.startsWith("mailto") ? undefined : "noopener noreferrer"}
            >
              <item.icon size={22} />
              <div>
                <small>{t(item.name)}</small>
                <strong dir="ltr">{item.value}</strong>
              </div>
              <ArrowUpRight className="outward rtl-arrow" size={17} />
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
export function ExperienceSection() {
  const { t } = useLanguage();
  const { experience, identity } = useContent();
  return (
    <section className="section reveal">
      <div className="container">
        <div className="section-heading">
          <div>
            <span className="section-kicker">{t(bi("WHERE I’VE WORKED AND TRAINED", "أين عملت وتدربت"))}</span>
            <h1 className="page-title">
              {t(bi("Experience", "الخبرات"))}
              <span className="text-primary">.</span>
            </h1>
            <p>
              {t(
                bi(
                  "Professional experience and training, as listed in my CV.",
                  "الخبرة المهنية والتدريب كما وردت في سيرتي الذاتية.",
                ),
              )}
            </p>
          </div>
          <Button asChild variant="outline">
            <a href={identity.cvAssetId ? mediaUrl(identity.cvAssetId) : cvFile} download="Baraa_AbuWatfa_CV.pdf">
              <Download size={16} />
              {t(bi("Download CV", "تحميل السيرة الذاتية"))}
            </a>
          </Button>
        </div>
        <div className="skills-grid">
          {experience.map((entry, index) => (
            <article key={index} className={`skill-group ${index === 0 ? "primary-group" : ""}`}>
              <div className="skill-categories">
                <span className="category-tag">
                  {entry.kind === "work"
                    ? t(bi("Professional experience", "خبرة مهنية"))
                    : t(bi("Training", "تدريب"))}
                </span>
                <span className="category-tag" dir="ltr">
                  {typeof entry.period === "string" ? entry.period : t(entry.period)}
                </span>
              </div>
              <h2 className="text-xl font-bold text-foreground">{t(entry.title)}</h2>
              <p className="mb-4 mt-1 text-sm text-muted-foreground">{t(entry.org)}</p>
              <ul className="skill-tags">
                {entry.points.map((point, i) => (
                  <li className="skill-tag" key={i}>
                    {t(point)}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
