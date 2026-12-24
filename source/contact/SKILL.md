# Exact contact and fractional gutters

Keep **tangent contact** distinct from interior overlap. Two square controls, each 20 CSS px wide and high, separated horizontally by 4 CSS px have a center distance of exactly 24. Their spacing discs meet at just one point. This guide treats that boundary as clear, following row two of W3C figure 5. A shorter distance of 23.999999 gives an intrusion. A screen that rounds both distances to 24.00 hides the difference.

Compare squared values on the original CSS coordinate grid before preparing the human-readable display. The companion checker accepts values to six decimal places and stores doubled millionths as integers to preserve half-spans. The sign of its exact delta controls the verdict. An approximate margin is for explanation only. If a CSS transform, raster measurement or rounding leaves the actual geometry uncertain, obtain better measurements and keep a buffer. Do not chase a zero-margin layout.

Reference · W3C, Understanding SC 2.5.8, figure 5
https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html
