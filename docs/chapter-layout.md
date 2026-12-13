# Shared chapter layout and scroll assist

All six main chapters use the FOCO content width and a minimum height equal to the stable viewport (100svh) minus the actual sticky header. The existing FOCO stage proportions remain intact. Content may exceed the frame at narrow or short viewports, with zoom, or when FAQ answers are opened. Do not hide overflow or use a fixed section height.

The header measurement lives in chapter-layout.ts; the same root variable drives layout and scroll padding. CSS Scroll Snap uses native y proximity and normal snap stops. No wheel or touch interception; reduced-motion users and no-JS fallback have free scroll. The browser decides the capture range. Links retain native hashes and keyboard navigation. The footer is not a forced chapter.

Desktop layouts for the founder, manifesto and FAQ are sized without changing their editorial content. Mobile retains flow layouts for readability. Verify desktop widths, mobile and tablet, header resize, reduced motion, anchor alignment, near-boundary snap, footer reachability and enlarged text.
