# Publications bookshelf QA

final result: passed

## Visual target and evidence

- Target: /Users/yiwenwu/.codex/generated_images/01a082e0-e5fc-78b2-ab66-79ec139d918d/exec-9b5a4e3a-f12f-479e-ace5-db0db833e21a.png.
- Implementation: http://127.0.0.1:5173/, Publications at the beginning of its shelf.
- Full-view comparison: target and publications-desktop.png opened together in one comparison tool input. Both images are 1672 by 941 pixels at a matching CSS viewport, with no density normalization needed.
- Screenshot directory: /Users/yiwenwu/.codex/visualizations/2026/09/08/01a082e0-e5fc-78b2-ab66-79ec139d918d/.
- Additional evidence: publications-desktop-1280.png (1280 by 720), publications-end.png (1672 by 941), publications-mobile-final.png (390 by 844).
- Book typography was readable in full-resolution captures; DOM geometry also verified that authors and paper links do not overlap in any of the five books on desktop or mobile. Separate cropped images were unnecessary.

## Fidelity review

- Typography: existing Geist retained; complete titles, smaller venue/author metadata and consistent accents. Full author lists retained in data and author tooltip.
- Layout: smaller portrait books on a single walnut ledge; three complete books and a partial next book at the reference viewport; no pagination controls. Header, room and presenter stay stationary while books move.
- Colors: existing ivory, gold and amber palette retained, with understated colored spines.
- Imagery: original room and presenter reused. Generated paper textures and a walnut ledge provide new imagery. Botanical art is intentionally reused on several editions. Character pose and room geometry differ from the generated concept while preserving the site's actual assets and style.
- Content: all five original full titles, venues and destination URLs retained. Years 2026/2025 match source publications.

## Comparison and correction history

1. Initial desktop render had a larger presenter, lower books and a bright shelf crop. Reduced presenter height, raised the shelf, increased title readability and adjusted the wood crop. Subsequent full-view comparison found no outstanding P0-P2 visual issue.
2. Large wheel input could overshoot the last book. Clamped input to horizontal section boundaries. A large gesture now stops at the last book; a further gesture enters Projects. Reverse navigation returns to the previous shelf's end.
3. Mobile presenter touched the book row. Reduced its size; publications-mobile-final.png confirms separation.

## Interaction and runtime checks

- Navbar to Publications, intermediate horizontal position, last book, Projects, reverse to last publication and first publication: passed.
- Projects to last project, Contact, reverse to last project: passed.
- Five keyboard tab stops bring every paper, including the last, into view: passed.
- Mobile horizontal browsing moves shelf scrollLeft from 0 to 276 without vertical page movement; document width equals 390px: passed.
- Small desktop keeps scroll hint within 720px height: passed.
- Final clean reload: correct title and URL, meaningful content, no framework overlay, no new console errors or warnings. Earlier dependency-reoptimization errors did not recur after reload.
- npm run build, npm run lint, git diff --check: passed.

## Remaining limitations

- Tested in Codex in-app browser at the three stated viewports; physical touch devices and other browser engines were not tested.
- Paper URLs were retained and inspected as links; publisher availability was not tested.
- Optional P3 polish: unique cover illustrations and a dedicated presenter pose could match incidental illustration details more closely.
