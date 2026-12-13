# Motion amplification — experimental branch

Based on the published RC.1 (93cb11e). No static composition, content, dependencies or scrolling controller changes. This is a motion-only candidate, not a production release.

- Desktop editorial displacement 12 → 38px, athlete 18 → 68px. Mobile 6 → 14px. Documentary and FAQ beats deliberately use less travel.
- Cinematic reveal 0.98 → 1.38s. Deeper masks, stagger, and internal photo reveal zoom. The closing word is triggered by its actual artwork rather than the enclosing signature.
- Continuous desktop photo depth ±3.25% with 1.08 scale (overscan), Hero title travel 48px, manifesto mark ±36px. The conceptual discipline graph follows scroll via scrub on wide fine-pointer screens; compact screens retain the timed draw.
- Observer trigger moved from 4% below viewport to 7% inside it. Native scrolling, focus completion, reduced-motion cleanup and direct fragment exceptions remain.
- No pinning, scroll hijacking, added dependencies, or new commercial content.

Validate in the browser with normal scrolling (slow and fast), revisit chapters, test compact mobile, check photo edges and heading/CTA overlap during intermediate frames, and compare with RC.1 under reduced motion. Run npm run quality, optional cross-browser suite and Lighthouse before merge. Review the design in motion; tests do not establish subjective cinematic quality.
