import { motion } from "framer-motion";
import { ArrowDown, ArrowRight, AudioLines, Camera, Hand, ScanLine, ShieldCheck, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";

const steps = [
  { number: "01", icon: Camera, title: "Choose your camera", text: "You decide when to enable your camera. Frames are processed only while the studio is active." },
  { number: "02", icon: ScanLine, title: "Find the handshape", text: "A computer-vision pipeline extracts hand landmarks from a still frame—no video is saved." },
  { number: "03", icon: Hand, title: "Confirm each letter", text: "A trained model can suggest an alphabet letter. You stay in control of what enters your text." },
];

export function Home() {
  return (
    <>
      <section className="hero page-width">
        <motion.div className="hero-copy" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .55 }}>
          <div className="eyebrow"><span className="eyebrow-dot" /> ACCESSIBILITY, BUILT WITH INTENTION</div>
          <h1>Communication<br />should feel <em>closer.</em></h1>
          <p className="hero-lede">SignBridge explores how computer vision can support ASL fingerspelling and prepare separate workflows for ASL and JSL—with people always in control.</p>
          <div className="hero-actions">
            <Link className="button button-primary" to="/studio">Explore the studio <ArrowRight size={17} /></Link>
            <a className="text-link" href="#how-it-works">See how it works <ArrowDown size={15} /></a>
          </div>
          <div className="hero-caption"><span className="caption-line" /> A prototype for the ASL alphabet, not continuous translation.</div>
        </motion.div>
        <motion.div className="hero-art" initial={{ opacity: 0, scale: .96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: .7, delay: .12 }}>
          <div className="art-orbit orbit-one" /><div className="art-orbit orbit-two" />
          <div className="art-center"><AudioLines size={39} strokeWidth={1.45} /></div>
          <div className="art-letter letter-a">A</div><div className="art-letter letter-s">S</div><div className="art-letter letter-l">L</div>
          <div className="art-chip chip-top"><span className="chip-dot" /> CAMERA OFF BY DEFAULT</div>
          <div className="art-chip chip-bottom"><Sparkles size={14} /> Letter by letter</div>
          <div className="art-small-note">TECHNOLOGY IN SERVICE<br />OF HUMAN CONNECTION</div>
        </motion.div>
      </section>

      <section className="trust-strip page-width">
        <div><ShieldCheck size={18} /><span>Consent-first camera controls</span></div>
        <div><ScanLine size={18} /><span>Transparent about limitations</span></div>
        <div><Hand size={18} /><span>Human-confirmed output</span></div>
      </section>

      <section className="section page-width" id="how-it-works">
        <div className="section-heading">
          <div><div className="eyebrow">A CLEARER PROCESS</div><h2>From handshape<br />to <em>understanding.</em></h2></div>
          <p>Small, deliberate steps. SignBridge recognizes static alphabet handshapes today; it does not yet understand the grammar, movement, or meaning of full ASL.</p>
        </div>
        <div className="steps-grid">{steps.map(({ number, icon: Icon, title, text }) => <article className="step-card" key={number}>
          <div className="step-top"><span>{number}</span><Icon size={20} /></div><h3>{title}</h3><p>{text}</p>
        </article>)}</div>
      </section>

      <section className="mission-band">
        <div className="page-width mission-inner"><div className="eyebrow eyebrow-light">ACCESSIBILITY IS COLLABORATION</div><h2>Technology can open a door.<br /><em>People make the connection.</em></h2><p>SignBridge is a learning project—built to explore responsible recognition, listen to the communities it hopes to serve, and be honest about what remains unsolved.</p><Link className="button button-light" to="/about">Our approach <ArrowRight size={16} /></Link></div>
      </section>
      <section className="closing-cta page-width"><div><div className="eyebrow">READY TO EXPLORE?</div><h2>See the prototype<br />for yourself.</h2></div><Link className="button button-primary" to="/studio">Go to the studio <ArrowRight size={17} /></Link></section>
    </>
  );
}
