import { useRef } from 'react'
import { getMediaUrl } from '../utils/media.js'
import './HomeHero.css'

const campaignImages = [
  '51DUTBfV7uL._AC_AIweblab1431263,T1_FMavif_SF1282.5,2052_QL54_.avif',
  '61+DCFXfWtL._AC_AIweblab1431263,T1_FMavif_SF1282.5,2052_QL54_.avif',
  '614CIaPhdNL._AC_AIweblab1431263,T1_FMavif_SF1282.5,2052_QL54_.avif',
  '61lTPyf6x-L._AC_AIweblab1431263,T1_FMavif_SF1282.5,2052_QL54_.avif',
  '61LWkGOPD9L._AC_AIweblab1431263,T1_FMavif_SF1282.5,2052_QL54_.avif',
  '61oE9cfBpjL._AC_AIweblab1431263,T1_FMavif_SF1282.5,2052_QL54_.avif',
  '61p7OsXrJ2L._AC_AIweblab1431263,T1_FMavif_SF1282.5,2052_QL54_.avif',
  '71-C7DIL23L._AC_AIweblab1431263,T1_FMavif_SF1282.5,2052_QL54_.avif',
  '712IapDR-uL._AC_AIweblab1431263,T1_FMavif_SF1282.5,2052_QL54_.avif',
  '71d9mhiBvaL._AC_AIweblab1431263,T1_FMavif_SF1282.5,2052_QL54_.avif',
  '71wHmNHMb2L._AC_AIweblab1431263,T1_FMavif_SF1282.5,2052_QL54_.avif',
]

function HomeHero() {
  const trackRef = useRef(null)

  const scrollCampaign = (direction) => {
    if (!trackRef.current) return
    const card = trackRef.current.querySelector('.home-hero-card')
    const distance = card ? card.getBoundingClientRect().width + 12 : trackRef.current.clientWidth * 0.8
    trackRef.current.scrollBy({ left: direction * distance * 2, behavior: 'smooth' })
  }

  return (
    <section className="home-hero" aria-label="Featured promotions">
      <div className="home-hero-track" ref={trackRef}>
        {campaignImages.map((file, index) => (
          <a className="home-hero-card" href="#deals" key={file} aria-label={`Featured promotion ${index + 1}`}>
            <img
              src={getMediaUrl(`Hero/${file}`)}
              alt={`Amazon featured promotion ${index + 1}`}
              loading={index < 4 ? 'eager' : 'lazy'}
            />
          </a>
        ))}
      </div>
      <button className="home-hero-arrow home-hero-arrow-left" type="button" onClick={() => scrollCampaign(-1)} aria-label="Previous promotions">‹</button>
      <button className="home-hero-arrow home-hero-arrow-right" type="button" onClick={() => scrollCampaign(1)} aria-label="Next promotions">›</button>
    </section>
  )
}

export default HomeHero
