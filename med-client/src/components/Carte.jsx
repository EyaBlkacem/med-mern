export default function Carte({ titre, etiquette, ton = '', children }) {
  return (
    <article>
      <div className="carte-entete">
        <b>{titre}</b>
        {etiquette && <span className={`badge ${ton}`}>{etiquette}</span>}
      </div>
      {children}
    </article>
  );
}