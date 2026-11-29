/*
=========================================
Kijabe Adventures
Next Hike Notification
=========================================
*/

document.addEventListener("DOMContentLoaded", () => {
    const badges = Array.from(document.querySelectorAll(".next-hike-badge"));

    if (!badges.length) return;

    const dismissalKey = "kijabeAdventuresUpcomingHikeDismissed";
    let isDismissed = false;

    try {
        isDismissed = window.sessionStorage.getItem(dismissalKey) === "true";
    } catch (error) {
        console.error("Could not read the upcoming hike dismissal state.", error);
    }

    if (isDismissed) {
        badges.forEach(badge => badge.remove());
        return;
    }

    const notifications = badges.map(badge => {
        const notification = document.createElement("aside");
        notification.className = "upcoming-hike-notification";
        notification.setAttribute("role", "region");
        notification.setAttribute("aria-label", "Upcoming hike notification");

        const dismissButton = document.createElement("button");
        dismissButton.className = "upcoming-hike-dismiss";
        dismissButton.type = "button";
        dismissButton.setAttribute("aria-label", "Dismiss upcoming hike notification");
        dismissButton.textContent = "×";
        dismissButton.addEventListener("click", () => {
            try {
                window.sessionStorage.setItem(dismissalKey, "true");
            } catch (error) {
                console.error("Could not save the upcoming hike dismissal state.", error);
            }

            notification.remove();
        });

        notification.append(badge, dismissButton);
        document.body.appendChild(notification);

        return { badge, notification };
    });

    if (typeof SITE_CONFIG === "undefined") {
        console.error("SITE_CONFIG not found.");
        notifications.forEach(({ badge }) => {
            badge.textContent = "Configuration Error";
        });
        return;
    }

    function updateBadges() {
        const distance = SITE_CONFIG.eventDate - Date.now();
        const remaining = Math.max(0, distance);
        const days = Math.floor(remaining / (1000 * 60 * 60 * 24));
        const hours = Math.floor((remaining % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((remaining % (1000 * 60 * 60)) / (1000 * 60));
        const isAlmostFull = SITE_CONFIG.eventStatus === "almost-full";
        const statusLabel = isAlmostFull ? "Almost Full" : "Open";
        const actionLabel = "Limited slots · View upcoming hike";
        const countdownLabel = `${days} days, ${hours} hours, ${minutes} minutes remaining`;

        notifications.forEach(({ badge, notification }) => {
            const formattedDays = String(days).padStart(2, "0");
            const formattedHours = String(hours).padStart(2, "0");
            const formattedMinutes = String(minutes).padStart(2, "0");

            notification.classList.toggle("almost-full", isAlmostFull);
            badge.classList.remove("open", "almost-full");
            badge.classList.add(SITE_CONFIG.eventStatus);
            badge.innerHTML = `
                <span class="upcoming-hike-topline">
                    <span class="upcoming-hike-title">${SITE_CONFIG.eventTitle}</span>
                    <span class="upcoming-hike-status">${statusLabel}</span>
                </span>
                <span class="upcoming-hike-date">${SITE_CONFIG.eventDateText}</span>
                <span class="upcoming-hike-countdown-label">Countdown to the hike</span>
                <span class="upcoming-hike-timer" role="timer" aria-label="${countdownLabel}" aria-live="off">
                    <span class="upcoming-hike-time"><strong>${formattedDays}</strong><small>Days</small></span>
                    <span class="upcoming-hike-time"><strong>${formattedHours}</strong><small>Hours</small></span>
                    <span class="upcoming-hike-time"><strong>${formattedMinutes}</strong><small>Minutes</small></span>
                </span>
                <span class="upcoming-hike-cta">${actionLabel}<span aria-hidden="true"> →</span></span>
            `;
        });
    }

    updateBadges();
    window.setInterval(updateBadges, 60000);
});
