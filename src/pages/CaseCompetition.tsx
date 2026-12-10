import { useEffect } from "react";
import { Link } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import "@/styles/smc-reference.css";

const recordingUrl = "https://washington.zoom.us/rec/share/ylimsULR_qEqlRUUKLCcMzD86u38RpU4Ruf0WnghM6ltFJwCrJ0eoUp1R_Axsta5.NOdqQhfd-FTLvJHO";

const workflow = [
  {
    title: "Prepare as a team",
    text: "Read the rules, judging rubric, and submission deadlines. Assign leads for analysis, slides, and speaking. Work backward from the deadline and reserve time for a full rehearsal.",
  },
  {
    title: "Frame and analyze the case",
    text: "Identify the decision maker, the decision they face, and what success looks like. Use the case exhibits to compare two or three options against the same criteria. Write down assumptions and test the ones that could change your recommendation.",
  },
  {
    title: "Build the presentation",
    text: "Lead with your recommendation and the reasons behind it. Use one takeaway per slide, then show how you would implement the plan, who would own each step, and how you would measure success. Put detailed calculations and alternatives in the appendix.",
  },
  {
    title: "Present and handle questions",
    text: "Rehearse against the time limit and practice speaker handoffs. Ask a teammate to challenge your assumptions, costs, and risks. In Q&A, answer the question first, then cite the evidence and explain any uncertainty.",
  },
];

const CaseCompetition = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-screen bg-smc-page">
      <Navbar />
      <main className="smc skills-page">
        <nav aria-label="Breadcrumb">
          <ol className="breadcrumb">
            <li><Link to="/skills">Skills</Link></li>
            <li aria-current="page">Case Competition 101</li>
          </ol>
        </nav>
        <h1 className="display">Case Competition 101</h1>
        <p className="muted lead">Use this guide to prepare for a case competition, from reading the brief to answering judges’ questions.</p>
        <p><a className="btn" href={recordingUrl} target="_blank" rel="noopener noreferrer">Watch Tejash Bagri’s workshop on Zoom ↗</a></p>
        <section aria-labelledby="case-workflow">
          <h2 id="case-workflow" className="section-title">Case competition workflow</h2>
          <ol className="steps">
            {workflow.map(({ title, text }) => (
              <li key={title}><strong>{title}</strong><p>{text}</p></li>
            ))}
          </ol>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default CaseCompetition;
