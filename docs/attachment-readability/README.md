# Can an attachment fit and still be hard to read?

**Yes, in this synthetic example.** With 10 KB left, the JPEG passed the size check. I could read the date in the 1 MB control but could no longer confidently transcribe it or the reference in the 10 KB output. The PNG exceeded the limit, so there was no accepted PNG to assess at that budget.

![Same area of the page at a fixed viewing size for each budget](comparison.png)

The original reads “Morgan Lee”, “18/09/2026” and “Q8B0-5S12-Z7”. Even at 1 MB, the reference is harder to distinguish from similar characters. At 100 KB the JPEG date is still visible but its reference is blurred. This is a visual inspection of one page with known text, without blind human transcription.

## Results

The original 2000 × 3000 page encoded to 3,582,219 bytes as JPEG and 7,879,017 as PNG. Each cell shows output bytes and pixel dimensions. **Over** means the combined size check would reject the selection.

| Earlier PDF               | Image budget | JPEG                 | PNG                          |
| ------------------------- | ------------ | -------------------- | ---------------------------- |
| None, single-file control | 1 MB         | 199,697 · 960 × 1440 | 922,227 · 960 × 1440         |
| 500 KB                    | 500 KB       | 199,697 · 960 × 1440 | 495,561 · 822 × 1234         |
| 900 KB                    | 100 KB       | 77,023 · 866 × 1299  | **Over** 139,039 · 570 × 859 |
| 990 KB                    | 10 KB        | 9,523 · 601 × 905    | **Over** 139,039 · 570 × 859 |

## Recommendation

Offer a preview of the processed image with a prompt to check small print when compression reduces dimensions beyond the initial resize. Apply this to single and multi-file fields because both use the same compressor. Keep the size check and avoid a fixed minimum byte count. The same budget produced very different results across formats.

Before introducing a hard cutoff, have reviewers independently transcribe dates and references from shuffled, redacted phone photos at the same display size. Compare exact matches against the originals and single-file controls across devices, lighting and print sizes. Count rejected uploads separately.

## Reproduce

With the frontend dependencies installed, open [compare.html](compare.html) locally in Chromium. It prints the format, target, bytes, width, height and whether the output fits, then draws matching crops. This run used headless Chromium 156.0.8078.4 on macOS and browser-image-compression 2.0.2. Fonts and browser encoders can change the results.

The page uses seeded noise and 32, 21 and 16 px text. It calls the compressor with [FormSG’s settings](../../apps/frontend/src/components/Field/Attachment/useAttachmentFileChecks.ts) and models an earlier PDF by subtracting its exact byte count from 1,000,000 before processing one new image. This isolates the remaining budget from selection order. The harness skips the picker, network and submission flow.
