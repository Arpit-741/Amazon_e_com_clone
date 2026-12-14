import { useEffect, useState } from 'react'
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
import CheckoutPage from './components/CheckoutPage.jsx'
import OrderHistory from './components/OrderHistory.jsx'
import { apiRequest, authRequest, readSession, saveSession, toFrontendProduct } from './utils/api.js'

const pageTitles = {
  'sign-in': 'Sign in',
  'sign-up': 'Create your account',
  orders: 'Your Orders',
  checkout: 'Checkout',
  'seller-sign-in': 'Sell on Amazon Clone',
  'seller-sign-up': 'Create your seller account',
  'seller-dashboard': 'Seller dashboard',
  'customer-service': 'Customer Service',
  registry: 'Registry',
  'gift-cards': 'Gift Cards',
  deals: "Today's Deals",
  bazaar: 'Amazon Bazaar',
}

const isDatabaseId = (value) => /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value || '')

function App() {
  const [page, setPage] = useState('home')
  const [search, setSearch] = useState({ query: '', category: 'All' })
  const [selectedProduct, setSelectedProduct] = useState(null)
  const [productReturnPage, setProductReturnPage] = useState('search')
  const [cartItems, setCartItems] = useState([])
  const [cartNotice, setCartNotice] = useState('')
  const [authSession, setAuthSession] = useState(readSession)

  useEffect(() => {
    const token = authSession?.access_token
    if (!token) return
    let cancelled = false
    apiRequest('/api/v1/cart', { token }).then((rows) => {
      if (cancelled) return
      setCartItems((current) => [
        ...current.filter((item) => !isDatabaseId(item.productId)),
        ...(rows || []).map((row) => ({
          productId: row.product_id,
          quantity: row.quantity,
          product: toFrontendProduct(row.products || {}),
        })),
      ])
    }).catch(() => {
      if (!cancelled) setCartNotice('Your saved cart could not be loaded. Please sign in again.')
    })
    return () => { cancelled = true }
  }, [authSession?.access_token])

  const handleSearch = (query, category) => {
    setSearch({ query, category })
    setCartNotice('')
    setPage('search')
  }

  const handleNavigate = (nextPage) => {
    setCartNotice('')
    const protectedPage = ['seller-dashboard', 'checkout', 'orders'].includes(nextPage)
    setPage(protectedPage && !authSession?.access_token ? 'sign-in' : nextPage)
  }

  const handleSignOut = async () => {
    try {
      await authRequest('logout', {}, authSession?.access_token)
    } catch {
      // The local session should still be removed if the network is unavailable.
    }
    saveSession(null)
    setAuthSession(null)
    setCartItems([])
    setPage('home')
  }

  const handleViewProduct = (product) => {
    setProductReturnPage(page)
    setSelectedProduct(product)
    setCartNotice('')
    setPage('product')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleAddToCart = async (product, quantity = 1) => {
    if (authSession?.access_token && isDatabaseId(product.id)) {
      try {
        await apiRequest('/api/v1/cart/items', {
          method: 'POST', token: authSession.access_token,
          body: { product_id: product.id, quantity },
        })
        const rows = await apiRequest('/api/v1/cart', { token: authSession.access_token })
        setCartItems(rows.map((row) => ({ productId: row.product_id, quantity: row.quantity, product: toFrontendProduct(row.products || {}) })))
        setCartNotice(`${product.title} added to your cart.`)
        return
      } catch (error) {
        setCartNotice(error.message || 'The item could not be added to your cart.')
        return
      }
    }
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

  const handleCartQuantityChange = async (productId, quantity) => {
    if (authSession?.access_token && isDatabaseId(productId)) {
      try {
        await apiRequest(`/api/v1/cart/items/${productId}`, {
          method: 'PATCH', token: authSession.access_token, body: { quantity },
        })
        setCartItems((currentItems) => currentItems.map((item) => item.productId === productId ? { ...item, quantity } : item))
      } catch (error) {
        setCartNotice(error.message || 'The cart quantity could not be changed.')
      }
      return
    }
    setCartItems((currentItems) => currentItems.map((item) => item.productId === productId ? { ...item, quantity } : item))
  }

  const handleRemoveCartItem = async (productId) => {
    if (authSession?.access_token && isDatabaseId(productId)) {
      try {
        await apiRequest(`/api/v1/cart/items/${productId}`, { method: 'DELETE', token: authSession.access_token })
      } catch (error) {
        setCartNotice(error.message || 'The item could not be removed.')
        return
      }
    }
    setCartItems((currentItems) => currentItems.filter((item) => item.productId !== productId))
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
      {!isAccountPage && !isSellerDashboard && <Navbar cartItemCount={cartItemCount} currentUser={authSession?.user} onSignOut={handleSignOut} onNavigate={handleNavigate} onSearch={handleSearch} />}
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
          onRemove={handleRemoveCartItem}
          onContinueShopping={() => setPage('home')}
          onViewProduct={handleViewProduct}
          onCheckout={() => handleNavigate(authSession?.access_token ? 'checkout' : 'sign-in')}
        />}
        {page === 'checkout' && <CheckoutPage
          items={cartItems}
          token={authSession?.access_token}
          onOrderComplete={() => setCartItems([])}
          onNavigate={handleNavigate}
        />}
        {page === 'orders' && <OrderHistory token={authSession?.access_token} onNavigate={handleNavigate} />}
        {isAccountPage && <AccountPage key={page} page={page} onNavigate={handleNavigate} onAuthenticated={setAuthSession} />}
        {isSellerDashboard && <SellerDashboard authSession={authSession} onSignOut={handleSignOut} onNavigate={handleNavigate} />}
        {page !== 'home' && page !== 'search' && page !== 'product' && page !== 'cart' && page !== 'checkout' && page !== 'orders' && page !== 'bazaar' && page !== 'deals' && !isAccountPage && !isSellerDashboard && <section className="page-message">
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
