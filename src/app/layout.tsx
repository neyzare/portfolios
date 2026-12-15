import type { Metadata, Viewport } from "next";
import { IBM_Plex_Mono, Rubik } from "next/font/google";
import Link from "next/link";
import { GoogleAnalytics } from "@next/third-parties/google";
import { Formulaire } from "@/components/formulaire";
import "./globals.css";

const rubik = Rubik({ variable: "--font-rubik", subsets: ["latin"] });
const plexMono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  subsets: ["latin"],
  weight: ["400", "600"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://lucasnarguet.fr"),
  title: {
    default: "Lucas Narguet, développeur full-stack freelance",
    template: "%s - Lucas Narguet",
  },
  description:
    "Développeur full-stack freelance : sites vitrines, boutiques Shopify, applications sur mesure et automatisations pour indépendants, TPE et PME. Premier appel gratuit, devis sous 48 h.",
  verification: {
    google: "5UQaFVotNae_TorrrosApNwnyigAH8xGJiKUyrrbzdo",
  },
};

export const viewport: Viewport = { themeColor: "#ffffff" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="fr"
      className={`${rubik.variable} ${plexMono.variable}`}
      data-scroll-behavior="smooth"
    >
      <body>
        <a className="evitement" href="#contenu">
          Aller au contenu
        </a>
        <header className="entete">
          <Link href="/">Lucas Narguet</Link>
          <nav aria-label="Navigation principale">
            <Link href="/#projets">Projets</Link>
            <Link href="/#questions">Questions</Link>
            <Link href="/#moi">Moi</Link>
            <a href="#ecrire">M&apos;écrire</a>
          </nav>
        </header>
        <main id="contenu">{children}</main>
        <section id="ecrire" className="ecrire">
          <h2 className="vh">M&apos;écrire</h2>
          <Formulaire />
        </section>
        <footer className="pied">
          <span>Lucas Narguet, développeur full-stack freelance</span>
          <a href="#contenu">Revenir en haut</a>
        </footer>
        <GoogleAnalytics gaId="G-5Z94JH0Y32" />
      </body>
    </html>
  );
}
