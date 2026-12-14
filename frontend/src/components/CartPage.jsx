import { formatPrice, products } from '../data/products.js'
import cartEmptyImage from '../../Cart-empty.svg'
import './CartPage.css'

function CartPage({ items, onQuantityChange, onRemove, onContinueShopping, onViewProduct, onCheckout }) {
  const cartProducts = items
    .map((item) => ({ ...item, product: item.product || products.find((product) => product.id === item.productId) }))
    .filter((item) => item.product)
  const subtotal = cartProducts.reduce((total, item) => total + item.product.price * item.quantity, 0)
  const itemCount = cartProducts.reduce((total, item) => total + item.quantity, 0)

  if (cartProducts.length === 0) {
    return (
      <section className="cart-empty">
        <img src={cartEmptyImage} alt="" />
        <div>
          <h1>Your Amazon Clone Cart is empty</h1>
          <p>Browse products and add something to your cart.</p>
          <button type="button" onClick={onContinueShopping}>Continue shopping</button>
        </div>
      </section>
    )
  }

  return (
    <section className="cart-page" aria-labelledby="cart-heading">
      <div className="cart-items-panel">
        <div className="cart-heading-row">
          <h1 id="cart-heading">Shopping Cart</h1>
          <span>Price</span>
        </div>
        <p className="cart-unselected-note">Your items are saved in this cart.</p>
        {cartProducts.map(({ product, quantity }) => (
          <article className="cart-item" key={product.id}>
            <button className="cart-item-image" type="button" onClick={() => onViewProduct(product)} aria-label={`View ${product.title}`}>
              <img src={product.image} alt="" />
            </button>
            <div className="cart-item-details">
              <button className="cart-item-title" type="button" onClick={() => onViewProduct(product)}>{product.title}</button>
              <span className="cart-item-stock">In stock</span>
              <span className="cart-item-category">{product.category}</span>
              <label className="cart-item-quantity">
                Qty:
                <select value={quantity} onChange={(event) => onQuantityChange(product.id, Number(event.target.value))}>
                  {Array.from({ length: 10 }, (_, index) => index + 1).map((value) => <option value={value} key={value}>{value}</option>)}
                </select>
              </label>
              <button className="cart-item-remove" type="button" onClick={() => onRemove(product.id)}>Delete</button>
            </div>
            <strong className="cart-item-price">{formatPrice(product.price * quantity)}</strong>
          </article>
        ))}
        <div className="cart-subtotal-inline">Subtotal ({itemCount} {itemCount === 1 ? 'item' : 'items'}): <strong>{formatPrice(subtotal)}</strong></div>
      </div>

      <aside className="cart-summary">
        <p>Subtotal ({itemCount} {itemCount === 1 ? 'item' : 'items'}): <strong>{formatPrice(subtotal)}</strong></p>
        <span>FREE delivery on eligible orders.</span>
        <button type="button" onClick={onCheckout}>Proceed to checkout</button>
        <button className="cart-continue" type="button" onClick={onContinueShopping}>Continue shopping</button>
      </aside>
    </section>
  )
}

export default CartPage
