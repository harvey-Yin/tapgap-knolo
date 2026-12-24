# Shape test for a rounded button

The **solid square** test asks whether an axis-aligned square of side 24 CSS px fits inside the effective hit region. A bounding box cannot settle this. A disc of diameter 24 has the right outer dimensions, yet its largest inscribed square has side 24 / √2. A disc needs diameter at least 24√2 to pass the size test on its own.

For an axis-aligned rectangle with one circular corner radius r, remove r from each half-span to get the half-spans a and b of its rectangular core. Test max(12 − a, 0)² + max(12 − b, 0)² ≤ r². This checks one corner of the centered square. All four corners give the same result by symmetry. Convexity contains the rest. If any displaced square fits, reflect it about the center. The midway square fits by convexity. Centering therefore loses no solution.

In “Same boxes” the left control turns from a square to a disc. It now needs the spacing test, and the badge gains room at the missing corner. That is a reason to measure hit geometry carefully. Enlarging and spreading out controls is generally friendlier than cutting away usable area.

Reference · W3C, Understanding SC 2.5.8, figures 1–3
https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html
