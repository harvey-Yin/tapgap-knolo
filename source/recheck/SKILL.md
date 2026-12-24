# Repair a row without crowding the next control

After moving any control, **recheck neighbors** in the complete cluster. Moving a badge right can free it from the first control while pushing it into a third. Prefer increasing effective hit area and leaving room on all sides. Reflow, text size or localization can change which neighbors matter.

In the three-control fixture, equal 20 CSS px buttons have centers separated by 23 and 24 CSS px. Moving the middle button right by one makes those distances 24 and 23. The row still has a conflict. A vertical shift of six gives 23² + 6² = 565, still below 576. Seven gives 578. The right pair also clears, with 24² + 7² = 625. Recheck the real hit areas, too.

The move finder tries whole CSS pixels in four axial directions in increasing distance and respects the viewport and every neighbor. Its first successful move uses the fewest steps in this finite search space. Failure to find a move leaves diagonal shifts, resizing and layout changes open. Re-run on the real layout before shipping.

Reference · W3C, Understanding SC 2.5.8, figures 5–7
https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html
