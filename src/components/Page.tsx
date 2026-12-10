import { Header, Footer, WhatsAppFloat } from "./SiteLayout";
import SeasonTicker from "./SeasonTicker";

export default function Page({ children }: { children: React.ReactNode }) {
  return (
    <div className="site-public min-h-screen flex flex-col pt-20">
      <Header />
      <SeasonTicker />
      <main className="flex-1">{children}</main>
      <Footer />
      <WhatsAppFloat />
    </div>
  );
}
