// Affiché pendant le chargement d'une page de l'application : on voit tout de suite que ça avance.
export default function Chargement() {
  return (
    <div aria-busy="true" aria-label="Chargement">
      <div className="sq sq-titre" />
      <div className="sq sq-bloc" />
      <div className="sq-ligne"><div className="sq sq-pet" /><div className="sq sq-pet" /><div className="sq sq-pet" /></div>
      <div className="sq sq-grand" />
    </div>
  );
}
