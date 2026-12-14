import { useState } from 'react'
import amazonLogo from '../../amazon_logo.png'
import './Navbar.css'

const categories = [
  'All',
  'Arts & Crafts',
  'Automotive',
  'Baby',
  'Beauty & Personal Care',
  'Books',
  'Computers',
  'Electronics',
  'Home & Kitchen',
  'Toys & Games',
]

const quickLinks = ["Today's Deals", 'Customer Service', 'Registry', 'Gift Cards', 'Sell']
const languageOptions = [
  { label: 'English - EN', code: 'EN' },
  { label: 'Español - ES', code: 'ES' },
  { label: 'हिन्दी - HI', code: 'HI' },
]

function PinIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 10c0 5-7 12-7 12S5 15 5 10a7 7 0 1 1 14 0Z" /><circle cx="12" cy="10" r="2.2" /></svg>
}

function CartIcon() {
  return <svg viewBox="0 0 32 28" aria-hidden="true"><path d="M2 3h4l3.2 15.2a2 2 0 0 0 2 1.6h13.2a2 2 0 0 0 1.9-1.4L30 8H8" /><circle cx="12" cy="25" r="1.8" /><circle cx="24" cy="25" r="1.8" /></svg>
}

function SearchIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 5 5" /></svg>
}

function Navbar({ cartItemCount = 0, currentUser, onSignOut, onNavigate, onSearch }) {
  const [category, setCategory] = useState('All')
  const [searchText, setSearchText] = useState('')
  const [activePanel, setActivePanel] = useState('')
  const [location, setLocation] = useState('Bhopal')
  const [locationDraft, setLocationDraft] = useState('Bhopal')
  const [language, setLanguage] = useState('EN')

  const togglePanel = (panel) => setActivePanel((current) => current === panel ? '' : panel)

  const submitSearch = (event) => {
    event.preventDefault()
    onSearch(searchText.trim(), category)
    setActivePanel('')
  }

  const navigate = (page) => {
    setActivePanel('')
    onNavigate(page)
  }

  return (
    <header className="amazon-header" id="home">
      <div className="nav-main-row">
        <a className="nav-logo nav-outline" href="#home" onClick={(event) => { event.preventDefault(); navigate('home') }} aria-label="Amazon Clone home">
          <img src={amazonLogo} alt="Amazon" />
        </a>

        <div className="nav-popover-anchor nav-location-anchor">
          <button className="nav-location nav-outline" type="button" onClick={() => { setLocationDraft(location); togglePanel('location') }} aria-expanded={activePanel === 'location'}>
            <PinIcon />
            <span className="nav-location-copy"><span className="nav-small">Deliver to</span><strong>{location}</strong></span>
          </button>
          {activePanel === 'location' && <div className="nav-popover location-popover">
            <strong>Choose your delivery location</strong>
            <p>Enter your city to see local delivery options.</p>
            <form onSubmit={(event) => { event.preventDefault(); if (locationDraft.trim()) setLocation(locationDraft.trim()); setActivePanel('') }}>
              <input aria-label="Delivery city" value={locationDraft} onChange={(event) => setLocationDraft(event.target.value)} />
              <button className="nav-yellow-button" type="submit">Apply</button>
            </form>
          </div>}
        </div>

        <form className="nav-search" role="search" onSubmit={submitSearch}>
          <label className="sr-only" htmlFor="nav-category">Search category</label>
          <select id="nav-category" value={category} onChange={(event) => setCategory(event.target.value)} aria-label="Search category">
            {categories.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
          <label className="sr-only" htmlFor="nav-search-input">Search Amazon Clone</label>
          <input id="nav-search-input" type="search" placeholder="Search Amazon Clone" value={searchText} onChange={(event) => setSearchText(event.target.value)} />
          <button className="nav-search-submit" type="submit" aria-label="Search"><SearchIcon /></button>
        </form>

        <div className="nav-popover-anchor nav-language-anchor">
          <button className="nav-language nav-outline" type="button" onClick={() => togglePanel('language')} aria-expanded={activePanel === 'language'}>
            <span aria-hidden="true">🇺🇸</span><strong>{language}</strong><span className="nav-chevron">▾</span>
          </button>
          {activePanel === 'language' && <div className="nav-popover language-popover">
            <strong>Choose your language</strong>
            {languageOptions.map((option) => <button key={option.code} type="button" onClick={() => { setLanguage(option.code); setActivePanel('') }}>{option.label}</button>)}
          </div>}
        </div>

        <div className="nav-popover-anchor nav-account-anchor">
          <button className="nav-account nav-outline" type="button" onClick={() => togglePanel('account')} aria-expanded={activePanel === 'account'}>
            <span className="nav-small">Hello, {currentUser?.email || 'sign in'}</span><strong>Account &amp; Lists <span className="nav-chevron">▾</span></strong>
          </button>
          {activePanel === 'account' && <div className="nav-popover account-popover">
            {currentUser
              ? <button className="nav-yellow-button nav-signin-button" type="button" onClick={() => { setActivePanel(''); onSignOut?.() }}>Sign out</button>
              : <><button className="nav-yellow-button nav-signin-button" type="button" onClick={() => navigate('sign-in')}>Sign in</button>
                <p>New customer? <button className="nav-text-button" type="button" onClick={() => navigate('sign-up')}>Start here.</button></p></>}
            <hr />
            <strong>Your account</strong>
            <button type="button" onClick={() => navigate('orders')}>Your orders</button>
            <button type="button" onClick={() => navigate('cart')}>Your cart</button>
          </div>}
        </div>

        <button className="nav-orders nav-outline" type="button" onClick={() => navigate('orders')}><span className="nav-small">Returns</span><strong>&amp; Orders</strong></button>
        <button className="nav-cart nav-outline" type="button" onClick={() => navigate('cart')} aria-label={`Cart, ${cartItemCount} items`}>
          <span className="nav-cart-count">{cartItemCount}</span><CartIcon /><strong>Cart</strong>
        </button>
      </div>

      <nav className="nav-sub-row" aria-label="Shopping links">
        <button className="nav-all nav-outline" type="button" onClick={() => togglePanel('menu')} aria-expanded={activePanel === 'menu'}><span className="hamburger" aria-hidden="true">☰</span>All</button>
        {quickLinks.map((link) => <button key={link} type="button" className="nav-quick-link nav-outline" onClick={() => navigate({ "Today's Deals": 'deals', 'Customer Service': 'customer-service', Registry: 'registry', 'Gift Cards': 'gift-cards', Sell: 'seller-sign-in' }[link])}>{link}</button>)}
        {activePanel === 'menu' && <div className="nav-menu-panel">
          <div className="nav-menu-heading"><strong>Browse Amazon Clone</strong><button type="button" onClick={() => setActivePanel('')} aria-label="Close menu">×</button></div>
          <button type="button" onClick={() => navigate('home')}>Home</button>
          <button type="button" onClick={() => navigate('cart')}>Your Cart</button>
          <button type="button" onClick={() => navigate('sign-in')}>Sign in</button>
          <button type="button" onClick={() => navigate('seller-sign-in')}>Sell on Amazon Clone</button>
        </div>}
      </nav>
    </header>
  )
}

export default Navbar
