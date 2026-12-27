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
    // Only the built site (build.mjs sets the flag) registers it; the worker is
    // cache-first, which would pin stale files while editing the source.
    if ('serviceWorker' in navigator && window.TRIS_BUILD) {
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

    // Any multi-touch is a pinch attempt — cancel it at the start and through
    // the move so the page can never scale. Single-finger gameplay touches
    // (one touch point) pass through untouched, and double-tap zoom is already
    // handled by `touch-action: none`, so drag/tap-to-rotate keep working.
    function blockMultiTouch(e) {
        if (e.touches && e.touches.length > 1) e.preventDefault();
    }
    document.addEventListener('touchstart', blockMultiTouch, { passive: false });
    document.addEventListener('touchmove', blockMultiTouch, { passive: false });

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
