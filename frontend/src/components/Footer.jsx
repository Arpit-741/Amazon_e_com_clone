import amazonLogo from '../../amazon_logo.png'
import './Footer.css'

const groups = [
  {
    heading: 'Get to Know Us',
    links: ['About Amazon', 'Careers', 'Press Releases', 'Amazon Science'],
  },
  {
    heading: 'Connect with Us',
    links: ['Facebook', 'Twitter', 'Instagram'],
  },
  {
    heading: 'Make Money with Us',
    links: ['Sell on Amazon', 'Sell under Amazon Accelerator', 'Protect and Build Your Brand', 'Become an Affiliate', 'Fulfilment by Amazon'],
  },
  {
    heading: 'Let Us Help You',
    links: ['Your Account', 'Returns Centre', '100% Purchase Protection', 'Amazon App Download', 'Help'],
  },
]

const pageByLink = {
  'Your Account': 'sign-in',
  'Sell on Amazon': 'seller-sign-in',
  'Returns Centre': 'orders',
  'Help': 'customer-service',
  'Amazon App Download': 'sign-in',
}

function Footer({ onNavigate }) {
  return (
    <footer className="amazon-footer">
      <button className="footer-back-top" type="button" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>Back to top</button>
      <div className="footer-main">
        <div className="footer-link-groups">
          {groups.map((group) => (
            <section className="footer-link-group" key={group.heading}>
              <h2>{group.heading}</h2>
              {group.links.map((label) => (
                <a href="#" key={label} onClick={(event) => {
                  event.preventDefault()
                  if (pageByLink[label]) {
                    onNavigate?.(pageByLink[label])
                    window.scrollTo({ top: 0, behavior: 'smooth' })
                  }
                }}>{label}</a>
              ))}
            </section>
          ))}
        </div>
        <div className="footer-locale">
          <a className="footer-logo" href="#top" aria-label="Amazon home" onClick={(event) => { event.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }) }}>
            <img src={amazonLogo} alt="Amazon" />
          </a>
          <button type="button" aria-label="Language: English">◎ English</button>
          <button type="button" aria-label="Country: India">🇮🇳 India</button>
        </div>
      </div>
      <div className="footer-services">
        <div>
          <a href="#">AbeBooks <span>Books, art<br />& collectibles</span></a>
          <a href="#">Amazon Web Services <span>Scalable Cloud<br />Computing Services</span></a>
          <a href="#">Audible <span>Download<br />Audio Books</span></a>
          <a href="#">IMDb <span>Movies, TV<br />& Celebrities</span></a>
        </div>
        <div>
          <a href="#">Shopbop <span>Designer<br />Fashion Brands</span></a>
          <a href="#">Amazon Business <span>Everything For<br />Your Business</span></a>
          <a href="#">Prime Now <span>2-Hour Delivery<br />on Everyday Items</span></a>
          <a href="#">Amazon Prime Music <span>100 million songs, ad-free<br />Over 15 million podcast episodes</span></a>
        </div>
        <p>Conditions of Use &amp; Sale&nbsp;&nbsp; Privacy Notice&nbsp;&nbsp; Interest-Based Ads</p>
        <p>© 1996–2026, Amazon.com, Inc. or its affiliates</p>
      </div>
    </footer>
  )
}

export default Footer
