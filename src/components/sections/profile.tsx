"use client";

import { motion } from "framer-motion";
import { MapPin, Mail, Linkedin, User } from "lucide-react";

export function ProfileSection() {
  return (
    <section id="profil" className="py-24">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-100px" }}
        transition={{ duration: 0.6 }}
      >
        <p className="text-sm font-medium uppercase tracking-widest text-blue-600">
          04 - À propos
        </p>
        <h2 className="mt-2 text-4xl font-bold tracking-tight sm:text-5xl">
          Qui suis-je ?
        </h2>

        <div className="mt-12 grid gap-12 lg:grid-cols-5">
          <div className="lg:col-span-3 space-y-5 text-muted-foreground leading-relaxed">
              <p>
                  Je m&apos;appelle <strong className="text-foreground">Lucas</strong>, je suis{" "}
                  <strong className="text-foreground">développeur web freelance</strong>. Formé en
                  conception d&apos;applications et en réseaux, j&apos;accompagne les indépendants et les
                  entreprises dans la création de leurs{" "}
                  <strong className="text-foreground">sites et applications web</strong>.
              </p>

              <p>
                  Je travaille avec des technologies modernes et éprouvées comme{" "}
                  <strong className="text-foreground">React</strong>,{" "}
                  <strong className="text-foreground">Next.js</strong>,{" "}
                  <strong className="text-foreground">Shopify</strong> et{" "}
                  <strong className="text-foreground">WordPress</strong>. Je développe aussi des{" "}
                  <strong className="text-foreground">API REST professionnelles</strong> (sécurisées,
                  documentées et testées) pour connecter vos outils entre eux, avec une attention particulière
                  à la <strong className="text-foreground">sécurité</strong>, à la{" "}
                  <strong className="text-foreground">performance</strong> et au référencement.
              </p>

              <p>
                  Ce qui compte pour moi : des{" "}
                  <strong className="text-foreground">échanges clairs</strong>, des délais tenus et un
                  résultat que vous pouvez faire évoluer sereinement. Vous avez un interlocuteur unique,
                  du premier appel jusqu&apos;après la mise en ligne.
              </p>
            <div className="flex flex-wrap gap-4 pt-4">
              <a
                href="https://www.linkedin.com/in/lucas-narguet-826458294/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm text-blue-600 hover:underline"
              >
                <Linkedin size={16} /> LinkedIn
              </a>
              <a
                href="mailto:lucas.narguet451@gmail.com"
                className="inline-flex items-center gap-2 text-sm text-blue-600 hover:underline"
              >
                <Mail size={16} />lucas.narguet451@gmail.com
              </a>
            </div>
          </div>

          <div className="lg:col-span-2 flex justify-center">
            <div className="relative text-center">
              <div className="mx-auto flex h-48 w-48 items-center justify-center overflow-hidden rounded-full border-2 border-border bg-muted">
                <User size={64} className="text-muted-foreground/50" />
              </div>
              <h3 className="mt-4 text-lg font-semibold">Lucas Narguet</h3>
              <p className="flex items-center justify-center gap-1 text-sm text-muted-foreground">
                <MapPin size={14} /> France
              </p>
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
