import {usePageText,mediaUrl} from "@/lib/page-content";
import { useEffect, useRef } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  BrainCircuit,
  Code2,
  FileText,
  ShieldCheck,
} from "lucide-react";
import portrait from "@/assets/baraa-character.asset.json";
import { Button } from "@/components/ui/button";
import { bi } from "@/lib/portfolio-data";
import { useLanguage } from "./portfolio-language";
import { AboutSection, SkillsSection } from "./portfolio-sections";
import { ProjectGrid } from "./portfolio-projects";
import { ContactBand, SocialLinks } from "./portfolio-layout";
export function PortfolioHome() {
  const { page, copy } = usePageText("home");
  const { t, language } = useLanguage();
  const portraitRef = useRef<HTMLImageElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    const update = () => {
      frame = 0;
      const image = portraitRef.current;
      const hero = heroRef.current;
      if (!image || !hero) return;
      if (reduced.matches) {
        image.style.transform = "none";
        return;
      }
      const progress = Math.min(
        1,
        Math.max(0, -hero.getBoundingClientRect().top / hero.offsetHeight),
      );
      const mobile = window.innerWidth < 768;
      image.style.transform = `rotateY(${progress * (mobile ? 14 : 30)}deg) scale(${1 - progress * (mobile ? 0.08 : 0.16)})`;
    };
    const scroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("resize", scroll);
    reduced.addEventListener("change", scroll);
    return () => {
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("resize", scroll);
      reduced.removeEventListener("change", scroll);
      cancelAnimationFrame(frame);
    };
  }, []);
  if (!page) return null;
  return (
    <>
      <section className="hero" ref={heroRef}>
        <div className="container hero-inner">
          <div className="hero-copy reveal">
            <span className="eyebrow">
              {t(copy("software_quality_possibility"))}
            </span>
            <p className="hero-greeting">{t(copy("hello_i_m"))}</p>
            <h1>
              <span className="hero-name">{t(copy("name_first"))}</span>
              <span className="hero-name name-accent">{t(copy("name_last"))}<span>.</span></span>
            </h1>
            <div className="professional-title">
              <span>{t(copy("ai_automation_developer"))}</span>
              <span>{t(copy("software_engineer"))}</span>
            </div>
            <h2 className="hero-headline">
              {t(
                copy("building_smart_solutions_one_idea_at_a_time"),
              )}
            </h2>
            <p className="hero-description">
              {t(
                copy("i_m_a_software_engineering_and_qa_professional_passionate_about_software_qu"),
              )}
            </p>
            <div className="hero-buttons">
              <Button asChild size="lg">
                <Link to="/projects">
                  {t(copy("explore_my_work"))}
                  <ArrowUpRight className="rtl-arrow" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link to="/contact">
                  {t(copy("contact_me"))}
                  <ArrowRight className="rtl-arrow" />
                </Link>
              </Button>
            </div>
            <div className="hero-socials">
              <SocialLinks />
              <span className="social-line" />
              <small>{t(copy("let_s_connect"))}</small>
            </div>
          </div>
          <div className="portrait-scene">
            <div className="portrait-arch" />
            <img
              ref={portraitRef}
              className="portrait-image"
              src={page.assetId ? mediaUrl(page.assetId) : portrait.url}
              alt={t(
                copy("baraa_s_uploaded_illustrated_portrait"),
              )}
              width={550}
              height={900}
              fetchPriority="high"
            />
            <div className="portrait-label">
              <span className="dot" />
              {t(copy("ideas_into_impact"))}
            </div>
            <div className="portrait-badge">
              <ShieldCheck size={27} />
              <div>
                <strong>{t(copy("quality_in_every_detail"))}</strong>
                <small>
                  {t(copy("a_thoughtful_testing_first_mindset"))}
                </small>
              </div>
            </div>
          </div>
        </div>
        <div className="container hero-bottom">
          <span>
            <ArrowDown size={13} />
            {t(copy("a_little_more_about_me_below"))}
          </span>
          <span>{t(copy("engineering_with_purpose"))}</span>
        </div>
      </section>
      <section className="focus-band">
        <div className="container focus-grid">
          {[
            {
              icon: ShieldCheck,
              title: copy("quality_assurance"),
              sub: copy("reliable_one_test_at_a_time"),
            },
            {
              icon: BrainCircuit,
              title: copy("ai_automation"),
              sub: copy("practical_ideas_smarter_workflows"),
            },
            {
              icon: FileText,
              title: copy("analysis_documentation"),
              sub: copy("clarity_from_complexity"),
            },
            {
              icon: Code2,
              title: copy("software_engineering"),
              sub: copy("thoughtful_digital_foundations"),
            },
          ].filter(item=>item.title.en).sort((a,b)=>page.fields.findIndex(f=>f.value.en===a.title.en)-page.fields.findIndex(f=>f.value.en===b.title.en)).map((item) => (
            <div className="focus-item" key={item.title.en}>
              <item.icon />
              <div>
                <strong>{t(item.title)}</strong>
                <small>{t(item.sub)}</small>
              </div>
            </div>
          ))}
        </div>
      </section>
      <AboutSection />
      <SkillsSection />
      <section className="section scroll-reveal">
        <div className="container">
          <div className="section-heading">
            <div>
              <span className="section-kicker">
                {t(copy("a_closer_look_at_my_work"))}
              </span>
              <h2>
                {t(copy("selected_projects"))}
                <span className="text-primary">.</span>
              </h2>
              <p>
                {t(
                  copy("real_projects_organized_thinking_a_commitment_to_doing_things_well"),
                )}
              </p>
            </div>
            <Link to="/projects" className="text-link">
              {t(copy("view_all_projects"))}
              <ArrowUpRight className="rtl-arrow" size={16} />
            </Link>
          </div>
          <ProjectGrid featured />
        </div>
      </section>
      <ContactBand />
    </>
  );
}
