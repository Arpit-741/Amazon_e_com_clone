import { formatPrice } from '../data/products.js'
import './ProductCard.css'

function ProductCard({ product, onViewProduct, onAddToCart }) {
  return (
    <article className="product-card">
      <div className="product-card-image-wrap">
        <img className="product-card-image" src={product.image} alt={product.title} loading="lazy" />
      </div>
      <div className="product-card-info">
        <span className="product-card-category">{product.category}</span>
        <h2>{product.title}</h2>
        <div className="product-card-rating" aria-label={`${product.rating} out of 5 stars, ${product.reviewCount.toLocaleString('en-IN')} ratings`}>
          <span aria-hidden="true">★</span>
          <span>{product.rating.toFixed(1)}</span>
          <span className="product-card-reviews">({product.reviewCount.toLocaleString('en-IN')})</span>
        </div>
        <p className="product-card-price">{formatPrice(product.price)}</p>
        <p className="product-card-delivery">FREE delivery on eligible orders</p>
        <div className="product-card-actions">
          <button className="product-card-add" type="button" onClick={() => onAddToCart?.(product)}>Add to Cart</button>
          <button className="product-card-view" type="button" onClick={() => onViewProduct?.(product)}>View details</button>
        </div>
      </div>
    </article>
  )
}

export default ProductCard
