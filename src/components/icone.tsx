import type { ReactNode } from "react";

const dessins: Record<string, ReactNode> = {
  "vitrineo": (
    <>
      <path d="M14 25 18 13h28l4 12" fill="#1c7a54" />
      <path d="M14 25a6 6 0 0 0 12 0 6 6 0 0 0 12 0 6 6 0 0 0 12 0z" fill="#1c7a54" />
      <path d="M18 35v16h28V35" fill="none" stroke="#12382a" strokeWidth="4" />
      <path d="M28 51V40h9v11" fill="#12382a" />
    </>
  ),
  "coding-christmas": (
    <>
      <path d="M32 12 45 30h-6l9 13H16l9-13h-6z" fill="#7fd6a0" />
      <path d="M29 43h6v8h-6z" fill="#e0a56a" />
      <circle cx="32" cy="13" r="4.5" fill="#ffc95c" />
      <circle cx="27" cy="37" r="2.6" fill="#ffc95c" />
      <circle cx="37" cy="33" r="2.6" fill="#ff8d70" />
    </>
  ),
  "finantrack": (
    <>
      <path d="M15 48h8V36h-8zM28 48h8V27h-8zM41 48h8V16h-8z" fill="#2c2410" />
    </>
  ),
  "anomalies-de-prix": (
    <>
      <path d="m10 42 9-6 8 5 8-23 7 25 12-10" fill="none" stroke="#fff" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round" />
      <circle cx="35" cy="18" r="5.5" fill="#ffc95c" />
    </>
  ),
};

export function Icone({ slug }: { slug: string }) {
  return (
    <svg viewBox="8 8 48 48" aria-hidden>
      {dessins[slug]}
    </svg>
  );
}
