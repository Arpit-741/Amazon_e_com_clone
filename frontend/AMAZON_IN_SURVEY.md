# Amazon.in homepage survey and project plan

The current project reference is Amazon.in. The live page was surveyed on December 12, 2026. Its content rotates and changes with location, account state, and time, so these notes capture the visible layout during that visit rather than permanent campaign copy.

## Header and hero

- The header has two dark navy rows. The first holds the Amazon.in logo, delivery location, department selector and wide search, language, account, orders, and cart. The second has the All menu and short shopping/service links.
- The hero follows immediately below the header. It is a horizontal row of four tall promotional creatives at desktop width, with a right-side carousel arrow and more creatives available by horizontal scrolling.
- Copy and offers are part of the creative artwork; the live layout does not add separate heading panels above each image. Some campaigns use video creatives and a small playback affordance.
- The visible carousel cards have colorful backgrounds, rounded corners, narrow gaps, and portrait proportions. Four cards fill a 1264px desktop viewport. White shopping/category cards begin directly below the hero.
- The hero implementation now uses the project's local Amazon-style campaign artwork in a horizontally scrollable image track. It removes the seasonal heading, custom offer copy, separate text panels, and dark gradient. New Year and Christmas themes are out of scope.

## Main page sections

- Amazon.in continues with stacked white shopping panels on a light gray page background. Panels use concise headings, product/category imagery, and links such as See more or Shop now.
- Today's deals uses horizontal product imagery and concise offer labels. The project already has a compact six-item deal section and a Bazaar feature.
- The clone now follows the deal rail with four category panels for PCs, fitness, apparel, and home. Each panel has a heading, a 2×2 grid of image links, and a See more action. These category photos use the locally stored general Amazon.com candidate set; they are not seasonal campaign images.
- Search now has a results layout with department filters, sorting, and reusable product cards. Its eight sample listings use local project photos and frontend demo data.
- Product cards open one reusable product detail layout. Add to Cart updates the shared app-level cart, whose item quantities and subtotal can be managed from the cart page. The cart is frontend-only and is not persisted or connected to the backend yet.
- Customer and seller sign-in/sign-up have focused, responsive forms with required fields and password confirmation. They provide demo feedback only; credential verification and account creation are not connected to the backend yet.
- Seller sign-in offers an explicit dashboard preview. The dashboard includes overview metrics, sample sales and orders, product inventory, and a local add-listing form; its data is preview-only and is not saved to the backend.
- Further down are recommendation and account prompts, followed by the footer. The exact cards and campaigns vary between visits.

## Footer and page placement

- The full footer begins with a full-width Back to top control.
- Its primary area has four link columns: Get to Know Us, Connect with Us, Make Money with Us, and Let Us Help You.
- The lower area groups the Amazon mark with language/country controls, Amazon service links, and legal/privacy links.
- The reusable React footer is shown after storefront pages such as Home, Search, Cart, Deals, Bazaar, Orders, and help/content pages. It is hidden on sign-in, sign-up, and seller sign-in/dashboard screens, which use a focused account flow.

## Downloaded image candidates

Twenty Amazon.com image candidates remain stored in `resourse/Amazon.com-candidates/` from the earlier reference survey: four hero creatives and sixteen category-card images. They are preserved for optional review and are not currently used by the Amazon.in hero.

## Implementation plan

1. Refine the current hero and footer against the observed Amazon.in layout. **Completed in this change.**
2. Rework Today's Deals into a closer match for Amazon.in's horizontal product rail, with working scroll controls and compact discount/price details. **Completed in this change.**
3. Add four-card shopping/category panels below the deals, using the supplied local images and clear See more links. **Completed in this change.**
4. Build reusable product cards and a searchable results page with department filters and sorting. **Completed in this change.**
5. Build one reusable product detail page and connect its add-to-cart action to shared cart state. **Completed in this change.**
6. Add customer sign-in/sign-up and seller sign-in/sign-up screens. **Completed in this change.**
7. Create a compact seller dashboard. **Completed in this change.**
8. Connect frontend flows to the separately developed backend after its API and schema are ready.

The scope is a college-project storefront prototype. It aims to reproduce recognizable Amazon.in page structure and navigation while keeping the work small enough to document and explain.
