import { useEffect, useState } from "react";
import {
  ArrowDown,
  ArrowRight,
  Check,
  Globe2,
  Menu,
  Minus,
  MoveUpRight,
  Play,
  Plus,
  LocateFixed,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import GlobeView from "./components/GlobeView.jsx";
import HistoricalMapDialog from "./components/HistoricalMapDialog.jsx";
import {
  historyChapters,
  leaders,
  membershipPlans,
  quizQuestion,
  xiongnuHistory,
  mongolHistory,
} from "./data/history.js";
import { isSupabaseConfigured } from "./lib/supabase.js";

const copy = {
  mn: {
    navMap: "Газрын зураг",
    navHistory: "Хүннүгийн түүх",
    navStories: "Түүхүүд",
    navPlans: "Эрх авах",
    signIn: "Нэвтрэх",
    eyebrow: "ТҮҮХИЙГ ШИНЭЭР МЭДЭР",
    title: "Түүхийн мөрөөр",
    titleAccent: "аял.",
    subtitle: "Монголын түүхийг үзэж, тоглож, нээ. Өнгөрсөн үеийг газрын зураг, богино кино, интерактив тоглоомоор амилуулъя.",
    explore: "Аяллаа эхлүүлэх",
    preview: "Түүхийг үзэх",
    scroll: "ЦААШ ҮЗЭХ",
    mapLabel: "ТҮҮХЭН ГАЗРЫН ЗУРАГ",
    mapTitle: "Нүүдэлчдийн ертөнц",
    mapDesc: "Хүннүгийн үеийн газар нутаг, нүүдлийн замыг 3D бөмбөрцөг дээр судлаарай.",
    mapCaveat: "Сүүдэрлэсэн хүрээ нь МЭӨ 150 оны орчмын ерөнхий нөлөөний бүсийн баримжаа, өнөөгийн хил шиг нарийн зааг биш. Холбосон шугамууд нь тайлбарын зориулалттай.",
    mapCta: "Газрын зурагтай танилцах",
    historyLabel: "МОНГОЛЫН ЭРТНИЙ ТҮҮХ",
    historyIntro: "Төр улс, аж ахуй, хөрш орнуудтай харилцсан түүхийг эх сурвалжийн өнцгийг харгалзан судлаарай.",
    historyTimeline: "ТҮҮХЭН ТОВЧОО",
    historyPeriodCount: "4 ҮЕ ШАТ",
    historySources: "ЭХ СУРВАЛЖ",
    empire: "ХҮННҮ ГҮРЭН",
    empireYears: "МЭӨ 209 — МЭ 93",
    leadersEyebrow: "ТҮҮХЭН ХҮМҮҮС",
    leadersTitle: "Тал нутгийн их хаад",
    leadersIntro: "Нүүдэлчдийн түүхийг бүтээсэн удирдагчидтай танилц.",
    biography: "Намтар, түүх",
    readMore: "Эх сурвалж унших",
    noPortrait: "БАТАЛГААТАЙ ХӨРӨГ ЗУРАГ ҮЛДЭЭГҮЙ",
    storiesEyebrow: "ҮЗ · ТОГЛО · СУР",
    storiesTitle: "Түүхийг мэдрэх шинэ арга",
    storyAction: "Нээх",
    quizEyebrow: "МЭДЛЭГЭЭ ШАЛГА",
    quizTitle: "Нэг асуулт. Нэг шинэ нээлт.",
    quizSubmit: "Хариултаа шалгах",
    quizCorrect: "Зөв хариуллаа! Та түүхийн мөрөөр нэг алхам урагшиллаа.",
    quizWrong: "Дахин оролдоорой. Зөв хариулт: Шаньюй.",
    planEyebrow: "БҮРЭН ЭРХ",
    planTitle: "Түүхийн аялалд нэгд.",
    planDesc: "Богино кино, хичээл, тоглоом болон интерактив газрын зургийн эрхээ сонго.",
    planFeatures: ["Бүх түүх, видео хичээл", "Интерактив 3D газрын зураг", "Түүхэн тоглоом ба сорил"],
    planCta: "Эрх авах",
    planSelected: "Сонгогдлоо",
    planNotice: "QPay-ийн QR болон банкны апп ашиглан төлбөрөө хийнэ.",
    checkoutTitle: "QPay-ээр төлбөр хийх",
    qpayAmount: "QPay-р төлөх дүн:",
    emailLabel: "И-мэйл хаяг",
    phoneLabel: "Утасны дугаар",
    contactNote: "Төлбөрийн захиалгыг баталгаажуулахад ашиглана.",
    payWithQpay: "QPay нэхэмжлэл үүсгэх",
    creatingInvoice: "Нэхэмжлэл үүсгэж байна…",
    paymentWaiting: "Төлбөр хүлээж байна. Банкны апп-аар төлбөрөө хийгээрэй.",
    paymentPaid: "Төлбөр амжилттай баталгаажлаа.",
    membershipExpires: "Эрхийн хугацаа дуусах:",
    paymentCheckError: "Төлбөрийн төлөв шалгахад алдаа гарлаа. Дахин шалгаж байна.",
    payByBank: "Банкны апп сонгох",
    qpayUnavailable: "QPay түр тохируулагдаагүй байна. Серверийн тохиргоог шалгана уу.",
    monthly: "САР БҮР",
    footerText: "Монголын түүхийг хүн бүрд ойртуулна.",
    footerAbout: "Монгол хэл · English",
    selectedPlace: "СОНГОСОН ГАЗАР",
    close: "Хаах",
    menu: "Цэс",
  },
  en: {
    navMap: "The map",
    navHistory: "Xiongnu history",
    navStories: "Stories",
    navPlans: "Membership",
    signIn: "Sign in",
    eyebrow: "HISTORY, REIMAGINED",
    title: "Follow the",
    titleAccent: "story.",
    subtitle: "Explore Mongolian history through maps, short films, and interactive games. See the past come alive—and learn as you play.",
    explore: "Start exploring",
    preview: "Watch the story",
    scroll: "SCROLL TO EXPLORE",
    mapLabel: "HISTORICAL MAP",
    mapTitle: "A nomad's world",
    mapDesc: "Explore the lands and routes of the Xiongnu era on an interactive 3D globe.",
    mapCaveat: "The shaded area is a broad estimate of Xiongnu influence around 150 BCE, not a precise modern-style border. Connecting lines are illustrative.",
    mapCta: "Explore the map",
    historyLabel: "ANCIENT MONGOLIAN HISTORY",
    historyIntro: "Explore Xiongnu government, livelihood, and neighboring relations while considering the perspective of surviving sources.",
    historyTimeline: "TIMELINE",
    historyPeriodCount: "4 KEY PERIODS",
    historySources: "SOURCES",
    empire: "XIONGNU EMPIRE",
    empireYears: "209 BCE — 93 CE",
    leadersEyebrow: "PEOPLE OF THE PAST",
    leadersTitle: "Rulers of the steppe",
    leadersIntro: "Meet the leaders who shaped the story of the nomadic world.",
    biography: "Life & history",
    readMore: "Read references",
    noPortrait: "NO VERIFIED PORTRAIT IS KNOWN",
    storiesEyebrow: "WATCH · PLAY · LEARN",
    storiesTitle: "History, experienced differently",
    storyAction: "Explore",
    quizEyebrow: "TEST YOUR KNOWLEDGE",
    quizTitle: "One question. One discovery.",
    quizSubmit: "Check answer",
    quizCorrect: "That's right! You've taken one more step through history.",
    quizWrong: "Not quite. The correct answer is Chanyu.",
    planEyebrow: "MEMBERSHIP",
    planTitle: "Join the journey.",
    planDesc: "Choose access to short films, lessons, games, and interactive historical maps.",
    planFeatures: ["Every story and video lesson", "Interactive 3D historical maps", "History games and challenges"],
    planCta: "Choose plan",
    planSelected: "Selected",
    planNotice: "Pay using a QPay QR code or a supported banking app.",
    checkoutTitle: "Pay with QPay",
    qpayAmount: "QPay amount:",
    emailLabel: "Email address",
    phoneLabel: "Phone number",
    contactNote: "Used to identify your payment order.",
    payWithQpay: "Create QPay invoice",
    creatingInvoice: "Creating invoice…",
    paymentWaiting: "Waiting for payment. Complete it in your banking app.",
    paymentPaid: "Payment confirmed.",
    membershipExpires: "Membership expires:",
    paymentCheckError: "Could not check payment status. Retrying.",
    payByBank: "Choose a banking app",
    qpayUnavailable: "QPay is not configured yet. Check the server settings.",
    monthly: "MONTHLY",
    footerText: "Bringing Mongolian history closer to everyone.",
    footerAbout: "Монгол хэл · English",
    selectedPlace: "SELECTED PLACE",
    close: "Close",
    menu: "Menu",
  },
};

function App() {
  const [language, setLanguage] = useState(() => {
    const savedLanguage = window.localStorage.getItem("nomad-history-language");
    return savedLanguage === "en" ? "en" : "mn";
  });
  const [selectedPlace, setSelectedPlace] = useState(null);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [quizResult, setQuizResult] = useState(null);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [checkoutEmail, setCheckoutEmail] = useState("");
  const [checkoutPhone, setCheckoutPhone] = useState("");
  const [paymentOrder, setPaymentOrder] = useState(null);
  const [paymentError, setPaymentError] = useState("");
  const [isCreatingInvoice, setIsCreatingInvoice] = useState(false);
  const [historicalMapOpen, setHistoricalMapOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(() => window.location.pathname === "/history" ? "history" : "home");
  const t = copy[language];
  const plans = membershipPlans[language];
  const selectedPaymentPlan = plans.find((plan) => plan.id === selectedPlan);

  useEffect(() => {
    document.documentElement.lang = language;
    window.localStorage.setItem("nomad-history-language", language);
  }, [language]);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") setMobileMenuOpen(false);
    };
    const handlePopState = () => {
      setCurrentPage(window.location.pathname === "/history" ? "history" : "home");
    };
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("popstate", handlePopState);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("popstate", handlePopState);
    };
  }, []);

  useEffect(() => {
    if (!paymentOrder || paymentOrder.paid) return undefined;
    let active = true;
    let timeoutId;

    const checkPayment = async () => {
      try {
        const response = await fetch("/api/payments/qpay/status", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            checkoutId: paymentOrder.checkoutId,
            checkoutToken: paymentOrder.checkoutToken,
          }),
        });
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || t.paymentCheckError);
        if (!active) return;

        setPaymentError("");
        if (result.paid) {
          setPaymentOrder((current) => current?.checkoutId === paymentOrder.checkoutId
            ? { ...current, paid: true, expiresAt: result.expiresAt }
            : current);
          return;
        }
      } catch {
        if (active) setPaymentError(t.paymentCheckError);
      }

      if (active) timeoutId = window.setTimeout(checkPayment, 5000);
    };

    timeoutId = window.setTimeout(checkPayment, 2500);
    return () => {
      active = false;
      window.clearTimeout(timeoutId);
    };
  }, [paymentOrder, t.paymentCheckError]);

  const createQpayInvoice = async (event) => {
    event.preventDefault();
    if (!selectedPlan) return;

    setIsCreatingInvoice(true);
    setPaymentError("");
    setPaymentOrder(null);
    try {
      const response = await fetch("/api/payments/qpay/invoice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          planId: selectedPlan,
          email: checkoutEmail,
          phone: checkoutPhone,
        }),
      });
      const result = await response.json();
      if (!response.ok) {
        if (response.status === 503) throw new Error(t.qpayUnavailable);
        throw new Error(result.error || t.paymentCheckError);
      }
      setPaymentOrder({ ...result, paid: false });
    } catch (error) {
      setPaymentError(error.message || t.paymentCheckError);
    } finally {
      setIsCreatingInvoice(false);
    }
  };

  const navigateHome = (id) => {
    setMobileMenuOpen(false);
    if (window.location.pathname !== "/") {
      window.history.pushState({}, "", "/");
      setCurrentPage("home");
    }
    if (id) {
      window.setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
      }, 40);
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const goTo = (id) => {
    setMobileMenuOpen(false);
    if (id === "history") {
      window.history.pushState({}, "", "/history");
      setCurrentPage("history");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    navigateHome(id);
  };

  if (currentPage === "history") {
    return (
      <>
        <a className="skip-link" href="#history-page-main">{language === "mn" ? "Үндсэн агуулга руу очих" : "Skip to main content"}</a>
        <main className="min-h-screen antialiased history-page-main" id="history-page-main">
          <header className="site-header">
            <button className="brand brand-button" onClick={() => navigateHome()} aria-label="Nomad History home">
              <span className="brand-mark"><span /></span>
              <span>NOMAD<span className="brand-light">HISTORY</span></span>
            </button>
            <nav className={mobileMenuOpen ? "main-nav nav-open" : "main-nav"} aria-label="Main navigation">
              <button onClick={() => navigateHome("map")}>{t.navMap}</button>
              <button className="nav-active" onClick={() => goTo("history")}>{t.navHistory}</button>
              <button onClick={() => navigateHome("stories")}>{t.navStories}</button>
              <button onClick={() => navigateHome("membership")}>{t.navPlans}</button>
            </nav>
            <div className="header-actions">
              <button className="language-toggle" onClick={() => setLanguage(language === "mn" ? "en" : "mn")} aria-label="Change language">
                <Globe2 size={15} />{language === "mn" ? "MN" : "EN"}
              </button>
              <button className="sign-in" onClick={() => navigateHome("membership")}>{t.signIn}</button>
              <button className="mobile-menu" onClick={() => setMobileMenuOpen(!mobileMenuOpen)} aria-label={t.menu} aria-expanded={mobileMenuOpen}>
                {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
              </button>
            </div>
          </header>

          <section className="history-page-hero">
            <div className="history-page-orbit history-page-orbit-one" />
            <div className="history-page-orbit history-page-orbit-two" />
            <div className="history-page-hero-copy">
              <div className="eyebrow"><span className="eyebrow-line" />{t.historyLabel}</div>
              <h1>{xiongnuHistory.title[language]}</h1>
              <p>{xiongnuHistory.intro[language]}</p>
              <button className="button button-primary" onClick={() => navigateHome("map")}>{t.mapCta}<ArrowRight size={16} /></button>
            </div>
            <div className="history-page-era"><span>209</span><small>{language === "mn" ? "МЭӨ" : "BCE"}</small></div>
          </section>

          <section className="history-page-content section-pad">
            <div className="history-page-intro">
              <span>{t.historyPeriodCount}</span>
              <p>{xiongnuHistory.intro[language]}</p>
            </div>
            <div className="xiongnu-theme-grid history-page-themes">
              {xiongnuHistory.themes.map((theme, index) => (
                <article className="xiongnu-theme-card" key={theme.id}>
                  <span className="xiongnu-theme-index">0{index + 1}</span>
                  <h3>{theme.title[language]}</h3>
                  <p>{theme.text[language]}</p>
                </article>
              ))}
            </div>
            <div className="xiongnu-timeline history-page-timeline">
              <h3>{t.historyTimeline}</h3>
              <ol>
                {xiongnuHistory.timeline.map((event) => (
                  <li key={event.date.en}><time>{event.date[language]}</time><p>{event.text[language]}</p></li>
                ))}
              </ol>
            </div>
            <p className="xiongnu-source-note">{xiongnuHistory.sourceNote[language]}</p>
            <div className="xiongnu-sources">
              <span>{t.historySources}</span>
              {xiongnuHistory.sources.map((source) => (
                <a href={source.url} key={source.url} target="_blank" rel="noreferrer">{source.label[language]}<MoveUpRight size={13} /></a>
              ))}
            </div>
          </section>

          <section className="mongol-history-section section-pad" aria-labelledby="mongol-history-title">
            <div className="section-heading">
              <div>
                <div className="eyebrow"><span className="eyebrow-line" />{language === "mn" ? "13-Р ЗУУНЫ ТҮҮХ" : "HISTORY OF THE 13TH CENTURY"}</div>
                <h2 id="mongol-history-title">{mongolHistory.title[language]}</h2>
              </div>
              <span className="section-count">1206–1294</span>
            </div>
            <p className="xiongnu-history-intro">{mongolHistory.intro[language]}</p>
            <div className="xiongnu-theme-grid">
              {mongolHistory.themes.map((theme, index) => (
                <article className="xiongnu-theme-card" key={theme.id}>
                  <span className="xiongnu-theme-index">0{index + 1}</span>
                  <h3>{theme.title[language]}</h3>
                  <p>{theme.text[language]}</p>
                </article>
              ))}
            </div>
            <div className="xiongnu-timeline history-page-timeline">
              <h3>{t.historyTimeline}</h3>
              <ol>
                {mongolHistory.timeline.map((event) => (
                  <li key={event.date.en}><time>{event.date[language]}</time><p>{event.text[language]}</p></li>
                ))}
              </ol>
            </div>
            <p className="xiongnu-source-note">{mongolHistory.sourceNote[language]}</p>
            <div className="xiongnu-sources">
              <span>{t.historySources}</span>
              {mongolHistory.sources.map((source) => (
                <a href={source.url} key={source.url} target="_blank" rel="noreferrer">{source.label[language]}<MoveUpRight size={13} /></a>
              ))}
            </div>
          </section>

          <footer className="site-footer">
            <button className="brand brand-button" onClick={() => navigateHome()}>
              <span className="brand-mark"><span /></span>
              <span>NOMAD<span className="brand-light">HISTORY</span></span>
            </button>
            <p>{t.footerText}</p>
            <div className="footer-right"><span>{t.footerAbout}</span><span>© 2026 NOMAD HISTORY</span></div>
          </footer>
        </main>
      </>
    );
  }

  return (
    <>
      <a className="skip-link" href="#main-content">{language === "mn" ? "Үндсэн агуулга руу очих" : "Skip to main content"}</a>
      <main className="min-h-screen antialiased" id="main-content">
      <header className="site-header">
        <a className="brand" href="#" aria-label="Nomad History home">
          <span className="brand-mark"><span /></span>
          <span>NOMAD<span className="brand-light">HISTORY</span></span>
        </a>
        <nav id="primary-navigation" className={mobileMenuOpen ? "main-nav nav-open" : "main-nav"} aria-label="Main navigation">
          <button onClick={() => goTo("map")}>{t.navMap}</button>
          <button onClick={() => goTo("history")}>{t.navHistory}</button>
          <button onClick={() => goTo("stories")}>{t.navStories}</button>
          <button onClick={() => goTo("membership")}>{t.navPlans}</button>
        </nav>
        <div className="header-actions">
          <button
            className="language-toggle"
            onClick={() => setLanguage(language === "mn" ? "en" : "mn")}
            aria-label="Change language"
          >
            <Globe2 size={15} />
            {language === "mn" ? "MN" : "EN"}
          </button>
          <button className="sign-in" onClick={() => goTo("membership")}>{t.signIn}</button>
          <button className="mobile-menu" onClick={() => setMobileMenuOpen(!mobileMenuOpen)} aria-label={t.menu} aria-expanded={mobileMenuOpen} aria-controls="primary-navigation">
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </header>

      <section className="hero">
        <div className="hero-glow" />
        <div className="hero-content">
          <div className="eyebrow"><span className="eyebrow-line" />{t.eyebrow}</div>
          <h1>{t.title}<br /><em>{t.titleAccent}</em></h1>
          <p className="hero-description">{t.subtitle}</p>
          <div className="hero-actions">
            <button className="button button-primary" onClick={() => goTo("map")}>
              {t.explore}<ArrowRight size={17} />
            </button>
            <button className="button button-quiet" onClick={() => goTo("stories")}>
              <span className="play-icon"><Play size={12} fill="currentColor" /></span>{t.preview}
            </button>
          </div>
          <div className="hero-footnote">
            <span className="footnote-line" />
            <span>{t.scroll}</span>
          </div>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="hero-orbit orbit-one" />
          <div className="hero-orbit orbit-two" />
          <div className="sun-disc" />
          <div className="hero-land hero-land-back" />
          <div className="hero-land hero-land-front" />
          <div className="hero-stamp">НҮҮДЭЛ<br />· МӨР ·</div>
          <span className="hero-coordinate">47°55&apos; N&nbsp; 106°55&apos; E</span>
        </div>
        <div className="hero-index"><span>01</span> / 03</div>
      </section>

      <section className="map-section section-pad" id="map">
        <div className="section-heading map-heading">
          <div>
            <div className="eyebrow"><span className="eyebrow-line" />{t.mapLabel}</div>
            <h2>{t.mapTitle}</h2>
            <p>{t.mapDesc}</p>
          </div>
          <div className="era-badge">
            <span>{t.empire}</span>
            <strong>{t.empireYears}</strong>
          </div>
        </div>
        <div className="map-layout">
          <div className="globe-panel">
            <GlobeView language={language} onPlaceSelect={setSelectedPlace} />
            <div className="map-legend">
              <span className="legend-place-dot" />
              <span>{language === "mn" ? "ТҮҮХЭН БАЙРШИЛ" : "HISTORIC PLACE"}</span>
              <span className="legend-boundary" />
              <span>{language === "mn" ? "ОЙРОЛЦОО НӨЛӨӨНИЙ ХҮРЭЭ" : "APPROX. AREA OF INFLUENCE"}</span>
            </div>
          </div>
          <aside className="map-aside">
            <span className="aside-number">01 / 04</span>
            <div className="aside-rule" />
            <div className="eyebrow">{selectedPlace ? t.selectedPlace : t.empire}</div>
            <h3>{selectedPlace ? selectedPlace.name[language] : language === "mn" ? "Тал нутгийн зүрх" : "Heart of the steppe"}</h3>
            <p>{selectedPlace
              ? language === "mn"
                ? "Хүннүгийн үеийн түүхэн газарзүйн чухал бүс. Бөмбөрцгийг чирж эргүүлэн, бусад газрыг сонгоорой."
                : "An important historical region in the Xiongnu era. Drag the globe and select another place to explore."
              : language === "mn"
                ? "Хүннүгийн нөлөө Монголын тал нутгаас Төв Ази хүртэл тэлж байв. Бөмбөрцгийг чирж, цэгүүдийг сонгон аяллаа эхлүүлээрэй."
                : "Xiongnu influence stretched from the Mongolian steppe into Central Asia. Drag the globe and select a marker to begin."
            }</p>
            <p className="map-caveat">{t.mapCaveat}</p>
            <button className="text-link" onClick={() => goTo("leaders")}>{t.mapCta}<MoveUpRight size={15} /></button>
            <button className="era-map-card" type="button" onClick={() => setHistoricalMapOpen(true)}>
              <img
                src="/images/xiongnu-history-map.jpg"
                alt={language === "mn" ? "МЭӨ 176 болон 128–36 оны Хүннүгийн газрын зургийн жижиг зураг, нээж томруулна" : "Preview of Xiongnu maps from 176 and 128–36 BCE; open for full-size zoom"}
                loading="lazy"
              />
              <span>{language === "mn" ? "6090 × 3518 · ӨНДӨР НЯГТШИЛТАЙ ЗУРАГ · НЭЭХ ↗" : "6090 × 3518 · HIGH-RESOLUTION MAP · OPEN ↗"}</span>
            </button>
            {selectedPlace && <button className="text-link clear-place" onClick={() => setSelectedPlace(null)}>{t.close}<X size={14} /></button>}
          </aside>
        </div>
      </section>

      <section className="xiongnu-history-section section-pad" id="history" aria-labelledby="history-title">
        <div className="section-heading">
          <div>
            <div className="eyebrow"><span className="eyebrow-line" />{t.historyLabel}</div>
            <h2 id="history-title">{xiongnuHistory.title[language]}</h2>
            <p>{t.historyIntro}</p>
          </div>
          <span className="section-count">{t.historyPeriodCount}</span>
        </div>
        <p className="xiongnu-history-intro">{xiongnuHistory.intro[language]}</p>
        <div className="xiongnu-theme-grid">
          {xiongnuHistory.themes.map((theme, index) => (
            <article className="xiongnu-theme-card" key={theme.id}>
              <span className="xiongnu-theme-index">0{index + 1}</span>
              <h3>{theme.title[language]}</h3>
              <p>{theme.text[language]}</p>
            </article>
          ))}
        </div>
        <div className="xiongnu-timeline">
          <h3>{t.historyTimeline}</h3>
          <ol>
            {xiongnuHistory.timeline.map((event) => (
              <li key={event.date.en}>
                <time>{event.date[language]}</time>
                <p>{event.text[language]}</p>
              </li>
            ))}
          </ol>
        </div>
        <p className="xiongnu-source-note">{xiongnuHistory.sourceNote[language]}</p>
        <div className="xiongnu-sources">
          <span>{t.historySources}</span>
          {xiongnuHistory.sources.map((source) => (
            <a href={source.url} key={source.url} target="_blank" rel="noreferrer">
              {source.label[language]}<MoveUpRight size={13} />
            </a>
          ))}
        </div>
      </section>

      <section className="mongol-history-section section-pad" id="mongol-history" aria-labelledby="mongol-history-title">
        <div className="section-heading">
          <div>
            <div className="eyebrow"><span className="eyebrow-line" />{language === "mn" ? "13-Р ЗУУНЫ ТҮҮХ" : "HISTORY OF THE 13TH CENTURY"}</div>
            <h2 id="mongol-history-title">{mongolHistory.title[language]}</h2>
          </div>
          <span className="section-count">1206–1294</span>
        </div>
        <p className="xiongnu-history-intro">{mongolHistory.intro[language]}</p>
        <div className="xiongnu-theme-grid">
          {mongolHistory.themes.map((theme, index) => (
            <article className="xiongnu-theme-card" key={theme.id}>
              <span className="xiongnu-theme-index">0{index + 1}</span>
              <h3>{theme.title[language]}</h3>
              <p>{theme.text[language]}</p>
            </article>
          ))}
        </div>
        <div className="xiongnu-timeline">
          <h3>{t.historyTimeline}</h3>
          <ol>
            {mongolHistory.timeline.map((event) => (
              <li key={event.date.en}><time>{event.date[language]}</time><p>{event.text[language]}</p></li>
            ))}
          </ol>
        </div>
        <p className="xiongnu-source-note">{mongolHistory.sourceNote[language]}</p>
        <div className="xiongnu-sources">
          <span>{t.historySources}</span>
          {mongolHistory.sources.map((source) => (
            <a href={source.url} key={source.url} target="_blank" rel="noreferrer">{source.label[language]}<MoveUpRight size={13} /></a>
          ))}
        </div>
      </section>

      <section className="leaders-section section-pad" id="leaders">
        <div className="section-heading leaders-heading">
          <div>
            <div className="eyebrow"><span className="eyebrow-line" />{t.leadersEyebrow}</div>
            <h2>{t.leadersTitle}</h2>
            <p>{t.leadersIntro}</p>
          </div>
          <span className="section-count">01 — 03</span>
        </div>
        <div className="leader-grid">
          {leaders.map((leader, index) => (
            <article className="leader-card" key={leader.id}>
              <div className={`leader-portrait portrait-${index + 1} ${leader.image ? "" : "portrait-unavailable"}`}>
                {leader.image ? (
                  <img src={leader.image} alt={leader.imageAlt[language]} loading="lazy" />
                ) : (
                  <div className="portrait-placeholder">
                    <span>{leader.initials}</span>
                    <small>{t.noPortrait}</small>
                  </div>
                )}
                <span className="portrait-index">0{index + 1}</span>
                {leader.image && (
                  <a className="portrait-caption" href={leader.imageCredit.url} target="_blank" rel="noreferrer">
                    {leader.imageNote[language]}<br />{leader.imageCredit.label[language]}
                  </a>
                )}
              </div>
              <div className="leader-meta"><span>{leader.years}</span><span>✳</span></div>
              <h3>{leader.name[language]}</h3>
              <p>{leader.role[language]}</p>
              <details className="leader-biography">
                <summary>{t.biography}<ArrowDown size={14} /></summary>
                <p>{leader.biography[language]}</p>
                <div className="leader-sources">
                  <span>{t.readMore}</span>
                  {leader.sources.map((source) => (
                    <a href={source.url} key={source.url} target="_blank" rel="noreferrer">{source.label[language]}<MoveUpRight size={12} /></a>
                  ))}
                </div>
              </details>
            </article>
          ))}
        </div>
      </section>

      <section className="stories-section section-pad" id="stories">
        <div className="section-heading">
          <div>
            <div className="eyebrow"><span className="eyebrow-line" />{t.storiesEyebrow}</div>
            <h2>{t.storiesTitle}</h2>
          </div>
          <Sparkles className="heading-sparkle" size={23} strokeWidth={1.2} />
        </div>
        <div className="story-grid">
          {historyChapters.map((chapter, index) => (
            <article className={`story-card story-${index + 1} ${chapter.youtubeId ? "story-featured-video" : ""}`} key={chapter.number}>
              <div className="story-visual">
                {chapter.youtubeId ? (
                  <iframe
                    className="story-embed"
                    src={`https://www.youtube-nocookie.com/embed/${chapter.youtubeId}`}
                    title={chapter.title[language]}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                    loading="lazy"
                    referrerPolicy="strict-origin-when-cross-origin"
                  />
                ) : chapter.video ? (
                  <video
                    className="story-video"
                    controls
                    preload="metadata"
                    poster={chapter.poster}
                    aria-label={language === "mn" ? "Хүннүгийн түүхийн богино видео" : "Short video about Xiongnu history"}
                  >
                    <source src={chapter.video} type="video/mp4" />
                    <track
                      kind="captions"
                      src="/videos/xiongnu-history.mn.vtt"
                      srcLang="mn"
                      label="Монгол"
                      default
                    />
                  </video>
                ) : (
                  <>
                    <span className="story-index">{chapter.number}</span>
                    {index === 1 && <div className="story-arch"><span /><span /><span /></div>}
                    {index === 2 && <div className="story-game-mark">ᠬ</div>}
                    <span className="story-duration">{chapter.duration}</span>
                  </>
                )}
              </div>
              <div className="story-copy">
                <span className="story-type">{chapter.type[language]}</span>
                <h3>{chapter.title[language]}</h3>
                <p>{chapter.description[language]}</p>
                {chapter.watchUrl ? (
                  <a className="story-link" href={chapter.watchUrl} target="_blank" rel="noreferrer">
                    {language === "mn" ? "YouTube дээр нээх" : "Watch on YouTube"}<ArrowRight size={15} />
                  </a>
                ) : (
                  <button className="story-link" onClick={() => goTo("membership")}>{t.storyAction}<ArrowRight size={15} /></button>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="quiz-section section-pad" aria-labelledby="quiz-title">
        <div className="quiz-decoration">ᠬᠦᠨᠦ</div>
        <div className="quiz-content">
          <div className="eyebrow"><span className="eyebrow-line" />{t.quizEyebrow}</div>
          <h2 id="quiz-title">{t.quizTitle}</h2>
          <p className="quiz-question">{quizQuestion.question[language]}</p>
          <div className="quiz-options">
            {quizQuestion.choices.map((choice) => (
              <button
                className={`quiz-option ${selectedAnswer === choice.id ? "option-selected" : ""} ${quizResult && choice.id === quizQuestion.answer ? "option-correct" : ""}`}
                key={choice.id}
                aria-pressed={selectedAnswer === choice.id}
                onClick={() => { setSelectedAnswer(choice.id); setQuizResult(null); }}
              >
                <span className="option-radio">{quizResult && choice.id === quizQuestion.answer ? <Check size={14} /> : null}</span>
                {choice.text[language]}
              </button>
            ))}
          </div>
          <div className="quiz-bottom">
            <button className="button button-primary" disabled={!selectedAnswer} onClick={() => setQuizResult(selectedAnswer === quizQuestion.answer)}>
              {t.quizSubmit}<ArrowRight size={16} />
            </button>
            {quizResult !== null && <span className={`quiz-feedback ${quizResult ? "feedback-good" : "feedback-bad"}`}>{quizResult ? t.quizCorrect : t.quizWrong}</span>}
          </div>
        </div>
        <div className="quiz-side-note">{language === "mn" ? "МЭДЛЭГ БОЛ ӨВ" : "KNOWLEDGE IS HERITAGE"} <ArrowDown size={14} /></div>
      </section>

      <section className="membership-section section-pad" id="membership">
        <div className="membership-intro">
          <div className="eyebrow"><span className="eyebrow-line" />{t.planEyebrow}</div>
          <h2>{t.planTitle}</h2>
          <p>{t.planDesc}</p>
          <ul>
            {t.planFeatures.map((feature) => <li key={feature}><Check size={15} />{feature}</li>)}
          </ul>
          <div className="secure-note"><ShieldCheck size={16} />{language === "mn" ? "Төлбөр сервер дээр баталгаажна" : "Payment is verified server-side"}</div>
        </div>
        <div className="plan-cards">
          {plans.map((plan) => (
            <article className={`plan-card ${plan.featured ? "plan-featured" : ""} ${selectedPlan === plan.id ? "plan-selected" : ""}`} key={plan.id}>
              {plan.featured && <div className="plan-ribbon">{t.monthly}</div>}
              <div className="plan-name">{plan.name}</div>
              <div className="plan-price">{plan.price}</div>
              <div className="plan-unit">{plan.unit}</div>
              <button className={`button ${plan.featured ? "button-primary" : "button-outline"}`} disabled={isCreatingInvoice} onClick={() => {
                setSelectedPlan(plan.id);
                setPaymentOrder(null);
                setPaymentError("");
              }} aria-pressed={selectedPlan === plan.id}>
                {selectedPlan === plan.id ? t.planSelected : t.planCta}
                {selectedPlan === plan.id ? <Check size={16} /> : <ArrowRight size={16} />}
              </button>
            </article>
          ))}
          {selectedPlan && <div className="plan-notice">{t.planNotice}</div>}
          {selectedPlan && (
            <form className="qpay-checkout" onSubmit={createQpayInvoice}>
              <h3>{t.checkoutTitle}</h3>
              <label>
                {t.emailLabel}
                <input
                  type="email"
                  name="email"
                  autoComplete="email"
                  maxLength={254}
                  required
                  value={checkoutEmail}
                  onChange={(event) => setCheckoutEmail(event.target.value)}
                />
              </label>
              <label>
                {t.phoneLabel}
                <input
                  type="tel"
                  name="tel"
                  autoComplete="tel"
                  inputMode="tel"
                  maxLength={20}
                  required
                  value={checkoutPhone}
                  onChange={(event) => setCheckoutPhone(event.target.value)}
                  placeholder="+976 9900 0000"
                />
              </label>
              <p className="qpay-total">
                {t.qpayAmount} {new Intl.NumberFormat(language === "mn" ? "mn-MN" : "en-US").format(selectedPaymentPlan.priceMnt)} ₮
              </p>
              <p>{t.contactNote}</p>
              <button className="button button-primary" type="submit" disabled={isCreatingInvoice}>
                {isCreatingInvoice ? t.creatingInvoice : t.payWithQpay}<ArrowRight size={16} />
              </button>
              {paymentError && <p className="qpay-error" role="alert">{paymentError}</p>}
              {paymentOrder && (
                <div className="qpay-payment-state" aria-live="polite">
                  {paymentOrder.paid ? (
                    <>
                      <strong>{t.paymentPaid}</strong>
                      {paymentOrder.expiresAt && (
                        <span>{t.membershipExpires} {new Date(paymentOrder.expiresAt).toLocaleDateString(language === "mn" ? "mn-MN" : "en-US")}</span>
                      )}
                    </>
                  ) : (
                    <>
                      <strong>{t.paymentWaiting}</strong>
                      {paymentOrder.qrImage && (
                        <img
                          className="qpay-qr"
                          src={paymentOrder.qrImage.startsWith("data:image/")
                            ? paymentOrder.qrImage
                            : `data:image/png;base64,${paymentOrder.qrImage}`}
                          alt="QPay payment QR code"
                        />
                      )}
                      {paymentOrder.qrText && <code className="qpay-qr-text">{paymentOrder.qrText}</code>}
                      {paymentOrder.paymentLinks.length > 0 && (
                        <div className="qpay-bank-links">
                          <span>{t.payByBank}</span>
                          {paymentOrder.paymentLinks.map((link) => (
                            <a href={link.link} key={link.link} target="_blank" rel="noreferrer">
                              {link.name || link.description || "QPay"}
                            </a>
                          ))}
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}
            </form>
          )}
        </div>
      </section>

      <footer className="site-footer">
        <a className="brand" href="#" aria-label="Nomad History home">
          <span className="brand-mark"><span /></span>
          <span>NOMAD<span className="brand-light">HISTORY</span></span>
        </a>
        <p>{t.footerText}</p>
        <div className="footer-right">
          <span>{t.footerAbout}</span>
          <span>© 2026 NOMAD HISTORY</span>
        </div>
      </footer>
      {!isSupabaseConfigured && <div className="dev-badge">Demo · Supabase not connected</div>}
      {historicalMapOpen && (
        <HistoricalMapDialog
          language={language}
          onClose={() => setHistoricalMapOpen(false)}
        />
      )}
      </main>
    </>
  );
}

export default App;
