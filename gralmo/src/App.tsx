import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { defaultDate, type SearchParams } from "@/components/SearchForm";
import HomePage from "@/views/HomePage";
import SearchPage from "@/views/SearchPage";
import BookingPage from "@/views/BookingPage";
import ManagePage from "@/views/ManagePage";
import CompanyPage from "@/views/CompanyPage";
import LegalPage from "@/views/LegalPage";
import PartnersPage from "@/views/PartnersPage";
import StatusPage from "@/views/StatusPage";
import AdminPage from "@/views/AdminPage";
import { BOOKING_OPEN, type Flight } from "@/lib/booking";
import { trackEvent } from "@/lib/analytics";

type View =
  | { page: "home" }
  | { page: "search"; params: SearchParams }
  | { page: "booking"; params: SearchParams; flight: Flight; partnerKey: string }
  | { page: "manage"; initialCode?: string; initialLastName?: string }
  | { page: "company" }
  | { page: "legal"; tab: "privacy" | "terms" }
  | { page: "partners" }
  | { page: "status" }
  | { page: "admin" };

function viewFromHash(): View {
  const hash = window.location.hash;
  if (window.location.pathname === "/verify") {
    const query = new URLSearchParams(window.location.search);
    return {
      page: "manage",
      initialCode: query.get("ref") ?? "",
      initialLastName: query.get("lastName") ?? "",
    };
  }
  if (hash === "#/partners") return { page: "partners" };
  if (hash === "#/status") return { page: "status" };
  if (hash === "#/admin") return { page: "admin" };
  return { page: "home" };
}

export default function App() {
  const [view, setView] = useState<View>(() => viewFromHash());
  const [partnerMode, setPartnerMode] = useState(false);
  const [partnerKey, setPartnerKey] = useState("");

  useEffect(() => {
    const onHash = () => setView(viewFromHash());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  useEffect(() => {
    trackEvent("page_view", {
      page_title: `GRALMO air – ${view.page}`,
      page_location: window.location.href,
      page_path: `${window.location.pathname}${window.location.hash}`,
      gralmo_page: view.page,
    });
  }, [view.page]);

  const goHome = () => {
    if (window.location.pathname !== "/") window.history.pushState({}, "", "/");
    window.location.hash = "";
    setView({ page: "home" });
  };
  const goManage = () => setView({ page: "manage" });
  const goCompany = () => setView({ page: "company" });
  const goStatus = () => {
    window.location.hash = "/status";
    setView({ page: "status" });
  };
  const goPrivacy = () => setView({ page: "legal", tab: "privacy" });
  const goTerms = () => setView({ page: "legal", tab: "terms" });
  const goPartners = () => {
    window.location.hash = "/partners";
    setView({ page: "partners" });
  };
  const goSearch = (params: SearchParams) => {
    const normalized = { ...params, date: params.date || defaultDate() };
    trackEvent("flight_search", {
      origin: normalized.from,
      destination: normalized.to,
      departure_date: normalized.date,
      passengers: normalized.pax,
    });
    setView({ page: "search", params: normalized });
  };

  const bookNow = () => goSearch({ from: "AUH", to: "JFK", date: "", pax: 1 });
  const partnerHoldBooking = (key: string) => {
    setPartnerKey(key);
    setPartnerMode(true);
    bookNow();
  };

  const openBooking = (params: SearchParams, flight: Flight) => {
    trackEvent("select_flight", {
      origin: params.from,
      destination: params.to,
      departure_date: params.date,
      passengers: params.pax,
      provider_offer: flight.sourceOfferId ?? flight.id,
    });
    if (!BOOKING_OPEN) return;
    if (!partnerMode) {
      goPartners();
      return;
    }
    if (!partnerKey) {
      goPartners();
      return;
    }
    setView({ page: "booking", params, flight, partnerKey });
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar onHome={goHome} onManage={goManage} onBook={bookNow} onCompany={goCompany} onStatus={goStatus} />
      <main className="flex-1">
        {view.page === "home" && <HomePage onSearch={goSearch} onManage={goManage} />}
        {view.page === "company" && <CompanyPage onBook={bookNow} />}
        {view.page === "legal" && <LegalPage initial={view.tab} onBack={goHome} />}
        {view.page === "partners" && <PartnersPage onBack={goHome} onOpenHoldBooking={partnerHoldBooking} />}
        {view.page === "search" && <SearchPage params={view.params} onBack={goHome} onSearch={goSearch} onSelect={(flight) => openBooking(view.params, flight)} />}
        {view.page === "booking" && (
          <BookingPage
            flight={view.flight}
            pax={view.params.pax}
            partnerKey={view.partnerKey}
            onBack={() => setView({ page: "search", params: view.params })}
            onManage={goManage}
            onHome={goHome}
          />
        )}
        {view.page === "manage" && <ManagePage onBack={goHome} initialCode={view.initialCode} initialLastName={view.initialLastName} />}
        {view.page === "status" && <StatusPage onBack={goHome} />}
        {view.page === "admin" && <AdminPage />}
      </main>
      <Footer onPrivacy={goPrivacy} onTerms={goTerms} />
    </div>
  );
}
