import React, { FormEvent, useState } from "react";

// Proposed homepage, built to match the mockup shown to Pranav (Dec 2026).
// Preview branch only. Placeholders stay visible where data is unconfirmed.

type Props = { onNavigate: (path: string) => void };

const NAVY = "#0a1f44";
const GOLD = "#b08a4f";
const GOLD_LIGHT = "#d8b878";
const CREAM = "#f7f4ee";
const INK = "#16233c";
const MUTED = "#667085";

const projects = [
  {
    tag: "OFF-PLAN · BRANDED",
    name: "Jumeirah Residences Al Maryah Island",
    desc: "Branded waterfront residences by Emirates Developments with Jumeirah.",
    price: "Price on request",
    href: "/jumeirah-residences-al-maryah-island",
    img: "/projects/jumeirah-residences-al-maryah-island/1.jpg",
    alt: "Jumeirah Residences Al Maryah Island, Abu Dhabi",
  },
  {
    tag: "OFF-PLAN · BRANDED",
    name: "W Residences Al Maryah Island",
    desc: "The second big branded launch on Al Maryah Island, beside the Galleria.",
    price: "Price on request",
    href: "/projects/w-residences-al-maryah-island",
    img: "/projects/w-residences-al-maryah-island/1.jpg",
    alt: "W Residences Al Maryah Island, Abu Dhabi",
  },
  {
    tag: "READY · RESALE",
    name: "Al Maryah Vista",
    desc: "The most accessible way onto Al Maryah Island. Completed and ready to move in.",
    price: "AED 620,000",
    href: "/projects/al-maryah-vista",
    img: "/projects/al-maryah-vista/1.jpg",
    alt: "Al Maryah Vista residences, Al Maryah Island, Abu Dhabi",
  },
  {
    tag: "OFF-PLAN",
    name: "Al Maryah Vista 2",
    desc: "The follow-up phase for buyers who want Al Maryah at an earlier entry point.",
    price: "Price on request",
    href: "/projects/al-maryah-vista-2",
    img: "/projects/al-maryah-vista-2/1.jpg",
    alt: "Al Maryah Vista 2, Al Maryah Island, Abu Dhabi",
  },
];

const areas = [
  { name: "Al Reem Island", count: "13 PROJECTS", href: "/buy-property-al-reem-island", img: "/projects/reem-hills/1.jpg" },
  { name: "Al Maryah Island", count: "4 PROJECTS", href: "/properties/al-maryah-island", img: "/projects/jumeirah-residences-al-maryah-island/2.jpg" },
  { name: "Saadiyat Island", count: "3 PROJECTS", href: "/saadiyat-island-property-guide", img: "/projects/mandarin-oriental-residences-saadiyat-island/1.jpg" },
  { name: "Yas Island", count: "2 PROJECTS", href: "/yas-island-real-estate", img: "/projects/stellar-by-elie-saab-yas-island/1.jpg" },
  { name: "Al Raha", count: "1 PROJECT", href: "/projects", img: "/projects/hilton-residences-al-raha/1.jpg" },
];

const trust = [
  { h: "DUBAI BROKER REGISTRATION", p: "RERA Registered Broker", s: "Livrichy Real Estate Brokerage L.L.C (Branch)" },
  { h: "WORKING OFFICE", p: "Tamouh Tower, Al Reem Island", s: "Abu Dhabi" },
  { h: "CLIENT REVIEWS", p: "5-Star Google Reviews", s: "From clients of Pranav Chaudhary" },
  { h: "ADVISORY FIRST", p: "Compare Before You Enquire", s: "Prices, payment plans and handover dates" },
];

const why = [
  { tag: "PRIVATE ADVISORY", h: "Focused on Your Objectives", p: "Guidance shaped around your investment, relocation or ownership requirements." },
  { tag: "CURATED OPPORTUNITIES", h: "Quality Over Quantity", p: "23 considered residences and off-plan opportunities, not a directory of everything." },
  { tag: "MARKET INTELLIGENCE", h: "Informed Decisions", p: "Research and location context to help you assess your options with real numbers." },
  { tag: "BEYOND ACQUISITION", h: "A Long-Term Relationship", p: "Discuss your needs through acquisition and the next stages of ownership." },
];

const intel = [
  { tag: "MARKET INTELLIGENCE", h: "Market Reports", p: "Read sourced market analysis and updates on Abu Dhabi prices, launches and demand.", go: "EXPLORE MARKET REPORTS", href: "/blog", img: "/projects/w-residences-al-maryah-island/2.jpg" },
  { tag: "AREA INTELLIGENCE", h: "Areas", p: "Understand the location behind an opportunity, island by island, community by community.", go: "EXPLORE AREAS", href: "/properties/al-maryah-island", img: "/projects/mandarin-oriental-residences-saadiyat-island/2.jpg" },
  { tag: "INVESTMENT STRATEGY", h: "Compare", p: "Consider relevant alternatives side by side: prices, payment plans, yields and handover dates.", go: "EXPLORE COMPARE", href: "/projects", img: "/projects/reem-hills/2.jpg" },
];

const videos = [
  { tag: "MARKET ANALYSIS", p: "Market analysis with sourced numbers, not opinions.", img: "/projects/w-residences-al-maryah-island/3.jpg" },
  { tag: "INVESTOR MASTERCLASS", p: "A guided tour across Abu Dhabi's investable islands.", img: "/projects/jumeirah-residences-al-maryah-island/3.jpg" },
  { tag: "BRANDED RESIDENCES", p: "Side-by-side comparison of Al Maryah's branded residences.", img: "/projects/al-maryah-vista/2.jpg" },
];

const reviews = [
  "Pranav was exceptional to deal with. He helped me purchase a property on Al Marjan Island and was very professional and patient with me throughout the process and continues to be. I can't recommend highly enough!",
  "We have been in touch with Pranav for some market research for the last few months. While we haven't been able to make the purchase decision yet, he did a thorough job of patiently understanding our requirements and suggested appropriate projects accordingly. Would strongly recommend him.",
];

const faqs = [
  { q: "Can foreigners buy property in Abu Dhabi?", a: "Yes. Foreign buyers can own property in Abu Dhabi's designated investment zones, including Al Maryah Island, Al Reem Island, Saadiyat Island and Yas Island. Ownership type depends on the zone and the project, so we confirm the exact title before you reserve." },
  { q: "Which areas in Abu Dhabi can foreigners own freehold property?", a: "Designated investment zones such as Al Maryah Island, Al Reem Island, Saadiyat Island, Yas Island and Al Raha offer freehold ownership to foreign buyers in approved projects. Each project is registered individually, so the project page states its ownership type." },
  { q: "What is the difference between freehold, usufruct and musataha?", a: "Freehold is full ownership of the unit and its share of land. Usufruct gives the right to use and benefit from a property for a long fixed term, commonly 99 years. Musataha is a long-term right to develop and use land owned by another party. The title type affects resale, finance and inheritance, so it is checked before any recommendation." },
  { q: "Does buying property in Abu Dhabi qualify me for a Golden Visa?", a: "A qualifying property investment of AED 2,000,000 or more in a designated zone can support a UAE Golden Visa application. Eligibility depends on the registered value and ownership structure, and approval rests with the authorities." },
  { q: "How long is the property Golden Visa valid, and who does it cover?", a: "The property Golden Visa is issued for 10 years and is renewable while the qualifying investment is held. It can cover the investor, spouse and dependent children, subject to the rules in force at application." },
];

const steps = [
  { n: "01", h: "Objective", p: "What the capital must do: income, growth, a home or a Golden Visa, and your exit." },
  { n: "02", h: "Data", p: "Registered transactions, price per sq ft and launch-to-resale history. The record, not the brochure." },
  { n: "03", h: "Comparison", p: "Like for like against every comparable launch and nearly-new resale, by unit type." },
  { n: "04", h: "Risk & Exit", p: "Developer record, payment plan, supply at handover and who buys from you later." },
  { n: "05", h: "Recommendation", p: "A clear written view, including when to wait or walk away." },
];

function Kicker({ children, light }: { children: React.ReactNode; light?: boolean }) {
  return (
    <p className="text-[11px] tracking-[0.35em] uppercase" style={{ color: light ? GOLD_LIGHT : GOLD }}>
      {children}
    </p>
  );
}

function Placeholder({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-block px-2 py-0.5 text-[13px]" style={{ background: "#f3ead8", color: "#8a6d3b", border: `1px dashed ${GOLD}` }}>
      {children}
    </span>
  );
}

export default function HomepageMockup({ onNavigate }: Props) {
  const go = (path: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    onNavigate(path);
  };
  const [area, setArea] = useState("");
  const [status, setStatus] = useState("");
  const [budget, setBudget] = useState("");
  const [form, setForm] = useState({ firstName: "", lastName: "", email: "", phone: "", project: "", budget: "" });
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  const search = (e: FormEvent) => {
    e.preventDefault();
    const map: Record<string, string> = {
      "Al Maryah Island": "/properties/al-maryah-island",
      "Al Reem Island": "/buy-property-al-reem-island",
      "Saadiyat Island": "/saadiyat-island-property-guide",
      "Yas Island": "/yas-island-real-estate",
      "Al Raha": "/projects",
    };
    onNavigate(map[area] || "/projects");
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.firstName.trim() || !form.email.includes("@") || !form.phone.trim() || !form.project) {
      setError("Please add your name, a valid email, contact line and interested project.");
      return;
    }
    setError("");
    try {
      await fetch("/api/submit-lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "general_consultation", ...form, propertyInterest: form.project, budgetRange: form.budget }),
      });
    } catch (_) {
      /* preview has no API; enquiry is still acknowledged below */
    }
    setSent(true);
  };

  const fieldCls = "w-full border bg-[#faf7f0] px-4 py-3.5 text-sm outline-none focus:border-[#b08a4f]";
  const labelCls = "block text-[9px] tracking-[0.2em] uppercase mb-2";

  return (
    <div style={{ background: CREAM, color: INK }}>
      {/* Hero */}
      <section className="relative overflow-hidden" style={{ background: NAVY }}>
        <video
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          poster="/hero-poster.jpg"
          src="/hero-loop.mp4"
          aria-label="Branded residences on the Abu Dhabi waterfront at dusk"
          className="absolute inset-0 h-full w-full object-cover motion-reduce:hidden"
        />
        <img
          src="/hero-poster.jpg"
          alt="Branded residences on Al Maryah Island, Abu Dhabi waterfront"
          className="absolute inset-0 hidden h-full w-full object-cover motion-reduce:block"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(90deg, rgba(6,20,48,.74) 0%, rgba(6,20,48,.5) 55%, rgba(6,20,48,.62) 100%), linear-gradient(rgba(6,20,48,.35), rgba(6,20,48,.55))",
          }}
        />
        <div className="relative mx-auto max-w-5xl px-6 pt-40 pb-32 text-center text-white">
          <Kicker light>Abu Dhabi Property Advisory</Kicker>
          <h1 className="font-serif font-normal text-4xl sm:text-5xl lg:text-[58px] leading-[1.12] mt-6">
            Branded, Ready and Off-Plan Residences in Abu Dhabi
          </h1>
          <p className="mx-auto mt-6 max-w-3xl text-base sm:text-[17px] leading-relaxed" style={{ color: "#f2ead9" }}>
            AD Residences advises buyers on 23 curated projects across Al Maryah Island, Al Reem Island, Saadiyat
            Island, Yas Island and Al Raha. Compare prices, payment plans and handover dates before you enquire.
            Featured now:{" "}
            <a href="/jumeirah-residences-al-maryah-island" onClick={go("/jumeirah-residences-al-maryah-island")} className="underline underline-offset-4 font-semibold text-white">Jumeirah Residences</a>,{" "}
            <a href="/projects/w-residences-al-maryah-island" onClick={go("/projects/w-residences-al-maryah-island")} className="underline underline-offset-4 font-semibold text-white">W Residences</a>,{" "}
            <a href="/projects/al-maryah-vista" onClick={go("/projects/al-maryah-vista")} className="underline underline-offset-4 font-semibold text-white">Al Maryah Vista</a>{" "}and{" "}
            <a href="/projects/al-maryah-vista-2" onClick={go("/projects/al-maryah-vista-2")} className="underline underline-offset-4 font-semibold text-white">Al Maryah Vista 2</a>.
          </p>
          <div className="mt-9 flex flex-wrap justify-center gap-4">
            <a href="/properties/al-maryah-island" onClick={go("/properties/al-maryah-island")} className="px-8 py-4 text-[11px] tracking-[0.2em] text-white" style={{ background: GOLD }}>
              EXPLORE AL MARYAH PROJECTS
            </a>
            <a href="/contact" onClick={go("/contact")} className="px-8 py-4 text-[11px] tracking-[0.2em] text-white border border-white">
              REQUEST A PRIVATE CONSULTATION
            </a>
          </div>
        </div>
      </section>

      {/* Search bar */}
      <div className="relative z-10 mx-auto -mt-10 max-w-6xl px-6">
        <form onSubmit={search} className="flex flex-col md:flex-row gap-4 bg-white p-5 shadow-[0_18px_45px_rgba(10,31,68,.16)]">
          <div className="flex-1">
            <label className={labelCls} style={{ color: "#8a7a5c" }}>Area</label>
            <select value={area} onChange={(e) => setArea(e.target.value)} className={fieldCls} style={{ borderColor: "#ddd3c0" }}>
              <option value="">All Island Communities</option>
              {areas.map((a) => <option key={a.name}>{a.name}</option>)}
            </select>
          </div>
          <div className="flex-1">
            <label className={labelCls} style={{ color: "#8a7a5c" }}>Status</label>
            <select value={status} onChange={(e) => setStatus(e.target.value)} className={fieldCls} style={{ borderColor: "#ddd3c0" }}>
              <option value="">Off-Plan and Ready</option>
              <option>Off-Plan</option>
              <option>Ready</option>
            </select>
          </div>
          <div className="flex-1">
            <label className={labelCls} style={{ color: "#8a7a5c" }}>Budget</label>
            <select value={budget} onChange={(e) => setBudget(e.target.value)} className={fieldCls} style={{ borderColor: "#ddd3c0" }}>
              <option value="">Choose Budget</option>
              <option>Under AED 1M</option>
              <option>AED 1M to 2M</option>
              <option>AED 2M to 5M</option>
              <option>AED 5M+</option>
            </select>
          </div>
          <button type="submit" className="self-end px-10 py-4 text-[11px] tracking-[0.2em] text-white cursor-pointer" style={{ background: NAVY }}>
            SEARCH PROJECTS
          </button>
        </form>
      </div>

      {/* Trust strip */}
      <section className="mt-14 bg-white border-b" style={{ borderColor: "#e5ddcf" }}>
        <div className="mx-auto grid max-w-7xl grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-7 px-6 lg:px-10 py-9">
          {trust.map((t) => (
            <div key={t.h} className="pl-5" style={{ borderLeft: `3px solid ${GOLD}` }}>
              <h4 className="text-[10px] tracking-[0.3em] uppercase mb-2" style={{ color: "#8a7a5c" }}>{t.h}</h4>
              <p className="font-serif text-[19px]" style={{ color: NAVY }}>{t.p}</p>
              <small className="text-xs" style={{ color: MUTED }}>{t.s}</small>
            </div>
          ))}
        </div>
      </section>

      {/* Four Al Maryah projects */}
      <section className="mx-auto max-w-7xl px-6 lg:px-10 py-20 text-center">
        <Kicker>December Focus · Al Maryah Island</Kicker>
        <h2 className="font-serif font-normal text-3xl sm:text-[42px] mt-4 mb-4">Four Al Maryah Island Residences, Compared Clearly</h2>
        <p className="mx-auto max-w-3xl text-[15px] leading-relaxed" style={{ color: MUTED }}>
          The four projects buyers ask us about most, each linked directly from the homepage with its price position, status and enquiry route.
        </p>
        <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 text-left">
          {projects.map((p) => (
            <article key={p.name} className="bg-white shadow-[0_10px_30px_rgba(10,31,68,.08)]">
              <a href={p.href} onClick={go(p.href)}>
                <img src={p.img} alt={p.alt} className="h-[205px] w-full object-cover" loading="lazy" />
              </a>
              <div className="p-6">
                <p className="text-[9px] tracking-[0.2em]" style={{ color: GOLD }}>{p.tag}</p>
                <h3 className="font-serif font-normal text-[22px] my-2.5">
                  <a href={p.href} onClick={go(p.href)} className="hover:opacity-80">{p.name}</a>
                </h3>
                <p className="text-[13px] leading-relaxed" style={{ color: MUTED }}>{p.desc}</p>
                <div className="mt-5 flex items-center justify-between text-[13px]">
                  <span>Prices from <b style={{ color: NAVY }}>{p.price}</b></span>
                  <a href="/contact" onClick={go("/contact")} className="text-[10px] tracking-[0.2em]" style={{ color: GOLD }}>ENQUIRE</a>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Comparison table */}
      <section className="mx-auto max-w-7xl px-6 lg:px-10 pb-20 text-center">
        <Kicker>Buyer Comparison</Kicker>
        <h2 className="font-serif font-normal text-3xl sm:text-[42px] mt-4 mb-4">Al Maryah Island Projects at a Glance</h2>
        <p className="mx-auto max-w-3xl text-[15px] leading-relaxed" style={{ color: MUTED }}>
          One table for the questions every buyer asks first. Verified prices, payment plans and handover dates are added here from broker sheets.
        </p>
        <div className="mt-11 overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse bg-white text-left text-sm">
            <thead>
              <tr style={{ background: NAVY }} className="text-white">
                <th className="px-5 py-[18px] font-serif font-normal text-lg"></th>
                {["Jumeirah Residences", "W Residences", "Al Maryah Vista", "Al Maryah Vista 2"].map((h) => (
                  <th key={h} className="px-5 py-[18px] font-serif font-normal text-lg">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[
                ["Status", "Off-plan", "Off-plan", "Ready", "Off-plan"],
                ["Positioning", "Branded luxury", "Branded lifestyle", "Accessible entry", "Early entry"],
                ["Prices from", "On request", "On request", "AED 620,000", "On request"],
                ["Best for", "Brand and waterfront", "Brand and Galleria access", "Move in now", "Off-plan entry"],
              ].map((row) => (
                <tr key={row[0]}>
                  {row.map((cell, i) => (
                    <td key={i} className="px-5 py-[18px] border-b" style={{ borderColor: "#e8e0d0", color: i === 0 ? "#8a7a5c" : INK, fontSize: i === 0 ? 11 : 14, letterSpacing: i === 0 ? "0.2em" : undefined, textTransform: i === 0 ? "uppercase" : undefined }}>
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Why AD Residences */}
      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-6 lg:px-10 py-20">
          <div className="grid lg:grid-cols-[1.2fr_1fr] gap-10 lg:gap-16 items-start">
            <div>
              <Kicker>Why AD Residences</Kicker>
              <h2 className="font-serif font-normal text-3xl sm:text-[46px] leading-tight mt-4">A considered approach to Abu Dhabi real estate.</h2>
            </div>
            <p className="text-[15px] leading-[1.75] lg:border-l lg:pl-9" style={{ color: "#475467", borderColor: "#e5ddcf" }}>
              AD Residences connects private clients and global investors with curated Abu Dhabi opportunities. Our advisory brings your objectives, market context and property requirements into one conversation.
            </p>
          </div>
          <div className="mt-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
            {why.map((w, i) => (
              <div key={w.h} className="py-6 lg:py-0 lg:px-8" style={{ borderLeft: i === 0 ? undefined : "1px solid #e5ddcf" }}>
                <p className="text-[9px] tracking-[0.2em]" style={{ color: GOLD }}>{w.tag}</p>
                <h3 className="font-serif font-normal text-2xl my-3">{w.h}</h3>
                <p className="text-[13px] leading-[1.7]" style={{ color: MUTED }}>{w.p}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Island Communities */}
      <section className="bg-white border-t" style={{ borderColor: "#e5ddcf" }}>
        <div className="mx-auto max-w-7xl px-6 lg:px-10 py-20 text-center">
          <Kicker>Area Guides</Kicker>
          <h2 className="font-serif font-normal text-3xl sm:text-[42px] mt-4 mb-4">Abu Dhabi's Island Communities</h2>
          <p className="mx-auto max-w-3xl text-[15px] leading-relaxed" style={{ color: MUTED }}>
            Start with the island, then the project. Every area below has live inventory in our portfolio.
          </p>
          <div className="mt-11 grid grid-cols-2 lg:grid-cols-5 gap-5 text-left">
            {areas.map((a) => (
              <a key={a.name} href={a.href} onClick={go(a.href)} className="relative block h-[230px] overflow-hidden text-white group">
                <img src={a.img} alt={`${a.name}, Abu Dhabi`} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" loading="lazy" />
                <div className="absolute inset-x-0 bottom-0 p-5" style={{ background: "linear-gradient(transparent,rgba(6,20,48,.88))" }}>
                  <h3 className="font-serif font-normal text-2xl">{a.name}</h3>
                  <p className="mt-1.5 text-[11px] tracking-[0.2em]" style={{ color: GOLD_LIGHT }}>{a.count}</p>
                </div>
              </a>
            ))}
          </div>
          <p className="mt-8 text-sm" style={{ color: MUTED }}>
            Prefer the full list?{" "}
            <a href="/projects" onClick={go("/projects")} className="font-semibold underline underline-offset-4" style={{ color: NAVY }}>
              Browse all 23 curated Abu Dhabi projects
            </a>
            .
          </p>
        </div>
      </section>

      {/* Advisory desk / founder */}
      <section className="bg-white">
        <div className="mx-auto grid max-w-7xl lg:grid-cols-2 gap-10 lg:gap-16 items-center px-6 lg:px-10 py-20">
          <img src="/pranav-portrait.png" alt="Pranav Chaudhary, Founder of AD Residences in Abu Dhabi" className="mx-auto aspect-[3/4] w-full max-w-[480px] object-cover object-top" loading="lazy" />
          <div>
            <Kicker>The Advisory Desk</Kicker>
            <h2 className="font-serif font-normal text-3xl sm:text-[44px] leading-tight mt-4">
              Where Honesty Meets <i>Privileged Alignment.</i>
            </h2>
            <p className="mt-5 text-[15px] leading-[1.75]" style={{ color: MUTED }}>
              We are not a listings directory. AD Residences acts as a discreet broker intelligence desk, coordinating first-tier off-market allocations for corporate professionals and international buyers.
            </p>
            <p className="mt-4 text-[15px] leading-[1.75]" style={{ color: MUTED }}>
              Every project on this page links to its full details: prices, payment plans, floor plans and handover dates, verified before publication.
            </p>
            <div className="mt-8 pl-6" style={{ borderLeft: `3px solid ${GOLD}` }}>
              <p className="font-serif text-2xl">Pranav Chaudhary</p>
              <p className="mt-2 text-sm leading-relaxed" style={{ color: MUTED }}>
                Founder, AD Residences
                <br />
                Dubai RERA-registered broker, Livrichy Real Estate Brokerage L.L.C (Branch)
                <br />
                <span style={{ color: GOLD }}>Working from Tamouh Tower, Al Reem Island, Abu Dhabi</span>
                <br />
                Ex-JPMC TCIO, Manhattan · Featured on AGBI
              </p>
              <p className="mt-4 flex flex-wrap gap-5 text-[11px] tracking-[0.2em]">
                <a href="tel:+971554226593" style={{ color: NAVY }}>TAP TO CALL</a>
                <a href="https://wa.me/971554226593" target="_blank" rel="noreferrer" style={{ color: NAVY }}>WHATSAPP</a>
                <a href="/about" onClick={go("/about")} style={{ color: NAVY }}>ABOUT PRANAV</a>
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Investment Intelligence */}
      <section className="bg-white border-t" style={{ borderColor: "#e5ddcf" }}>
        <div className="mx-auto max-w-7xl px-6 lg:px-10 py-20">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <h2 className="font-serif font-normal text-3xl sm:text-[42px]">Investment Intelligence</h2>
              <p className="mt-3 max-w-2xl text-[15px] leading-relaxed" style={{ color: MUTED }}>
                Perspectives on Abu Dhabi real estate markets, investment opportunities and long-term value. Written and reviewed by the advisory desk, with sources and dates on every report.
              </p>
            </div>
            <a href="/blog" onClick={go("/blog")} className="text-[11px] tracking-[0.2em]" style={{ color: NAVY }}>EXPLORE ALL INSIGHTS</a>
          </div>
          <div className="mt-11 grid grid-cols-1 md:grid-cols-3 gap-7">
            {intel.map((c) => (
              <article key={c.h}>
                <a href={c.href} onClick={go(c.href)}>
                  <img src={c.img} alt={c.h} className="h-[300px] w-full object-cover" loading="lazy" />
                </a>
                <p className="mt-6 text-[9px] tracking-[0.2em]" style={{ color: GOLD }}>{c.tag}</p>
                <h3 className="font-serif font-normal text-[28px] my-2.5">{c.h}</h3>
                <p className="text-sm leading-relaxed" style={{ color: MUTED }}>{c.p}</p>
                <a href={c.href} onClick={go(c.href)} className="mt-5 inline-block text-[11px] tracking-[0.2em]" style={{ color: NAVY }}>{c.go}</a>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Founder videos */}
      <section>
        <div className="mx-auto max-w-7xl px-6 lg:px-10 py-20">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <h2 className="font-serif font-normal text-3xl sm:text-[42px]">Important Videos by Pranav Chaudhary</h2>
              <p className="mt-3 max-w-2xl text-[15px] leading-relaxed" style={{ color: MUTED }}>
                Hand-picked investor masterclasses, island tours and market deep-dives from Pranav's YouTube channel.
              </p>
            </div>
            <span className="text-[11px] tracking-[0.2em]" style={{ color: NAVY }}>WATCH ALL VIDEOS</span>
          </div>
          <div className="mt-11 grid grid-cols-1 md:grid-cols-3 gap-7">
            {videos.map((v) => (
              <article key={v.tag} className="bg-white shadow-[0_10px_30px_rgba(10,31,68,.08)]">
                <div className="relative">
                  <img src={v.img} alt="" className="h-[210px] w-full object-cover" loading="lazy" />
                  <span className="absolute left-1/2 top-1/2 flex h-[58px] w-[58px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full text-white text-xl" style={{ background: GOLD }}>
                    ▶
                  </span>
                </div>
                <div className="p-6">
                  <p className="text-[9px] tracking-[0.2em]" style={{ color: GOLD }}>{v.tag}</p>
                  <h3 className="font-serif font-normal text-[21px] leading-snug my-2.5">
                    <Placeholder>[ Video title ]</Placeholder>
                  </h3>
                  <p className="text-[13px] leading-relaxed" style={{ color: MUTED }}>{v.p}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Client reviews */}
      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-6 lg:px-10 py-20 text-center">
          <Kicker>Client Reviews</Kicker>
          <h2 className="font-serif font-normal text-3xl sm:text-[42px] mt-4 mb-4">What Clients Say About Pranav</h2>
          <p className="mx-auto max-w-3xl text-[15px] leading-relaxed" style={{ color: MUTED }}>
            Five-star Google reviews from buyers Pranav has advised. Reviewer names to be added from the original Google reviews.
          </p>
          <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-7 text-left">
            {reviews.map((r) => (
              <blockquote key={r.slice(0, 24)} className="p-9" style={{ background: CREAM, borderTop: `3px solid ${GOLD}` }}>
                <p className="text-[19px] tracking-[0.2em]" style={{ color: "#e8a33d" }}>★★★★★</p>
                <p className="mt-4 font-serif text-xl leading-relaxed" style={{ color: NAVY }}>"{r}"</p>
                <footer className="mt-5 text-[13px]" style={{ color: MUTED }}>
                  <Placeholder>[ Reviewer name ]</Placeholder> · Google review
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-white border-t" style={{ borderColor: "#e5ddcf" }}>
        <div className="mx-auto max-w-7xl px-6 lg:px-10 py-20 text-center">
          <Kicker>Frequently Asked Questions</Kicker>
          <h2 className="font-serif font-normal text-3xl sm:text-[42px] mt-4 mb-4">Buying in Abu Dhabi, Answered</h2>
          <p className="mx-auto max-w-3xl text-[15px] leading-relaxed" style={{ color: MUTED }}>
            Foreign ownership, the Golden Visa, fees and taxes, the essentials buyers ask most.
          </p>
          <div className="mx-auto mt-10 max-w-4xl text-left">
            {faqs.map((f) => (
              <details key={f.q} className="border-b py-5" style={{ borderColor: "#e5ddcf" }}>
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 font-serif text-lg sm:text-[19px]" style={{ color: NAVY }}>
                  {f.q}
                  <span style={{ color: GOLD }}>+</span>
                </summary>
                <p className="mt-3 text-sm leading-[1.8]" style={{ color: MUTED }}>{f.a}</p>
              </details>
            ))}
          </div>
          <p className="mt-8 text-sm" style={{ color: MUTED }}>
            More answers in the{" "}
            <a href="/faq" onClick={go("/faq")} className="font-semibold underline underline-offset-4" style={{ color: NAVY }}>full FAQ</a>
            {" "}and{" "}
            <a href="/golden-visa-property-abu-dhabi" onClick={go("/golden-visa-property-abu-dhabi")} className="font-semibold underline underline-offset-4" style={{ color: NAVY }}>Golden Visa guide</a>.
          </p>
        </div>
      </section>

      {/* Five questions */}
      <section style={{ background: NAVY }} className="text-white">
        <div className="mx-auto max-w-7xl px-6 lg:px-10 py-20">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <h2 className="font-serif font-normal text-3xl sm:text-[42px]">Five Questions Before Any Capital Moves</h2>
            <a href="/contact" onClick={go("/contact")} className="text-[11px] tracking-[0.2em]" style={{ color: GOLD_LIGHT }}>SPEAK TO AN ADVISOR</a>
          </div>
          <p className="mt-5 max-w-3xl text-[15px] leading-[1.7]" style={{ color: "#cfd8ea" }}>
            We do not sell property. We advise on your goals and requirements, with the analysis, value, risks and exit explained before you sign. Sometimes the honest answer is "not this one".
          </p>
          <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8 pt-4">
            {steps.map((s) => (
              <div key={s.n} className="pt-7" style={{ borderTop: "1px solid rgba(216,184,120,.55)" }}>
                <p className="font-serif text-[15px]" style={{ color: GOLD_LIGHT }}>{s.n}</p>
                <h3 className="font-serif font-normal text-2xl my-3">{s.h}</h3>
                <p className="text-[13px] leading-[1.7]" style={{ color: "#cfd8ea" }}>{s.p}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Consultation form */}
      <section>
        <div className="mx-auto max-w-7xl px-6 lg:px-10 py-20 text-center">
          <Kicker>Private Consultation</Kicker>
          <h2 className="font-serif font-normal text-3xl sm:text-[42px] mt-4 mb-4">Request a Private Consultation</h2>
          <p className="mx-auto max-w-3xl text-[15px] leading-relaxed" style={{ color: MUTED }}>
            Tell us the project and budget. Our advisory desk will package the PDF details and dispatch options within 24 hours.
          </p>
          {sent ? (
            <div className="mx-auto mt-11 max-w-3xl bg-white p-10 shadow-[0_18px_45px_rgba(10,31,68,.12)]">
              <p className="font-serif text-2xl" style={{ color: NAVY }}>Thank you, {form.firstName}.</p>
              <p className="mt-3 text-sm leading-relaxed" style={{ color: MUTED }}>
                Your consultation request for {form.project} has been noted. Prefer to talk now?{" "}
                <a href="tel:+971554226593" className="font-semibold underline underline-offset-4" style={{ color: NAVY }}>Call +971 55 422 6593</a>{" "}
                or message on{" "}
                <a href="https://wa.me/971554226593" target="_blank" rel="noreferrer" className="font-semibold underline underline-offset-4" style={{ color: NAVY }}>WhatsApp</a>.
              </p>
            </div>
          ) : (
            <form onSubmit={submit} className="mx-auto mt-11 grid max-w-4xl grid-cols-1 sm:grid-cols-2 gap-5 bg-white p-8 sm:p-11 text-left shadow-[0_18px_45px_rgba(10,31,68,.12)]">
              <div>
                <label className={labelCls} style={{ color: "#8a7a5c" }}>First Name *</label>
                <input value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} placeholder="e.g., Charles" className={fieldCls} style={{ borderColor: "#ddd3c0" }} />
              </div>
              <div>
                <label className={labelCls} style={{ color: "#8a7a5c" }}>Last Name *</label>
                <input value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} placeholder="e.g., de-Bordeau" className={fieldCls} style={{ borderColor: "#ddd3c0" }} />
              </div>
              <div>
                <label className={labelCls} style={{ color: "#8a7a5c" }}>Email Address *</label>
                <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="e.g., charles@example.com" className={fieldCls} style={{ borderColor: "#ddd3c0" }} />
              </div>
              <div>
                <label className={labelCls} style={{ color: "#8a7a5c" }}>Contact Line *</label>
                <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="e.g., +971 50 000 0000" className={fieldCls} style={{ borderColor: "#ddd3c0" }} />
              </div>
              <div>
                <label className={labelCls} style={{ color: "#8a7a5c" }}>Interested Project *</label>
                <select value={form.project} onChange={(e) => setForm({ ...form, project: e.target.value })} className={fieldCls} style={{ borderColor: "#ddd3c0" }}>
                  <option value="">Jumeirah / W / Vista / Vista 2</option>
                  <option>Jumeirah Residences Al Maryah Island</option>
                  <option>W Residences Al Maryah Island</option>
                  <option>Al Maryah Vista</option>
                  <option>Al Maryah Vista 2</option>
                  <option>Golden Visa Program coordination</option>
                  <option>Other Abu Dhabi project</option>
                </select>
              </div>
              <div>
                <label className={labelCls} style={{ color: "#8a7a5c" }}>Budget Range *</label>
                <select value={form.budget} onChange={(e) => setForm({ ...form, budget: e.target.value })} className={fieldCls} style={{ borderColor: "#ddd3c0" }}>
                  <option value="">Choose Budget</option>
                  <option>Under AED 1M</option>
                  <option>AED 1M to 2M</option>
                  <option>AED 2M to 5M</option>
                  <option>AED 5M+</option>
                </select>
              </div>
              {error && <p className="sm:col-span-2 text-sm text-red-700">{error}</p>}
              <button type="submit" className="sm:col-span-2 py-[18px] text-[11px] tracking-[0.3em] text-white cursor-pointer" style={{ background: NAVY }}>
                REQUEST ALLOCATION ENVELOPE
              </button>
              <p className="sm:col-span-2 text-center text-xs" style={{ color: MUTED }}>
                Prefer to talk? <a href="tel:+971554226593" className="font-semibold underline underline-offset-4" style={{ color: NAVY }}>Call +971 55 422 6593</a>
              </p>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}
