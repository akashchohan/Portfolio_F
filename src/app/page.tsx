import Link from "next/link";
import Lens from "@/lens/Lens";
import Look from "@/components/Look";
import Chain from "@/components/Chain";
import Rig from "@/components/Rig";
import Ring from "@/components/Ring";
import Contact from "@/components/Contact";

export default function Home() {
  return (
    <>
      <header className="top stays">
        <nav aria-label="Main"><Link href="/work">Work</Link> <span><a href="https://cautalabs.com">CautaLabs</a> <a href="#contact">Contact</a></span></nav>
      </header>
      <main>
        <Lens />

        <Look id="heat" kind="heat" home={[0.72, 0.36]} tagOut="Landsat, 100 m" tagIn="Kelvin×4, 25 m"
          outside={{ src: "/heat/field-100m.webp", alt: "Satellite heat picture of a lake and fields. Each square is 100 metres wide, so edges are coarse." }}
          inside={{ src: "/heat/field-25m.webp", alt: "The same place at 25 metres: the shore of the lake and the edges of the fields are sharp." }}>
          <h2>Heat</h2>
          <p className="big">See heat at field scale.</p>
          <p>7 to 15% lower temperature error than the model we started from, on two unseen scenes. Most of the accuracy is the physics correction; the network sharpens edges.</p>
          <p className="quiet">With Yu Tao. <a href="https://akashchohan.github.io/kelvin4-demo/">Open the demo</a></p>
        </Look>

        <Look id="quantum" kind="lab" home={[0.56, 0.36]} tagOut="Darkened photo" tagIn="Real photo"
          outside={{ src: "/lab/laser-light-1800.webp", small: "/lab/laser-light-900.webp", alt: "" }}
          inside={{ src: "/lab/laser-light-1800.webp", small: "/lab/laser-light-900.webp", alt: "Akash Chohan in a dark lab, watching a green laser beam cross the table" }}>
          <h2>Magnetism</h2>
          <p className="big">A crystal that feels magnetic fields.</p>
          <p className="quiet">Quantum sensing in silicon carbide, at room temperature. <a href="https://github.com/akashchohan/modular-odmr-silicon-carbide">GitHub</a></p>
        </Look>

        <Chain />
        <Rig />
        <Ring />

        <section id="also" className="also">
          <h2>Also built</h2>
          <ul>
            <li><a href="https://github.com/akashchohan/Twin"><b>Twin</b><span>Two accounts of one Mac app. Free, public beta.</span>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/lab/twin.webp" alt="" width={900} height={595} loading="lazy" /></a></li>
            <li><a href="https://github.com/akashchohan/cloud-motion-tracking-eo"><b>Cloud motion</b><span>How far clouds move between two pictures. Prototype.</span></a></li>
            <li><a href="https://hebbiansociety.org"><b>The Hebbian Society</b><span>People from AI, medicine, engineering and business learn each other’s fields. Founder.</span></a></li>
          </ul>
        </section>

        <section id="study" className="study">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/lab/study-1800.webp" srcSet="/lab/study-900.webp 900w, /lab/study-1800.webp 1800w" sizes="(max-width: 900px) 100vw, 50vw" alt="Akash Chohan adjusting a photodiode at the optical table" loading="lazy" width={1800} height={1280} />
          <div>
            <h2>Path</h2>
            <ol>
              <li><b>2026, now</b><span>Surrey AI Imaging<i>Edge AI Researcher, Harwell Campus</i></span></li>
              <li><b>2025 to 2026</b><span>University of Surrey<i>MSc Data Science</i></span></li>
              <li><b>2024 to 2025</b><span>GNDU Quantum Lab<i>Research assistant</i></span></li>
              <li><b>2022 to 2025</b><span>Guru Nanak Dev University<i>BTech Computer Science and Engineering</i></span></li>
              <li><b>2019 to 2022</b><span>Mehr Chand Polytechnic College<i>Diploma, Computer Science and Engineering</i></span></li>
            </ol>
          </div>
        </section>
      </main>
      <Contact />
    </>
  );
}
