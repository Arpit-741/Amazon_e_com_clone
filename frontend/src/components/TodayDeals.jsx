import { useRef } from 'react'
import { getMediaUrl } from '../utils/media.js'
import './TodayDeals.css'

const deals = [
  { file: '510mF4Lw0LL._SR420,420_.jpg', title: 'Kitchen storage and dining', price: 'Starting ₹99' },
  { file: '51g8DlPvCGL._SR210,210_.jpg', title: 'Sarees and festive fashion', price: 'Starting ₹159' },
  { file: '51iauliJz3L._SR210,210_.jpg', title: 'Beauty and makeup', price: 'Starting ₹99' },
  { file: '51INHZHDu0L._SR420,420_.jpg', title: 'Explore Amazon Bazaar', price: 'Free delivery', isBazaar: true },
  { file: '51qqPEIjA1L._SR420,420_.jpg', title: 'Graphic T-shirts', price: 'Under ₹299' },
  { file: '51yDHtnj-sL._SR420,420_.jpg', title: 'Everyday fashion', price: 'Under ₹299' },
]

function TodayDeals({ onOpenBazaar, onSelectDeal, onSeeAllDeals }) {
  const trackRef = useRef(null)

  const scrollDeals = (direction) => {
    const track = trackRef.current
    if (!track) return
    const item = track.querySelector('.today-deal-card')
    const distance = item ? item.getBoundingClientRect().width + 16 : track.clientWidth * 0.8
    track.scrollBy({ left: direction * distance * 3, behavior: 'smooth' })
  }

  return (
    <section className="today-deals" id="deals" aria-labelledby="today-deals-heading">
      <div className="today-deals-heading">
        <div className="today-deals-title-row">
          <h2 id="today-deals-heading">Today’s deals</h2>
          <span>Offers picked for you</span>
        </div>
        <button className="today-deals-bazaar-link" type="button" onClick={onSeeAllDeals}>
          See all deals <span aria-hidden="true">›</span>
        </button>
      </div>
      <div className="today-deals-carousel-wrap">
        <button className="today-deals-arrow today-deals-arrow-left" type="button" onClick={() => scrollDeals(-1)} aria-label="Scroll to previous deals">‹</button>
        <div className="today-deals-track" ref={trackRef}>
          {deals.map((deal) => (
            <article className="today-deal-card" key={deal.file}>
              <button
                className="today-deal-image-button"
                type="button"
                onClick={() => deal.isBazaar ? onOpenBazaar?.() : onSelectDeal?.(deal.title)}
                aria-label={deal.isBazaar ? 'Open Amazon Bazaar' : `Browse ${deal.title}`}
              >
                <img src={getMediaUrl(`Today's Deal/${deal.file}`)} alt={deal.title} loading="lazy" />
              </button>
              <div className="today-deal-copy">
                <h3>{deal.title}</h3>
                <span className="today-deal-tag">{deal.isBazaar ? 'Shop Bazaar' : 'Deal'}</span>
                <p>{deal.price}</p>
              </div>
            </article>
          ))}
        </div>
        <button className="today-deals-arrow today-deals-arrow-right" type="button" onClick={() => scrollDeals(1)} aria-label="Scroll to more deals">›</button>
      </div>
    </section>
  )
}

export default TodayDeals
