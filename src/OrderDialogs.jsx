import Reservation from './Reservation'

export default function OrderDialogs() {
  return <>
<div className="modal-overlay" id="takeaway-modal" role="dialog" aria-modal="true" aria-labelledby="takeaway-title" inert>
        <div className="modal-backdrop"></div>
        <div className="modal-panel">
            <button className="modal-close" aria-label="Close modal">✕</button>
            <div className="modal-header">
                <p className="section-tag">Takeaway</p>
                <h2 className="section-title" id="takeaway-title">Order <span className="text-accent">Takeaway</span></h2>
                <p className="section-subtitle">Pick your favourites and schedule a convenient pickup time.</p>
            </div>

            <div className="modal-tabs">
                <button className="modal-tab active" data-tab="beer-tab">🍺 Beer Takeaway</button>
                <button className="modal-tab" data-tab="food-tab">🍛 Food Takeaway</button>
            </div>

            <div className="tab-content active" id="beer-tab">
                <div className="takeaway-grid">

                    <div className="takeaway-section">
                        <h3 className="takeaway-label">Select Beer Type</h3>
                        <div className="beer-type-grid">
                            <label className="beer-option">
                                <input type="radio" name="beer-type" value="golden-lager" defaultChecked />
                                <div className="beer-option-card">
                                    <span className="beer-option-icon">🍺</span>
                                    <span className="beer-option-name">Golden Lager</span>
                                    <span className="beer-option-style">Light & Crisp · 4.5%</span>
                                </div>
                            </label>
                            <label className="beer-option">
                                <input type="radio" name="beer-type" value="amber-ale" />
                                <div className="beer-option-card">
                                    <span className="beer-option-icon">🍻</span>
                                    <span className="beer-option-name">Amber Ale</span>
                                    <span className="beer-option-style">Rich & Malty · 5.2%</span>
                                </div>
                            </label>
                            <label className="beer-option">
                                <input type="radio" name="beer-type" value="wheat-beer" />
                                <div className="beer-option-card">
                                    <span className="beer-option-icon">🥃</span>
                                    <span className="beer-option-name">Wheat Beer</span>
                                    <span className="beer-option-style">Smooth & Fruity · 4.8%</span>
                                </div>
                            </label>
                            <label className="beer-option">
                                <input type="radio" name="beer-type" value="dark-stout" />
                                <div className="beer-option-card">
                                    <span className="beer-option-icon">🍫</span>
                                    <span className="beer-option-name">Dark Stout</span>
                                    <span className="beer-option-style">Bold & Roasty · 6.0%</span>
                                </div>
                            </label>
                        </div>
                    </div>

                    <div className="takeaway-section">
                        <h3 className="takeaway-label">Quantity (Pints)</h3>
                        <div className="qty-stepper">
                            <button className="qty-btn" data-action="decrease" data-target="beer-qty">−</button>
                            <span className="qty-value" id="beer-qty">1</span>
                            <button className="qty-btn" data-action="increase" data-target="beer-qty">+</button>
                        </div>
                    </div>

                    <div className="takeaway-section">
                        <h3 className="takeaway-label">Pickup Time <span className="time-note">(1 PM – 11 PM)</span></h3>
                        <div className="analog-clock-wrapper" id="beer-clock">

                        </div>
                    </div>
                </div>

                <div className="takeaway-summary" id="beer-summary">
                    <div className="summary-row"><span>Beer:</span> <span id="beer-summary-type">Golden Lager</span></div>
                    <div className="summary-row"><span>Qty:</span> <span id="beer-summary-qty">1 pint</span></div>
                    <div className="summary-row"><span>Pickup:</span> <span id="beer-summary-time">Select a time</span>
                    </div>
                </div>
                <button className="btn btn-primary takeaway-order-btn" id="beer-order-btn">Place Beer Takeaway
                    Order</button>
            </div>

            <div className="tab-content" id="food-tab">
                <div className="takeaway-grid">
                    <div className="takeaway-section">
                        <h3 className="takeaway-label">Select Food Items</h3>
                        <div className="food-items-list">
                            <div className="food-takeaway-item" data-item="Tandoori Chicken Wings" data-price="345">
                                <div className="food-item-info">
                                    <span className="food-item-name">🔥 Tandoori Chicken Wings</span>
                                    <span className="food-item-price">₹345</span>
                                </div>
                                <div className="qty-stepper qty-stepper-sm">
                                    <button className="qty-btn" data-action="decrease" data-target="food-qty-1">−</button>
                                    <span className="qty-value food-qty" id="food-qty-1">0</span>
                                    <button className="qty-btn" data-action="increase" data-target="food-qty-1">+</button>
                                </div>
                            </div>
                            <div className="food-takeaway-item" data-item="Crispy Calamari" data-price="395">
                                <div className="food-item-info">
                                    <span className="food-item-name">🦑 Crispy Calamari</span>
                                    <span className="food-item-price">₹395</span>
                                </div>
                                <div className="qty-stepper qty-stepper-sm">
                                    <button className="qty-btn" data-action="decrease" data-target="food-qty-2">−</button>
                                    <span className="qty-value food-qty" id="food-qty-2">0</span>
                                    <button className="qty-btn" data-action="increase" data-target="food-qty-2">+</button>
                                </div>
                            </div>
                            <div className="food-takeaway-item" data-item="Loaded Nachos Supreme" data-price="325">
                                <div className="food-item-info">
                                    <span className="food-item-name">🧀 Loaded Nachos Supreme</span>
                                    <span className="food-item-price">₹325</span>
                                </div>
                                <div className="qty-stepper qty-stepper-sm">
                                    <button className="qty-btn" data-action="decrease" data-target="food-qty-3">−</button>
                                    <span className="qty-value food-qty" id="food-qty-3">0</span>
                                    <button className="qty-btn" data-action="increase" data-target="food-qty-3">+</button>
                                </div>
                            </div>
                            <div className="food-takeaway-item" data-item="Beer Battered Fish & Chips" data-price="425">
                                <div className="food-item-info">
                                    <span className="food-item-name">🐟 Beer Battered Fish & Chips</span>
                                    <span className="food-item-price">₹425</span>
                                </div>
                                <div className="qty-stepper qty-stepper-sm">
                                    <button className="qty-btn" data-action="decrease" data-target="food-qty-4">−</button>
                                    <span className="qty-value food-qty" id="food-qty-4">0</span>
                                    <button className="qty-btn" data-action="increase" data-target="food-qty-4">+</button>
                                </div>
                            </div>
                            <div className="food-takeaway-item" data-item="Butter Chicken with Naan" data-price="445">
                                <div className="food-item-info">
                                    <span className="food-item-name">🍛 Butter Chicken with Naan</span>
                                    <span className="food-item-price">₹445</span>
                                </div>
                                <div className="qty-stepper qty-stepper-sm">
                                    <button className="qty-btn" data-action="decrease" data-target="food-qty-5">−</button>
                                    <span className="qty-value food-qty" id="food-qty-5">0</span>
                                    <button className="qty-btn" data-action="increase" data-target="food-qty-5">+</button>
                                </div>
                            </div>
                            <div className="food-takeaway-item" data-item="Gourmet Smash Burger" data-price="375">
                                <div className="food-item-info">
                                    <span className="food-item-name">🍔 Gourmet Smash Burger</span>
                                    <span className="food-item-price">₹375</span>
                                </div>
                                <div className="qty-stepper qty-stepper-sm">
                                    <button className="qty-btn" data-action="decrease" data-target="food-qty-6">−</button>
                                    <span className="qty-value food-qty" id="food-qty-6">0</span>
                                    <button className="qty-btn" data-action="increase" data-target="food-qty-6">+</button>
                                </div>
                            </div>
                            <div className="food-takeaway-item" data-item="Wood-fired Pizza Margherita" data-price="395">
                                <div className="food-item-info">
                                    <span className="food-item-name">🍕 Wood-fired Pizza Margherita</span>
                                    <span className="food-item-price">₹395</span>
                                </div>
                                <div className="qty-stepper qty-stepper-sm">
                                    <button className="qty-btn" data-action="decrease" data-target="food-qty-7">−</button>
                                    <span className="qty-value food-qty" id="food-qty-7">0</span>
                                    <button className="qty-btn" data-action="increase" data-target="food-qty-7">+</button>
                                </div>
                            </div>
                            <div className="food-takeaway-item" data-item="Paneer Tikka Platter" data-price="365">
                                <div className="food-item-info">
                                    <span className="food-item-name">🧆 Paneer Tikka Platter</span>
                                    <span className="food-item-price">₹365</span>
                                </div>
                                <div className="qty-stepper qty-stepper-sm">
                                    <button className="qty-btn" data-action="decrease" data-target="food-qty-8">−</button>
                                    <span className="qty-value food-qty" id="food-qty-8">0</span>
                                    <button className="qty-btn" data-action="increase" data-target="food-qty-8">+</button>
                                </div>
                            </div>
                            <div className="food-takeaway-item" data-item="Stout Chocolate Brownie" data-price="275">
                                <div className="food-item-info">
                                    <span className="food-item-name">🍫 Stout Chocolate Brownie</span>
                                    <span className="food-item-price">₹275</span>
                                </div>
                                <div className="qty-stepper qty-stepper-sm">
                                    <button className="qty-btn" data-action="decrease" data-target="food-qty-9">−</button>
                                    <span className="qty-value food-qty" id="food-qty-9">0</span>
                                    <button className="qty-btn" data-action="increase" data-target="food-qty-9">+</button>
                                </div>
                            </div>
                            <div className="food-takeaway-item" data-item="Caramel Beer Float" data-price="245">
                                <div className="food-item-info">
                                    <span className="food-item-name">🍦 Caramel Beer Float</span>
                                    <span className="food-item-price">₹245</span>
                                </div>
                                <div className="qty-stepper qty-stepper-sm">
                                    <button className="qty-btn" data-action="decrease" data-target="food-qty-10">−</button>
                                    <span className="qty-value food-qty" id="food-qty-10">0</span>
                                    <button className="qty-btn" data-action="increase" data-target="food-qty-10">+</button>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="takeaway-section">
                        <h3 className="takeaway-label">Pickup Time <span className="time-note">(1 PM – 11 PM)</span></h3>
                        <div className="analog-clock-wrapper" id="food-clock">

                        </div>
                    </div>
                </div>

                <div className="takeaway-summary" id="food-summary">
                    <div className="summary-row"><span>Items:</span> <span id="food-summary-items">None selected</span>
                    </div>
                    <div className="summary-row"><span>Pickup:</span> <span id="food-summary-time">Select a time</span>
                    </div>
                </div>
                <button className="btn btn-primary takeaway-order-btn" id="food-order-btn">Place Food Takeaway
                    Order</button>
            </div>
        </div>
    </div>

    <Reservation />
  </>
}
