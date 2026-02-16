(function () {
    // Current Script URL to resolve relative paths if needed
    const currentScript = document.currentScript;
    const scriptUrl = new URL(currentScript.src);
    // Assuming the loader is served from the same location as the widget files (dist root)
    const BASE_URL = scriptUrl.origin + scriptUrl.pathname.replace('/loader.js', '');

    // Extract query params from the script src or the current window location
    const urlParams = new URLSearchParams(window.location.search);
    const locationId = urlParams.get('locationId');
    const widgetId = document.getElementById('ghl-booking-widget').getAttribute('data-widget-id');

    if (!locationId) {
        console.error('GHL Booking Widget: locationId is missing from query parameters.');
        return;
    }

    if (!widgetId) {
        console.error('GHL Booking Widget: data-widget-id attribute is missing.');
        return;
    }

    // Create container
    const container = document.getElementById('ghl-booking-widget');

    // Configure Iframe
    const iframe = document.createElement('iframe');

    // Point to index.html in the same directory (which will be the React app entry)
    iframe.src = `${BASE_URL}/index.html?locationId=${locationId}&widgetId=${widgetId}&parentUrl=${encodeURIComponent(window.location.href)}`;
    iframe.style.width = '100%';
    iframe.style.border = 'none';
    iframe.style.minHeight = '600px';
    iframe.style.overflow = 'hidden';

    container.appendChild(iframe);

    // Handle Messages from Iframe
    window.addEventListener('message', (event) => {
        if (!event.data) return;

        if (event.data.type === 'GHL_WIDGET_RESIZE') {
            iframe.style.height = event.data.height + 'px';
        }

        if (event.data.type === 'GHL_SLOT_SELECTED') {
            const slotTime = event.data.slot;
            console.log('GHL Booking Widget: Slot Selected', slotTime);

            // Try to find the hidden field
            let input = document.querySelector('input[name="selected_slot_time"]');
            if (!input) {
                input = document.querySelector('.ghl-slot-input');
            }

            if (input) {
                input.value = slotTime;
                input.dispatchEvent(new Event('change', { bubbles: true }));
                input.dispatchEvent(new Event('input', { bubbles: true }));
            } else {
                console.warn('GHL Booking Widget: Could not find input field "selected_slot_time"');
            }

            const form = document.querySelector('.hl-app .ghl-form-wrap') || document.querySelector('form');
            if (form) {
                form.scrollIntoView({ behavior: 'smooth' });
            }
        }
    });

})();
