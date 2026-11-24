/* ======================================================
   MOBILE.JS
   Shared mobile functionality for all pages
====================================================== */

document.addEventListener("DOMContentLoaded", () => {

    const isBlogPage = window.location.pathname.includes("/blogs/");
    const siteHeader = document.querySelector("body > header");

    if (siteHeader && !siteHeader.querySelector(".mobile-icon-nav")) {
        const navItems = [
            { label: "Home", icon: "fa-home", href: "/" },
            {
                label: "Explore",
                icon: "fa-compass",
                links: [
                    { label: "Gallery", href: "/gallery.html" },
                    { label: "Hiking Blog", href: "/blogs/blog.html" },
                    { label: "About Us", href: "/about.html" }
                ]
            },
            {
                label: "Hikes",
                icon: "fa-hiking",
                links: [
                    { label: "Upcoming Hikes", href: "/upcoming-hiking-events.html" },
                    { label: "Private Hikes", href: "/private-group-hikes.html" }
                ]
            },
            {
                label: "Community",
                icon: "fa-users",
                links: [
                    { label: "Community", href: "/community.html" },
                    { label: "Partnerships", href: "/Partnership.html" }
                ]
            },
            {
                label: "More",
                icon: "fa-ellipsis-h",
                links: [
                    { label: "Contact", href: "/contact.html" },
                    { label: "Safety", href: "/safety.html" },
                    { label: "Guide Application", href: "/guide-application.html" },
                    { label: "Privacy Policy", href: "/privacy.html" },
                    { label: "Terms of Use", href: "/terms.html" }
                ]
            }
        ];
        const mobileNav = document.createElement("nav");
        mobileNav.className = "mobile-icon-nav";
        mobileNav.setAttribute("aria-label", "Mobile navigation");

        const normalizedPath = window.location.pathname.replace(/\/+$/, "") || "/";
        const closeMobileMenus = () => {
            mobileNav.querySelectorAll(".mobile-icon-toggle").forEach(toggle => {
                toggle.setAttribute("aria-expanded", "false");
                const panel = document.getElementById(toggle.getAttribute("aria-controls"));
                if (panel) panel.hidden = true;
                toggle.closest(".mobile-icon-group").classList.remove("open");
            });
        };

        navItems.forEach((item, index) => {
            if (item.href) {
                const link = document.createElement("a");
                link.className = "mobile-icon-link";
                link.href = item.href;
                link.innerHTML = `<i class="fas ${item.icon}" aria-hidden="true"></i><span>${item.label}</span>`;
                if (normalizedPath === item.href || (item.href === "/" && normalizedPath === "/index.html")) {
                    link.setAttribute("aria-current", "page");
                }
                mobileNav.appendChild(link);
                return;
            }

            const group = document.createElement("div");
            group.className = "mobile-icon-group";

            const toggle = document.createElement("button");
            toggle.type = "button";
            toggle.className = "mobile-icon-toggle";
            toggle.setAttribute("aria-expanded", "false");
            toggle.setAttribute("aria-controls", `mobile-menu-${index}`);
            toggle.innerHTML = `<i class="fas ${item.icon}" aria-hidden="true"></i><span>${item.label}</span><i class="fas fa-chevron-down mobile-icon-chevron" aria-hidden="true"></i>`;

            const panel = document.createElement("div");
            panel.className = "mobile-icon-dropdown";
            panel.id = `mobile-menu-${index}`;
            panel.hidden = true;
            item.links.forEach(linkItem => {
                const link = document.createElement("a");
                link.href = linkItem.href;
                link.textContent = linkItem.label;
                if (normalizedPath === linkItem.href) {
                    link.setAttribute("aria-current", "page");
                }
                panel.appendChild(link);
            });

            toggle.addEventListener("click", () => {
                const shouldOpen = toggle.getAttribute("aria-expanded") !== "true";
                closeMobileMenus();
                if (shouldOpen) {
                    toggle.setAttribute("aria-expanded", "true");
                    panel.hidden = false;
                    group.classList.add("open");
                }
            });

            panel.querySelectorAll("a").forEach(link => {
                link.addEventListener("click", closeMobileMenus);
            });

            group.append(toggle, panel);
            mobileNav.appendChild(group);
        });

        const navInsertionPoint =
            siteHeader.querySelector(".nav-toggle") ||
            siteHeader.querySelector("#primary-nav");
        if (navInsertionPoint) {
            siteHeader.insertBefore(mobileNav, navInsertionPoint);
        } else {
            siteHeader.appendChild(mobileNav);
        }

        document.addEventListener("click", event => {
            if (!mobileNav.contains(event.target)) closeMobileMenus();
        });

        document.addEventListener("keydown", event => {
            if (event.key === "Escape") {
                const openToggle = mobileNav.querySelector('.mobile-icon-toggle[aria-expanded="true"]');
                if (openToggle) {
                    closeMobileMenus();
                    openToggle.focus();
                }
            }
        });

        window.addEventListener("resize", () => {
            if (window.innerWidth > 768) closeMobileMenus();
        }, { passive: true });
    }

    const syncMobileHeaderOffset = () => {
        if (!isBlogPage || !siteHeader || window.innerWidth > 768) return;

        document.documentElement.style.setProperty(
            "--mobile-header-height",
            `${siteHeader.offsetHeight}px`
        );
    };

    if (isBlogPage && siteHeader) {
        document.body.classList.add("blog-mobile-layout");
        syncMobileHeaderOffset();
        window.addEventListener("resize", syncMobileHeaderOffset, { passive: true });

        if ("ResizeObserver" in window) {
            new ResizeObserver(syncMobileHeaderOffset).observe(siteHeader);
        }
    }

    /* ==========================================
       MOBILE NAVIGATION
    ========================================== */

    const navToggle = document.querySelector(".nav-toggle");
    const primaryNav = document.getElementById("primary-nav");

    if (navToggle && primaryNav) {

        const closeNavigation = () => {
            navToggle.setAttribute("aria-expanded", "false");
            primaryNav.classList.remove("open");
            document.body.classList.remove("menu-open");
            syncMobileHeaderOffset();
        };

        navToggle.addEventListener("click", () => {

            const isOpen =
                navToggle.getAttribute("aria-expanded") === "true";

            navToggle.setAttribute(
                "aria-expanded",
                String(!isOpen)
            );

            primaryNav.classList.toggle("open");

            document.body.classList.toggle("menu-open");
            syncMobileHeaderOffset();

        });

        window.addEventListener("scroll", closeNavigation, { passive: true });
        document.addEventListener("keydown", event => {
            if (event.key === "Escape") {
                closeNavigation();
            }
        });

        primaryNav.querySelectorAll("a").forEach(link => {
            link.addEventListener("click", closeNavigation);
        });

    }

    /* ==========================================
       MOBILE STICKY BOOKING BAR
    ========================================== */

    const stickyBar = document.querySelector(".mobile-sticky-bar");

    if (!stickyBar) return;

    // Highlight current page button
    const currentPage = window.location.pathname;

    document.querySelectorAll(".sticky-btn").forEach(button => {

        const href = button.getAttribute("href");

        if (href && currentPage.endsWith(href)) {
            button.classList.add("active");
        }

    });

    let lastScroll = 0;

    window.addEventListener("scroll", () => {

        const currentScroll = window.scrollY;

        // Show bar after scrolling down a little
        if (currentScroll > 150) {
            stickyBar.classList.add("show");
        } else {
            stickyBar.classList.remove("show");
        }

        // Hide while scrolling down
        if (currentScroll > lastScroll && currentScroll > 250) {
            stickyBar.classList.add("hidden");
        } else {
            stickyBar.classList.remove("hidden");
        }

        lastScroll = currentScroll;

    });

});

/* ==========================================
   BLOG MOBILE HEADER OFFSET
========================================== */

const isBlogPage = window.location.pathname.includes("/blogs/");
const siteHeader = document.querySelector("body > header");

const syncMobileHeaderOffset = () => {
    if (!isBlogPage || !siteHeader) return;

    if (window.innerWidth <= 768) {
        requestAnimationFrame(() => {
            const height = siteHeader.getBoundingClientRect().height;

            document.documentElement.style.setProperty(
                "--mobile-header-height",
                `${height}px`
            );
        });
    } else {
        document.documentElement.style.removeProperty(
            "--mobile-header-height"
        );
    }
};

if (isBlogPage && siteHeader) {

    document.body.classList.add("blog-mobile-layout");

    syncMobileHeaderOffset();

    window.addEventListener(
        "resize",
        syncMobileHeaderOffset,
        { passive: true }
    );

    if ("ResizeObserver" in window) {
        const headerObserver = new ResizeObserver(
            syncMobileHeaderOffset
        );

        headerObserver.observe(siteHeader);
    }
}