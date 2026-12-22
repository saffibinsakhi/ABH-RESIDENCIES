import React, { useState, useEffect, useRef, FormEvent } from "react";
import { 
  Menu, 
  X, 
  Phone, 
  MessageCircle, 
  MapPin, 
  Bed, 
  Bath, 
  Maximize2, 
  ArrowRight, 
  Check, 
  ChevronDown, 
  ChevronLeft, 
  ChevronRight, 
  Loader2, 
  Building2, 
  Clock, 
  DollarSign, 
  SlidersHorizontal,
  ThumbsUp,
  Award,
} from "lucide-react";

import { statItems, lifestyleItems } from "./data";
import { catalogueProperties } from "./seo/projects/catalogue";
import { faqItems } from "./blogData";
import { Property, LeadFormData } from "./types";

// Dynamic sub-page modules
import FAQPage from "./components/FAQPage";
import AboutPage from "./components/AboutPage";
import ContactPage from "./components/ContactPage";
import BlogPage from "./components/BlogPage";
import JumeirahResidencesPage from "./components/JumeirahResidencesPage";
import AlMaryahIslandPage from "./components/AlMaryahIslandPage";
import BuyPage from "./components/BuyPage";
import AdminPanel from "./components/AdminPanel";
import InterestPopup from "./components/InterestPopup";
import LandingPage from "./components/LandingPage";
import SeoPage from "./components/SeoPage";
import { seoPageMap } from "./seo/index";

const WHATSAPP_NUMBER = "971554226593";

async function submitLeadToAPI(data: Record<string, any>) {
  try {
    await fetch("/api/submit-lead", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
  } catch (_) {
    console.log("[Lead]", data);
  }
}

export default function App() {
  // --- CORE SYSTEM ROUTING ---
  const [currentPath, setCurrentPath] = useState<string>("/");
  const [blogSlug, setBlogSlug] = useState<string>("");

  useEffect(() => {
    // Setup initial path and popstate synchronization
    const handleLocationChange = () => {
      let pathname = window.location.pathname;
      // Normalize trailing slash
      if (pathname.length > 1 && pathname.endsWith("/")) {
        pathname = pathname.slice(0, -1);
      }
      
      // Check for deep blog slugs e.g., /blog/some-post-slug
      if (pathname.startsWith("/blog/") && pathname.length > 6) {
        setBlogSlug(pathname.slice(6));
        setCurrentPath("/blog");
      } else {
        setBlogSlug("");
        setCurrentPath(pathname || "/");
      }

      // Smooth scroll to top instantly on routing
      window.scrollTo({ top: 0, behavior: "instant" });
      setIsMobileMenuOpen(false);
    };

    window.addEventListener("popstate", handleLocationChange);
    // Trigger on boot
    handleLocationChange();

    return () => {
      window.removeEventListener("popstate", handleLocationChange);
    };
  }, []);

  // Standard safe navigator helper
  const navigate = (path: string) => {
    let normalized = path;
    if (normalized.length > 1 && normalized.endsWith("/")) {
      normalized = normalized.slice(0, -1);
    }
    window.history.pushState({}, "", normalized);
    
    // Trigger manual popstate listeners
    if (normalized.startsWith("/blog/") && normalized.length > 6) {
      setBlogSlug(normalized.slice(6));
      setCurrentPath("/blog");
    } else {
      setBlogSlug("");
      setCurrentPath(normalized || "/");
    }
    window.scrollTo({ top: 0, behavior: "instant" });
    setIsMobileMenuOpen(false);
  };

  // --- GENERAL STATE & DIALOGS ---
  const [isHeaderScrolled, setIsHeaderScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  // Custom property detail state
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);
  const [isCallbackModalOpen, setIsCallbackModalOpen] = useState(false);
  const [callbackNumber, setCallbackNumber] = useState("");
  const [callbackSubmitted, setCallbackSubmitted] = useState(false);
  const [callbackError, setCallbackError] = useState(false);

  // Property Modal Form lead state
  const [propertyFormData, setPropertyFormData] = useState({
    name: "",
    email: "",
    phone: "",
    consent: true
  });
  const [propertyFormErrors, setPropertyFormErrors] = useState<Record<string, boolean>>({});
  const [isSubmittingPropertyLead, setIsSubmittingPropertyLead] = useState(false);
  const [isSubmitPropertyLeadSuccess, setIsSubmitPropertyLeadSuccess] = useState(false);

  // General Consultation form state (for contact / homepage forms)
  const [generalFormData, setGeneralFormData] = useState<LeadFormData>({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    nationality: "",
    budgetRange: "",
    propertyInterest: "",
    message: "",
    consent: true,
  });
  const [generalFormErrors, setGeneralFormErrors] = useState<Record<string, boolean>>({});
  const [isSubmittingGeneral, setIsSubmittingGeneral] = useState(false);
  const [isSubmitGeneralSuccess, setIsSubmitGeneralSuccess] = useState(false);

  // Search logic state (passed to BuyPage)
  const [searchType, setSearchType] = useState<string>("");
  const [searchLocation, setSearchLocation] = useState<string>("");
  const [searchStatus, setSearchStatus] = useState<string>("");
  // The catalogue is generated from the verified project data (src/seo/projects), so every card has its own page.
  const allProperties: Property[] = catalogueProperties;
  const allPropertiesRef = useRef<Property[]>(catalogueProperties);
  const [filteredProperties, setFilteredProperties] = useState<Property[]>(catalogueProperties);
  const [activeTab, setActiveTab] = useState<string>("All");

  // Comprehensive SEO — per-route meta, OG/Twitter, JSON-LD structured data
  useEffect(() => {
    const SITE = "https://residenceabudhabi.com";
    const heroImg = `${SITE}/jumeirah-hero.png`;

    // ── Helpers ──────────────────────────────────────────────────────────────
    const setMeta = (selector: string, val: string) => {
      let el = document.querySelector(selector) as HTMLMetaElement | null;
      if (!el) {
        el = document.createElement("meta");
        const m = selector.match(/\[([a-z:_-]+)="([^"]+)"\]/);
        if (m) el.setAttribute(m[1], m[2]);
        document.head.appendChild(el);
      }
      el.setAttribute("content", val);
    };
    const setLink = (rel: string, val: string) => {
      let el = document.querySelector(`link[rel="${rel}"]`) as HTMLLinkElement | null;
      if (!el) { el = document.createElement("link"); el.setAttribute("rel", rel); document.head.appendChild(el); }
      el.setAttribute("href", val);
    };
    const setJsonLd = (id: string, data: object) => {
      let el = document.getElementById(id);
      if (!el) { el = document.createElement("script"); el.id = id; el.setAttribute("type", "application/ld+json"); document.head.appendChild(el); }
      el.textContent = JSON.stringify(data);
    };
    const breadcrumb = (items: { name: string; url: string }[]) => ({
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      "itemListElement": [
        { "@type": "ListItem", "position": 1, "name": "Home", "item": SITE },
        ...items.map((it, i) => ({ "@type": "ListItem", "position": i + 2, "name": it.name, "item": it.url }))
      ]
    });

    // ── Shared organisation entity ─────────────────────────────────────────
    const orgSchema = {
      "@context": "https://schema.org",
      "@type": "RealEstateAgent",
      "@id": `${SITE}/#organization`,
      "name": "AD Residences",
      "alternateName": "AD Residences",
      "url": SITE,
      "logo": `${SITE}/favicon.svg`,
      "image": heroImg,
      "telephone": "+971554226593",
      "email": "pranav@residenceabudhabi.com",
      "address": { "@type": "PostalAddress", "streetAddress": "Al Maryah Island", "addressLocality": "Abu Dhabi", "addressCountry": "AE" },
      "areaServed": { "@type": "City", "name": "Abu Dhabi" },
      "openingHours": "Mo-Sa 09:00-19:00"
    };

    let title = "";
    let description = "";
    let keywords = "";
    let ogImage = heroImg;
    const path = currentPath;
    const canonicalUrl = `${SITE}${path === "/" ? "" : path}`;
    let schemas: object[] = [orgSchema];

    // ── Per-route SEO data ─────────────────────────────────────────────────
    if (path === "/") {
      title = "Abu Dhabi Property Advisory & Branded Residences | AD Residences";
      description = "AD Residences is a founder-led Abu Dhabi property advisory helping buyers compare branded, ready and off-plan homes, with a focus on Al Maryah Island. Enquire.";
      keywords = "luxury real estate Abu Dhabi, Jumeirah Residences Al Maryah Island, off-plan property Abu Dhabi 2026, Golden Visa property UAE, branded residences Abu Dhabi, buy apartment Abu Dhabi";
      schemas = [{
        "@context": "https://schema.org",
        "@graph": [
          orgSchema,
          { "@type": "WebSite", "@id": `${SITE}/#website`, "url": SITE, "name": "AD Residences",
            "potentialAction": { "@type": "SearchAction", "target": `${SITE}/buy?q={search_term_string}`, "query-input": "required name=search_term_string" }
          }
        ]
      }];

    } else if (path === "/properties/jumeirah-residences") {
      title = "Jumeirah Residences Al Maryah Island Abu Dhabi | Homes & Availability";
      description = "Jumeirah Residences Al Maryah Island by Emirates Developments with Jumeirah: one to four bedroom apartments and five bedroom penthouses. Request availability with AD Residences.";
      keywords = "Jumeirah Residences Al Maryah Island, Jumeirah Residences Abu Dhabi price, Jumeirah Residences apartments for sale, buy Jumeirah Residences Abu Dhabi, Jumeirah branded residences UAE, Jumeirah Residences floor plan";
      schemas = [
        orgSchema,
        { "@context": "https://schema.org", "@type": "Apartment",
          "name": "Jumeirah Residences Al Maryah Island",
          "description": "Ultra-luxury branded residences on Al Maryah Island, Abu Dhabi, by Emirates Developments in partnership with Jumeirah. 1–4 bedroom apartments and penthouses.",
          "url": `${SITE}/properties/jumeirah-residences`,
          "image": heroImg,
          "address": { "@type": "PostalAddress", "streetAddress": "Al Maryah Island", "addressLocality": "Abu Dhabi", "addressCountry": "AE" },
          "geo": { "@type": "GeoCoordinates", "latitude": "24.4967", "longitude": "54.3779" }
        },
        breadcrumb([{ name: "Jumeirah Residences", url: `${SITE}/properties/jumeirah-residences` }])
      ];

    } else if (path === "/properties/al-maryah-island") {
      title = "Al Maryah Island Abu Dhabi | Property Guide, Investment & Lifestyle";
      description = "Al Maryah Island — Abu Dhabi's premier financial and residential district. Branded and non-branded apartments, ADGM, freehold ownership. Area guide by AD Residences.";
      keywords = "Al Maryah Island property for sale, buy apartment Al Maryah Island Abu Dhabi, Al Maryah Island real estate, luxury properties Al Maryah Island, invest Al Maryah Island";
      schemas = [
        orgSchema,
        { "@context": "https://schema.org", "@type": "Place",
          "name": "Al Maryah Island", "description": "Abu Dhabi's premier financial hub and residential island, home to Jumeirah Residences, luxury hotels, and global financial institutions.",
          "geo": { "@type": "GeoCoordinates", "latitude": "24.4967", "longitude": "54.3779" },
          "address": { "@type": "PostalAddress", "streetAddress": "Al Maryah Island", "addressLocality": "Abu Dhabi", "addressCountry": "AE" }
        },
        breadcrumb([{ name: "Al Maryah Island", url: `${SITE}/properties/al-maryah-island` }])
      ];

    } else if (path === "/buy") {
      title = "Buy Luxury Property Abu Dhabi | Off-Plan & Ready Apartments | AD Residences";
      description = "Browse luxury apartments and penthouses for sale in Abu Dhabi. Off-plan and ready properties across Al Maryah Island & Jumeirah Residences. Talk to an AD Residences advisor today.";
      keywords = "buy luxury property Abu Dhabi, off-plan apartments Abu Dhabi 2026, ready properties Abu Dhabi, apartments for sale Abu Dhabi, luxury penthouses Abu Dhabi, best off-plan investment Abu Dhabi";
      schemas = [orgSchema, breadcrumb([{ name: "Buy Property", url: `${SITE}/buy` }])];

    } else if (path === "/faq") {
      title = "Abu Dhabi Real Estate FAQ | Foreigners, Golden Visa & Off-Plan | AD Residences";
      description = "Answers to buying property in Abu Dhabi as a foreigner: freehold zones, Golden Visa eligibility, off-plan payment plans, fees, and Jumeirah Residences. Expert Q&A by AD Residences.";
      keywords = "can foreigners buy property Abu Dhabi, Golden Visa UAE property AED 2 million, off-plan property Abu Dhabi explained, Abu Dhabi property buying fees 2026, freehold investment zones Abu Dhabi, Jumeirah Residences FAQ";
      schemas = [
        orgSchema,
        { "@context": "https://schema.org", "@type": "FAQPage",
          // Single source of truth shared with FAQPage.tsx — see src/blogData.ts's faqItems.
          "mainEntity": faqItems.map((item) => ({
            "@type": "Question", "name": item.question,
            "acceptedAnswer": { "@type": "Answer", "text": item.answer }
          }))
        },
        breadcrumb([{ name: "FAQ", url: `${SITE}/faq` }])
      ];

    } else if (path === "/about") {
      title = "About AD Residences | Abu Dhabi Luxury Real Estate Advisors";
      description = "Meet Pranav Chaudhary, AD Residences' lead advisor — Abu Dhabi's premier luxury real estate agency. Expert in Jumeirah Residences, Al Maryah Island, and Golden Visa property investment.";
      keywords = "Pranav Chaudhary real estate Abu Dhabi, AD Residences about, luxury real estate agency Abu Dhabi, Al Maryah Island property agency, Jumeirah Residences agent Abu Dhabi, real estate advisory UAE";
      schemas = [
        orgSchema,
        { "@context": "https://schema.org", "@type": "Person",
          "name": "Pranav Chaudhary", "jobTitle": "Real Estate Advisor",
          "worksFor": { "@id": `${SITE}/#organization` },
          "url": `${SITE}/about`, "image": `${SITE}/pranav-portrait.png`
        },
        breadcrumb([{ name: "About", url: `${SITE}/about` }])
      ];

    } else if (path === "/contact") {
      title = "Contact AD Residences | Book a Private Briefing in Abu Dhabi";
      description = "Get in touch with AD Residences on Al Maryah Island, Abu Dhabi. Book a private property briefing, arrange a viewing, or receive Golden Visa consultation. WhatsApp, call, or email.";
      keywords = "contact real estate agent Abu Dhabi, book property viewing Abu Dhabi, Golden Visa consultation Abu Dhabi, AD Residences contact, WhatsApp real estate Abu Dhabi";
      schemas = [orgSchema, breadcrumb([{ name: "Contact", url: `${SITE}/contact` }])];

    } else if (path === "/blog") {
      title = "Abu Dhabi Real Estate Blog | Market Insights & Investment Guides";
      description = "Expert insights on the Abu Dhabi property market. In-depth investment guides, area profiles, off-plan project news, and market analysis updated daily by AD Residences.";
      keywords = "Abu Dhabi real estate market 2026, off-plan investment Abu Dhabi, Al Maryah Island property news, Jumeirah Residences update, Abu Dhabi property prices 2026, real estate blog Abu Dhabi";
      schemas = [
        orgSchema,
        { "@context": "https://schema.org", "@type": "Blog",
          "name": "AD Residences Real Estate Blog", "url": `${SITE}/blog`,
          "publisher": { "@id": `${SITE}/#organization` },
          "description": "Daily AI-powered market insights and investment guides for Abu Dhabi real estate."
        },
        breadcrumb([{ name: "Blog", url: `${SITE}/blog` }])
      ];

    } else if (path === "/golden-visa-property-abu-dhabi") {
      title = "Golden Visa Property Abu Dhabi | AED 2M+ Eligible Homes | AD Residences";
      description = "Secure a UAE Golden Visa through Abu Dhabi property. AED 2M minimum, 10-year residency, freehold zones. Homes priced at AED 2M or more qualify. Expert guidance by AD Residences.";
      keywords = "Golden Visa property Abu Dhabi, UAE Golden Visa real estate, buy property Golden Visa UAE 2026, AED 2 million Golden Visa, 10 year residency UAE property, Golden Visa Abu Dhabi eligibility, how to get Golden Visa UAE";
      schemas = [orgSchema, breadcrumb([{ name: "Golden Visa Property", url: `${SITE}/golden-visa-property-abu-dhabi` }])];

    } else if (path === "/off-plan-properties-abu-dhabi") {
      title = "Off-Plan Properties Abu Dhabi 2026 | New Launches & Payment Plans | AD Residences";
      description = "Invest in Abu Dhabi's top off-plan developments. Flexible payment plans, below-market launch prices, and high ROI. Abu Dhabi's leading agency for Al Maryah Island and Jumeirah Residences.";
      keywords = "off-plan property Abu Dhabi 2026, new off-plan launches Abu Dhabi, buy off-plan apartment Abu Dhabi, best off-plan projects Abu Dhabi, off-plan payment plan UAE, off-plan investment ROI Abu Dhabi";
      schemas = [orgSchema, breadcrumb([{ name: "Off-Plan Properties", url: `${SITE}/off-plan-properties-abu-dhabi` }])];

    } else if (path === "/branded-residences-abu-dhabi") {
      title = "Branded Residences Abu Dhabi | Jumeirah Five-Star Managed Homes | AD Residences";
      description = "Discover Abu Dhabi's finest branded residences — hotel-managed luxury apartments with five-star amenities. Jumeirah Residences Al Maryah Island is the flagship branded project in the UAE capital.";
      keywords = "branded residences Abu Dhabi, luxury branded apartments UAE, hotel managed residences Abu Dhabi, Jumeirah branded residences, five-star residences Abu Dhabi, best branded properties UAE 2026";
      schemas = [orgSchema, breadcrumb([{ name: "Branded Residences", url: `${SITE}/branded-residences-abu-dhabi` }])];
    } else {
      // ── Dynamic SEO pages lookup ─────────────────────────────────────
      const slug = path.startsWith("/") ? path.slice(1) : path;
      const seoPage = seoPageMap[slug];
      if (seoPage) {
        title = seoPage.title;
        description = seoPage.description;
        keywords = seoPage.keywords;
        const faqSchema = seoPage.faq && seoPage.faq.length > 0
          ? [{
              "@context": "https://schema.org",
              "@type": "FAQPage",
              "mainEntity": seoPage.faq.map(f => ({
                "@type": "Question",
                "name": f.question,
                "acceptedAnswer": { "@type": "Answer", "text": f.answer }
              }))
            }]
          : [];
        const articleSchema = seoPage.published
          ? [{
              "@context": "https://schema.org",
              "@type": "Article",
              "headline": seoPage.headline,
              "description": seoPage.description,
              "datePublished": seoPage.published,
              "dateModified": seoPage.published,
              "author": { "@type": "Organization", "name": "AD Residences", "url": SITE },
              "publisher": { "@type": "Organization", "name": "AD Residences", "url": SITE },
              "mainEntityOfPage": `${SITE}${path}`
            }]
          : [];
        schemas = [
          orgSchema,
          ...articleSchema,
          ...faqSchema,
          breadcrumb([{ name: seoPage.headline, url: `${SITE}${path}` }])
        ];
      }
    }

    // ── Apply everything to document.head ────────────────────────────────
    document.title = title;
    setMeta('meta[name="description"]', description);
    setMeta('meta[name="keywords"]', keywords);
    setLink("canonical", canonicalUrl);

    // Open Graph — update on every navigation
    setMeta('meta[property="og:title"]', title);
    setMeta('meta[property="og:description"]', description);
    setMeta('meta[property="og:url"]', canonicalUrl);
    setMeta('meta[property="og:image"]', ogImage);

    // Twitter Card — update on every navigation
    setMeta('meta[name="twitter:title"]', title);
    setMeta('meta[name="twitter:description"]', description);
    setMeta('meta[name="twitter:image"]', ogImage);

    // JSON-LD — one <script> tag per schema object
    schemas.forEach((schema, i) => setJsonLd(`jsonld-schema-${i}`, schema));

  }, [currentPath, blogSlug]);

  // Handle sticky scrolling on scroll thresholds
  useEffect(() => {
    const handleScroll = () => {
      setIsHeaderScrolled(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Sync Search Filters (for homepage or buy pages)
  // Uses ref so allProperties stays out of the dependency array (avoids stale-closure warning)
  useEffect(() => {
    let result = allPropertiesRef.current;
    if (searchType) {
      result = result.filter(p => (p.unitTypes && p.unitTypes.length ? p.unitTypes : [p.type]).some(t => t.toLowerCase() === searchType.toLowerCase()));
    }
    if (searchLocation) {
      result = result.filter(p => p.area.toLowerCase() === searchLocation.toLowerCase());
    }
    if (searchStatus) {
      result = result.filter(p => p.badge === searchStatus);
    }
    setFilteredProperties(result);
  }, [searchType, searchLocation, searchStatus]);

  const handleCatalogSearch = (e: FormEvent) => {
    e.preventDefault();
    navigate("/buy");
  };

  const handleResetSearch = () => {
    setSearchType("");
    setSearchLocation("");
    setSearchStatus("");
    setActiveTab("All");
  };

  // Keep tab highlight in sync when type dropdown changes directly
  useEffect(() => {
    const valid = ["Apartment", "Penthouse", "Villa", "Townhouse", "Studio"];
    setActiveTab(valid.includes(searchType) ? searchType : "All");
  }, [searchType]);

  // Tabs set the type filter directly — keeps everything in sync
  const handleTabChange = (tabName: string) => {
    setSearchType(tabName === "All" ? "" : tabName);
  };

  // WhatsApp helper
  const handleWhatsAppClick = (message = "Hello, I am reviewing properties at AD Residences and wish to speak to an expert.") => {
    const encoded = encodeURIComponent(message);
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encoded}`, "_blank");
  };

  // Lead submission handlers
  const handleGeneralSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const errors: Record<string, boolean> = {};

    if (!generalFormData.firstName.trim()) errors.firstName = true;
    if (!generalFormData.lastName.trim()) errors.lastName = true;
    if (!generalFormData.email.trim() || !generalFormData.email.includes("@")) errors.email = true;
    if (!generalFormData.phone.trim()) errors.phone = true;
    if (!generalFormData.nationality.trim()) errors.nationality = true;
    if (!generalFormData.budgetRange) errors.budgetRange = true;
    if (!generalFormData.propertyInterest) errors.propertyInterest = true;
    if (!generalFormData.consent) errors.consent = true;

    if (Object.keys(errors).length > 0) {
      setGeneralFormErrors(errors);
      setTimeout(() => setGeneralFormErrors({}), 3000);
      return;
    }

    setGeneralFormErrors({});
    setIsSubmittingGeneral(true);
    await submitLeadToAPI({ type: "general_consultation", ...generalFormData });
    setIsSubmittingGeneral(false);
    setIsSubmitGeneralSuccess(true);
  };

  const handleResetGeneralForm = () => {
    setGeneralFormData({
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      nationality: "",
      budgetRange: "",
      propertyInterest: "",
      message: "",
      consent: true,
    });
    setIsSubmitGeneralSuccess(false);
  };

  const handlePropertyInquirySubmit = async (e: FormEvent) => {
    e.preventDefault();
    const errors: Record<string, boolean> = {};

    if (!propertyFormData.name.trim()) errors.name = true;
    if (!propertyFormData.email.trim() || !propertyFormData.email.includes("@")) errors.email = true;
    if (!propertyFormData.phone.trim()) errors.phone = true;
    if (!propertyFormData.consent) errors.consent = true;

    if (Object.keys(errors).length > 0) {
      setPropertyFormErrors(errors);
      setTimeout(() => setPropertyFormErrors({}), 3000);
      return;
    }

    setPropertyFormErrors({});
    setIsSubmittingPropertyLead(true);
    await submitLeadToAPI({
      type: "property_inquiry",
      ...propertyFormData,
      propertyId: selectedProperty?.id,
      propertyName: selectedProperty?.name,
      propertyPrice: selectedProperty?.price,
    });
    setIsSubmittingPropertyLead(false);
    setIsSubmitPropertyLeadSuccess(true);
  };

  const handleResetPropertyInquiry = () => {
    setPropertyFormData({
      name: "",
      email: "",
      phone: "",
      consent: true
    });
    setIsSubmitPropertyLeadSuccess(false);
  };

  const handleCallbackSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!callbackNumber.trim() || callbackNumber.length < 7) {
      setCallbackError(true);
      setTimeout(() => setCallbackError(false), 3000);
      return;
    }
    
    setCallbackError(false);
    await submitLeadToAPI({ type: "callback_request", phone: callbackNumber });
    setCallbackSubmitted(true);
    setTimeout(() => {
      setIsCallbackModalOpen(false);
      setCallbackSubmitted(false);
      setCallbackNumber("");
    }, 3500);
  };

  const handleTargetSelectionFromPage = (propId: string) => {
    const match = allProperties.find(p => p.id === propId);
    if (match) {
      setSelectedProperty(match);
      handleResetPropertyInquiry();
    }
  };

  // Lifestyle horiz slider
  const sliderRef = useRef<HTMLDivElement>(null);
  const scrollSlider = (direction: "left" | "right") => {
    if (sliderRef.current) {
      const scrollAmount = 360;
      sliderRef.current.scrollBy({
        left: direction === "left" ? -scrollAmount : scrollAmount,
        behavior: "smooth"
      });
    }
  };

  return (
    <div className="min-h-screen bg-white text-[#1A1A1A] font-sans antialiased selection:bg-[#C9A96E] selection:text-white relative">
      {currentPath !== "/admin" && <div className="h-1 bg-[#C9A96E] w-full z-50 fixed top-0 left-0" />}

      {/* --- TOP HEADER NAVIGATION (hidden on admin) --- */}
      {currentPath !== "/admin" && <nav 
        className={`fixed top-1 left-0 right-0 z-40 transition-all duration-300 ${
          isHeaderScrolled 
            ? "bg-white/95 backdrop-blur-md border-b border-[#EAE6DF] shadow-md py-3" 
            : "bg-white/84 backdrop-blur-sm border-b border-[#EAE6DF]/40 py-4"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex justify-between items-center">
          
          <div className="flex items-center space-x-3">
            <button 
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-1 text-[#1A1A1A] hover:text-[#C9A96E] transition-colors focus:outline-none cursor-pointer"
              aria-label="Toggle navigation"
            >
              {isMobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
            
            <a href="/" onClick={(e) => { e.preventDefault(); navigate("/"); }} className="flex flex-col text-left focus:outline-none cursor-pointer">
              <span className="font-serif text-base sm:text-xl font-bold tracking-[0.08em] text-[#1A1A1A] hover:opacity-90 whitespace-nowrap">
                AD Residences
              </span>
              <span className="text-[7px] font-sans tracking-[0.2em] text-[#C9A96E] uppercase font-bold leading-none mt-0.5 whitespace-nowrap">
                Luxury Real Estate
              </span>
            </a>
          </div>

          {/* Desktop navigation links — single line */}
          <div className="hidden xl:flex items-center" style={{gap: "20px"}}>
            {[
              { label: "Buy", path: "/buy" },
              { label: "Projects", path: "/projects" },
              { label: "Jumeirah", path: "/jumeirah-residences-al-maryah-island" },
              { label: "Al Maryah", path: "/properties/al-maryah-island" },
              { label: "Blog", path: "/blog" },
              { label: "About", path: "/about" },
              { label: "Contact", path: "/contact" },
              { label: "FAQ", path: "/faq" },
            ].map(({ label, path }) => (
              <a
                key={path}
                href={path}
                onClick={(e) => { e.preventDefault(); navigate(path); }}
                className={`text-[10px] uppercase font-bold tracking-widest cursor-pointer whitespace-nowrap ${currentPath === path ? "text-[#C9A96E]" : "text-gray-600 hover:text-[#C9A96E]"}`}
              >
                {label}
              </a>
            ))}
          </div>

          <div className="flex items-center space-x-3">
            <button 
              onClick={() => setIsCallbackModalOpen(true)}
              className="p-2 border border-[#EAE6DF] hover:border-[#C9A96E] hover:bg-[#F8F6F2] text-[#1A1A1A] transition-all rounded-none cursor-pointer"
              title="Request VIP Call Back"
            >
              <Phone size={16} className="text-[#1C2B4A]" />
            </button>
            
            <button 
              onClick={() => navigate("/contact")}
              className="hidden sm:inline-block bg-[#1C2B4A] hover:bg-[#131E33] text-white text-[10px] font-bold tracking-widest uppercase px-4 py-2.5 transition-all select-none cursor-pointer"
            >
              VIP MEETING
            </button>
          </div>

        </div>

        {/* Mobile menu drawer panel */}
        {isMobileMenuOpen && (
          <div className="fixed inset-0 top-[60px] bg-black/40 backdrop-blur-sm z-30 lg:hidden" onClick={() => setIsMobileMenuOpen(false)}>
            <div className="bg-white max-w-[280px] w-full h-[100dvh] p-6 shadow-2xl flex flex-col justify-between" onClick={(e) => e.stopPropagation()}>
              <div className="space-y-6">
                <div className="border-b border-[#EAE6DF] pb-4">
                  <span className="font-serif text-base font-bold text-[#1A1A1A] tracking-wider">AD Residences</span>
                  <span className="text-[8px] text-[#C9A96E] uppercase tracking-widest block font-bold">DISCREET REALTY ADVISORY</span>
                </div>

                <div className="flex flex-col space-y-3.5 text-xs font-semibold uppercase tracking-widest">
                  <a href="/" onClick={(e) => { e.preventDefault(); navigate("/"); }} className="text-left hover:text-[#C9A96E] py-1">Home Portal</a>
                  <a href="/buy" onClick={(e) => { e.preventDefault(); navigate("/buy"); }} className="text-left hover:text-[#C9A96E] py-1">Buy Collection</a>
                  <a href="/projects" onClick={(e) => { e.preventDefault(); navigate("/projects"); }} className="text-left hover:text-[#C9A96E] py-1">Projects</a>
                  <a href="/jumeirah-residences-al-maryah-island" onClick={(e) => { e.preventDefault(); navigate("/jumeirah-residences-al-maryah-island"); }} className="text-left hover:text-[#C9A96E] py-1">Jumeirah Residences</a>
                  <a href="/properties/al-maryah-island" onClick={(e) => { e.preventDefault(); navigate("/properties/al-maryah-island"); }} className="text-left hover:text-[#C9A96E] py-1">Al Maryah Guide</a>
                  <a href="/blog" onClick={(e) => { e.preventDefault(); navigate("/blog"); }} className="text-left hover:text-[#C9A96E] py-1">Advisor Blogs</a>
                  <a href="/about" onClick={(e) => { e.preventDefault(); navigate("/about"); }} className="text-left hover:text-[#C9A96E] py-1">Our Story</a>
                  <a href="/contact" onClick={(e) => { e.preventDefault(); navigate("/contact"); }} className="text-left hover:text-[#C9A96E] py-1">Contact Headquarters</a>
                  <a href="/faq" onClick={(e) => { e.preventDefault(); navigate("/faq"); }} className="text-left hover:text-[#C9A96E] py-1">FAQ Matrix</a>
                </div>
              </div>

              <div className="border-t border-[#EAE6DF] pt-6 space-y-3.5 pb-20">
                <span className="text-[10px] text-gray-400 leading-relaxed font-light block">
                  Connect instantaneously with our direct bridge channel.
                </span>
                <button 
                  onClick={() => handleWhatsAppClick("Hello, please connect me immediately to the Abu Dhabi advisory team.")}
                  className="w-full bg-[#25D366] text-white py-2 text-[10px] font-bold tracking-widest uppercase flex items-center justify-center space-x-1"
                >
                  <MessageCircle size={12} />
                  <span>WHATSAPP SUPPORT</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </nav>}

      {/* --- INTEREST POPUP (blog, about, faq pages) --- */}
      {["/blog", "/about", "/faq"].includes(currentPath) && (
        <InterestPopup pageName={currentPath.replace("/", "")} />
      )}

      {/* --- CORE PAGE SWITCHER ROUTING --- */}
      <main className="z-10 relative">
        {currentPath === "/admin" && (
          <AdminPanel onNavigate={navigate} />
        )}
        {currentPath !== "/admin" && currentPath === "/" && (
          <div>
            {/* 1. Hero */}
            <section className="relative h-screen overflow-hidden">
              {/* Background photo: top anchored, never crops the dome */}
              <img
                src="/jumeirah-hero.png"
                alt="Jumeirah Residences branded tower on Al Maryah Island, Abu Dhabi waterfront near ADGM"
                className="absolute inset-0 w-full h-full object-cover object-top"
              />
              {/* Dark gradient at bottom for CTA legibility */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-transparent" />

              {/* Jumeirah logo — centered, uses mix-blend-mode to drop the black bg */}
              <div className="absolute inset-0 flex items-start pt-20 sm:items-center sm:pt-0 justify-center pointer-events-none">
                <img
                  src="/jumeirah-logo.png"
                  alt="Jumeirah Residences Al Maryah Island"
                  className="w-[70vw] sm:w-[50vw] md:w-[40vw] lg:w-[32vw] max-w-[520px]"
                  style={{ mixBlendMode: "screen" }}
                />
              </div>

              {/* Hero macro context: central entity, attributes, search intent */}
              <div className="absolute bottom-0 left-0 right-0 z-20">
                <div className="px-6 sm:px-10 pb-5 text-white">
                  <p className="text-[10px] font-bold tracking-[0.3em] uppercase text-[#C9A96E]">AD RESIDENCES ADVISORY · ABU DHABI, UAE</p>
                  <h1 className="mt-2 max-w-3xl font-serif text-2xl sm:text-4xl font-light leading-tight text-white">Abu Dhabi Property Advisory: Branded, Ready and Off-Plan Residences</h1>
                  <p className="mt-3 max-w-2xl text-sm sm:text-base text-white/90">AD Residences is a founder-led property advisory in Abu Dhabi, helping buyers compare branded, ready and off-plan residences across the emirate&apos;s freehold islands, with a specialisation in Al Maryah Island near ADGM. Its featured developments are <a href="/jumeirah-residences-al-maryah-island" onClick={(e) => { e.preventDefault(); navigate("/jumeirah-residences-al-maryah-island"); }} className="text-white font-semibold underline decoration-[#C9A96E] underline-offset-4 hover:text-[#C9A96E]">Jumeirah Residences</a> by Emirates Developments and <a href="/projects/w-residences-al-maryah-island" onClick={(e) => { e.preventDefault(); navigate("/projects/w-residences-al-maryah-island"); }} className="text-white font-semibold underline decoration-[#C9A96E] underline-offset-4 hover:text-[#C9A96E]">W Residences</a> by Taraf, both branded and off-plan, <a href="/projects/al-maryah-vista" onClick={(e) => { e.preventDefault(); navigate("/projects/al-maryah-vista"); }} className="text-white font-semibold underline decoration-[#C9A96E] underline-offset-4 hover:text-[#C9A96E]">Al Maryah Vista</a> by Reportage Properties, completed and ready, and <a href="/projects/al-maryah-vista-2" onClick={(e) => { e.preventDefault(); navigate("/projects/al-maryah-vista-2"); }} className="text-white font-semibold underline decoration-[#C9A96E] underline-offset-4 hover:text-[#C9A96E]">Al Maryah Vista 2</a>, the newer off-plan phase.</p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-0 border-t border-white/20">
                  <a
                    href="/projects"
                    onClick={(e) => { e.preventDefault(); navigate("/projects"); }}
                    className="flex items-center justify-between py-5 px-6 sm:px-10 bg-transparent text-white font-semibold text-xs tracking-[0.25em] uppercase hover:bg-white hover:text-gray-900 transition-colors cursor-pointer border-r border-white/10"
                  >
                    <span>EXPLORE ABU DHABI PROPERTIES</span>
                    <ChevronRight size={16} />
                  </a>
                  <a
                    href="/contact"
                    onClick={(e) => { e.preventDefault(); navigate("/contact"); }}
                    className="flex items-center justify-between py-5 px-6 sm:px-10 bg-[#1C2B4A]/90 text-white font-semibold text-xs tracking-[0.25em] uppercase hover:bg-[#131E33] transition-colors cursor-pointer"
                  >
                    <span>REQUEST A PROPERTY CONSULTATION</span>
                    <ArrowRight size={16} className="text-[#C9A96E]" />
                  </a>
                </div>
              </div>
            </section>

            {/* 2. Horizontal Search Bar */}
            <section className="bg-[#F8F6F2] py-8 border-b border-[#EAE6DF] relative z-20">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <form onSubmit={handleCatalogSearch} className="bg-white p-5 border border-[#EAE6DF] grid grid-cols-1 md:grid-cols-4 gap-4 items-end shadow-lg">
                  <div className="space-y-1.5">
                    <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest block">Unit Classification</span>
                    <select 
                      value={searchType} 
                      onChange={(e) => setSearchType(e.target.value)}
                      className="w-full bg-[#F8F6F2] text-xs font-semibold py-2.5 px-3 border border-[#EAE6DF] focus:border-[#C9A96E] focus:outline-none appearance-none rounded-none text-slate-900 cursor-pointer"
                    >
                      <option value="">All Types</option>
                      <option value="Apartment">Apartment</option>
                      <option value="Penthouse">Penthouse</option>
                      <option value="Villa">Villa</option>
                      <option value="Townhouse">Townhouse</option>
                      <option value="Studio">Studio</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest block">Geographic Quadrant</span>
                    <select 
                      value={searchLocation} 
                      onChange={(e) => setSearchLocation(e.target.value)}
                      className="w-full bg-[#F8F6F2] text-xs font-semibold py-2.5 px-3 border border-[#EAE6DF] focus:border-[#C9A96E] focus:outline-none appearance-none rounded-none text-slate-900 cursor-pointer"
                    >
                      <option value="">All Territories</option>
                      <option value="Al Maryah Island">Al Maryah Island</option>
                      <option value="Al Reem Island">Al Reem Island</option>
                      <option value="Saadiyat Island">Saadiyat Island</option>
                      <option value="Yas Island">Yas Island</option>
                      <option value="Al Raha Beach">Al Raha Beach</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest block">Status</span>
                    <select
                      value={searchStatus}
                      onChange={(e) => setSearchStatus(e.target.value)}
                      className="w-full bg-[#F8F6F2] text-xs font-semibold py-2.5 px-3 border border-[#EAE6DF] focus:border-[#C9A96E] focus:outline-none appearance-none rounded-none text-slate-900 cursor-pointer"
                    >
                      <option value="">Off-Plan and Ready</option>
                      <option value="Off-Plan">Off-Plan</option>
                      <option value="Ready">Ready (Secondary)</option>
                    </select>
                  </div>

                  <button 
                    type="submit"
                    className="w-full bg-[#1C2B4A] hover:bg-[#131E33] text-white text-[10px] font-bold tracking-widest uppercase py-3.5 px-4 text-center select-none transition-colors rounded-none cursor-pointer"
                  >
                    SEARCH HOLDINGS
                  </button>
                </form>
              </div>
            </section>

            {/* Trust strip: Dubai RERA framing, working office, reviews */}
            <section className="bg-white border-b border-[#EAE6DF]">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                <div className="border-l-[3px] border-[#C9A96E] pl-5">
                  <h2 className="text-[10px] font-bold tracking-[0.3em] uppercase text-[#8a7a5c]">Dubai Broker Registration</h2>
                  <p className="mt-2 font-serif text-xl text-[#1C2B4A]">RERA Registered Broker</p>
                  <p className="mt-1 text-xs text-gray-500">Livrichy Real Estate Brokerage L.L.C (Branch)</p>
                </div>
                <div className="border-l-[3px] border-[#C9A96E] pl-5">
                  <h2 className="text-[10px] font-bold tracking-[0.3em] uppercase text-[#8a7a5c]">Working Office</h2>
                  <p className="mt-2 font-serif text-xl text-[#1C2B4A]">Tamouh Tower, Al Reem Island</p>
                  <p className="mt-1 text-xs text-gray-500">Abu Dhabi</p>
                </div>
                <div className="border-l-[3px] border-[#C9A96E] pl-5">
                  <h2 className="text-[10px] font-bold tracking-[0.3em] uppercase text-[#8a7a5c]">Client Reviews</h2>
                  <p className="mt-2 font-serif text-xl text-[#1C2B4A]">5-Star Google Reviews</p>
                  <p className="mt-1 text-xs text-gray-500">From clients of Pranav Chaudhary</p>
                </div>
                <div className="border-l-[3px] border-[#C9A96E] pl-5">
                  <h2 className="text-[10px] font-bold tracking-[0.3em] uppercase text-[#8a7a5c]">Advisory First</h2>
                  <p className="mt-2 font-serif text-xl text-[#1C2B4A]">Compare Before You Enquire</p>
                  <p className="mt-1 text-xs text-gray-500">Prices, payment plans and handover dates</p>
                </div>
              </div>
            </section>

            {/* Four Al Maryah project cards */}
            <section className="py-20 bg-white">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center mb-14 space-y-3">
                  <span className="text-[#C9A96E] text-xs font-semibold tracking-[0.4em] uppercase block">Al Maryah Island Focus</span>
                  <h2 className="font-serif text-3xl sm:text-5xl font-light text-[#1A1A1A] tracking-tight">Four Al Maryah Island Residences, Compared Clearly</h2>
                  <p className="text-sm text-gray-500 max-w-2xl mx-auto leading-relaxed font-light">The four projects buyers ask us about most, each linked directly from the homepage with its price position, status and enquiry route.</p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {[
                    { tag: "OFF-PLAN · BRANDED", name: "Jumeirah Residences Al Maryah Island", desc: "Branded waterfront residences by Emirates Developments with Jumeirah, near ADGM.", price: "Sample 2BR unit AED 10,291,698", href: "/jumeirah-residences-al-maryah-island", img: "/projects/jumeirah-residences-al-maryah-island/1.jpg", alt: "Jumeirah Residences Al Maryah Island branded tower" },
                    { tag: "OFF-PLAN · BRANDED", name: "W Residences Al Maryah Island", desc: "The second big branded launch on Al Maryah Island, beside the Galleria, by Taraf.", price: "Price on request", href: "/projects/w-residences-al-maryah-island", img: "/projects/w-residences-al-maryah-island/1.jpg", alt: "W Residences Al Maryah Island branded residences" },
                    { tag: "READY · RESALE", name: "Al Maryah Vista", desc: "The most accessible way onto Al Maryah Island by Reportage Properties. Completed and ready to move in.", price: "Prices from AED 620,000", href: "/projects/al-maryah-vista", img: "/projects/al-maryah-vista/1.jpg", alt: "Al Maryah Vista completed residential building" },
                    { tag: "OFF-PLAN", name: "Al Maryah Vista 2", desc: "The follow-up phase for buyers who want Al Maryah at an earlier entry point.", price: "Price on request", href: "/projects/al-maryah-vista-2", img: "/projects/al-maryah-vista-2/1.jpg", alt: "Al Maryah Vista 2 off-plan residences" },
                  ].map((p) => (
                    <article key={p.href} className="bg-white border border-[#EAE6DF] shadow-sm hover:shadow-xl transition-shadow duration-500 group flex flex-col">
                      <a href={p.href} onClick={(e) => { e.preventDefault(); navigate(p.href); }} className="block aspect-[4/3] overflow-hidden">
                        <img src={p.img} alt={p.alt} loading="lazy" className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-500" />
                      </a>
                      <div className="p-6 flex flex-col flex-1">
                        <span className="text-[9px] font-bold tracking-[0.25em] text-[#C9A96E] uppercase">{p.tag}</span>
                        <h3 className="mt-2 font-serif text-xl font-light text-slate-900 leading-tight">
                          <a href={p.href} onClick={(e) => { e.preventDefault(); navigate(p.href); }} className="hover:text-[#C9A96E] transition-colors">{p.name}</a>
                        </h3>
                        <p className="mt-2 text-xs leading-relaxed text-gray-500 font-light flex-1">{p.desc}</p>
                        <div className="mt-5 pt-4 border-t border-[#F8F6F2] flex items-baseline justify-between gap-2">
                          <span className="text-xs font-semibold text-[#1C2B4A]">{p.price}</span>
                          <a href="/contact" onClick={(e) => { e.preventDefault(); navigate("/contact"); }} className="text-[9px] font-bold tracking-widest text-[#C9A96E] uppercase whitespace-nowrap">Enquire</a>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
                <p className="mt-6 text-center text-xs text-gray-500 font-light">Sample unit prices are specific units from broker sheets, not starting prices. A Seed Residences 1 bedroom sample is AED 2,300,000 with 40% before handover and 60% at handover in March 2031.</p>
              </div>
            </section>

            {/* Comparison table */}
            <section className="py-20 bg-[#F8F6F2]">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center mb-12 space-y-3">
                  <span className="text-[#C9A96E] text-xs font-semibold tracking-[0.4em] uppercase block">Buyer Comparison</span>
                  <h2 className="font-serif text-3xl sm:text-5xl font-light text-[#1A1A1A] tracking-tight">Al Maryah Island Projects at a Glance</h2>
                  <p className="text-sm text-gray-500 max-w-2xl mx-auto leading-relaxed font-light">One table for the questions every buyer asks first. Verified prices, payment plans and handover dates are added here from broker sheets.</p>
                </div>
                <div className="overflow-x-auto bg-white border border-[#EAE6DF] shadow-sm">
                  <table className="w-full min-w-[760px] text-left text-sm">
                    <thead>
                      <tr className="bg-[#1C2B4A] text-white">
                        <th className="p-5 font-serif font-light text-base"></th>
                        <th className="p-5 font-serif font-light text-base"><a href="/jumeirah-residences-al-maryah-island" onClick={(e) => { e.preventDefault(); navigate("/jumeirah-residences-al-maryah-island"); }} className="hover:text-[#C9A96E]">Jumeirah Residences</a></th>
                        <th className="p-5 font-serif font-light text-base"><a href="/projects/w-residences-al-maryah-island" onClick={(e) => { e.preventDefault(); navigate("/projects/w-residences-al-maryah-island"); }} className="hover:text-[#C9A96E]">W Residences</a></th>
                        <th className="p-5 font-serif font-light text-base"><a href="/projects/al-maryah-vista" onClick={(e) => { e.preventDefault(); navigate("/projects/al-maryah-vista"); }} className="hover:text-[#C9A96E]">Al Maryah Vista</a></th>
                        <th className="p-5 font-serif font-light text-base"><a href="/projects/al-maryah-vista-2" onClick={(e) => { e.preventDefault(); navigate("/projects/al-maryah-vista-2"); }} className="hover:text-[#C9A96E]">Al Maryah Vista 2</a></th>
                      </tr>
                    </thead>
                    <tbody className="text-gray-600 font-light">
                      <tr className="border-b border-[#EAE6DF]"><td className="p-5 text-[10px] font-bold tracking-[0.25em] uppercase text-[#8a7a5c]">Status</td><td className="p-5">Off-plan</td><td className="p-5">Off-plan</td><td className="p-5">Ready</td><td className="p-5">Off-plan</td></tr>
                      <tr className="border-b border-[#EAE6DF]"><td className="p-5 text-[10px] font-bold tracking-[0.25em] uppercase text-[#8a7a5c]">Developer</td><td className="p-5">Emirates Developments</td><td className="p-5">Taraf</td><td className="p-5">Reportage Properties</td><td className="p-5">Reportage Properties</td></tr>
                      <tr className="border-b border-[#EAE6DF]"><td className="p-5 text-[10px] font-bold tracking-[0.25em] uppercase text-[#8a7a5c]">Positioning</td><td className="p-5">Branded luxury</td><td className="p-5">Branded lifestyle</td><td className="p-5">Accessible entry</td><td className="p-5">Early entry</td></tr>
                      <tr className="border-b border-[#EAE6DF]"><td className="p-5 text-[10px] font-bold tracking-[0.25em] uppercase text-[#8a7a5c]">Price</td><td className="p-5">Sample 2BR unit AED 10,291,698</td><td className="p-5">On request</td><td className="p-5">From AED 620,000</td><td className="p-5">On request</td></tr>
                      <tr><td className="p-5 text-[10px] font-bold tracking-[0.25em] uppercase text-[#8a7a5c]">Best for</td><td className="p-5">Brand and waterfront</td><td className="p-5">Brand and Galleria access</td><td className="p-5">Move in now</td><td className="p-5">Off-plan entry</td></tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </section>

            {/* Why AD Residences */}
            <section className="py-20 bg-white">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-start">
                  <div>
                    <span className="text-[#C9A96E] text-xs font-semibold tracking-[0.4em] uppercase block">Why AD Residences</span>
                    <h2 className="mt-3 font-serif text-3xl sm:text-5xl font-light text-[#1A1A1A] leading-tight">A considered approach to Abu Dhabi real estate.</h2>
                  </div>
                  <p className="text-sm sm:text-base text-gray-600 font-light leading-relaxed lg:border-l lg:border-[#EAE6DF] lg:pl-10">AD Residences connects private clients and global investors with curated Abu Dhabi opportunities. Our advisory brings your objectives, market context and property requirements into one conversation.</p>
                </div>
                <div className="mt-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
                  {[
                    ["Private Advisory", "Focused on Your Objectives", "Guidance shaped around your investment, relocation or ownership requirements."],
                    ["Curated Opportunities", "Quality Over Quantity", "23 considered residences and off-plan opportunities, not a directory of everything."],
                    ["Market Intelligence", "Informed Decisions", "Research and location context to help you assess your options with real numbers."],
                    ["Beyond Acquisition", "A Long-Term Relationship", "Discuss your needs through acquisition and the next stages of ownership."],
                  ].map(([tag, title, body]) => (
                    <div key={title} className="border-l border-[#EAE6DF] pl-6">
                      <span className="text-[9px] font-bold tracking-[0.25em] text-[#C9A96E] uppercase">{tag}</span>
                      <h3 className="mt-2 font-serif text-2xl font-light text-slate-900">{title}</h3>
                      <p className="mt-2 text-xs leading-relaxed text-gray-500 font-light">{body}</p>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* Five areas */}
            <section className="py-20 bg-white border-t border-[#EAE6DF]">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center mb-12 space-y-3">
                  <span className="text-[#C9A96E] text-xs font-semibold tracking-[0.4em] uppercase block">Area Guides</span>
                  <h2 className="font-serif text-3xl sm:text-5xl font-light text-[#1A1A1A] tracking-tight">Abu Dhabi&apos;s Island Communities</h2>
                  <p className="text-sm text-gray-500 max-w-2xl mx-auto leading-relaxed font-light">Start with the island, then the project. Every area below has live inventory in our portfolio.</p>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-5">
                  {[
                    { name: "Al Reem Island", count: "13 projects", href: "/al-reem-island-apartments-abu-dhabi", img: "/projects/reem-hills/1.jpg" },
                    { name: "Al Maryah Island", count: "4 projects", href: "/al-maryah-island-real-estate", img: "/projects/jumeirah-residences-al-maryah-island/2.jpg" },
                    { name: "Saadiyat Island", count: "3 projects", href: "/saadiyat-island-property-guide", img: "/projects/mandarin-oriental-residences-saadiyat-island/1.jpg" },
                    { name: "Yas Island", count: "2 projects", href: "/yas-island-real-estate", img: "/projects/stellar-by-elie-saab-yas-island/1.jpg" },
                    { name: "Al Raha", count: "1 project", href: "/projects", img: "/projects/hilton-residences-al-raha/1.jpg" },
                  ].map((a) => (
                    <a key={a.name} href={a.href} onClick={(e) => { e.preventDefault(); navigate(a.href); }} className="relative block h-56 overflow-hidden group">
                      <img src={a.img} alt={`${a.name} Abu Dhabi residences`} className="absolute inset-0 w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-500" />
                      <div className="absolute inset-x-0 bottom-0 p-5 bg-gradient-to-t from-[#061430]/90 to-transparent text-white">
                        <h3 className="font-serif text-2xl font-light">{a.name}</h3>
                        <p className="mt-1 text-[10px] font-bold tracking-[0.25em] uppercase text-[#C9A96E]">{a.count}</p>
                      </div>
                    </a>
                  ))}
                </div>
              </div>
            </section>

            {/* 7b. Founder source context */}
            <section className="py-20 bg-[#F8F6F2] border-t border-[#EAE6DF]">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-10 items-center">
                  <div className="md:col-span-4">
                    <img src="/pranav-portrait.png" alt="Pranav Chaudhary, Founder of AD Residences in Abu Dhabi" className="w-full max-w-sm aspect-[4/5] object-cover border border-[#EAE6DF]" />
                  </div>
                  <div className="md:col-span-8">
                    <span className="text-xs font-semibold text-[#C9A96E] tracking-[0.4em] uppercase block mb-2">FOUNDER AND LEAD ADVISER</span>
                    <h2 className="font-serif text-3xl sm:text-5xl font-light text-slate-900">The Adviser Behind AD Residences</h2>
                    <p className="mt-6 max-w-2xl text-base leading-relaxed text-slate-700">AD Residences is led by founder and lead adviser Pranav Chaudhary. Pranav is a Dubai RERA-registered broker with Livrichy Real Estate Brokerage L.L.C (Branch), working from Tamouh Tower, Al Reem Island, Abu Dhabi. He focuses on selected residential developments across Abu Dhabi, with particular attention to Al Maryah Island and the ADGM area. Ex-JPMC TCIO, Manhattan · Featured on AGBI.</p>
                    <a href="/about" onClick={(e) => { e.preventDefault(); navigate("/about"); }} className="mt-6 inline-block text-xs font-bold tracking-widest uppercase text-[#1C2B4A] hover:text-[#C9A96E] border-b border-[#C9A96E] pb-0.5">Meet Pranav and learn about AD Residences</a>
                  </div>
                </div>
              </div>
            </section>

            {/* Investment intelligence */}
            <section className="py-20 bg-white border-t border-[#EAE6DF]">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
                  <div>
                    <h2 className="font-serif text-3xl sm:text-5xl font-light text-[#1A1A1A]">Investment Intelligence</h2>
                    <p className="mt-3 text-sm text-gray-500 font-light max-w-2xl leading-relaxed">Perspectives on Abu Dhabi real estate markets, investment opportunities and long-term value, with sources and dates on every report.</p>
                  </div>
                  <a href="/blog" onClick={(e) => { e.preventDefault(); navigate("/blog"); }} className="text-xs font-bold tracking-widest uppercase text-[#1C2B4A] hover:text-[#C9A96E] whitespace-nowrap">Explore all insights</a>
                </div>
                <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-8">
                  {[
                    { tag: "Market Intelligence", title: "Market Reports", body: "Read sourced market analysis and updates on Abu Dhabi prices, launches and demand.", href: "/abu-dhabi-property-market-2026", cta: "Explore market reports", img: "/projects/al-maryah-vista/2.jpg" },
                    { tag: "Area Intelligence", title: "Areas", body: "Understand the location behind an opportunity, island by island, community by community.", href: "/best-investment-areas-abu-dhabi-2026", cta: "Explore areas", img: "/projects/reem-hills/2.jpg" },
                    { tag: "Investment Strategy", title: "Compare", body: "Consider relevant alternatives side by side: prices, payment plans, yields and handover dates.", href: "/projects", cta: "Explore compare", img: "/projects/jumeirah-residences-al-maryah-island/3.jpg" },
                  ].map((c) => (
                    <article key={c.title}>
                      <a href={c.href} onClick={(e) => { e.preventDefault(); navigate(c.href); }} className="block aspect-[4/3] overflow-hidden">
                        <img src={c.img} alt={c.title} className="w-full h-full object-cover" />
                      </a>
                      <span className="mt-5 block text-[9px] font-bold tracking-[0.25em] text-[#C9A96E] uppercase">{c.tag}</span>
                      <h3 className="mt-2 font-serif text-3xl font-light text-slate-900">{c.title}</h3>
                      <p className="mt-2 text-sm text-gray-500 font-light leading-relaxed">{c.body}</p>
                      <a href={c.href} onClick={(e) => { e.preventDefault(); navigate(c.href); }} className="mt-4 inline-block text-[10px] font-bold tracking-widest uppercase text-[#1C2B4A] hover:text-[#C9A96E]">{c.cta}</a>
                    </article>
                  ))}
                </div>
              </div>
            </section>

            {/* Client reviews */}
            <section className="py-20 bg-white border-t border-[#EAE6DF]">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center mb-12 space-y-3">
                  <span className="text-[#C9A96E] text-xs font-semibold tracking-[0.4em] uppercase block">Client Reviews</span>
                  <h2 className="font-serif text-3xl sm:text-5xl font-light text-[#1A1A1A] tracking-tight">What Clients Say About Pranav</h2>
                  <p className="text-sm text-gray-500 max-w-2xl mx-auto leading-relaxed font-light">Five-star Google reviews from buyers Pranav has advised. Reviewer names to be added from the original Google reviews.</p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-7 max-w-5xl mx-auto">
                  <figure className="bg-[#F8F6F2] border-t-[3px] border-[#C9A96E] p-8 sm:p-10">
                    <div className="text-[#e8a33d] tracking-[0.3em]" aria-label="Five star review">★★★★★</div>
                    <blockquote className="mt-4 font-serif text-xl font-light leading-relaxed text-[#1C2B4A]">&ldquo;Pranav was exceptional to deal with. He helped me purchase a property on Al Marjan Island and was very professional and patient with me throughout the process and continues to be. I can&apos;t recommend highly enough!&rdquo;</blockquote>
                    <figcaption className="mt-5 text-xs text-gray-500"><span className="border border-dashed border-[#C9A96E] bg-[#f3ead8] px-2 py-0.5 text-[#8a6d3b]">[ Reviewer name ]</span> · Google review</figcaption>
                  </figure>
                  <figure className="bg-[#F8F6F2] border-t-[3px] border-[#C9A96E] p-8 sm:p-10">
                    <div className="text-[#e8a33d] tracking-[0.3em]" aria-label="Five star review">★★★★★</div>
                    <blockquote className="mt-4 font-serif text-xl font-light leading-relaxed text-[#1C2B4A]">&ldquo;We have been in touch with Pranav for some market research for the last few months. While we haven&apos;t been able to make the purchase decision yet, he did a thorough job of patiently understanding our requirements and suggested appropriate projects accordingly. Would strongly recommend him.&rdquo;</blockquote>
                    <figcaption className="mt-5 text-xs text-gray-500"><span className="border border-dashed border-[#C9A96E] bg-[#f3ead8] px-2 py-0.5 text-[#8a6d3b]">[ Reviewer name ]</span> · Google review</figcaption>
                  </figure>
                </div>
              </div>
            </section>

            {/* FAQ */}
            <section className="py-20 bg-white border-t border-[#EAE6DF]">
              <div className="max-w-4xl mx-auto px-4 sm:px-6">
                <div className="text-center mb-10 space-y-3">
                  <span className="text-[#C9A96E] text-xs font-semibold tracking-[0.4em] uppercase block">Frequently Asked Questions</span>
                  <h2 className="font-serif text-3xl sm:text-5xl font-light text-[#1A1A1A] tracking-tight">Buying in Abu Dhabi, Answered</h2>
                  <p className="text-sm text-gray-500 font-light">Foreign ownership, the Golden Visa, fees and taxes, the essentials buyers ask most.</p>
                </div>
                <div>
                  {[
                    ["Can foreigners buy property in Abu Dhabi?", "Yes, in designated investment zones such as Al Maryah Island, Al Reem Island, Saadiyat Island and Yas Island, subject to the ownership type for the area and project."],
                    ["Which areas in Abu Dhabi can foreigners own freehold property?", "Designated freehold investment zones include Al Maryah Island, Al Reem Island, Saadiyat Island, Yas Island and Al Raha. Confirm the title type on the specific project before reserving."],
                    ["What is the difference between freehold, usufruct and musataha?", "Freehold is full ownership. Usufruct and musataha are long-term rights to use and benefit from property, commonly up to 99 years, without owning the land outright."],
                    ["Does buying property in Abu Dhabi qualify me for a Golden Visa?", "A property investment of AED 2 million or more can qualify for the UAE Golden Visa, subject to current government rules and approval."],
                    ["How long is the property Golden Visa valid, and who does it cover?", "The property Golden Visa is typically valid for 10 years and can cover the investor's spouse and children, subject to current rules."],
                  ].map(([q, a]) => (
                    <details key={q} className="border-b border-[#EAE6DF] py-5 group">
                      <summary className="flex items-center justify-between gap-4 cursor-pointer list-none font-serif text-lg sm:text-xl font-light text-[#1C2B4A]">{q}<span className="text-[#C9A96E] text-2xl leading-none">+</span></summary>
                      <p className="mt-3 text-sm text-gray-600 font-light leading-relaxed">{a}</p>
                    </details>
                  ))}
                </div>
                <p className="mt-8 text-center text-sm text-gray-500 font-light">More detail in our <a href="/faq" onClick={(e) => { e.preventDefault(); navigate("/faq"); }} className="font-semibold text-[#1C2B4A] hover:text-[#C9A96E]">FAQ center</a> and <a href="/golden-visa-abu-dhabi" onClick={(e) => { e.preventDefault(); navigate("/golden-visa-abu-dhabi"); }} className="font-semibold text-[#1C2B4A] hover:text-[#C9A96E]">Golden Visa guide</a>.</p>
              </div>
            </section>

            {/* Five questions method */}
            <section className="py-20 bg-[#1C2B4A] text-white">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
                  <h2 className="font-serif text-3xl sm:text-5xl font-light">Five Questions Before Any Capital Moves</h2>
                  <a href="tel:+971554226593" className="text-xs font-bold tracking-widest uppercase text-[#C9A96E] hover:text-white whitespace-nowrap">Speak to an advisor</a>
                </div>
                <p className="mt-5 text-sm sm:text-base text-white/80 font-light leading-relaxed max-w-3xl">We do not sell property. We advise on your goals and requirements, with the analysis, value, risks and exit explained before you sign. Sometimes the honest answer is &ldquo;not this one&rdquo;.</p>
                <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8">
                  {[
                    ["01", "Objective", "What the capital must do: income, growth, a home or a Golden Visa, and your exit."],
                    ["02", "Data", "Registered transactions, price per sq ft and launch-to-resale history. The record, not the brochure."],
                    ["03", "Comparison", "Like for like against every comparable launch and nearly-new resale, by unit type."],
                    ["04", "Risk & Exit", "Developer record, payment plan, supply at handover and who buys from you later."],
                    ["05", "Recommendation", "A clear written view, including when to wait or walk away."],
                  ].map(([n, title, body]) => (
                    <div key={n} className="border-t border-[#C9A96E]/60 pt-6">
                      <span className="font-serif text-[#C9A96E]">{n}</span>
                      <h3 className="mt-2 font-serif text-2xl font-light">{title}</h3>
                      <p className="mt-2 text-xs leading-relaxed text-white/75 font-light">{body}</p>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* 8. Private Consultation lead booking form */}
            <section className="py-20 bg-white">
              <div className="max-w-4xl mx-auto px-4 sm:px-6">
                <div className="text-center mb-12 space-y-2">
                  <span className="text-[#C9A96E] text-xs font-semibold tracking-[0.4em] uppercase block">SECURE AN ACCREDITED VISUAL BRIEF</span>
                  <h3 className="font-serif text-2xl sm:text-4xl font-light text-slate-900">Request a Private Consultation</h3>
                  <p className="text-xs text-gray-400 font-light uppercase tracking-widest font-sans">
                    Our advisory desk will package custom PDF details and dispatch options in under 24 hours.
                  </p>
                </div>

                <div className="bg-white p-7 sm:p-12 border border-[#EAE6DF] shadow-2xl relative">
                  <div className="absolute top-0 left-0 h-1.5 w-full bg-[#1C2B4A]" />
                  
                  {!isSubmitGeneralSuccess ? (
                    <form onSubmit={handleGeneralSubmit} className="space-y-6">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        <div className="space-y-1 relative">
                          <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block">First Name <span className="text-[#C9A96E]">*</span></label>
                          <input 
                            type="text" 
                            placeholder="e.g., Charles"
                            value={generalFormData.firstName}
                            onChange={(e) => setGeneralFormData({...generalFormData, firstName: e.target.value})}
                            className={`w-full bg-white text-xs py-2 px-1 border-b ${generalFormErrors.firstName ? "border-red-500" : "border-[#EAE6DF]"} focus:border-[#C9A96E] focus:outline-none rounded-none`}
                          />
                        </div>
                        <div className="space-y-1 relative">
                          <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block">Last Name <span className="text-[#C9A96E]">*</span></label>
                          <input 
                            type="text" 
                            placeholder="e.g., de-Bordeau"
                            value={generalFormData.lastName}
                            onChange={(e) => setGeneralFormData({...generalFormData, lastName: e.target.value})}
                            className={`w-full bg-white text-xs py-2 px-1 border-b ${generalFormErrors.lastName ? "border-red-500" : "border-[#EAE6DF]"} focus:border-[#C9A96E] focus:outline-none rounded-none`}
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        <div className="space-y-1 relative">
                          <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block">Email Address <span className="text-[#C9A96E]">*</span></label>
                          <input 
                            type="email" 
                            placeholder="e.g., charles@de-bordeau.cloud"
                            value={generalFormData.email}
                            onChange={(e) => setGeneralFormData({...generalFormData, email: e.target.value})}
                            className={`w-full bg-white text-xs py-2 px-1 border-b ${generalFormErrors.email ? "border-red-500" : "border-[#EAE6DF]"} focus:border-[#C9A96E] focus:outline-none rounded-none`}
                          />
                        </div>
                        <div className="space-y-1 relative">
                          <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block">Contact Line <span className="text-[#C9A96E]">*</span></label>
                          <input 
                            type="tel" 
                            placeholder="e.g., +33 700 900 888"
                            value={generalFormData.phone}
                            onChange={(e) => setGeneralFormData({...generalFormData, phone: e.target.value})}
                            className={`w-full bg-white text-xs py-2 px-1 border-b ${generalFormErrors.phone ? "border-red-500" : "border-[#EAE6DF]"} focus:border-[#C9A96E] focus:outline-none rounded-none`}
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                        <div className="space-y-1 relative">
                          <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block">Buyer Nationality <span className="text-[#C9A96E]">*</span></label>
                          <input 
                            type="text" 
                            placeholder="e.g., Canadian"
                            value={generalFormData.nationality}
                            onChange={(e) => setGeneralFormData({...generalFormData, nationality: e.target.value})}
                            className={`w-full bg-white text-xs py-2 px-1 border-b ${generalFormErrors.nationality ? "border-red-500" : "border-[#EAE6DF]"} focus:border-[#C9A96E] focus:outline-none rounded-none`}
                          />
                        </div>
                        
                        <div className="space-y-1 relative">
                          <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block">Intake Budget Range <span className="text-[#C9A96E]">*</span></label>
                          <select 
                            value={generalFormData.budgetRange}
                            onChange={(e) => setGeneralFormData({...generalFormData, budgetRange: e.target.value})}
                            className="w-full bg-white text-xs py-2 px-1 border-b border-[#EAE6DF] focus:border-[#C9A96E] focus:outline-none appearance-none rounded-none cursor-pointer text-slate-900"
                          >
                            <option value="">Choose Budget</option>
                            <option value="Under AED 5M">Under AED 5,000,000</option>
                            <option value="AED 5M - 10M">AED 5,000,000 – 10,000,000</option>
                            <option value="Over AED 10M">Over AED 10,000,000</option>
                          </select>
                        </div>

                        <div className="space-y-1 relative">
                          <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block">Interests <span className="text-[#C9A96E]">*</span></label>
                          <select 
                            value={generalFormData.propertyInterest}
                            onChange={(e) => setGeneralFormData({...generalFormData, propertyInterest: e.target.value})}
                            className="w-full bg-white text-xs py-2 px-1 border-b border-[#EAE6DF] focus:border-[#C9A96E] focus:outline-none appearance-none rounded-none cursor-pointer text-slate-900"
                          >
                            <option value="">Choose Project</option>
                            <option value="Jumeirah Residences Selection">Jumeirah Residences</option>
                            <option value="W Residences Selection">W Residences</option>
                            <option value="Al Maryah Vista Selection">Al Maryah Vista</option>
                            <option value="Al Maryah Vista 2 Selection">Al Maryah Vista 2</option>
                            <option value="Al Maryah Island Canal Plots">Al Maryah Island General</option>
                            <option value="Saadiyat Cultural Villas">Saadiyat Island</option>
                            <option value="Off-market Private Penthouse Desk">Private Off-market Desk</option>
                          </select>
                        </div>
                      </div>

                      <label className="flex items-start space-x-2 pt-2 cursor-pointer">
                        <input 
                          type="checkbox" 
                          checked={generalFormData.consent}
                          onChange={(e) => setGeneralFormData({...generalFormData, consent: e.target.checked})}
                          className="mt-0.5 border-gray-300 rounded-none text-[#1C2B4A] focus:ring-[#C9A96E]"
                        />
                        <span className="text-[9px] text-gray-550 font-light leading-normal font-sans">
                          Agree to AD Residences coordinating off-market catalogs and scheduling direct video briefings in complete data compliance.
                        </span>
                      </label>

                      <div className="pt-2">
                        <button 
                          type="submit"
                          disabled={isSubmittingGeneral}
                          className="w-full bg-[#1C2B4A] hover:bg-[#131E33] text-white text-[10px] font-bold tracking-widest uppercase py-4 transition-colors rounded-none flex items-center justify-center space-x-1 cursor-pointer"
                        >
                          {isSubmittingGeneral ? (
                            <>
                              <Loader2 size={12} className="animate-spin text-[#C9A96E]" />
                              <span>PACKAGING SPECIAL FOLDERS...</span>
                            </>
                          ) : (
                            <span>REQUEST ALLOCATION ENVELOPE</span>
                          )}
                        </button>
                      </div>

                    </form>
                  ) : (
                    <div className="text-center py-10 space-y-6">
                      <div className="inline-flex p-3 bg-[#F4FAF6] border border-[#E1F0E3] text-[#25D366]">
                        <Check size={28} />
                      </div>
                      <h4 className="font-serif text-2xl font-light text-slate-900">Advisory Briefing Reserved</h4>
                      <p className="text-xs text-gray-500 max-w-md mx-auto leading-relaxed font-light">
                        Thank you. Your parameters have been matched. Our advisory desk will dispatch specialized floor plans and Golden Visa guides to <span className="font-semibold text-gray-800">{generalFormData.email}</span>.
                      </p>
                      <button 
                        onClick={handleResetGeneralForm}
                        className="bg-[#F8F6F2] hover:bg-[#EAE6DF] text-[9.5px] text-[#1A1A1A] font-bold tracking-widest uppercase py-2.5 px-6 border border-[#EAE6DF] rounded-none mt-4 inline-block select-none"
                      >
                        SUBMIT ANOTHER REGISTER
                      </button>
                    </div>
                  )}

                </div>
              </div>
            </section>
          </div>
        )}

        {/* --- DYNAMIC SUBPAGES ROUTING PANEL --- */}
        {currentPath === "/faq" && (
          <FAQPage onRequestCallback={() => setIsCallbackModalOpen(true)} />
        )}
        {currentPath === "/about" && (
          <AboutPage onShowConsultation={() => { navigate("/contact"); }} />
        )}
        {currentPath === "/contact" && (
          <ContactPage onShowCallback={() => setIsCallbackModalOpen(true)} />
        )}
        {currentPath === "/blog" && (
          <BlogPage 
            onShowConsultation={() => { navigate("/contact"); }} 
            onNavigate={(path) => navigate(path)}
            initialSlug={blogSlug} 
          />
        )}
        {currentPath === "/properties/jumeirah-residences" && (
          <JumeirahResidencesPage 
            onShowConsultation={() => { navigate("/contact"); }}
            onShowCallback={() => setIsCallbackModalOpen(true)}
            onSelectPropertyById={(id) => handleTargetSelectionFromPage(id)}
          />
        )}
        {currentPath === "/properties/al-maryah-island" && (
          <AlMaryahIslandPage 
            onShowConsultation={() => navigate("/contact")}
            onNavigate={(path) => navigate(path)}
          />
        )}
        {currentPath === "/buy" && (
          <BuyPage 
            searchType={searchType}
            setSearchType={setSearchType}
            searchLocation={searchLocation}
            setSearchLocation={setSearchLocation}
            searchStatus={searchStatus}
            setSearchStatus={setSearchStatus}
            filteredProperties={filteredProperties}
            activeTab={activeTab}
            onTabChange={handleTabChange}
            onSearch={handleCatalogSearch}
            onReset={handleResetSearch}
            onNavigate={(path) => navigate(path)}
          />
        )}
        {currentPath === "/golden-visa-property-abu-dhabi" && (
          <LandingPage
            slug="golden-visa"
            headline="UAE Golden Visa Through Abu Dhabi Property"
            subheadline="Secure 10-year UAE residency with a qualifying AED 2M+ investment in a designated freehold zone."
            heroImg="/jumeirah-hero.png"
            ctaLabel="Book a Golden Visa Consultation"
            onCta={() => navigate("/contact")}
            sections={[
              { heading: "What is the UAE Golden Visa?", body: "The UAE Golden Visa is a long-term residency programme granting 10-year renewable residency to property investors who purchase real estate valued at AED 2,000,000 or above in a designated freehold investment zone. The visa covers the buyer, spouse, and dependent children — with no requirement for a local sponsor or employer." },
              { heading: "Does Abu Dhabi Property Qualify?", body: "Yes. Freehold properties purchased in Abu Dhabi's designated investment zones — including Al Maryah Island, Saadiyat Island, Yas Island, Al Reem Island, and Ramhan Island — fully qualify. The property must be registered in your name with the Abu Dhabi Department of Municipalities and Transport and be either fully paid or mortgaged above the AED 2M threshold." },
              { heading: "Jumeirah Residences: A Golden Visa Asset", body: "Jumeirah Residences Al Maryah Island is an off-plan branded project by Emirates Developments. Whether a particular home qualifies depends on its price, which the developer has not published, so confirm the exact price of the unit before assuming Golden Visa eligibility." },
              { heading: "The Application Process", body: "1. Purchase and register the property (Oqood or Title Deed). 2. Submit documents via the ICA (Federal Authority for Identity and Citizenship) or through an authorised typing centre. 3. Receive visa in 2–4 weeks. AD Residences can guide you through every step from property selection to visa application." },
              { heading: "Why Abu Dhabi Over Dubai for Golden Visa?", body: "Abu Dhabi offers superior capital preservation, lower price-per-sqft in comparable luxury assets, stronger corporate tenancy (ADGM, Mubadala, government entities), and a quieter, higher-quality lifestyle. Al Maryah Island is also home to ADGM, which supports demand from corporate tenants." }
            ]}
          />
        )}
        {currentPath === "/off-plan-properties-abu-dhabi" && (
          <LandingPage
            slug="off-plan"
            headline="Off-Plan Properties in Abu Dhabi 2026"
            subheadline="Lock in below-market prices on Abu Dhabi's most anticipated new launches with developer payment plans."
            heroImg="/jumeirah-hero.png"
            ctaLabel="View Available Off-Plan Listings"
            onCta={() => navigate("/buy")}
            sections={[
              { heading: "Why Buy Off-Plan in Abu Dhabi?", body: "Off-plan purchases allow you to secure a property at today's price with a small upfront deposit — typically 10–20% — and pay the remainder across construction milestones. This means you benefit from capital appreciation throughout the build period while your capital outlay remains low. Abu Dhabi's off-plan market has delivered 15–30% price growth from launch to handover on premium projects in recent years." },
              { heading: "How Off-Plan Payment Plans Work", body: "A typical Abu Dhabi off-plan plan looks like: 10% on booking, 10% on SPA signing, then 40–60% spread across quarterly construction milestones, with 10–20% due on handover. Some developers offer post-handover payment plans extending 1–3 years beyond completion. AD Residences only recommends projects with escrow-protected payments registered with the Abu Dhabi Department of Municipalities and Transport." },
              { heading: "Jumeirah Residences: The Premier Off-Plan Opportunity", body: "Jumeirah Residences Al Maryah Island is the most anticipated off-plan branded residence in Abu Dhabi in 2026. Developed by Emirates Developments in partnership with Jumeirah, it brings the Jumeirah hospitality brand to the heart of Abu Dhabi's financial and luxury district." },
              { heading: "Off-Plan vs Ready Properties in Abu Dhabi", body: "Off-plan: lower entry price, higher upside potential, newer specification, flexible payment terms. Ready: immediate rental income, Golden Visa on day one, no construction risk. AD Residences advises a mixed strategy — off-plan for capital growth, ready for income generation — with Al Maryah Island assets anchoring both positions." },
              { heading: "Risks and How We Protect You", body: "All projects we recommend are by ADGM or Abu Dhabi government-backed developers with escrow accounts. We review SPA terms, construction timelines, and developer track record before making any recommendation. Our advisory is buyer-only: we do not act for developers, eliminating conflicts of interest." }
            ]}
          />
        )}
        {currentPath === "/branded-residences-abu-dhabi" && (
          <LandingPage
            slug="branded"
            headline="Branded Residences in Abu Dhabi"
            subheadline="Hotel-managed luxury homes combining five-star amenities with premium residential ownership."
            heroImg="/jumeirah-hero.png"
            ctaLabel="Enquire About Branded Residences"
            onCta={() => navigate("/contact")}
            sections={[
              { heading: "What Are Branded Residences?", body: "Branded residences are privately owned apartments or villas managed by a luxury hotel brand — think Jumeirah, Four Seasons, Ritz-Carlton, or Rosewood. Owners enjoy hotel-calibre services (concierge, housekeeping, in-room dining, spa access) as part of their everyday residence. When not in residence, units can be placed in the hotel's rental pool, generating passive income." },
              { heading: "Why Branded Residences Command a Premium", body: "Global data shows branded residences command a 30–40% price premium over comparable non-branded assets in the same location. The brand provides quality assurance, ongoing maintenance standards, and a globally recognised identity that attracts premium tenants and resale buyers. In Abu Dhabi's market, this premium is reinforced by constrained supply: there are very few branded residence developments on the island." },
              { heading: "Jumeirah Residences: Abu Dhabi's Flagship Branded Project", body: "Jumeirah Residences Al Maryah Island is the only Jumeirah-branded residence in Abu Dhabi. The Jumeirah Group — operator of the iconic Burj Al Arab — brings its ultra-luxury service standards directly to residential living. Residents enjoy five-star concierge, access to hotel facilities, and the assurance of the Jumeirah brand maintaining the building to the highest international standard." },
              { heading: "Branded Residences as Investment Assets", body: "For investors, branded residences offer a premium tenant profile (senior executives, diplomats, high-net-worth individuals), stronger capital preservation, and easier resale liquidity. Al Maryah Island's corporate tenancy base — anchored by ADGM, major banks, and government entities — underpins the demand for premium branded accommodation." },
              { heading: "Comparing Branded Residence Projects in Abu Dhabi", body: "Abu Dhabi's branded residence landscape in 2026 includes Jumeirah Residences Al Maryah Island, W Residences on Al Maryah Island, Nobu, Mandarin Oriental and Four Seasons on Saadiyat Island, Waldorf Astoria and Elie Saab on Yas Island, and Hilton at Al Raha. Of these, Jumeirah Residences Al Maryah Island offers the strongest combination of financial district proximity, rental yield potential, and brand recognition." }
            ]}
          />
        )}

        {/* --- DYNAMIC PROGRAMMATIC SEO PAGES --- */}
        {(() => {
          const slug = currentPath.startsWith("/") ? currentPath.slice(1) : currentPath;
          const seoPage = seoPageMap[slug];
          if (!seoPage) return null;
          return (
            <SeoPage
              page={seoPage}
              onCta={() => navigate("/contact")}
            />
          );
        })()}
      </main>

      {/* --- ELITE FOOTER (hidden on admin) --- */}
      {currentPath !== "/admin" && <footer className="bg-[#1A1A1A] text-white pt-20 pb-12 border-t-2 border-[#C9A96E] z-10 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-12 pb-16 border-b border-white/10">
            {/* Column 1: Identity */}
            <div className="md:col-span-3 space-y-4">
              <span className="font-serif text-xl sm:text-2xl font-bold tracking-wider text-white">AD Residences</span>
              <p className="text-[11px] text-gray-400 font-light leading-relaxed max-w-sm">
                Premium real estate advisory specializing in curated, high-yield off-plan and ready properties across Abu Dhabi's elite designated freehold investment zones.
              </p>
              <p className="text-[9px] text-[#C9A96E] tracking-widest uppercase font-mono font-bold pt-2">
                Abu Dhabi Property Advisory · Dubai RERA-Registered Broker
              </p>
            </div>

            {/* Column 2: Navigation Map */}
            <div className="md:col-span-2 space-y-4">
              <span className="text-[10px] font-bold text-[#C9A96E] uppercase tracking-widest block">Portfolio</span>
              <div className="flex flex-col space-y-2 text-xs text-gray-300 font-light">
                <a href="/buy" onClick={(e) => { e.preventDefault(); navigate("/buy"); }} className="text-left hover:text-[#C9A96E] cursor-pointer">Buy Properties</a>
                <a href="/buy-property-abu-dhabi" onClick={(e) => { e.preventDefault(); navigate("/buy-property-abu-dhabi"); }} className="text-left hover:text-[#C9A96E] cursor-pointer">Buy Property in Abu Dhabi</a>
                <a href="/projects" onClick={(e) => { e.preventDefault(); navigate("/projects"); }} className="text-left hover:text-[#C9A96E] cursor-pointer">Property Projects</a>
                <a href="/buy-property-al-maryah-island" onClick={(e) => { e.preventDefault(); navigate("/buy-property-al-maryah-island"); }} className="text-left hover:text-[#C9A96E] cursor-pointer">Buy in Al Maryah Island</a>
                <a href="/buy-property-al-reem-island" onClick={(e) => { e.preventDefault(); navigate("/buy-property-al-reem-island"); }} className="text-left hover:text-[#C9A96E] cursor-pointer">Buy in Al Reem Island</a>
                <a href="/buy-home-abu-dhabi" onClick={(e) => { e.preventDefault(); navigate("/buy-home-abu-dhabi"); }} className="text-left hover:text-[#C9A96E] cursor-pointer">Buy a Home in Abu Dhabi</a>
                <a href="/guides" onClick={(e) => { e.preventDefault(); navigate("/guides"); }} className="text-left hover:text-[#C9A96E] cursor-pointer">Buying Guides</a>
                <a href="/projects/off-plan" onClick={(e) => { e.preventDefault(); navigate("/projects/off-plan"); }} className="text-left hover:text-[#C9A96E] cursor-pointer">Off-Plan Projects</a>
                <a href="/projects/branded" onClick={(e) => { e.preventDefault(); navigate("/projects/branded"); }} className="text-left hover:text-[#C9A96E] cursor-pointer">Branded Residences</a>
                <a href="/jumeirah-residences-al-maryah-island" onClick={(e) => { e.preventDefault(); navigate("/jumeirah-residences-al-maryah-island"); }} className="text-left hover:text-[#C9A96E] cursor-pointer">Jumeirah Residences</a>
                <a href="/properties/al-maryah-island" onClick={(e) => { e.preventDefault(); navigate("/properties/al-maryah-island"); }} className="text-left hover:text-[#C9A96E] cursor-pointer">Al Maryah Guide</a>
                <a href="/blog" onClick={(e) => { e.preventDefault(); navigate("/blog"); }} className="text-left hover:text-[#C9A96E] cursor-pointer">Market Blog</a>
              </div>
            </div>

            {/* Column 3: Guides */}
            <div className="md:col-span-2 space-y-4">
              <span className="text-[10px] font-bold text-[#C9A96E] uppercase tracking-widest block">Investor Guides</span>
              <div className="flex flex-col space-y-2 text-xs text-gray-300 font-light">
                <a href="/golden-visa-abu-dhabi" onClick={(e) => { e.preventDefault(); navigate("/golden-visa-abu-dhabi"); }} className="text-left hover:text-[#C9A96E] cursor-pointer">UAE Golden Visa</a>
                <a href="/off-plan-investment-guide-abu-dhabi" onClick={(e) => { e.preventDefault(); navigate("/off-plan-investment-guide-abu-dhabi"); }} className="text-left hover:text-[#C9A96E] cursor-pointer">Off-Plan Guide</a>
                <a href="/abu-dhabi-property-market-2026" onClick={(e) => { e.preventDefault(); navigate("/abu-dhabi-property-market-2026"); }} className="text-left hover:text-[#C9A96E] cursor-pointer">Market 2026</a>
                <a href="/rental-yields-abu-dhabi-2026" onClick={(e) => { e.preventDefault(); navigate("/rental-yields-abu-dhabi-2026"); }} className="text-left hover:text-[#C9A96E] cursor-pointer">Rental Yields</a>
                <a href="/how-to-buy-property-in-abu-dhabi" onClick={(e) => { e.preventDefault(); navigate("/how-to-buy-property-in-abu-dhabi"); }} className="text-left hover:text-[#C9A96E] cursor-pointer">How to Buy</a>
                <a href="/freehold-areas-abu-dhabi" onClick={(e) => { e.preventDefault(); navigate("/freehold-areas-abu-dhabi"); }} className="text-left hover:text-[#C9A96E] cursor-pointer">Freehold Zones</a>
              </div>
            </div>

            {/* Column 3b: Area Guides */}
            <div className="md:col-span-2 space-y-4">
              <span className="text-[10px] font-bold text-[#C9A96E] uppercase tracking-widest block">Area Guides</span>
              <div className="flex flex-col space-y-2 text-xs text-gray-300 font-light">
                <a href="/al-maryah-island-real-estate" onClick={(e) => { e.preventDefault(); navigate("/al-maryah-island-real-estate"); }} className="text-left hover:text-[#C9A96E] cursor-pointer">Al Maryah Island</a>
                <a href="/buy-property-adgm-abu-dhabi" onClick={(e) => { e.preventDefault(); navigate("/buy-property-adgm-abu-dhabi"); }} className="text-left hover:text-[#C9A96E] cursor-pointer">ADGM Property</a>
                <a href="/saadiyat-island-property-guide" onClick={(e) => { e.preventDefault(); navigate("/saadiyat-island-property-guide"); }} className="text-left hover:text-[#C9A96E] cursor-pointer">Saadiyat Island</a>
                <a href="/yas-island-real-estate" onClick={(e) => { e.preventDefault(); navigate("/yas-island-real-estate"); }} className="text-left hover:text-[#C9A96E] cursor-pointer">Yas Island</a>
                <a href="/al-reem-island-apartments-abu-dhabi" onClick={(e) => { e.preventDefault(); navigate("/al-reem-island-apartments-abu-dhabi"); }} className="text-left hover:text-[#C9A96E] cursor-pointer">Al Reem Island</a>
                <a href="/best-investment-areas-abu-dhabi-2026" onClick={(e) => { e.preventDefault(); navigate("/best-investment-areas-abu-dhabi-2026"); }} className="text-left hover:text-[#C9A96E] cursor-pointer">Best Areas 2026</a>
                <a href="/about" onClick={(e) => { e.preventDefault(); navigate("/about"); }} className="text-left hover:text-[#C9A96E] cursor-pointer">About Us</a>
                <a href="/faq" onClick={(e) => { e.preventDefault(); navigate("/faq"); }} className="text-left hover:text-[#C9A96E] cursor-pointer">FAQ Center</a>
              </div>
            </div>

            {/* Column 4: Location */}
            <div className="md:col-span-3 space-y-4">
              <span className="text-[10px] font-bold text-[#C9A96E] uppercase tracking-widest block">Address</span>
              <div className="text-xs text-gray-300 font-light space-y-2">
                <p>Tamouh Tower, Al Reem Island (working office)</p>
                <p>Abu Dhabi, United Arab Emirates</p>
                <p>PO BOX 38761</p>
                <p><a href="tel:+971554226593" className="hover:text-[#C9A96E]">+971 55 422 6593</a></p>
                <a href="/contact" onClick={(e) => { e.preventDefault(); navigate("/contact"); }} className="text-[#C9A96E] hover:underline cursor-pointer block pt-1">Find us on visual maps →</a>
              </div>
            </div>
          </div>

          <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-[10px] text-gray-400 font-light gap-4">
            <p>© 2026 AD Residences. All sovereign registry rights reserved.</p>
            <div className="flex items-center space-x-6">
              <a href={`https://wa.me/${WHATSAPP_NUMBER}`} target="_blank" rel="noopener noreferrer" className="hover:text-[#25D366] transition-colors flex items-center space-x-1">
                <MessageCircle size={12} />
                <span>WhatsApp</span>
              </a>
              <a href="https://www.instagram.com/abresidencies" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">Instagram</a>
              <a href="https://www.facebook.com/abresidencies" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">Facebook</a>
              <span className="hover:text-white cursor-pointer">Privacy Policy</span>
            </div>
          </div>
        </div>
      </footer>}
      {/* END FOOTER */}

      {/* --- TARGET PROPERTY SPECIFICATION POP-OVER --- */}
      {selectedProperty && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setSelectedProperty(null)} />
          <div className="relative bg-white w-full max-w-4xl shadow-2xl overflow-hidden grid grid-cols-1 md:grid-cols-12 max-h-[90vh] md:max-h-[85vh] z-10">
            
            <button 
              onClick={() => { setSelectedProperty(null); handleResetPropertyInquiry(); }}
              className="absolute top-4 right-4 z-20 p-2 bg-white/90 hover:bg-white text-gray-900 border border-[#EAE6DF] rounded-none focus:outline-none cursor-pointer"
              aria-label="Close"
            >
              <X size={15} />
            </button>

            {/* Left Specs Panel: Photo & Sizing (7 cols) */}
            <div className="md:col-span-7 bg-[#F8F6F2] overflow-y-auto flex flex-col justify-between max-h-[45vh] md:max-h-[85vh]">
              <div className="relative aspect-[16/10] md:h-72 lg:h-96">
                <img src={selectedProperty.image} alt={selectedProperty.name} className="w-full h-full object-cover" />
                <div className="absolute bottom-4 left-4">
                  <span className="bg-[#C9A96E] text-white text-[9.5px] font-bold uppercase tracking-widest py-1 px-3">
                    {selectedProperty.badge} Allocation
                  </span>
                </div>
              </div>

              <div className="p-6 sm:p-8 space-y-4">
                <div className="flex items-center space-x-1.5 text-xs text-gray-500 uppercase tracking-widest font-semibold">
                  <MapPin size={12} className="text-[#C9A96E]" />
                  <span>{selectedProperty.location}</span>
                </div>
                <h3 className="font-serif text-2xl font-light text-slate-800 leading-tight">{selectedProperty.name}</h3>
                <p className="text-xs text-gray-600 font-light leading-relaxed">{selectedProperty.description}</p>

                <div className="grid grid-cols-3 gap-2 text-center pt-2">
                  <div className="bg-white py-3 border border-[#EAE6DF] space-y-1">
                    <Bed size={14} className="text-[#C9A96E] mx-auto" />
                    <span className="text-[9px] uppercase text-gray-400 block font-bold">Bedrooms</span>
                    <span className="text-xs font-bold text-gray-950">{selectedProperty.bedsLabel ?? `${selectedProperty.bedrooms} Beds`}</span>
                  </div>
                  <div className="bg-white py-3 border border-[#EAE6DF] space-y-1">
                    <Bath size={14} className="text-[#C9A96E] mx-auto" />
                    <span className="text-[9px] uppercase text-gray-400 block font-bold">Home types</span>
                    <span className="text-xs font-bold text-gray-950">{selectedProperty.unitTypes ? selectedProperty.unitTypes.slice(0, 2).join(", ") : `${selectedProperty.bathrooms} Baths`}</span>
                  </div>
                  <div className="bg-white py-3 border border-[#EAE6DF] space-y-1">
                    <Maximize2 size={14} className="text-[#C9A96E] mx-auto" />
                    <span className="text-[9px] uppercase text-gray-400 block font-bold font-sans">Size</span>
                    <span className="text-xs font-bold text-gray-950">{selectedProperty.sizeLabel ?? `${selectedProperty.sizeSqFt.toLocaleString()} sqft`}</span>
                  </div>
                </div>

                <div className="pt-4 border-t border-[#EAE6DF] text-right font-sans">
                  <span className="text-[9px] text-gray-400 uppercase tracking-wider block font-bold">Price</span>
                  <span className="text-xl font-serif text-[#C9A96E] font-medium block">{selectedProperty.price}</span>
                </div>
              </div>
            </div>

            {/* Right Forms Panel: Submit Lead Inquiry (5 cols) */}
            <div className="md:col-span-5 p-6 sm:p-8 bg-white border-t md:border-t-0 md:border-l border-[#EAE6DF] flex flex-col justify-between overflow-y-auto max-h-[45vh] md:max-h-[85vh]">
              <div className="space-y-4">
                <div className="space-y-1 border-b border-[#F8F6F2] pb-3">
                  <span className="text-[9px] font-bold text-[#C9A96E] uppercase tracking-widest block font-sans">OFF-MARKET ENQUIRY REGISTER</span>
                  <h4 className="font-serif text-base font-normal text-slate-900 leading-tight">Secure Private Layout Sheets</h4>
                  <p className="text-[10px] text-gray-500 font-light font-sans mt-0.5">Receive floor-plans, exact booking rates, and financing structures.</p>
                </div>

                {!isSubmitPropertyLeadSuccess ? (
                  <form onSubmit={handlePropertyInquirySubmit} className="space-y-4">
                    <div className="space-y-1 relative">
                      <label className="text-[9px] font-bold text-gray-400 uppercase tracking-widest block">Full Name *</label>
                      <input 
                        type="text" 
                        placeholder="e.g., Alexander Romanov"
                        value={propertyFormData.name}
                        onChange={(e) => setPropertyFormData({...propertyFormData, name: e.target.value})}
                        className={`w-full bg-white text-xs py-2 px-1 border-b ${propertyFormErrors.name ? "border-red-500" : "border-[#EAE6DF]"} focus:border-[#C9A96E] focus:outline-none rounded-none text-slate-900`}
                      />
                    </div>
                    <div className="space-y-1 relative">
                      <label className="text-[9px] font-bold text-gray-400 uppercase tracking-widest block">Email Address *</label>
                      <input 
                        type="email" 
                        placeholder="e.g., alexander@romanov-realty.ch"
                        value={propertyFormData.email}
                        onChange={(e) => setPropertyFormData({...propertyFormData, email: e.target.value})}
                        className={`w-full bg-white text-xs py-2 px-1 border-b ${propertyFormErrors.email ? "border-red-500" : "border-[#EAE6DF]"} focus:border-[#C9A96E] focus:outline-none rounded-none text-slate-900`}
                      />
                    </div>
                    <div className="space-y-1 relative">
                      <label className="text-[9px] font-bold text-gray-400 uppercase tracking-widest block">Contact Line *</label>
                      <input 
                        type="tel" 
                        placeholder="e.g., +41 22 999 0011"
                        value={propertyFormData.phone}
                        onChange={(e) => setPropertyFormData({...propertyFormData, phone: e.target.value})}
                        className={`w-full bg-white text-xs py-2 px-1 border-b ${propertyFormErrors.phone ? "border-red-500" : "border-[#EAE6DF]"} focus:border-[#C9A96E] focus:outline-none rounded-none text-slate-900`}
                      />
                    </div>

                    <label className="flex items-start space-x-1.5 cursor-pointer pt-1">
                      <input 
                        type="checkbox" 
                        checked={propertyFormData.consent}
                        onChange={(e) => setPropertyFormData({...propertyFormData, consent: e.target.checked})}
                        className="mt-0.5 border border-gray-300 rounded-none text-[#1C2B4A] focus:ring-[#C9A96E]"
                      />
                      <span className="text-[9px] text-gray-400 font-light leading-snug">Agree to portfolio advisors coordinating files.</span>
                    </label>

                    <button 
                      type="submit"
                      disabled={isSubmittingPropertyLead}
                      className="w-full bg-[#1C2B4A] hover:bg-[#131E33] text-white text-[9.5px] font-bold tracking-widest uppercase py-3 border border-[#1C2B4A] transition-all rounded-none mt-2 flex items-center justify-center space-x-1 cursor-pointer"
                    >
                      {isSubmittingPropertyLead ? (
                        <>
                          <Loader2 size={12} className="animate-spin text-[#C9A96E]" />
                          <span>DISPATCHING BRIEF...</span>
                        </>
                      ) : (
                        <span>SECURE BRIEF</span>
                      )}
                    </button>
                  </form>
                ) : (
                  <div className="text-center py-6 space-y-4">
                    <div className="inline-flex p-2 bg-[#F4FAF6] text-[#25D366] border border-[#E1F0E3]">
                      <Check size={20} />
                    </div>
                    <p className="text-xs font-bold text-slate-800">Unit Coordinates Reserved</p>
                    <p className="text-[10px] text-gray-500 font-light leading-relaxed">
                      Floor sheets and reservation forms are packaged. Let our designated officer transmit files to {propertyFormData.email} shortly.
                    </p>
                    <button 
                      onClick={handleResetPropertyInquiry}
                      className="bg-[#F8F6F2] hover:bg-[#EAE6DF] text-[9px] text-[#1A1A1A] font-bold tracking-widest uppercase py-2 px-4 border border-[#EAE6DF] rounded-none w-full"
                    >
                      SUBMIT OTHER LINE
                    </button>
                  </div>
                )}
              </div>

              <div className="border-t border-[#F8F6F2] pt-4 mt-6">
                <span className="text-[8px] text-gray-400 uppercase tracking-widest block mb-2 text-center font-bold">Instant Video view via Whatsapp</span>
                <button 
                  onClick={() => handleWhatsAppClick(`Hello, I am interested in property: ${selectedProperty.name} priced at ${selectedProperty.price}. Please schedule a video brief.`)}
                  className="w-full bg-[#25D366] hover:bg-[#20ba59] text-white text-[9px] font-bold tracking-widest uppercase py-2 flex items-center justify-center space-x-2 rounded-none cursor-pointer"
                >
                  <MessageCircle size={12} />
                  <span>BOOK DIGITAL WALKTHROUGH</span>
                </button>
              </div>

            </div>

          </div>
        </div>
      )}

      {/* --- CALL BACK QUICK DIALOG POP-OVER --- */}
      {isCallbackModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60" onClick={() => setIsCallbackModalOpen(false)} />
          <div className="relative bg-white w-full max-w-[360px] p-6 shadow-2xl border-t-4 border-[#C9A96E] z-10">
            <button onClick={() => setIsCallbackModalOpen(false)} className="absolute top-3 right-3 text-gray-400 hover:text-gray-900 focus:outline-none cursor-pointer">
              <X size={15} />
            </button>

            <div className="space-y-4">
              <div className="text-center space-y-1">
                <Phone size={24} className="mx-auto text-[#1C2B4A] mb-1" />
                <h4 className="font-serif text-xl font-normal text-slate-900">VIP Call Back Channel</h4>
                <p className="text-[10px] text-gray-500 font-light font-sans font-light leading-normal">
                  Our direct patch bridge connects your line with our head advisor in under 5 minutes.
                </p>
              </div>

              {!callbackSubmitted ? (
                <form onSubmit={handleCallbackSubmit} className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-[9px] font-bold text-gray-400 uppercase tracking-widest block">Active Line Number with Country Code</label>
                    <input 
                      type="tel"
                      placeholder="e.g., +971 50 000 0000"
                      value={callbackNumber}
                      onChange={(e) => setCallbackNumber(e.target.value)}
                      className={`w-full text-xs text-center font-medium bg-[#F8F6F2] py-2 px-3 border-b-2 ${callbackError ? "border-red-500" : "border-[#EAE6DF] focus:border-[#C9A96E]"} focus:outline-none rounded-none text-slate-900`}
                      autoFocus
                    />
                    {callbackError && <p className="text-[8px] text-red-500 text-center font-semibold">Please enter a valid line number</p>}
                  </div>

                  <button 
                    type="submit"
                    className="w-full bg-[#1C2B4A] hover:bg-[#131E33] text-white text-[10px] font-bold tracking-widest uppercase py-2.5 rounded-none transition-colors cursor-pointer"
                  >
                    PATCH CALL TO MOBILE
                  </button>
                </form>
              ) : (
                <div className="text-center py-4 space-y-3">
                  <div className="inline-flex p-2 bg-[#F4FAF6] border border-[#E1F0E3] text-[#25D366]">
                    <Check size={16} />
                  </div>
                  <p className="text-xs font-bold text-slate-900">Connecting Patch Line...</p>
                  <p className="text-[10px] text-gray-500 leading-normal font-light">
                    Your request is patched. Keep your line open. Our broker coordinator will reach out immediately.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
