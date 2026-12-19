// Affiche un message d'erreur ou de confirmation passé dans l'adresse (?erreur=... ou ?ok=...).
export default function Messages({ searchParams }) {
  const erreur = typeof searchParams?.erreur === "string" ? searchParams.erreur : null;
  const ok = typeof searchParams?.ok === "string" ? searchParams.ok : null;
  return (
    <>
      {erreur && <div className="alerte alerte-erreur" role="alert">{erreur.slice(0, 300)}</div>}
      {ok && <div className="alerte alerte-ok" role="status">{ok.slice(0, 300)}</div>}
    </>
  );
}
