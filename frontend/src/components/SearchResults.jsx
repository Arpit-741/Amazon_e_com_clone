import { useEffect, useMemo, useState } from 'react'
import { productCategories, products } from '../data/products.js'
import { apiRequest, isSupabaseConfigured, toFrontendProduct } from '../utils/api.js'
import ProductCard from './ProductCard.jsx'
import './SearchResults.css'

const sortOptions = [
  { value: 'featured', label: 'Featured' },
  { value: 'price-low', label: 'Price: Low to High' },
  { value: 'price-high', label: 'Price: High to Low' },
  { value: 'rating', label: 'Avg. Customer Review' },
]

function SearchResults({ query = '', category = 'All', onCategoryChange, onClearFilters, onViewProduct, onAddToCart }) {
  const [sortBy, setSortBy] = useState('featured')
  const [remoteProducts, setRemoteProducts] = useState(null)
  const [remoteTotal, setRemoteTotal] = useState(0)

  useEffect(() => {
    let cancelled = false
    if (!isSupabaseConfigured) {
      setRemoteProducts(null)
      return () => { cancelled = true }
    }
    const params = new URLSearchParams()
    if (query.trim()) params.set('q', query.trim())
    if (category !== 'All') params.set('category', category.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''))
    apiRequest(`/api/v1/products?${params.toString()}`)
      .then((result) => {
        if (cancelled) return
        const rows = result.items || []
        setRemoteProducts(rows.map((row) => toFrontendProduct(row, products.find((sample) => row.slug?.endsWith(sample.id)))))
        setRemoteTotal(result.total || 0)
      })
      .catch(() => { if (!cancelled) setRemoteProducts(null) })
    return () => { cancelled = true }
  }, [category, query])

  const matchingProducts = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase()
    const catalog = remoteProducts?.length ? remoteProducts : products
    const filtered = catalog.filter((product) => {
      const searchableText = `${product.title} ${product.category} ${product.keywords}`.toLocaleLowerCase()
      const matchesQuery = !normalizedQuery || searchableText.includes(normalizedQuery)
      const matchesCategory = category === 'All' || product.category === category
      return matchesQuery && matchesCategory
    })

    if (sortBy === 'price-low') filtered.sort((a, b) => a.price - b.price)
    if (sortBy === 'price-high') filtered.sort((a, b) => b.price - a.price)
    if (sortBy === 'rating') filtered.sort((a, b) => b.rating - a.rating)
    return filtered
  }, [category, query, remoteProducts, sortBy])

  const title = query.trim()
    ? `Results for “${query.trim()}”`
    : category === 'All' ? 'Explore products' : `${category} products`

  return (
    <section className="search-results-page" aria-labelledby="search-results-title">
      <header className="search-results-heading">
        <h1 id="search-results-title">{title}</h1>
        <p>{remoteProducts?.length ? remoteTotal : matchingProducts.length} results</p>
      </header>

      <div className="search-results-layout">
        <aside className="search-results-filters" aria-label="Search filters">
          <h2>Department</h2>
          <button className={category === 'All' ? 'active' : ''} type="button" onClick={() => onCategoryChange?.('All')}>
            All departments <span>{products.length}</span>
          </button>
          {productCategories.map((itemCategory) => {
            const count = products.filter((product) => product.category === itemCategory).length
            return (
              <button
                className={category === itemCategory ? 'active' : ''}
                type="button"
                key={itemCategory}
                onClick={() => onCategoryChange?.(itemCategory)}
              >
                {itemCategory} <span>{count}</span>
              </button>
            )
          })}
        </aside>

        <div className="search-results-main">
          <div className="search-results-toolbar">
            <span>Browse matching products</span>
            <label>
              Sort by:
              <select value={sortBy} onChange={(event) => setSortBy(event.target.value)}>
                {sortOptions.map((option) => <option value={option.value} key={option.value}>{option.label}</option>)}
              </select>
            </label>
          </div>

          {matchingProducts.length > 0 ? (
            <div className="search-results-grid">
              {matchingProducts.map((product) => (
                <ProductCard product={product} key={product.id} onViewProduct={onViewProduct} onAddToCart={onAddToCart} />
              ))}
            </div>
          ) : (
            <div className="search-results-empty">
              <h2>No products found</h2>
              <p>Try another search or clear the current filters.</p>
              <button type="button" onClick={onClearFilters}>Clear search and filters</button>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

export default SearchResults
