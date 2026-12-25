# Frontend design rules

Primordia runs on the Living Field Archive system: 19th-century copperplate
natural history engraving set against modern risograph printmaking and 1px
Swiss editorial grids. The brand guidelines hold the full specification, and
`styles/brand-archive.css` holds the tokens.

## Visual language

- Use the archival paper grounds. Primary canvas is Archival Cream `#F4ECDC`,
  the alternate is Weathered Mint `#E7EEE5`, each with a 4 to 6 percent grain.
  Never use pure white `#FFFFFF` or pure black `#000000` as a page background.
- Use at most three spot inks in one view. The inks are Indigo-Navy `#1A243D`
  for all text and hairlines, plus Fluorescent Pink `#FF2E93`, Cyan-Teal
  `#00A896`, Mustard Gold `#D49B2A` and Vermilion Red `#E5483A`. Overlapping
  shapes take `mix-blend-mode: multiply`.
- Keep the four type voices apart. Antonio, bold and uppercase at line-height
  0.88, carries display headlines. Inter carries reading text. IBM Plex Mono,
  uppercase at 0.06em tracking, carries navigation, buttons, labels and
  metadata. EB Garamond italic carries Latin species names and nothing else.
- Keep the archival grid. Borders are 1px solid Indigo-Navy, corner radius is
  0, and registration crosshairs mark section corners.
- Archival labelling is part of the system. Plate and figure numbers, specimen
  records and cycle numbers are correct here, and they must carry real
  meaning. A number that only decorates a section is still wrong.
- Preserve the existing biological artwork. Treat it as printed ink rather
  than as a soft gradient.
- Impeccable leads visual direction; UI/UX Pro Max supports usability,
  accessibility, and responsive review. Do not independently redesign the same
  interface with both.

## Reading and accessibility

These rules outrank everything above.

- User-facing readable text must never be smaller than 14px. This is a floor,
  not a body-text target: use 20–22px for handbook reading text and review its
  rendered size on mobile and desktop.
- Reading text stays in Inter and in sentence case. Never set a question, a
  paragraph or a list item in uppercase mono, whatever the display voice does.
- For reading pages, use a clear linear flow, useful headings, and comfortable
  line lengths. Consolidate repeated information instead of scattering it
  across card grids.
- Carry the accent inks on shapes, labels and borders. Body text stays
  Indigo-Navy, because the accent inks do not hold contrast on paper.
- Accessibility, semantic correctness, usability, and functional correctness
  override aesthetic preferences.

## History

The earlier rules named white surfaces, Karla body copy and Jost section
headings, and they ruled out decorative letter codes. The brand guidelines
replace all three. The owner approved that replacement when the home page
moved to this system.
