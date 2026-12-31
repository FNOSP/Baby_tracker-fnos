// Restrained, interruptible interaction feedback shared by every page.
(function () {
    'use strict';

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const pressSelector = [
        'button',
        '[role="button"]',
        'summary',
        '.nav-item',
        '.fab-item',
        '.quick-btn',
        '.theme-toggle'
    ].join(',');
    let pressedElement = null;
    let pressedPointer = null;
    let pageEnterSerial = 0;
    let activePageEnter = null;
    const desktopNavModule = document.querySelector('#desktop-nav .desktop-nav-primary');
    const desktopNavIndicator = document.getElementById('desktop-nav-indicator');
    const navLead = desktopNavModule && desktopNavIndicator
        ? { x: 7, target: 7, velocity: 0, stiffness: 520, damping: 34 }
        : null;
    const navTail = desktopNavModule && desktopNavIndicator
        ? { x: 51, target: 51, velocity: 0, stiffness: 240, damping: 24 }
        : null;
    let navFrame = 0;
    let navLast = 0;

    function syncReducedMotionClass() {
        document.documentElement.classList.toggle('motion-reduced', reducedMotion.matches);
    }

    function stepSpring(spring, delta) {
        if (reducedMotion.matches) {
            spring.x = spring.target;
            spring.velocity = 0;
            return;
        }
        for (let index = 0; index < 2; index += 1) {
            spring.velocity += ((spring.target - spring.x) * spring.stiffness - spring.velocity * spring.damping) * delta / 2;
            spring.x += spring.velocity * delta / 2;
        }
        if (Math.abs(spring.velocity) < 0.001 && Math.abs(spring.target - spring.x) < 0.001) {
            spring.x = spring.target;
            spring.velocity = 0;
        }
    }

    function navSpringsStill() {
        if (!navLead || !navTail) return true;
        return Math.abs(navLead.velocity) < 0.001
            && Math.abs(navLead.target - navLead.x) < 0.001
            && Math.abs(navTail.velocity) < 0.001
            && Math.abs(navTail.target - navTail.x) < 0.001;
    }

    function applyDesktopNavIndicator() {
        if (!desktopNavIndicator || !navLead || !navTail) return;
        const top = navLead.x;
        const height = Math.max(20, navTail.x - top);
        desktopNavIndicator.style.transform = `translate3d(0, ${top.toFixed(2)}px, 0)`;
        desktopNavIndicator.style.height = `${height.toFixed(2)}px`;
    }

    function stepDesktopNav(time) {
        navFrame = 0;
        if (!navLead || !navTail) return;
        if (!navLast) navLast = time;
        const raw = Math.max(0, (time - navLast) / 1000);
        navLast = time;
        const delta = Math.min(0.032, raw || 0.016);
        const movingDown = navLead.target > navLead.x;
        navLead.stiffness = movingDown ? 240 : 520;
        navLead.damping = movingDown ? 24 : 34;
        navTail.stiffness = movingDown ? 520 : 240;
        navTail.damping = movingDown ? 34 : 24;
        stepSpring(navLead, delta);
        stepSpring(navTail, delta);
        applyDesktopNavIndicator();
        if (!navSpringsStill()) {
            navFrame = requestAnimationFrame(stepDesktopNav);
        } else {
            navLast = 0;
        }
    }

    function moveDesktopNavIndicator(animate = false) {
        if (!desktopNavModule || !desktopNavIndicator || !navLead || !navTail) return;
        const active = desktopNavModule.querySelector('.nav-item.active');
        if (!active || !active.offsetParent) {
            desktopNavIndicator.style.opacity = '0';
            return;
        }
        desktopNavIndicator.style.opacity = '1';
        const top = active.offsetTop;
        const bottom = top + active.offsetHeight;
        if (!animate || reducedMotion.matches) {
            if (navFrame) {
                cancelAnimationFrame(navFrame);
                navFrame = 0;
                navLast = 0;
            }
            navLead.x = navLead.target = top;
            navLead.velocity = 0;
            navTail.x = navTail.target = bottom;
            navTail.velocity = 0;
            applyDesktopNavIndicator();
            return;
        }
        navLead.target = top;
        navTail.target = bottom;
        if (!navFrame) {
            navLast = 0;
            navFrame = requestAnimationFrame(stepDesktopNav);
        }
    }

    function clearPressed() {
        if (pressedElement) pressedElement.classList.remove('is-pressing');
        pressedElement = null;
        pressedPointer = null;
    }

    function setPressed(event) {
        if (reducedMotion.matches || event.button > 0) return;
        const element = event.target.closest(pressSelector);
        if (!element || element.matches(':disabled, [aria-disabled="true"]')) return;
        clearPressed();
        pressedElement = element;
        pressedPointer = event.pointerId;
        element.classList.add('is-pressing');
    }

    function releasePressed(event) {
        if (pressedPointer !== null && event.pointerId !== pressedPointer) return;
        clearPressed();
    }

    function animate(element, keyframes, options) {
        if (!element || typeof element.animate !== 'function') return null;
        return element.animate(keyframes, options);
    }

    function settle(animation) {
        if (!animation) return Promise.resolve();
        return animation.finished.catch(() => {});
    }

    function clearPageEnter(element) {
        if (!element) return;
        element.classList.remove('spa-page-entering');
        element.style.removeProperty('--spa-page-enter-x');
    }

    function pageEnter(element, direction) {
        if (!element) return Promise.resolve();
        if (reducedMotion.matches) {
            return Promise.resolve();
        }
        const serial = ++pageEnterSerial;
        const enterX = direction === 'backward' ? -6 : 6;

        element.style.setProperty('--spa-page-enter-x', `${enterX}px`);
        element.classList.remove('spa-page-entering');
        // Force Safari to start a fresh CSS animation after replacing the page.
        void element.offsetWidth;
        element.classList.add('spa-page-entering');
        activePageEnter = { element, serial };

        return new Promise(resolve => {
            let finished = false;
            const finish = () => {
                if (finished) return;
                finished = true;
                element.removeEventListener('animationend', onAnimationEnd);
                element.removeEventListener('animationcancel', onAnimationEnd);
                clearTimeout(timer);
                if (pageEnterSerial === serial) {
                    clearPageEnter(element);
                    if (activePageEnter?.serial === serial) activePageEnter = null;
                }
                resolve();
            };
            const onAnimationEnd = event => {
                if (event.target === element && event.animationName === 'spa-page-enter') {
                    finish();
                }
            };
            const timer = setTimeout(finish, 320);
            element.addEventListener('animationend', onAnimationEnd);
            element.addEventListener('animationcancel', onAnimationEnd);
        });
    }

    function cancelPageEnter() {
        pageEnterSerial += 1;
        if (activePageEnter) {
            clearPageEnter(activePageEnter.element);
            activePageEnter = null;
        }
    }

    function pageLeave(element, direction) {
        if (!element) return Promise.resolve();
        if (reducedMotion.matches) {
            return Promise.resolve();
        }
        const exitX = direction === 'backward' ? 4 : -4;
        return settle(animate(element, [
            { opacity: 1, transform: 'translate3d(0, 0, 0)' },
            { opacity: 0.86, transform: `translate3d(${exitX}px, 0, 0)` }
        ], {
            duration: 90,
            easing: 'cubic-bezier(0.4, 0, 1, 1)'
        }));
    }

    function animateDetails(event) {
        const details = event.target;
        if (!(details instanceof HTMLDetailsElement) || !details.matches('.admin-details') || !details.open) return;
        const panel = details.querySelector('.admin-details-panel-inner');
        if (!panel) return;
        if (reducedMotion.matches) {
            animate(panel, [
                { opacity: 0 },
                { opacity: 1 }
            ], {
                duration: 120,
                easing: 'ease-out'
            });
            return;
        }
        animate(panel, [
            { opacity: 0.35, transform: 'translate3d(0, -5px, 0)' },
            { opacity: 1, transform: 'translate3d(0, 0, 0)' }
        ], {
            duration: 260,
            easing: 'cubic-bezier(0.22, 1, 0.36, 1)'
        });
    }

    document.addEventListener('pointerdown', setPressed, { passive: true });
    document.addEventListener('pointerup', releasePressed, { passive: true });
    document.addEventListener('pointercancel', releasePressed, { passive: true });
    window.addEventListener('blur', clearPressed);
    document.addEventListener('toggle', animateDetails, true);
    document.documentElement.classList.add('motion-ready');
    syncReducedMotionClass();
    if (typeof reducedMotion.addEventListener === 'function') {
        reducedMotion.addEventListener('change', syncReducedMotionClass);
    } else if (typeof reducedMotion.addListener === 'function') {
        reducedMotion.addListener(syncReducedMotionClass);
    }
    moveDesktopNavIndicator(false);
    window.addEventListener('resize', () => moveDesktopNavIndicator(false), { passive: true });

    window.MotionFX = {
        pageEnter,
        pageLeave,
        cancelPageEnter,
        moveDesktopNavIndicator,
        reducedMotion
    };
})();
