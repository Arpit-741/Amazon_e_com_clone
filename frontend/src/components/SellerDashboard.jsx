import { useEffect, useState } from 'react'
import amazonLogo from '../../amazon_logo.png'
import { formatPrice, products } from '../data/products.js'
import { apiRequest } from '../utils/api.js'
import './SellerDashboard.css'

const dashboardTabs = [
  { id: 'overview', label: 'Dashboard' },
  { id: 'products', label: 'Products' },
  { id: 'orders', label: 'Orders' },
  { id: 'reports', label: 'Reports' },
]

const sampleOrders = [
  { id: '112-4839201-6842013', date: 'Today', index: 3, status: 'Unshipped' },
  { id: '112-1294056-3409182', date: 'Yesterday', index: 0, status: 'Shipped' },
  { id: '112-6720148-9203721', date: 'Yesterday', index: 4, status: 'Delivered' },
]

const chartBars = [
  { day: 'Mon', height: 38 },
  { day: 'Tue', height: 56 },
  { day: 'Wed', height: 44 },
  { day: 'Thu', height: 72 },
  { day: 'Fri', height: 61 },
  { day: 'Sat', height: 88 },
  { day: 'Sun', height: 67 },
]

function SellerDashboard({ onNavigate, onSignOut, authSession }) {
  const [activeTab, setActiveTab] = useState('overview')
  const [inventory, setInventory] = useState(() => authSession?.access_token ? [] : products.slice(0, 5).map((product, index) => ({
    id: product.id,
    title: product.title,
    image: product.image,
    price: product.price,
    stock: 28 - index * 4,
    status: 'Active',
  })))
  const [showProductForm, setShowProductForm] = useState(false)
  const [productForm, setProductForm] = useState({ title: '', price: '', stock: '' })
  const [productFeedback, setProductFeedback] = useState('')
  const [categories, setCategories] = useState([])
  const [storeName, setStoreName] = useState('Seller store')
  const [isLoading, setIsLoading] = useState(Boolean(authSession?.access_token))
  const [isSeeding, setIsSeeding] = useState(false)
  const [dashboardCounts, setDashboardCounts] = useState(null)
  const token = authSession?.access_token

  const loadSellerData = async () => {
    if (!token) return
    setIsLoading(true)
    try {
      const [profile, rows, counts, categoryRows] = await Promise.all([
        apiRequest('/api/v1/seller/profile', { token }),
        apiRequest('/api/v1/seller/products', { token }),
        apiRequest('/api/v1/seller/dashboard', { token }),
        apiRequest('/api/v1/categories'),
      ])
      setStoreName(profile.store_name)
      setCategories(categoryRows)
      setInventory(rows.map((row) => {
        const sample = products.find((product) => row.slug?.endsWith(product.id))
        return {
          id: row.id, title: row.title, image: row.image_url || sample?.image || null,
          price: Number(row.price), stock: row.stock, status: row.status === 'active' ? 'Active' : row.status,
        }
      }))
      setDashboardCounts(counts)
      setProductForm((current) => ({ ...current, categoryId: current.categoryId || categoryRows[0]?.id || '' }))
      setProductFeedback('')
    } catch (error) {
      setProductFeedback(error.message)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => { loadSellerData() }, [token])

  const liveSalesBars = dashboardCounts?.sales_by_day
  const chartValues = liveSalesBars?.map((item) => Number(item.sales)) || []
  const maxDailySales = Math.max(...chartValues, 1)
  const displayChartBars = liveSalesBars
    ? liveSalesBars.map((item) => ({ day: item.day, height: chartValues.every((value) => value === 0) ? 5 : Math.max(5, Number(item.sales) / maxDailySales * 100) }))
    : chartBars

  const loadDemoCatalog = async () => {
    if (!token) return
    setIsSeeding(true)
    setProductFeedback('')
    try {
      const result = await apiRequest('/api/v1/seller/demo-products', { method: 'POST', token })
      await loadSellerData()
      setProductFeedback(result.created
        ? `${result.created} sample products were added to your store.`
        : result.message || 'Your sample catalog is ready.')
    } catch (error) {
      setProductFeedback(error.message)
    } finally {
      setIsSeeding(false)
    }
  }

  const openAddProduct = () => {
    setActiveTab('products')
    setShowProductForm(true)
    setProductFeedback('')
  }

  const submitProduct = async (event) => {
    event.preventDefault()
    if (token) {
      const categoryId = productForm.categoryId || categories[0]?.id
      if (!categoryId) {
        setProductFeedback('No active product categories are available yet.')
        return
      }
      const slugBase = productForm.title.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'product'
      setProductFeedback('')
      try {
        await apiRequest('/api/v1/seller/products', {
          method: 'POST', token,
          body: {
            title: productForm.title.trim(),
            slug: `${slugBase}-${Date.now()}`,
            category_id: categoryId,
            description: '',
            price: Number(productForm.price),
            currency: 'INR',
            stock: Number(productForm.stock),
            status: 'active',
          },
        })
        await loadSellerData()
        setProductForm({ title: '', price: '', stock: '', categoryId: categories[0]?.id || '' })
        setShowProductForm(false)
        setProductFeedback('Product saved to your Supabase store.')
      } catch (error) {
        setProductFeedback(error.message || 'The product could not be saved.')
      }
      return
    }
    const addedProduct = {
      id: `seller-${Date.now()}`,
      title: productForm.title.trim(),
      image: null,
      price: Number(productForm.price),
      stock: Number(productForm.stock),
      status: 'Active',
    }
    setInventory((current) => [addedProduct, ...current])
    setProductForm({ title: '', price: '', stock: '', categoryId: '' })
    setShowProductForm(false)
    setProductFeedback('Product added to this dashboard preview.')
  }

  const renderOrders = (compact = false) => (
    <div className={`seller-table-wrap${compact ? ' seller-table-compact' : ''}`}>
      <table className="seller-table">
        <thead><tr><th>Order</th><th>Date</th><th>Product</th><th>Total</th><th>Status</th></tr></thead>
        <tbody>
          {(token ? dashboardCounts?.recent_orders || [] : sampleOrders).map((order) => {
            const product = products[order.index]
            const date = token && order.created_at ? new Date(order.created_at).toLocaleDateString('en-IN') : order.date
            const productTitle = token ? order.product_summary : product?.title
            const total = token ? order.total : product?.price
            return <tr key={order.id}>
              <td>{order.id}</td><td>{date}</td><td>{productTitle}</td><td>{formatPrice(Number(total) || 0)}</td><td><span className={`seller-order-status status-${order.status.toLowerCase()}`}>{order.status}</span></td>
            </tr>
          })}
          {token && !dashboardCounts?.recent_orders?.length && <tr><td colSpan="5">No orders have been placed for your products yet.</td></tr>}
        </tbody>
      </table>
    </div>
  )

  return (
    <section className="seller-dashboard" aria-label="Seller dashboard preview">
      <header className="seller-dashboard-header">
        <button className="seller-dashboard-brand" type="button" onClick={() => setActiveTab('overview')} aria-label="Seller dashboard home">
          <img src={amazonLogo} alt="Amazon" /><span>Seller Central</span>
        </button>
      <div className="seller-dashboard-account"><span className="seller-store-indicator" />{storeName} <button type="button" onClick={onSignOut || (() => onNavigate('seller-sign-in'))}>Sign out</button></div>
      </header>

      <div className="seller-dashboard-body">
        <nav className="seller-dashboard-nav" aria-label="Seller tools">
          {dashboardTabs.map((tab) => <button className={activeTab === tab.id ? 'active' : ''} type="button" key={tab.id} aria-current={activeTab === tab.id ? 'page' : undefined} onClick={() => { setActiveTab(tab.id); setProductFeedback('') }}>{tab.label}</button>)}
        </nav>

        <div className="seller-dashboard-main">
          <div className="seller-dashboard-topline"><div><p className="seller-dashboard-eyebrow">{token ? storeName : 'Demo seller account'}</p><h1>{activeTab === 'overview' ? 'Dashboard overview' : dashboardTabs.find((tab) => tab.id === activeTab)?.label}</h1></div><button className="seller-add-product-button" type="button" onClick={openAddProduct}>+ Add a product</button></div>
          <p className="seller-dashboard-demo-note">{token ? 'Connected to your Supabase seller account.' : 'Sample dashboard data for the frontend preview.'}</p>
          {isLoading && <p className="seller-product-feedback" role="status">Loading seller data…</p>}
          {productFeedback && <p className="seller-product-feedback" role="status">{productFeedback}</p>}

          {activeTab === 'overview' && <>
            <div className="seller-metrics">
              <article><span>Sales</span><strong>{token ? formatPrice(dashboardCounts?.total_sales || 0) : '₹42,590'}</strong><small>{token ? 'Non-cancelled orders' : 'Last 7 days · sample'}</small></article>
              <article><span>Orders</span><strong>{token ? dashboardCounts?.order_count || 0 : 28}</strong><small>{token ? 'Non-cancelled orders' : 'Last 7 days · sample'}</small></article>
              <article><span>Units ordered</span><strong>{token ? dashboardCounts?.units_ordered || 0 : 36}</strong><small>{token ? 'Non-cancelled orders' : 'Sample data'}</small></article>
              <article><span>Open listings</span><strong>{dashboardCounts?.active_product_count ?? inventory.length}</strong><small>Active products</small></article>
            </div>

            <div className="seller-overview-grid">
              <section className="seller-dashboard-panel seller-sales-panel">
                <div className="seller-panel-heading"><div><h2>Sales</h2><p>{token ? 'Order totals by date · last 7 days' : 'Last 7 days · sample'}</p></div><strong>{token ? formatPrice(dashboardCounts?.total_sales || 0) : '₹42,590'}</strong></div>
                <div className="seller-sales-chart" role="img" aria-label="Sample sales chart for the last seven days">
                  {displayChartBars.map((bar) => <div className="seller-chart-column" key={bar.day}><div className="seller-chart-bar" style={{ height: `${bar.height}%` }} /><span>{bar.day}</span></div>)}
                </div>
              </section>
              <section className="seller-dashboard-panel seller-tasks-panel">
                <h2>Complete your setup</h2>
                <p>Keep your store ready for customers.</p>
                {token && inventory.length === 0 && <button type="button" disabled={isSeeding} onClick={loadDemoCatalog}>{isSeeding ? 'Adding sample products…' : 'Load sample product catalog'}</button>}
                <button type="button" onClick={openAddProduct}>Add your first product</button>
                <button type="button" onClick={() => setActiveTab('products')}>Review your listings</button>
                <button type="button" onClick={() => setActiveTab('orders')}>Check recent orders</button>
              </section>
            </div>

            <section className="seller-dashboard-panel seller-recent-orders">
              <div className="seller-panel-heading"><div><h2>Recent orders</h2><p>{token ? 'Latest orders for your products' : 'Latest sample activity'}</p></div><button type="button" onClick={() => setActiveTab('orders')}>View all orders</button></div>
              {renderOrders(true)}
            </section>
          </>}

          {activeTab === 'products' && <section className="seller-dashboard-panel seller-products-panel">
            <div className="seller-panel-heading"><div><h2>Manage inventory</h2><p>{inventory.length} active listings</p></div><button type="button" onClick={() => setShowProductForm((current) => !current)}>{showProductForm ? 'Cancel' : '+ Add a product'}</button></div>
            {token && inventory.length === 0 && <button type="button" disabled={isSeeding} onClick={loadDemoCatalog}>{isSeeding ? 'Adding sample products…' : 'Load sample product catalog'}</button>}
            {showProductForm && <form className="seller-product-form" onSubmit={submitProduct}>
              <label>Product name<input required maxLength="90" value={productForm.title} onChange={(event) => setProductForm((current) => ({ ...current, title: event.target.value }))} /></label>
              {token && <label>Category<select required value={productForm.categoryId || categories[0]?.id || ''} onChange={(event) => setProductForm((current) => ({ ...current, categoryId: event.target.value }))}><option value="" disabled>Select a category</option>{categories.map((category) => <option value={category.id} key={category.id}>{category.name}</option>)}</select></label>}
              <label>Price (₹)<input required type="number" min="1" step="1" value={productForm.price} onChange={(event) => setProductForm((current) => ({ ...current, price: event.target.value }))} /></label>
              <label>Quantity<input required type="number" min="0" step="1" value={productForm.stock} onChange={(event) => setProductForm((current) => ({ ...current, stock: event.target.value }))} /></label>
              <button type="submit">Save listing</button>
            </form>}
            <div className="seller-inventory-list">
              {inventory.map((item) => <article className="seller-inventory-item" key={item.id}>
                <div className="seller-inventory-product">
                  {item.image ? <img src={item.image} alt="" /> : <span className="seller-inventory-placeholder">{item.title.slice(0, 1).toUpperCase()}</span>}
                  <strong>{item.title}</strong>
                </div>
                <span>{formatPrice(item.price)}</span><span>{item.stock} units</span><span className="seller-listing-active">{item.status}</span>
              </article>)}
            </div>
          </section>}

          {activeTab === 'orders' && <section className="seller-dashboard-panel seller-orders-panel"><h2>Manage orders</h2><p>Order activity shown here is sample preview data.</p>{renderOrders()}</section>}

          {activeTab === 'reports' && <section className="seller-dashboard-panel seller-report-panel">
            <h2>Business reports</h2><p>{token ? 'Sales and order totals from your store.' : 'Sample performance summary for the last 7 days.'}</p>
            <div className="seller-report-cards"><article><span>Ordered product sales</span><strong>{token ? formatPrice(dashboardCounts?.total_sales || 0) : '₹42,590'}</strong><small>{token ? 'Non-cancelled order totals' : '+8.4% · sample data'}</small></article><article><span>Units ordered</span><strong>{token ? dashboardCounts?.units_ordered || 0 : 36}</strong><small>{token ? `Across ${dashboardCounts?.order_count || 0} orders` : 'Sample orders'}</small></article><article><span>Average order value</span><strong>{token && dashboardCounts?.order_count ? formatPrice(dashboardCounts.total_sales / dashboardCounts.order_count) : token ? formatPrice(0) : '₹1,521'}</strong><small>{token ? 'Based on current order totals' : 'Sample store performance'}</small></article></div>
            <div className="seller-report-chart"><h3>Daily sales</h3><div className="seller-sales-chart" role="img" aria-label="Sales by day for the last seven days">{displayChartBars.map((bar) => <div className="seller-chart-column" key={bar.day}><div className="seller-chart-bar" style={{ height: `${bar.height}%` }} /><span>{bar.day}</span></div>)}</div></div>
          </section>}
        </div>
      </div>
    </section>
  )
}

export default SellerDashboard
