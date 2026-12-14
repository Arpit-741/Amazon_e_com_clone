import { useState } from 'react'
import { formatPrice } from '../data/products.js'
import './ProductDetail.css'

function ProductDetail({ product, onBack, onAddToCart, onViewCart }) {
  const [quantity, setQuantity] = useState(1)

  if (!product) {
    return (
      <section className="product-detail-missing">
        <h1>Choose a product to see its details</h1>
        <button type="button" onClick={onBack}>Back to shopping</button>
      </section>
    )
  }

  const hasStockData = Number.isFinite(Number(product.stock))
  const inStock = !hasStockData || Number(product.stock) > 0
  const quantityLimit = hasStockData ? Math.min(10, Math.max(1, Number(product.stock))) : 10

  return (
    <section className="product-detail-page" aria-labelledby="product-detail-title">
      <button className="product-detail-back" type="button" onClick={onBack}>‹ Back to results</button>
      <div className="product-detail-layout">
        <div className="product-detail-gallery">
          <img src={product.image} alt={product.title} />
          <span>Product image</span>
        </div>

        <div className="product-detail-copy">
          <span className="product-detail-category">{product.category}</span>
          <h1 id="product-detail-title">{product.title}</h1>
          <div className="product-detail-rating">
            <span aria-label={`${product.rating} out of 5 stars`}>★ {product.rating.toFixed(1)}</span>
            <span>{product.reviewCount.toLocaleString('en-IN')} ratings</span>
          </div>
          <div className="product-detail-divider" />
          <p className="product-detail-price">{formatPrice(product.price)}</p>
          <p className="product-detail-tax">Inclusive of all taxes</p>
          <p className="product-detail-description">{product.description}</p>
          <h2>About this item</h2>
          <ul>
            {product.highlights.map((highlight) => <li key={highlight}>{highlight}</li>)}
          </ul>
        </div>

        <aside className="product-detail-buybox" aria-label="Purchase options">
          <p className="buybox-price">{formatPrice(product.price)}</p>
          <p className="buybox-delivery"><strong>FREE delivery</strong> on eligible orders.</p>
          <p className="buybox-stock">{inStock ? 'In stock' : 'Currently unavailable'}</p>
          <label className="buybox-quantity">
            Quantity:
            <select value={quantity} onChange={(event) => setQuantity(Number(event.target.value))}>
              {Array.from({ length: quantityLimit }, (_, index) => index + 1).map((value) => <option value={value} key={value}>{value}</option>)}
            </select>
          </label>
          <button className="buybox-add" type="button" disabled={!inStock} onClick={() => onAddToCart?.(product, quantity)}>Add to Cart</button>
          <button className="buybox-view-cart" type="button" onClick={onViewCart}>Go to Cart</button>
          <p className="buybox-seller">Ships from and sold by Amazon Clone.</p>
        </aside>
      </div>
    </section>
  )
}

export default ProductDetail
