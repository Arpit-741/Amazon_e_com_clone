import { useState } from 'react'
import { formatPrice } from '../data/products.js'
import { apiRequest } from '../utils/api.js'
import './CheckoutPage.css'

const initialAddress = { full_name: '', address_line: '', city: '', state: '', postal_code: '', phone: '' }
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

function CheckoutPage({ items, token, onOrderComplete, onNavigate }) {
  const [address, setAddress] = useState(initialAddress)
  const [paymentMethod, setPaymentMethod] = useState('cash_on_delivery')
  const [order, setOrder] = useState(null)
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const liveItems = items.filter((item) => uuidPattern.test(item.productId))
  const hasPreviewItems = items.some((item) => !uuidPattern.test(item.productId))
  const subtotal = liveItems.reduce((sum, item) => sum + Number(item.product?.price || 0) * item.quantity, 0)

  const submitOrder = async (event) => {
    event.preventDefault()
    setError('')
    if (!liveItems.length) {
      setError('Your saved cart is empty. Add products from the connected catalog before checkout.')
      return
    }
    if (hasPreviewItems) {
      setError('Remove preview-only items from your cart first. Only products saved in Supabase can be checked out.')
      return
    }
    setIsSubmitting(true)
    try {
      const result = await apiRequest('/api/v1/orders/checkout', {
        method: 'POST', token,
        body: { shipping_address: address, payment_method: paymentMethod },
      })
      setOrder(result)
      onOrderComplete?.(result)
    } catch (requestError) {
      setError(requestError.message || 'We could not place your order. Please review your cart and try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (order) {
    return (
      <section className="checkout-page checkout-confirmation" aria-live="polite">
        <div className="checkout-success-mark">✓</div>
        <p className="checkout-eyebrow">Order placed</p>
        <h1>Thank you for your order</h1>
        <p>Order number: <strong>{order.id}</strong></p>
        <p>Total: <strong>{formatPrice(Number(order.subtotal))}</strong></p>
        <p>Payment: {order.payment_method === 'demo_card' ? 'Demo payment marked paid (no real charge)' : 'Cash on delivery'}</p>
        <div className="checkout-confirmation-actions">
          <button type="button" onClick={() => onNavigate('orders')}>View your orders</button>
          <button type="button" onClick={() => onNavigate('home')}>Continue shopping</button>
        </div>
      </section>
    )
  }

  return (
    <section className="checkout-page" aria-labelledby="checkout-title">
      <h1 id="checkout-title">Checkout</h1>
      <form className="checkout-layout" onSubmit={submitOrder}>
        <div className="checkout-form-column">
          <section className="checkout-panel">
            <h2>1. Shipping address</h2>
            <div className="checkout-fields">
              <label>Full name<input required maxLength="120" autoComplete="name" value={address.full_name} onChange={(event) => setAddress({ ...address, full_name: event.target.value })} /></label>
              <label>Address<input required maxLength="300" autoComplete="street-address" value={address.address_line} onChange={(event) => setAddress({ ...address, address_line: event.target.value })} /></label>
              <label>City<input required maxLength="100" autoComplete="address-level2" value={address.city} onChange={(event) => setAddress({ ...address, city: event.target.value })} /></label>
              <label>State<input required maxLength="100" autoComplete="address-level1" value={address.state} onChange={(event) => setAddress({ ...address, state: event.target.value })} /></label>
              <label>Postal code<input required maxLength="20" autoComplete="postal-code" value={address.postal_code} onChange={(event) => setAddress({ ...address, postal_code: event.target.value })} /></label>
              <label>Phone<input required type="tel" maxLength="30" autoComplete="tel" value={address.phone} onChange={(event) => setAddress({ ...address, phone: event.target.value })} /></label>
            </div>
          </section>
          <section className="checkout-panel">
            <h2>2. Payment method</h2>
            <label className="checkout-payment-choice"><input type="radio" name="payment" value="cash_on_delivery" checked={paymentMethod === 'cash_on_delivery'} onChange={() => setPaymentMethod('cash_on_delivery')} /><span><strong>Cash on delivery</strong><small>Payment is due when the order is delivered.</small></span></label>
            <label className="checkout-payment-choice"><input type="radio" name="payment" value="demo_card" checked={paymentMethod === 'demo_card'} onChange={() => setPaymentMethod('demo_card')} /><span><strong>Simulated card payment</strong><small>Marks this demo order as paid. No card details are collected and no real payment is made.</small></span></label>
          </section>
          {error && <p className="checkout-error" role="alert">{error}</p>}
        </div>
        <aside className="checkout-summary">
          <h2>Order summary</h2>
          <p>{liveItems.length} product{liveItems.length === 1 ? '' : 's'} in your saved cart</p>
          <div className="checkout-total"><span>Order total</span><strong>{formatPrice(subtotal)}</strong></div>
          <button type="submit" disabled={isSubmitting}>{isSubmitting ? 'Placing order…' : 'Place your order'}</button>
          <small>Your order and stock updates are saved together.</small>
        </aside>
      </form>
    </section>
  )
}

export default CheckoutPage
