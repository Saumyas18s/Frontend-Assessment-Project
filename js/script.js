document.addEventListener('DOMContentLoaded', function () {
    // Set your desired delay between slides here (in milliseconds)
    const AUTO_SCROLL_DELAY = 3000; // 3 seconds
    
    const carouselTrack = document.getElementById('carouselTrack');
    const dots = document.querySelectorAll('.carousel-dot');
    let cards = document.querySelectorAll('.carousel-card');
    
    if (!carouselTrack || cards.length === 0 || dots.length === 0) return;
    
    let currentIndex = 0;
    let isAutoScrolling = true;
    let autoScrollInterval;
    
    // Clone the first card and append to the end (for seamless loop)
    const firstClone = cards[0].cloneNode(true);
    carouselTrack.appendChild(firstClone);
    cards = document.querySelectorAll('.carousel-card'); // re-select including clone
    
    // Helper: Get card width + margin/gap
    function getCardWidth() {
        const cardStyle = window.getComputedStyle(cards[0]);
        const cardWidth = cards[0].offsetWidth;
        const gap = parseInt(cardStyle.marginRight) || 32; // fallback to 32px
        return cardWidth + gap;
    }
    
    // Update active dot - sync with visible card
    function updateActiveDot(index) {
        dots.forEach((dot, i) => {
            dot.classList.toggle('active', i === (index % dots.length));
        });
    }
    
    // Scroll to a specific card
    function scrollToCard(index, smooth = true) {
        const scrollLeft = index * getCardWidth();
        
        carouselTrack.scrollTo({
            left: scrollLeft,
            behavior: smooth ? 'smooth' : 'auto',
        });
        
        // If scrolling to the cloned card, loop back to original
        if (index === cards.length - 1) {
            setTimeout(() => {
                carouselTrack.scrollTo({
                    left: 0,
                    behavior: 'auto',
                });
                currentIndex = 0;
                updateActiveDot(0);
            }, 500); // Increased timeout for mobile
        } else {
            currentIndex = index;
            updateActiveDot(index);
        }
    }
    
    // Dot click navigation
    dots.forEach((dot, index) => {
        dot.addEventListener('click', () => {
            clearInterval(autoScrollInterval);
            isAutoScrolling = false;
            scrollToCard(index);
            // Restart auto-scroll after user interaction
            setTimeout(() => {
                startAutoScroll();
            }, 2000);
        });
    });
    
    // Auto-scroll function
    function autoScrollCarousel() {
        if (isAutoScrolling) {
            let nextIndex = currentIndex + 1;
            scrollToCard(nextIndex);
        }
    }
    
    // Start auto-scroll
    function startAutoScroll() {
        if (autoScrollInterval) {
            clearInterval(autoScrollInterval);
        }
        isAutoScrolling = true;
        autoScrollInterval = setInterval(autoScrollCarousel, AUTO_SCROLL_DELAY);
    }
    
    // Stop auto-scroll
    function stopAutoScroll() {
        clearInterval(autoScrollInterval);
        isAutoScrolling = false;
    }
    
    // Pause auto-scroll on hover (desktop)
    carouselTrack.addEventListener('mouseenter', () => {
        stopAutoScroll();
    });
    
    // Resume auto-scroll on mouse leave (desktop)
    carouselTrack.addEventListener('mouseleave', () => {
        startAutoScroll();
    });
    
    // Touch events for mobile
    let touchStartX = 0;
    let touchEndX = 0;
    let isScrolling = false;
    
    carouselTrack.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].screenX;
        stopAutoScroll();
        isScrolling = true;
    }, { passive: true });
    
    carouselTrack.addEventListener('touchend', (e) => {
        touchEndX = e.changedTouches[0].screenX;
        handleSwipe();
        isScrolling = false;
        // Restart auto-scroll after touch interaction
        setTimeout(() => {
            startAutoScroll();
        }, 2000);
    }, { passive: true });
    
    function handleSwipe() {
        const swipeThreshold = 50;
        const swipeDistance = touchStartX - touchEndX;
        
        if (Math.abs(swipeDistance) > swipeThreshold) {
            if (swipeDistance > 0) {
                // Swipe left - next card
                let nextIndex = currentIndex + 1;
                scrollToCard(nextIndex);
            } else {
                // Swipe right - previous card
                let prevIndex = currentIndex - 1;
                if (prevIndex < 0) {
                    prevIndex = dots.length - 1;
                }
                scrollToCard(prevIndex);
            }
        }
    }
    
    // Sync active dot on manual scroll (with debouncing)
    let scrollTimeout;
    carouselTrack.addEventListener('scroll', () => {
        if (isScrolling) return; // Don't update during touch scrolling
        
        clearTimeout(scrollTimeout);
        scrollTimeout = setTimeout(() => {
            const scrollLeft = carouselTrack.scrollLeft;
            const cardWidth = getCardWidth();
            const index = Math.round(scrollLeft / cardWidth) % dots.length;
            
            if (index !== currentIndex && index >= 0 && index < dots.length) {
                currentIndex = index;
                updateActiveDot(index);
            }
        }, 100);
    });
    
    // Recalculate scroll position on resize
    // Recalculate scroll position on resize (ENHANCED)
let resizeTimeout;
window.addEventListener('resize', () => {
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(() => {
        // Recalculate for mobile orientation changes
        if (window.innerWidth <= 768) {
            // Reset carousel position for mobile
            carouselTrack.scrollTo({
                left: 0,
                behavior: 'auto'
            });
            currentIndex = 0;
            updateActiveDot(0);
        } else {
            scrollToCard(currentIndex, false);
        }
    }, 250);
});

// Add mobile-specific touch improvements (ADD THIS NEW CODE)
// Prevent default touch behaviors that might interfere
carouselTrack.addEventListener('touchmove', (e) => {
    // Allow horizontal scrolling but prevent vertical scrolling issues
    if (Math.abs(e.touches[0].clientY - touchStartX) < Math.abs(e.touches[0].clientX - touchStartX)) {
        e.preventDefault();
    }
}, { passive: false });

// Improve mobile performance
if (window.innerWidth <= 768) {
    // Reduce auto-scroll frequency on mobile
    const AUTO_SCROLL_DELAY_MOBILE = 4000; // 4 seconds instead of 3
    
    // Override the auto-scroll delay for mobile
    function startAutoScrollMobile() {
        if (autoScrollInterval) {
            clearInterval(autoScrollInterval);
        }
        isAutoScrolling = true;
        autoScrollInterval = setInterval(autoScrollCarousel, AUTO_SCROLL_DELAY_MOBILE);
    }
    
    // Use mobile auto-scroll if on mobile device
    if ('ontouchstart' in window) {
        // Replace the original startAutoScroll calls with mobile version
        setTimeout(() => {
            startAutoScrollMobile();
        }, 100);
    }
}

    
    // Initialize
    updateActiveDot(0);
    startAutoScroll();
    
    // Smooth scrolling for navigation links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                const offsetTop = target.offsetTop - 100; // Account for fixed navbar
                window.scrollTo({
                    top: offsetTop,
                    behavior: 'smooth'
                });
            }
        });
    });
});