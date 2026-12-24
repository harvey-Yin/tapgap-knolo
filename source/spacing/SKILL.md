# Spacing around a badge and a wide neighbor

When a target cannot hold the minimum square, place a **probe disc** of radius 12 CSS px at its bounding-box center. Check against the actual hit region of every other target. For each undersized neighbor, also check against that neighbor’s probe. A long thin button can reach much farther than its own disc. Center distance alone misses this case.

For a neighbor with corner radius r and rectangular core half-spans a,b, let u,v be the absolute differences in center coordinates. The squared distance to its core is max(u − a,0)² + max(v − b,0)². A value below (12 + r)² indicates an intrusion. For two probes, compare u² + v² with 24². Classify every undersized target in both directions.

For example, take a 24 × 24 square centered at (70,42) and a 6 × 6 badge centered at (87,59). The centers are √578 CSS px apart. The badge center is only √50 px from the corner (82,54). So its probe overlaps the button. The button still meets size. Identify the failing badge and give the corner witness to the reviewer.

Reference · W3C, Understanding SC 2.5.8, spacing examples
https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html
