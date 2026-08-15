// pwa.js - Service-worker registration and zoom-lock.
//
// iOS Safari ignores `user-scalable=no`, so a browser tab can still be pinched
// or double-tapped into a zoomed state that shoves the layout off-screen. The
// reliable cure is running as an installed PWA (standalone mode disables page
// zoom); the handlers below additionally suppress the in-browser gestures so
// the tabbed experience holds together too.

(function () {
    'use strict';

    // --- Service worker (offline + installability) ---------------------------
    if ('serviceWorker' in navigator) {
        window.addEventListener('load', function () {
            navigator.serviceWorker.register('sw.js').catch(function () {
                /* offline support is a progressive enhancement; ignore failures */
            });
        });
    }

    // --- Zoom lock -----------------------------------------------------------
    // iOS pinch-zoom fires gesture* events regardless of the viewport tag.
    ['gesturestart', 'gesturechange', 'gestureend'].forEach(function (type) {
        document.addEventListener(type, function (e) { e.preventDefault(); }, { passive: false });
    });

    // Any multi-touch move is a pinch attempt — cancel it. (Double-tap zoom is
    // already handled by `touch-action: none` on <body>, so tap-to-rotate stays
    // untouched.)
    document.addEventListener('touchmove', function (e) {
        if (e.touches && e.touches.length > 1) e.preventDefault();
    }, { passive: false });

    // Desktop: block ctrl/cmd + wheel and keyboard zoom so the fitted layout
    // is never scaled out of its frame.
    window.addEventListener('wheel', function (e) {
        if (e.ctrlKey) e.preventDefault();
    }, { passive: false });

    window.addEventListener('keydown', function (e) {
        if ((e.ctrlKey || e.metaKey) && ['+', '-', '=', '0'].indexOf(e.key) !== -1) {
            e.preventDefault();
        }
    });
})();
