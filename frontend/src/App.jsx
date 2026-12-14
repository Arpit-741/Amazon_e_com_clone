import { useState } from 'react'
import Navbar from './components/Navbar.jsx'
import HomeHero from './components/HomeHero.jsx'
import TodayDeals from './components/TodayDeals.jsx'
import CategoryPanels from './components/CategoryPanels.jsx'
import SearchResults from './components/SearchResults.jsx'
import ProductDetail from './components/ProductDetail.jsx'
import CartPage from './components/CartPage.jsx'
import AccountPage from './components/AccountPage.jsx'
import SellerDashboard from './components/SellerDashboard.jsx'
import BazaarPage from './components/BazaarPage.jsx'
import Footer from './components/Footer.jsx'

const pageTitles = {
  'sign-in': 'Sign in',
  'sign-up': 'Create your account',
  orders: 'Your Orders',
  'seller-sign-in': 'Sell on Amazon Clone',
  'seller-sign-up': 'Create your seller account',
  'seller-dashboard': 'Seller dashboard',
  'customer-service': 'Customer Service',
  registry: 'Registry',
  'gift-cards': 'Gift Cards',
  deals: "Today's Deals",
  bazaar: 'Amazon Bazaar',
}

function App() {
  const [page, setPage] = useState('home')
  const [search, setSearch] = useState({ query: '', category: 'All' })
  const [selectedProduct, setSelectedProduct] = useState(null)
  const [productReturnPage, setProductReturnPage] = useState('search')
  const [cartItems, setCartItems] = useState([])
  const [cartNotice, setCartNotice] = useState('')

  const handleSearch = (query, category) => {
    setSearch({ query, category })
    setCartNotice('')
    setPage('search')
  }

  const handleNavigate = (nextPage) => {
    setCartNotice('')
    setPage(nextPage)
  }

  const handleViewProduct = (product) => {
    setProductReturnPage(page)
    setSelectedProduct(product)
    setCartNotice('')
    setPage('product')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleAddToCart = (product, quantity = 1) => {
    setCartItems((currentItems) => {
      const existingItem = currentItems.find((item) => item.productId === product.id)
      if (existingItem) {
        return currentItems.map((item) => item.productId === product.id
          ? { ...item, quantity: item.quantity + quantity }
          : item)
      }
      return [...currentItems, { productId: product.id, quantity }]
    })
    setCartNotice(`${product.title} added to your cart.`)
  }

  const handleCartQuantityChange = (productId, quantity) => {
    setCartItems((currentItems) => currentItems.map((item) => item.productId === productId ? { ...item, quantity } : item))
  }

  const cartItemCount = cartItems.reduce((total, item) => total + item.quantity, 0)

  const title = page === 'search'
    ? search.query ? `Results for “${search.query}”` : `Browse ${search.category}`
    : pageTitles[page]
  const hideFooter = ['sign-in', 'sign-up', 'seller-sign-in', 'seller-sign-up', 'seller-dashboard'].includes(page)
  const isAccountPage = ['sign-in', 'sign-up', 'seller-sign-in', 'seller-sign-up'].includes(page)
  const isSellerDashboard = page === 'seller-dashboard'

  return (
    <>
      {!isAccountPage && !isSellerDashboard && <Navbar cartItemCount={cartItemCount} onNavigate={handleNavigate} onSearch={handleSearch} />}
      {cartNotice && <div className="cart-notice" role="status" aria-live="polite">
        <span>{cartNotice}</span>
        <button type="button" onClick={() => { setPage('cart'); setCartNotice('') }}>View cart</button>
        <button className="cart-notice-dismiss" type="button" onClick={() => setCartNotice('')} aria-label="Dismiss cart message">×</button>
      </div>}
      <main className={`page-content${page === 'home' ? ' home-page-content' : ''}${isAccountPage ? ' auth-page-content' : ''}${isSellerDashboard ? ' seller-dashboard-content' : ''}`}>
        {page === 'home' && <>
          <HomeHero />
          <TodayDeals
            onOpenBazaar={() => setPage('bazaar')}
            onSelectDeal={(query) => handleSearch(query, 'All')}
            onSeeAllDeals={() => setPage('deals')}
          />
          <CategoryPanels onSelectCategory={(category) => handleSearch(category, 'All')} />
        </>}
        {page === 'deals' && <TodayDeals
          onOpenBazaar={() => setPage('bazaar')}
          onSelectDeal={(query) => handleSearch(query, 'All')}
          onSeeAllDeals={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        />}
        {page === 'bazaar' && <BazaarPage onBack={() => setPage('home')} />}
        {page === 'search' && <SearchResults
          query={search.query}
          category={search.category}
          onCategoryChange={(nextCategory) => handleSearch(search.query, nextCategory)}
          onClearFilters={() => handleSearch('', 'All')}
          onViewProduct={handleViewProduct}
          onAddToCart={handleAddToCart}
        />}
        {page === 'product' && <ProductDetail
          key={selectedProduct?.id || 'no-product'}
          product={selectedProduct}
          onBack={() => setPage(productReturnPage)}
          onAddToCart={handleAddToCart}
          onViewCart={() => { setCartNotice(''); setPage('cart') }}
        />}
        {page === 'cart' && <CartPage
          items={cartItems}
          onQuantityChange={handleCartQuantityChange}
          onRemove={(productId) => setCartItems((currentItems) => currentItems.filter((item) => item.productId !== productId))}
          onContinueShopping={() => setPage('home')}
          onViewProduct={handleViewProduct}
          onCheckout={() => handleNavigate('sign-in')}
        />}
        {isAccountPage && <AccountPage key={page} page={page} onNavigate={handleNavigate} />}
        {isSellerDashboard && <SellerDashboard onNavigate={handleNavigate} />}
        {page !== 'home' && page !== 'search' && page !== 'product' && page !== 'cart' && page !== 'bazaar' && page !== 'deals' && !isAccountPage && !isSellerDashboard && <section className="page-message">
          <h1>{title || 'Amazon Clone'}</h1>
          <p>This page is planned for a later step. You can already reach it from the navigation.</p>
          <button className="shop-button" type="button" onClick={() => setPage('home')}>Back to home</button>
        </section>}
      </main>
      {!hideFooter && <Footer onNavigate={setPage} />}
    </>
  )
}

export default App
