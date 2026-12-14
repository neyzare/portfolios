import Link from "next/link";

export default function NotFound() {
  return (
    <div className="haut perdu">
      <h1>Cette page n&apos;existe pas</h1>
      <p>
        L&apos;adresse a peut-être changé. Tout part de la <Link href="/">page d&apos;accueil</Link>.
      </p>
    </div>
  );
}
