# 07 Brand Imagery

RJ. Brand Standard, area 7 of 15. Overview: [README](README.md).

## Purpose

Brand imagery covers the photos and pictures that appear with the brand. It shows real moments, not decoration.

## Rules

### Principles

- An image is optional. It has to make the post stronger, not prettier. Better no image than an interchangeable one.
- A photo is a real photo, taken by the owner: a subject, a selfie, the workplace or a sketch. The brand overlay is added afterwards, never generated into the photo.
- Own photos only. Never stock photos, with or without a free licence; never fully AI-generated scenes or people, or clipart. No AI-generated video and no AI avatars. Decided by the owner on 5 December 2026.
- If no own photo exists, the surface takes the period pattern (area 8), the plain ground or a graphic card (area 9).
- No diagrams or infographics as the normal image of a post (02.11.2026). Preferred are simple, clear, real, human moments the reader recognises.
- Look: few props, natural light, a real place. No diagram and no split screen in the photo.
- The photo carries the feeling, the text explains. Photo and text do not have to show the same scene.
- No real person without consent. No picture without a licence.
- AI may improve a real photo (light, colour, tidying up). It adds nothing that was not there. Screens, visible text, hands and objects stay as they were taken; the result is checked against the original.
- Images have square corners like everything else. Third-party product images are labelled as such.
- The tints `tint-industrial`, `tint-system` and `tint-warm` are used only as an image ground behind project previews.
- Finding: content-studio `visuals.md` says "never stock photos" and, in the photo section, allows photos from the internet with a free licence. The owner decided on 5 December 2026 for the stricter rule: own photos only.

### Subjects

- Hand and screen (editorial photo): hand and display sharp, background strongly soft, a calm cool mood with soft light. A dark navy, strongly blurred area at the lower left is a wanted style element, not a duty. The cool mood uses a subtle blue near the accent `#192BC2`; no filter and no blue over the whole picture.
- The human gesture matters more than the exact screen.
- Own video: the owner speaks to the camera. At least one scene shows something (screen, sketch, object, place) instead of talking only. Recording: portrait, at eye level, daylight from the front, a quiet room.
- Screen recording: for a tool, a workflow or a demo, at most 60 seconds.
- Subjects per topic: the topics are the content pillars in content-studio `pillars.md`. Subject per pillar (owner, 06.12.2026): Design shows a sketch or a screen, Engineering shows code or hands at work, Systems shows a whiteboard or a diagram. The diagram here is a photographed real moment, not an infographic.
- Subjects per audience: every draft is checked against the reader profiles in content-studio `audience.md`; a reader without a technical background must be able to picture the image. There is no separate subject rule per profile.

### Framing and crops

All measures in px of the format, from the content grammar. Rendered to scale on `examples/brand/imagery-and-patterns.html`, section "Brand Imagery".

| Format | Size | Margin | Rule |
| --- | --- | --- | --- |
| Photo 4:5 | 1080 × 1350 | 160 on all four sides | Portrait. Room for the headline at the top. The subject stays out of the headline zone. An existing 4:5 photo is not cropped again without need. |
| Square 1:1 | 1080 × 1080 | 160 | Square variant of the same frame. |
| Own video 9:16 | 1080 × 1920 | 100 at the sides | 230 at the top and 470 at the bottom stay free for the controls of the apps. The upper third (the face) stays in the frame when the picture is cropped or zoomed. |
| Cover | 2000 × 667 | 72 | The photo stands on the ground `#06091D`. Lockup 80 high, headline 104. |
| 16:9 | the size of the piece | the 4:5 margin, scaled | The same frame as 4:5: margin, tag and lockup scale with the format (owner, 06.12.2026). |

### Treatment

- Headline (optional, at most 12 words) at the top, one step smaller than on the card (area 5). Below it the tag.
- Tag: a filled, square label in the accent, uppercase, 26 px in weight 500, 58 high. It is filled so that it stays readable on every subject.
- Lockup: bottom left, 72 (161 wide), white. It is switched per post and never turned on unasked.
- Scrim, style `natur`: black from top to bottom at 30, 15 and 15 %. No blue.
- Scrim, style `blau`: the accent at 30, 15 and 0 % and black at 0, 15 and 30 %.
- Own video: black at 45 % at the top (380 high) and 55 % at the bottom. Subtitles in Jost, white with a light shadow, no box, at most three words. No logo, no tag and no hook text when the owner is on screen.
- Type on a photo is white (`onPhoto` `#FFFFFF`).
- A text overlay is not forced onto every photo.

## Assets

- Example page: `examples/brand/imagery-and-patterns.html`. The frames are drawn to scale; a grey ground stands in for the photo.
- This package ships no photo, also not an own photo as an example (decided by the owner on 5 December 2026).
- content-studio `studio/public/content-system.js` (`FRAME`, `SQUARE`, `REEL`, `TAG`, `LOCKUP`, `SCRIM`, `COVER`) and `studio/brands/rj.js` (`media`).

## Variants

| Axis | Rule |
| --- | --- |
| Ground and colour | Photo with white type over a scrim, in the styles `natur` and `blau`. Cover: photo on `#06091D`. A photo on the light ground without overlay is not produced until the owner decides. |
| Topic | One look for every topic. Subject per pillar: Design a sketch or screen, Engineering code or hands at work, Systems a whiteboard or diagram. |
| Audience | One look for every audience. Every draft is checked against the reader profiles. No subject rule per profile. |
| Format and size | 4:5 at 1080 × 1350, 1:1 at 1080 × 1080, 9:16 at 1080 × 1920, cover at 2000 × 667. 16:9 in the frame of 4:5, scaled. Print and other sizes: not produced until the owner decides. |
| Language and direction | The overlay follows the language of the post. The lockup stays left to right and bottom left. AR and FA: the text is right-aligned; the lockup stays unchanged and is never mirrored. |

## Do and don't

Do:

- Show a simple, real, human moment the reader recognises.
- Keep few props, natural light and a real place.
- Leave room for the headline at the top and keep the subject out of it.
- Add headline, tag and lockup in the content tool, after the photo is final.

Don't:

- No stock photos, also not with a free licence. No AI-generated scenes or people, no clipart.
- No diagram or infographic as the normal image of a post.
- No retouch that invents something or changes a screen, a hand or an object.
- No real person without consent, no picture without a licence.
- No important detail of the photo under the headline or the tag.

## Fallback

If no suitable own photo exists, the surface takes the period pattern, the plain ground or a graphic card, or the post is text only. A format without a rule (print) is not produced until the owner decides.

## Status

`approved`

Approved by the owner on 06.12.2026 in the decision sheet (artifact "RJ. Brand Entscheidungen"). Own photos only (decided by the owner on 5 December 2026); subject per pillar (Design a sketch or screen, Engineering code or hands at work, Systems a whiteboard or diagram); 16:9 uses the frame of 4:5, scaled; in AR and FA the text is right-aligned and the lockup is never mirrored.

## Sources

- content-studio `visuals.md` (sections "Grundsatz", "Format-Entscheidung", "Eigenes Video", "Bildtypen", "Bildpräferenz aus Post 3", "Foto", "Editorial-Foto mit Hand und Bildschirm").
- content-studio `studio/public/content-system.js` (`FRAME`, `SQUARE`, `REEL`, `TAG`, `LOCKUP`, `SCRIM`, `COVER`, `TEXT`), `studio/brands/rj.js` (`media.onPhoto`, `media.cover`).
- content-studio `pillars.md`, `audience.md`.
- brand book 01.12.2026: sections "Haltung", "Inhalt und Ton", "Farbe".
