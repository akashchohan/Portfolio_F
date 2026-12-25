import type { Metadata } from "next";
import Link from "next/link";
import Contact from "@/components/Contact";

export const metadata: Metadata = { title: "Work", description: "All projects by Akash Chohan, in one plain list." };

const work: { name: string; what: string; links: [string, string][] }[] = [
  {
    name: "Kelvin×4",
    what: "Landsat heat pictures, from 100 m to 25 m. With Yu Tao.",
    links: [["Demo", "https://akashchohan.github.io/kelvin4-demo/"], ["GitHub", "https://github.com/akashchohan/kelvin4-demo"]],
  },
  {
    name: "ODMR in silicon carbide",
    what: "A low-cost, room-temperature quantum sensing setup, built from modules.",
    links: [["GitHub", "https://github.com/akashchohan/modular-odmr-silicon-carbide"]],
  },
  {
    name: "Food sensing rig",
    what: "Near-infrared cameras, spectral, gas and temperature sensors in one device. Prototype, no trained model yet.",
    links: [["GitHub", "https://github.com/akashchohan/cautalabs-food-model"]],
  },
  {
    name: "CautaLabs",
    what: "My independent research lab. Not a company.",
    links: [["cautalabs.com", "https://cautalabs.com"]],
  },
  {
    name: "Twin",
    what: "Two accounts of one Mac app. Free, public beta.",
    links: [["GitHub", "https://github.com/akashchohan/Twin"]],
  },
  {
    name: "Cloud motion",
    what: "How far clouds move between two pictures. Prototype, not yet tested on real satellite data.",
    links: [["GitHub", "https://github.com/akashchohan/cloud-motion-tracking-eo"]],
  },
  {
    name: "The Hebbian Society",
    what: "A small, invitation-only group where people from AI, medicine, engineering and business learn each other’s fields. Founder.",
    links: [["hebbiansociety.org", "https://hebbiansociety.org"]],
  },
];

export default function Work() {
  return (
    <>
      <header className="top"><nav aria-label="Main"><Link href="/">Akash Chohan</Link> <a href="#contact">Contact</a></nav></header>
      <main className="work">
        <h1>Work</h1>
        <ul>
          {work.map((w) => (
            <li key={w.name}>
              <h2>{w.name}</h2>
              <p>{w.what}</p>
              <p className="work-links">{w.links.map(([text, url]) => <a key={url} href={url} aria-label={`${w.name}: ${text}`}>{text}</a>)}</p>
            </li>
          ))}
        </ul>
      </main>
      <Contact />
    </>
  );
}
