# Establish which element owns a pointer event

Start with the effective **hit region** in CSS pixels. Establish the control, state, input modality, viewport, zoom and layout. Include other reachable actions nearby. A painted glyph, an element box and the area that dispatches an event can all differ. Test the active area after padding, masks, overlays and wrapping.

Two reported rectangles that overlap give insufficient evidence about event dispatch. Inspect stacking, clipping, label activation and pointer handling. Reconstruct disjoint regions or send the example for manual review. This laboratory models a single filled axis-aligned rounded rectangle per action. It declines overlapping regions. It cannot decide arbitrary polygons, transformed outlines, partially hidden controls, or the full page from a screenshot.

A blocked result is a prompt to review the geometry and any applicable exceptions. Review the W3C requirements for equivalent controls, inline targets, user-agent controls and essential placement separately. Even a clear result covers only the supplied cluster and state. Check other sizes and input modes. Never infer whole-page conformance from these fixtures.

References · W3C
https://www.w3.org/TR/WCAG22/#target-size-minimum
https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html
