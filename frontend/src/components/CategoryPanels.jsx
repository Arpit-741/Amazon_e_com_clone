import { getMediaUrl } from '../utils/media.js'
import './CategoryPanels.css'

const panels = [
  {
    title: 'Explore PCs and accessories',
    category: 'Computers',
    items: [
      { label: 'Desktop computers', file: 'pc-desktops.jpg' },
      { label: 'Laptops', file: 'pc-laptops.jpg' },
      { label: 'Hard drives', file: 'pc-hard-drives.jpg' },
      { label: 'PC accessories', file: 'pc-accessories.jpg' },
    ],
  },
  {
    title: 'Get fit for less',
    category: 'Fitness',
    items: [
      { label: 'Clothing', file: 'fitness-clothing.jpg' },
      { label: 'Trackers', file: 'fitness-trackers.jpg' },
      { label: 'Equipment', file: 'fitness-equipment.jpg' },
      { label: 'Fitness deals', file: 'fitness-deals.jpg' },
    ],
  },
  {
    title: 'Find your style',
    category: 'Apparel',
    items: [
      { label: 'Women', file: 'apparel-women.jpg' },
      { label: 'Men', file: 'apparel-men.jpg' },
      { label: 'Girls', file: 'apparel-girls.jpg' },
      { label: 'Boys', file: 'apparel-boys.jpg' },
    ],
  },
  {
    title: 'Refresh your home',
    category: 'Home',
    items: [
      { label: 'Kitchen', file: 'home-kitchen.jpg' },
      { label: 'Home decor', file: 'home-decor.jpg' },
      { label: 'Dining', file: 'home-dining.jpg' },
      { label: 'Smart home', file: 'home-smart-home.jpg' },
    ],
  },
]

function CategoryPanels({ onSelectCategory }) {
  return (
    <section className="category-panels" aria-label="Shop by category">
      {panels.map((panel) => (
        <article className="category-panel" key={panel.category}>
          <h2>{panel.title}</h2>
          <div className="category-panel-items">
            {panel.items.map((item) => (
              <button
                className="category-panel-item"
                type="button"
                key={item.file}
                onClick={() => onSelectCategory?.(item.label)}
              >
                <img src={getMediaUrl(`Amazon.com-candidates/${item.file}`)} alt="" loading="lazy" />
                <span>{item.label}</span>
              </button>
            ))}
          </div>
          <button className="category-panel-more" type="button" onClick={() => onSelectCategory?.(panel.category)}>
            See more
          </button>
        </article>
      ))}
    </section>
  )
}

export default CategoryPanels
