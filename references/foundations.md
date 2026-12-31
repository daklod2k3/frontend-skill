# Visual foundations

The numbers below are starting examples from the supplied Design Motion synthesis. Use existing project tokens when available. Recommendations become project constraints only after adoption.

## Spacing and alignment

Use a small family of spacing roles. For a new system try 4, 8, 12, 16, 24, 32, 48 and 64 CSS px. Choose a subset per composition. A field and helper text might be 4–8 apart, controls 16 apart, and groups 24–32 apart. Distinct group gaps communicate structure better than equal gaps everywhere. If everything feels cramped, reconsider low-value content before shrinking every gap.

Let the parent establish the repeated gap. Match section and content edges deliberately. Compare text baselines and actual ink, including glyphs with accents. Watch for near misses such as two nominally identical rows inset by different amounts. A grid is a diagnostic, not a reason to round every optical adjustment. Inspect both edges of the layout when scrollbars, sticky bars and safe areas are present.

## Typography

Start with semantic roles and content density. For a new web product, a 16px reading size can anchor either a 1.25 progression (16, 20, 25, 31, 39) or a gentler 1.2 progression (16, 19, 23, 28, 33). Pick one if helpful. Avoid combining progressions accidentally. Many screens need only a heading, body, label and secondary tier. Try regular and semibold before introducing more weights. Use color hierarchy only where contrast allows it.

Start body leading around 1.5, tighter for short headings. For prose try a readable line measure around 60–65 characters. Test actual font files at production weights, long names, numbers, currency signs, punctuation and supported scripts. For Vietnamese check names such as Nguyễn Thị Hồng Nhung and Trần Đỗ Phương Thảo at the top and bottom of clipped controls. Check both mixed and uppercase glyphs. Use tabular figures where digits align or tick. Verify licensing and fallbacks before adding a font.

## Color, depth and shape

- Use semantic roles for surfaces, emphasis, selected, success, danger and focus. Reserve strong color for a hierarchy or state. Multiple urgent issues may all need visible severity. Pair color with text, icons or shape.
- Test each foreground against its actual composited fill in every relevant theme. White on #2DD4BF is about 1.86:1, while #09090B on that teal is about 10.69:1. Treat these as examples. On imagery test the least favorable region and actual crop.
- Develop dark surfaces through relative lightness and restrained edges. Recheck illustration, icon, focus, selected and disabled treatments. Avoid mechanical inversion. Keep established gradients where they communicate identity.
- For genuinely concentric rounded edges, start with inner radius equal to outer radius minus inset, including any border. A 24px outer curve with 8px padding and 2px border suggests 14px inside. Account for any actual offset. Avoid imposing this formula on a separate foreground control.
- Distinguish floating surfaces from content. Use one light direction, restrained contact and ambient shadows, or subtle surface separation in dark themes. Avoid stacked shadows or a double border for one edge.
- Keep an icon family, stroke and optical weight consistent. Measure the touch area independently from the glyph. Reserve placeholders for missing images and failed avatars. Use meaningful alt text for informative media and hide decorative imagery from assistive technology.

## Motion

For a new system, roughly 120ms for press feedback, 200ms for a menu and 280ms for a traveling panel are plausible examples. Match the product's existing motion vocabulary. Prefer transform and opacity for visual travel when possible. Preserve layout stability and avoid blocking the next action. Test interrupted transitions, rapid reopening and reduced motion. Remove nonessential travel and autoplay for users requesting reduced motion. Retain visible state changes.
