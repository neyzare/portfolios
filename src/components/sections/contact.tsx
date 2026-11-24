"use client";

import { motion } from "framer-motion";
import { Mail, Linkedin, Github, ArrowUpRight } from "lucide-react";

// Lien de réservation Cal.com (compte gratuit sur cal.com) : "pseudo/type-de-rdv".
// Créez le type d'événement "appel-decouverte" sur cal.com, ou remplacez ce lien par le vôtre.
const CAL_LINK = "lucas-narguet/appel-decouverte";

const links = [
  { href: "mailto:lucas.narguet451@gmail.com", icon: Mail, title: "Email", text: "lucas.narguet451@gmail.com" },
  { href: "https://www.linkedin.com/in/lucas-narguet-826458294/", icon: Linkedin, title: "LinkedIn", text: "Mon profil" },
  { href: "https://github.com/neyzare", icon: Github, title: "GitHub", text: "Mon code" },
];

export function ContactSection() {
  return (
    <section id="contact" className="py-24">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-100px" }}
        transition={{ duration: 0.6 }}
      >
        <p className="text-sm font-medium uppercase tracking-widest text-blue-600">
          05 - Parlons de votre projet
        </p>
        <h2 className="mt-2 text-4xl font-bold tracking-tight sm:text-5xl">
          Prendre rendez-vous
        </h2>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground">
          Réservez un appel découverte gratuit de 30 minutes, directement dans mon
          agenda. On fait le point sur votre besoin, et je vous envoie un devis
          sous 48h.
        </p>

        <div className="mt-10 overflow-hidden rounded-xl border border-border bg-card">
          <iframe
            src={`https://cal.com/${CAL_LINK}?embed=true&theme=light&layout=month_view`}
            title="Réserver un rendez-vous"
            className="h-[700px] w-full"
            loading="lazy"
          />
        </div>

        <p className="mt-10 text-sm text-muted-foreground">Vous préférez écrire ?</p>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          {links.map(({ href, icon: Icon, title, text }) => (
            <a
              key={title}
              href={href}
              target={href.startsWith("http") ? "_blank" : undefined}
              rel="noopener noreferrer"
              className="group flex items-center gap-3 rounded-xl border border-border bg-card p-5 transition-all hover:border-blue-500/40 hover:bg-blue-500/5"
            >
              <div className="rounded-lg bg-blue-500/10 p-2.5">
                <Icon size={20} className="text-blue-600" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium">{title}</p>
                <p className="truncate text-xs text-muted-foreground">{text}</p>
              </div>
              <ArrowUpRight
                size={16}
                className="text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-blue-600"
              />
            </a>
          ))}
        </div>
      </motion.div>
    </section>
  );
}
