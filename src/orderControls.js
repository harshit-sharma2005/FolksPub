export function bindOrderControls() {
    const controller = new AbortController();
    function listen(target, event, handler, options) {
        target.addEventListener(event, handler, { ...options, signal: controller.signal });
    }
    const modals = document.querySelectorAll('.modal-overlay');
    const background = document.querySelectorAll('#navbar, main, #footer');
    let opener = null;

    function openModal(id, trigger) {
        const modal = document.getElementById(id);
        if (!modal) return;
        opener = trigger;
        modal.inert = false;
        modal.classList.add('active');
        background.forEach(element => { element.inert = true; });
        modal.querySelector('.modal-close').focus({ preventScroll: true });
        document.body.style.overflow = 'hidden';

        // Generate dynamic content when opening
        if (id === 'takeaway-modal') {
            generateBeerTimeSlots();
            generateFoodTimeSlots();
        } else if (id === 'reservation-modal') {
            modal.dispatchEvent(new Event('reservation:open'));
        }
    }

    function closeModal(modal) {
        if (typeof modal === 'string') modal = document.getElementById(modal);
        if (!modal?.classList.contains('active')) return;
        modal.classList.remove('active');
        modal.inert = true;
        if (modal.id === 'reservation-modal') modal.dispatchEvent(new Event('reservation:close'));
        background.forEach(element => { element.inert = false; });
        document.body.style.overflow = '';
        if (opener?.getClientRects().length && getComputedStyle(opener).visibility === 'visible') {
            opener.focus({ preventScroll: true });
        } else {
            document.querySelector('.hamburger').focus({ preventScroll: true });
        }
        opener = null;
    }

    function closeAllModals() {
        modals.forEach(m => closeModal(m));
    }

    // Open modals via data-modal attribute
    document.querySelectorAll('[data-modal]').forEach(trigger => {
        listen(trigger, 'click', function (e) {
            e.preventDefault();
            e.stopPropagation();

            openModal(this.getAttribute('data-modal'), this);
        });
    });

    // Close via close button
    document.querySelectorAll('.modal-close').forEach(btn => {
        listen(btn, 'click', function () {
            closeModal(this.closest('.modal-overlay'));
        });
    });

    // Close via backdrop click
    document.querySelectorAll('.modal-backdrop').forEach(bd => {
        listen(bd, 'click', function () {
            closeModal(this.closest('.modal-overlay'));
        });
    });

    // Close via ESC key
    listen(document, 'keydown', (e) => {
        if (e.key === 'Escape') closeAllModals();
    });

    // 16. TAKEAWAY TABS

    const modalTabs = document.querySelectorAll('.modal-tab');
    const tabContents = document.querySelectorAll('.tab-content');

    modalTabs.forEach(tab => {
        listen(tab, 'click', () => {
            const targetTab = tab.getAttribute('data-tab');
            modalTabs.forEach(t => t.classList.remove('active'));
            tabContents.forEach(tc => tc.classList.remove('active'));
            tab.classList.add('active');
            document.getElementById(targetTab).classList.add('active');
        });
    });

    // 17. QUANTITY STEPPERS

    document.querySelectorAll('.qty-btn').forEach(btn => {
        listen(btn, 'click', (e) => {
            e.preventDefault();
            const targetId = btn.getAttribute('data-target');
            const action = btn.getAttribute('data-action');
            const display = document.getElementById(targetId);
            if (!display) return;

            let val = parseInt(display.textContent) || 0;

            // Determine min/max based on context
            let min = 0, max = 20;
            if (targetId === 'beer-qty') { min = 1; max = 12; }
            else if (targetId.startsWith('food-qty')) { min = 0; max = 10; }

            if (action === 'increase' && val < max) val++;
            else if (action === 'decrease' && val > min) val--;

            display.textContent = val;

            // Update summaries
            if (targetId === 'beer-qty') updateBeerSummary();
            if (targetId.startsWith('food-qty')) updateFoodSummary();
        });
    });

    // 18. BEER TAKEAWAY LOGIC

    const beerNames = {
        'golden-lager': 'Golden Lager',
        'amber-ale': 'Amber Ale',
        'wheat-beer': 'Wheat Beer',
        'dark-stout': 'Dark Stout'
    };

    // Beer type change
    document.querySelectorAll('input[name="beer-type"]').forEach(radio => {
        listen(radio, 'change', updateBeerSummary);
    });

    function updateBeerSummary() {
        const selected = document.querySelector('input[name="beer-type"]:checked');
        const qty = parseInt(document.getElementById('beer-qty').textContent) || 1;
        document.getElementById('beer-summary-type').textContent = beerNames[selected.value] || selected.value;
        document.getElementById('beer-summary-qty').textContent = qty + (qty === 1 ? ' pint' : ' pints');
    }

    // 18b. ANALOG CLOCK TIME PICKER

    function formatTime(h, m) {
        const ampm = h >= 12 ? 'PM' : 'AM';
        const hh = h % 12 || 12;
        const mm = m < 10 ? '0' + m : m;
        return `${hh}:${mm} ${ampm}`;
    }

    // Store clock instances so we can read their selected times


    function createAnalogClock(wrapperId, summaryTimeId) {
        const wrapper = document.getElementById(wrapperId);
        if (!wrapper) return;
        wrapper.innerHTML = '';

        // State: default 7:00 PM (19:00)
        const state = { hour: 7, minute: 0, dragging: null }; // hour is 1-12 display
        const hour24 = () => state.hour < 12 ? state.hour + 12 : state.hour; // always PM context

        // Build DOM
        const container = document.createElement('div');
        container.className = 'clock-container';

        const face = document.createElement('div');
        face.className = 'clock-face';

        // Restricted zone arc
        const restrictedArc = document.createElement('div');
        restrictedArc.className = 'clock-restricted-arc';
        face.appendChild(restrictedArc);

        // Hour numbers
        const radius = 0.38; // fraction of container size
        for (let i = 1; i <= 12; i++) {
            const num = document.createElement('span');
            num.className = 'clock-number';
            num.textContent = i;
            num.setAttribute('data-hour', i);

            // Position around circle: 12 is at top (angle 0), clockwise
            const angleDeg = i * 30 - 90; // 1=−60, 2=−30, 3=0, ...12=270
            const angleRad = angleDeg * (Math.PI / 180);
            const x = 50 + radius * 100 * Math.cos(angleRad);
            const y = 50 + radius * 100 * Math.sin(angleRad);
            num.style.left = `calc(${x}% - 14px)`;
            num.style.top = `calc(${y}% - 14px)`;

            // Mark restricted: 11, 12 are not selectable (11PM = hour 11, 12 = midnight)
            if (i === 11 || i === 12) {
                num.classList.add('restricted');
            }

            face.appendChild(num);
        }

        // Center dot
        const centerDot = document.createElement('div');
        centerDot.className = 'clock-center-dot';
        face.appendChild(centerDot);

        // Hour hand
        const hourHand = document.createElement('div');
        hourHand.className = 'clock-hand clock-hand-hour';
        face.appendChild(hourHand);

        // Minute hand
        const minuteHand = document.createElement('div');
        minuteHand.className = 'clock-hand clock-hand-minute';
        face.appendChild(minuteHand);

        container.appendChild(face);

        // Digital display
        const digital = document.createElement('div');
        digital.className = 'clock-digital';

        const timeDisplay = document.createElement('span');
        timeDisplay.className = 'clock-time-display';
        digital.appendChild(timeDisplay);

        const periodBadge = document.createElement('span');
        periodBadge.className = 'clock-period-badge';
        periodBadge.textContent = 'PM';
        digital.appendChild(periodBadge);

        // Happy hour indicator
        const hhIndicator = document.createElement('div');
        hhIndicator.className = 'clock-happy-hour-indicator';
        hhIndicator.textContent = '🍺 Happy Hours — Buy 2 Get 1 FREE!';

        wrapper.appendChild(container);
        wrapper.appendChild(digital);
        wrapper.appendChild(hhIndicator);

        // ── Update functions ──
        function updateHands() {
            const hourAngle = (state.hour % 12) * 30 + state.minute * 0.5;
            const minuteAngle = state.minute * 6;
            hourHand.style.transform = `rotate(${hourAngle}deg)`;
            minuteHand.style.transform = `rotate(${minuteAngle}deg)`;
        }

        function updateDisplay() {
            const h24 = hour24();
            const label = formatTime(h24, state.minute);
            timeDisplay.textContent = label;

            // Update summary
            const summaryEl = document.getElementById(summaryTimeId);
            if (summaryEl) summaryEl.textContent = label;

            // Highlight active hour number
            face.querySelectorAll('.clock-number').forEach(n => {
                n.classList.toggle('active-hour', parseInt(n.getAttribute('data-hour')) === state.hour);
            });

            // Happy hour indicator (1PM=hour1 to 7PM=hour7 in our display, which maps to 13-19)
            const isHappyHour = h24 >= 13 && h24 < 19;
            hhIndicator.classList.toggle('visible', isHappyHour);
        }

        function setTime(hour, minute) {
            // Clamp to valid range: 1-10 (PM values: 13:00 to 22:59)
            if (hour === 11 || hour === 12 || hour === 0) return false;
            state.hour = hour;
            state.minute = Math.round(minute / 5) * 5; // snap to 5-min
            if (state.minute >= 60) state.minute = 55;
            updateHands();
            updateDisplay();
            return true;
        }

        // ── Drag handling ──
        function getAngleFromEvent(e, el) {
            const rect = face.getBoundingClientRect();
            const centerX = rect.left + rect.width / 2;
            const centerY = rect.top + rect.height / 2;
            const clientX = e.touches ? e.touches[0].clientX : e.clientX;
            const clientY = e.touches ? e.touches[0].clientY : e.clientY;
            const dx = clientX - centerX;
            const dy = clientY - centerY;
            let angle = Math.atan2(dy, dx) * (180 / Math.PI) + 90; // 0 at top
            if (angle < 0) angle += 360;
            return angle;
        }

        function onDragStart(handType) {
            return function (e) {
                e.preventDefault();
                state.dragging = handType;

                const onMove = (ev) => {
                    if (!state.dragging) return;
                    const angle = getAngleFromEvent(ev, face);

                    if (state.dragging === 'hour') {
                        let newHour = Math.round(angle / 30);
                        if (newHour === 0) newHour = 12;
                        // Block restricted hours (11, 12)
                        if (newHour >= 1 && newHour <= 10) {
                            state.hour = newHour;
                            updateHands();
                            updateDisplay();
                        }
                    } else if (state.dragging === 'minute') {
                        let newMinute = Math.round(angle / 6);
                        if (newMinute >= 60) newMinute = 0;
                        // Snap to 5-min
                        newMinute = Math.round(newMinute / 5) * 5;
                        if (newMinute >= 60) newMinute = 0;
                        state.minute = newMinute;
                        updateHands();
                        updateDisplay();
                    }
                };

                const onEnd = () => {
                    state.dragging = null;
                    document.removeEventListener('mousemove', onMove);
                    document.removeEventListener('mouseup', onEnd);
                    document.removeEventListener('touchmove', onMove);
                    document.removeEventListener('touchend', onEnd);
                };

                listen(document, 'mousemove', onMove, { passive: false });
                listen(document, 'mouseup', onEnd);
                listen(document, 'touchmove', onMove, { passive: false });
                listen(document, 'touchend', onEnd);
            };
        }

        listen(hourHand, 'mousedown', onDragStart('hour'));
        listen(hourHand, 'touchstart', onDragStart('hour'), { passive: false });
        listen(minuteHand, 'mousedown', onDragStart('minute'));
        listen(minuteHand, 'touchstart', onDragStart('minute'), { passive: false });

        // Also allow clicking on the clock face to set hour
        listen(face, 'click', (e) => {
            if (state.dragging) return;
            const angle = getAngleFromEvent(e, face);
            let clickedHour = Math.round(angle / 30);
            if (clickedHour === 0) clickedHour = 12;
            if (clickedHour >= 1 && clickedHour <= 10) {
                state.hour = clickedHour;
                updateHands();
                updateDisplay();
            }
        });

        // Initialize
        setTime(7, 0);



    }

    function generateBeerTimeSlots() {
        createAnalogClock('beer-clock', 'beer-summary-time');
    }

    function generateFoodTimeSlots() {
        createAnalogClock('food-clock', 'food-summary-time');
    }

    // 19. FOOD TAKEAWAY LOGIC

    function updateFoodSummary() {
        const items = [];
        document.querySelectorAll('.food-takeaway-item').forEach(row => {
            const qtyEl = row.querySelector('.food-qty');
            const qty = parseInt(qtyEl.textContent) || 0;
            if (qty > 0) {
                items.push(`${row.getAttribute('data-item')} ×${qty}`);
            }
        });
        document.getElementById('food-summary-items').textContent = items.length ? items.join(', ') : 'None selected';
    }

    // 21. ORDER / RESERVATION CONFIRMATION

    function showToast(icon, title, desc) {
        // Remove any existing toast
        const old = document.querySelector('.toast-message');
        if (old) old.remove();

        const toast = document.createElement('div');
        toast.className = 'toast-message';
        for (const [className, value] of [["toast-icon", icon], ["toast-title", title], ["toast-desc", desc]]) {
            const line = document.createElement("div");
            line.className = className;
            line.textContent = value;
            toast.append(line);
        }
        document.body.appendChild(toast);

        requestAnimationFrame(() => {
            toast.classList.add('show');
        });

        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 400);
        }, 3000);
    }

    // Beer order
    document.getElementById('beer-order-btn').addEventListener('click', () => {
        const time = document.getElementById('beer-summary-time').textContent;
        if (time === 'Select a time') {
            showToast('⏰', 'Select a Time', 'Please choose a pickup time for your beer order.');
            return;
        }
        const type = document.getElementById('beer-summary-type').textContent;
        const qty = document.getElementById('beer-summary-qty').textContent;
        closeAllModals();
        showToast('🍺', 'Beer Order Placed!', `${qty} of ${type} — Pickup at ${time}`);
    });

    // Food order
    document.getElementById('food-order-btn').addEventListener('click', () => {
        const items = document.getElementById('food-summary-items').textContent;
        const time = document.getElementById('food-summary-time').textContent;
        if (items === 'None selected') {
            showToast('🍽️', 'Select Items', 'Please add at least one food item to your order.');
            return;
        }
        if (time === 'Select a time') {
            showToast('⏰', 'Select a Time', 'Please choose a pickup time for your food order.');
            return;
        }
        closeAllModals();
        showToast('🍛', 'Food Order Placed!', `Pickup at ${time}`);
    });

    return () => { controller.abort(); closeAllModals(); };
}
