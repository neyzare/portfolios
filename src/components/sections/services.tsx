"use client";

import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Globe, LayoutDashboard, Wrench, Check, Network, ShoppingBag, Sparkles } from "lucide-react";

const services = [
  {
    icon: Network,
    title: "API REST professionnelle",
    description:
      "Des API robustes, sécurisées et documentées pour connecter vos applications, vos outils et vos partenaires.",
    points: ["Authentification JWT / OAuth", "Documentation OpenAPI (Swagger)", "Tests automatisés"],
  },
  {
    icon: ShoppingBag,
    title: "Boutique Shopify",
    description:
      "Création, personnalisation et optimisation de votre boutique Shopify pour vendre en ligne simplement.",
    points: ["Thème personnalisé", "Configuration produits & paiements", "Applications & intégrations"],
  },
  {
    icon: Sparkles,
    title: "Intégration IA & automatisation",
    description:
      "J'intègre l'intelligence artificielle et j'automatise les tâches répétitives dans vos projets pour vous faire gagner du temps.",
    points: ["Assistants & chatbots IA", "Automatisation de workflows", "Connexion à vos outils existants"],
  },
  {
    icon: Globe,
    title: "Site vitrine",
    description:
      "Un site moderne, rapide et bien référencé pour présenter votre activité et attirer de nouveaux clients.",
    points: ["Design responsive", "Optimisation SEO", "Formulaire de contact"],
  },
  {
    icon: LayoutDashboard,
    title: "Application web sur mesure",
    description:
      "Outil métier, espace client, tableau de bord : une application pensée autour de vos besoins réels.",
    points: ["Authentification", "Base de données", "Back-office"],
  },
  {
    icon: Wrench,
    title: "Maintenance & évolutions",
    description:
      "Mises à jour, corrections, nouvelles fonctionnalités : votre site reste sécurisé et à jour.",
    points: ["WordPress, Shopify & sites existants", "Sécurité", "Support réactif"],
  },
];

const steps = [
  { title: "Échange", text: "Un appel gratuit pour comprendre votre projet." },
  { title: "Devis", text: "Une proposition claire, chiffrée et sans surprise." },
  { title: "Réalisation", text: "Des points réguliers pour valider chaque étape." },
  { title: "Mise en ligne", text: "Livraison, prise en main et suivi." },
];

export function ServicesSection() {
  return (
    <section id="services" className="py-24">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-100px" }}
        transition={{ duration: 0.6 }}
      >
        <p className="text-sm font-medium uppercase tracking-widest text-blue-600">
          01 - Ce que je propose
        </p>
        <h2 className="mt-2 text-4xl font-bold tracking-tight sm:text-5xl">
          Services
        </h2>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((s) => (
            <Card key={s.title} className="h-full border-border hover:border-blue-500/40 transition-colors">
              <CardHeader className="pb-3">
                <div className="w-fit rounded-lg bg-blue-500/10 p-2">
                  <s.icon size={20} className="text-blue-600" />
                </div>
                <CardTitle className="mt-3 text-lg">{s.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm leading-relaxed text-muted-foreground">{s.description}</p>
                <ul className="mt-4 space-y-2 text-sm">
                  {s.points.map((p) => (
                    <li key={p} className="flex items-center gap-2">
                      <Check size={14} className="text-blue-600" /> {p}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          ))}
        </div>

        <h3 className="mt-16 text-xl font-semibold">Comment je travaille</h3>
        <ol className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, i) => (
            <li key={step.title} className="rounded-xl border border-border p-5">
              <p className="font-mono text-sm text-blue-600">0{i + 1}</p>
              <p className="mt-1 font-semibold">{step.title}</p>
              <p className="mt-1 text-sm text-muted-foreground">{step.text}</p>
            </li>
          ))}
        </ol>
      </motion.div>
    </section>
  );
}
