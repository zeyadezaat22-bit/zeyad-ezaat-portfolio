document.addEventListener("DOMContentLoaded", function () {

    /* =========================
       MOBILE NAVIGATION
    ========================= */

    const menuToggle = document.getElementById("menuToggle");
    const navigation = document.getElementById("navigation");

    if (menuToggle && navigation) {
        menuToggle.addEventListener("click", function () {
            const isOpen = navigation.classList.toggle("active");
            menuToggle.setAttribute("aria-expanded", String(isOpen));
        });

        navigation.querySelectorAll("a").forEach(function (link) {
            link.addEventListener("click", function () {
                navigation.classList.remove("active");
                menuToggle.setAttribute("aria-expanded", "false");
            });
        });

        document.addEventListener("click", function (event) {
            const clickedInsideMenu =
                navigation.contains(event.target) ||
                menuToggle.contains(event.target);

            if (!clickedInsideMenu) {
                navigation.classList.remove("active");
                menuToggle.setAttribute("aria-expanded", "false");
            }
        });
    }


    /* =========================
       VIDEO SLIDERS
    ========================= */

    const sliders = document.querySelectorAll(".video-slider");

    sliders.forEach(function (slider) {
        const video = slider.querySelector(".work-video");
        const source = video ? video.querySelector("source") : null;
        const previousButton = slider.querySelector(".previous");
        const nextButton = slider.querySelector(".next");
        const counter = slider.querySelector(".slide-counter");

        let videos = [];

        try {
            videos = JSON.parse(slider.dataset.videos);
        } catch (error) {
            console.error("Could not read video list:", error);
            return;
        }

        if (
            !video || !source || !previousButton || !nextButton || !counter ||
            !Array.isArray(videos) || videos.length === 0
        ) {
            console.error("Video slider setup is incomplete.");
            return;
        }

        let currentIndex = 0;

        function showVideo(index) {
            if (index < 0 || index >= videos.length) return;

            currentIndex = index;
            video.pause();
            source.src = videos[currentIndex];
            video.load();

            counter.textContent = (currentIndex + 1) + " / " + videos.length;
            previousButton.disabled = currentIndex === 0;
            nextButton.disabled = currentIndex === videos.length - 1;

            video.setAttribute(
                "aria-label",
                "Video " + (currentIndex + 1) + " of " + videos.length
            );
        }

        previousButton.addEventListener("click", function () {
            if (currentIndex > 0) showVideo(currentIndex - 1);
        });

        nextButton.addEventListener("click", function () {
            if (currentIndex < videos.length - 1) showVideo(currentIndex + 1);
        });

        showVideo(0);
    });


    /* =========================
       PAUSE VIDEOS WHEN OFFSCREEN
    ========================= */

    if ("IntersectionObserver" in window) {
        const videoObserver = new IntersectionObserver(
            function (entries) {
                entries.forEach(function (entry) {
                    if (!entry.isIntersecting) {
                        const video = entry.target.querySelector("video");
                        if (video) video.pause();
                    }
                });
            },
            { threshold: 0.15 }
        );

        sliders.forEach(function (slider) {
            videoObserver.observe(slider);
        });
    }


    /* =========================
       CURRENT YEAR
    ========================= */

    const currentYear = document.getElementById("currentYear");
    if (currentYear) {
        currentYear.textContent = new Date().getFullYear();
    }


    /* =========================
       GLASS CURSOR FOLLOWER
    ========================= */

    const finePointer = window.matchMedia &&
        window.matchMedia("(hover: hover) and (pointer: fine)").matches;

    if (finePointer && window.innerWidth > 700) {
        const cursor = document.createElement("div");
        cursor.className = "cursor-glass";
        cursor.setAttribute("aria-hidden", "true");
        document.body.appendChild(cursor);

        let cursorX = 0;
        let cursorY = 0;
        let targetX = 0;
        let targetY = 0;
        let frameRequested = false;

        function renderCursor() {
            cursorX += (targetX - cursorX) * 0.22;
            cursorY += (targetY - cursorY) * 0.22;
            cursor.style.left = cursorX + "px";
            cursor.style.top = cursorY + "px";

            if (
                Math.abs(targetX - cursorX) > 0.1 ||
                Math.abs(targetY - cursorY) > 0.1
            ) {
                requestAnimationFrame(renderCursor);
            } else {
                frameRequested = false;
            }
        }

        document.addEventListener("pointermove", function (event) {
            targetX = event.clientX;
            targetY = event.clientY;
            cursor.classList.add("is-visible");

            if (!frameRequested) {
                frameRequested = true;
                requestAnimationFrame(renderCursor);
            }
        });

        document.addEventListener("pointerleave", function () {
            cursor.classList.remove("is-visible", "is-hovering");
        });

        const interactiveSelector =
            "a, button, [role='button'], input, select, textarea, video, .service-card, .coming-soon-icon";

        document.querySelectorAll(interactiveSelector).forEach(function (item) {
            item.addEventListener("pointerenter", function () {
                cursor.classList.add("is-hovering");
            });
            item.addEventListener("pointerleave", function () {
                cursor.classList.remove("is-hovering");
            });
        });
    }


    /* =========================
       VIDEO EDITOR WATER TEXT
    ========================= */

    const heroAccent = document.querySelector(".hero h1 span");
    if (heroAccent) {
        heroAccent.setAttribute("data-text", heroAccent.textContent.trim());
    }

    /* =========================
       SIDEWAYS TEXT REVEAL
       Text enters from alternating sides and exits when
       it leaves the viewport, so the effect repeats on scroll.
    ========================= */

    const textRevealSelector = [
        ".site-header .logo",
        ".navigation a",
        ".hero-content > *",
        ".hero-bottom span",
        ".intro-content > *",
        ".section-heading > *",
        ".service-card > *",
        ".cv-content > *",
        ".category-header h3",
        ".category-heading h3",
        ".category-tag",
        ".slider-controls > *",
        ".contact-content > *",
        ".contact-links a",
        ".site-footer > *"
    ].join(",");

    const textRevealItems = Array.from(document.querySelectorAll(textRevealSelector));
    textRevealItems.forEach(function (item, index) {
        item.classList.add("side-reveal");
        item.classList.add(index % 2 === 0 ? "side-reveal-left" : "side-reveal-right");
    });

    if ("IntersectionObserver" in window) {
        const textRevealObserver = new IntersectionObserver(
            function (entries) {
                entries.forEach(function (entry) {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("is-in-view");
                    } else {
                        entry.target.classList.remove("is-in-view");
                    }
                });
            },
            {
                threshold: 0.12,
                rootMargin: "0px 0px -35px 0px"
            }
        );

        textRevealItems.forEach(function (item) {
            textRevealObserver.observe(item);
        });
    } else {
        textRevealItems.forEach(function (item) {
            item.classList.add("is-in-view");
        });
    }

});
