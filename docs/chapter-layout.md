# Shared chapter layout and scroll assist

The main chapters use the FOCO content width and a minimum height equal to the stable viewport (100svh) minus the actual sticky header. The existing FOCO stage proportions remain intact. Content may exceed the frame at narrow or short viewports, with zoom, or when FAQ answers are opened. Do not hide overflow or use a fixed section height.

The header measurement lives in chapter-layout.ts; the same root variable drives layout and scroll padding. Soft Scroll Assist uses passive wheel/touch listeners, a 140ms idle threshold and a bounded 48–120px capture radius. A short requestAnimationFrame smoothstep correction (about 280–440ms) works symmetrically in both directions. Native CSS snapping is disabled to avoid competing animations. No preventDefault, no synthetic wheel events, no whole-page smooth-scroll library. New input cancels the adjustment; a chapter just left is excluded to avoid trapping the visitor. Reduced-motion users and no-JS fallback have free scroll. Links retain native hashes and keyboard navigation. The footer is not a forced chapter.

Desktop layouts for the founder, manifesto and FAQ are sized without changing their editorial content. Mobile retains flow layouts for readability. Verify desktop widths, mobile and tablet, header resize, reduced motion, anchor alignment, near-boundary snap, footer reachability and enlarged text.

On Chromium the compositor can apply a wheel delta before dispatching the passive wheel event. The assist uses the last delivered scroll position to retain the origin of the gesture. Touch uses the position at touchstart and queues a correction after the gesture and any remaining native momentum.

The open mobile menu scrolls internally on short screens. With JavaScript disabled the mobile navigation is in the document flow, the header is static and fragment links have no sticky offset.

Initial chapter links can settle a few pixels away from the sticky header after fonts load. On a fresh navigation, a small correction runs once after fonts are ready. User input or leaving the page cancels this correction. History and reload navigations keep the browser's restored position.
