import Link from "next/link";
import Icone from "./Icone.js";

export default function Marque({ href = "/", clair = false }) {
  return (
    <Link href={href} className={`marque${clair ? " marque-claire" : ""}`}>
      <span className="marque-logo"><Icone n="heart" size={20} /></span>
      <span className="marque-nom">TensionTché</span>
    </Link>
  );
}
