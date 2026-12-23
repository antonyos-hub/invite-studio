export default function HomePage() {
  return (
    <>
      <header className="hero wrap">
        <p className="eyebrow">Sealed &amp; Sweet Invites</p>
        <h1>Invitations that open like paper</h1>
        <p>Six sample websites for families planning a baptism, shower, birthday, wedding, or quinceañera. Each one opens from a sealed envelope.</p>
      </header>
      <main className="gallery wrap">
        <a className="piece baptism" href="/baptism">
          <span className="kicker">Baptism</span>
          <strong>Elena Rose Navarro</strong>
          <em>Dusty blue, hydrangea, silver seal</em>
        </a>
        <a className="piece shower" href="/baby-shower">
          <span className="kicker">Baby shower</span>
          <strong>Claire Whitaker</strong>
          <em>Sage and cream, left aligned</em>
        </a>
        <a className="piece birthday" href="/first-birthday">
          <span className="kicker">First birthday</span>
          <strong>Milo James Harper</strong>
          <em>Soft paper and painted balloons</em>
        </a>
        <a className="piece wedding" href="/wedding">
          <span className="kicker">Wedding</span>
          <strong>Amelia Hart &amp; Julian Crowe</strong>
          <em>Black paper, gold line</em>
        </a>
        <a className="piece bridal" href="/bridal-shower">
          <span className="kicker">Bridal shower</span>
          <strong>Nora Ellison</strong>
          <em>Garden blush and greenery</em>
        </a>
        <a className="piece quince" href="/quinceanera">
          <span className="kicker">Quinceañera</span>
          <strong>Isabella Marisol Vega</strong>
          <em>Rose gold and a fine tiara</em>
        </a>
      </main>
      <footer className="foot wrap">Sample names and Phoenix-area venues. Demo replies stay for the day, then clear.</footer>
    </>
  );
}
