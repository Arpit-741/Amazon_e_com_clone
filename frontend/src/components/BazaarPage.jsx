import './BazaarPage.css'
import { getMediaUrl } from '../utils/media.js'

function BazaarPage({ onBack }) {
  return (
    <section className="bazaar-page">
      <button className="bazaar-back-button" type="button" onClick={onBack}>‹ Back to home</button>
      <section className="bazaar-page-content" aria-labelledby="bazaar-page-heading">
        <h1 id="bazaar-page-heading">Amazon Bazaar</h1>
        <p>Discover everyday fashion, home, and kitchen finds at low prices.</p>
        <img
          className="bazaar-banner"
          src={getMediaUrl("Today's Deal/Bazzar Page/Bazaar_2.jpg")}
          alt="Amazon Bazaar: low prices on fashion, home decor, and kitchen essentials under ₹500. Scan the QR code on a mobile phone to shop."
        />
        <p className="bazaar-mobile-note">Bazaar shopping is available on mobile. Scan the QR code with your phone camera to continue.</p>
      </section>
    </section>
  )
}

export default BazaarPage
