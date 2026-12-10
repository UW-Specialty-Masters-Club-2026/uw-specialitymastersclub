import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { WORKSHOP_PATH, workshop } from "@/data/claudeWorkshop";
import { NOTES_PATH, notes } from "@/data/claudeWorkshopNotes";
import workshopPoster from "@/assets/workshop-claude-poster.jpeg";
import notesCover from "@/assets/notes-living-gallery.jpg";
import casePoster from "@/assets/Events/Case_Competition_101.png";
import { CASE_WORKSHOP_PATH } from "@/data/caseCompetition";
import "@/styles/smc-reference.css";

const SKILLS_URL =
  "https://raw.githubusercontent.com/UW-Specialty-Masters-Club-2026/uw-foster-smc-claude-skills/main/skills.json";
const SKILLS_REPO = "https://github.com/UW-Specialty-Masters-Club-2026/uw-foster-smc-claude-skills";

interface SkillCategory {
  id: string;
  label: string;
  note?: string;
}

interface Skill {
  id: string;
  name: string;
  category: string;
  description: string;
  action: "download" | "link" | "none";
  download_url?: string;
  source_url?: string;
  try_prompt?: string;
}

interface SkillsData {
  updated?: string;
  repo?: string;
  categories: SkillCategory[];
  skills: Skill[];
}

const SkillCard = ({ skill }: { skill: Skill }) => (
  <li className="card">
    <h3 className="card__title">{skill.name}</h3>
    <p className="muted">{skill.description}</p>
    {skill.try_prompt && (
      <p className="try"><strong>Try it:</strong> “{skill.try_prompt}”</p>
    )}
    <div className="card__actions">
      {skill.action === "download" && (
        <>
          <a className="btn btn--small" href={skill.download_url} target="_blank" rel="noopener noreferrer">Download ZIP</a>
          {skill.source_url && (
            <a href={skill.source_url} target="_blank" rel="noopener noreferrer">View skill ↗</a>
          )}
        </>
      )}
      {skill.action === "link" && skill.source_url && (
        <a href={skill.source_url} target="_blank" rel="noopener noreferrer">Open on GitHub ↗</a>
      )}
    </div>
  </li>
);

const SkillsLibrary = () => {
  const [data, setData] = useState<SkillsData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isError, setIsError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const res = await fetch(SKILLS_URL);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json: SkillsData = await res.json();
        if (!cancelled) {
          setData(json);
          setIsLoading(false);
        }
      } catch {
        if (!cancelled) {
          setIsError(true);
          setIsLoading(false);
        }
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="min-h-screen bg-smc-page">
      <Navbar />
      <main className="smc skills-page">
        <h1 className="display">SMC Skills Library</h1>

        <ul className="feature-list" aria-label="Start here">
          <li className="feature-card">
            <img
              src={workshopPoster}
              alt={`Workshop poster: ${workshop.title}, led by Professor ${workshop.instructor}`}
              width={1081}
              height={1400}
              loading="lazy"
            />
            <div>
              <p className="eyebrow">Claude workshop · Start here</p>
              <h2>Build with Claude</h2>
              <p>
                With Prof. {workshop.instructor}, {workshop.affiliation}. A self-paced guide to building your AI digital twin and chief of staff: model choice, context engineering, dashboards, tool integrations and your first vibecoded app.
              </p>
              <Link className="btn" to={WORKSHOP_PATH}>Start here <span aria-hidden="true">→</span></Link>
            </div>
          </li>
          <li className="feature-card">
            <img src={casePoster} alt="" width={1066} height={1040} loading="lazy" />
            <div>
              <p className="eyebrow">Case competition workshop</p>
              <h2>Case Competition 101</h2>
              <p>Prepare with your team, analyze the case, and present a recommendation to judges.</p>
              <Link className="btn" to={CASE_WORKSHOP_PATH} aria-label="Start Case Competition 101">Start here <span aria-hidden="true">→</span></Link>
            </div>
          </li>
          <li className="feature-card">
            <img src={notesCover} alt="" width={1400} height={735} loading="lazy" />
            <div>
              <p className="eyebrow">Lecture notes · Start here</p>
              <h2>{notes.title}</h2>
              <p>
                The edited notes from Prof. {workshop.instructor}’s session, in twelve topics: working environments, privacy and permissions, design taste, reusable skills, your chief of staff, dashboards, artifacts and research apps. Each section links to its module in the workshop guide.
              </p>
              <Link className="btn" to={NOTES_PATH}>Read the notes <span aria-hidden="true">→</span></Link>
            </div>
          </li>
        </ul>

        <section className="card" aria-labelledby="how">
          <h2 id="how" style={{ marginTop: 0 }}>How to add a Claude skill</h2>
          <ol className="steps">
            <li>Sign in at <a href="https://claude.ai" target="_blank" rel="noopener noreferrer">claude.ai</a>.</li>
            <li>Go to Settings → Capabilities and turn on “Code execution and file creation”.</li>
            <li>Download a skill ZIP, then go to Customize → Skills → + → Create skill → Upload a skill.</li>
          </ol>
        </section>

        {isLoading && <p className="muted">Loading skills…</p>}

        {isError && (
          <p className="muted">
            We couldn’t load the skills list right now.{" "}
            <a href={SKILLS_REPO} target="_blank" rel="noopener noreferrer">Browse the skills repo instead ↗</a>
          </p>
        )}

        {data?.categories.map((category) => {
          const skills = data.skills.filter((s) => s.category === category.id);
          if (skills.length === 0) return null;
          return (
            <section key={category.id}>
              <h2 className="section-title">{category.label}</h2>
              {category.note && <p className="muted">{category.note}</p>}
              <ul className="card-grid">
                {skills.map((skill) => <SkillCard key={skill.id} skill={skill} />)}
              </ul>
            </section>
          );
        })}
      </main>
      <div className="h-16" aria-hidden="true" />
      <Footer />
    </div>
  );
};

export default SkillsLibrary;
