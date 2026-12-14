import { useEffect, useState } from 'react'
import { formatPrice } from '../data/products.js'
import { apiRequest } from '../utils/api.js'
import './OrderHistory.css'

function OrderHistory({ token, onNavigate }) {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    apiRequest('/api/v1/orders', { token })
      .then((result) => { if (!cancelled) setOrders(result || []) })
      .catch((requestError) => { if (!cancelled) setError(requestError.message || 'Could not load your orders.') })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [token])

  return (
    <section className="order-history-page" aria-labelledby="order-history-title">
      <h1 id="order-history-title">Your Orders</h1>
      {loading && <p>Loading your orders…</p>}
      {error && <p className="order-history-error" role="alert">{error}</p>}
      {!loading && !error && orders.length === 0 && <div className="order-history-empty"><h2>You have no orders yet</h2><p>Orders you place will appear here.</p><button type="button" onClick={() => onNavigate('home')}>Continue shopping</button></div>}
      <div className="order-history-list">
        {orders.map((order) => (
          <article className="order-history-card" key={order.id}>
            <header><div><span>ORDER PLACED</span><strong>{new Date(order.created_at).toLocaleDateString('en-IN')}</strong></div><div><span>ORDER #</span><strong>{order.id}</strong></div><div className="order-history-total"><span>TOTAL</span><strong>{formatPrice(Number(order.subtotal))}</strong></div></header>
            <div className="order-history-body"><div><h2>{order.status === 'paid' ? 'Payment confirmed' : 'Order received'}</h2><p>{order.payment_method === 'demo_card' ? 'Simulated card payment' : 'Cash on delivery'} · {order.payment_status}</p></div>
              <ul>{(order.order_items || []).map((item) => <li key={item.id}>{item.product_title} <span>× {item.quantity}</span></li>)}</ul>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}

export default OrderHistory
