# SPEC-0011 · Design entry and specimen loading

[FEAT-0032](../feature/feat-0032-design-entry-and-specimen-loading.md) delivers the opening flow in [PRD-0011](../prd/prd-0011-design-archive-response-time.md).

Execution record · [run-20261203-01](../run/run-20261203-01-design-entry-loading.md)

- Populate the home directory, counts and sample links without waiting for the complete item list. Load enough data for the current route while retaining the original global ordering, aliases, search terms and display counts.
- Opening a multi-provider item must show its selected preview and offer its full example selector even when unrelated provider collections are slow. Load the exact source for the chosen file. When switching between compatible official previews of the same item, keep the old frame visible and its source reader inert until the incoming frame signals readiness or the existing five-second fallback expires.
- Requests shared by routes may be reused. A late result or an error from an earlier route must leave the user's latest selection and focus intact. Offer **Try again** for a failed active route. Show a preview initialization error inside the frame. A failed source-file read displays the error in the reader and keeps Copy and Download disabled for that file.
- Keep the site static and regenerate derived resources through the existing importer. Preserve the public hashes, the original example isolation, code, notices and independently usable files. A cached archive or preview document must still work when its scripts are fetched from the new deployment.
- Compare the existing and candidate cold home and deep-link journeys using fresh browser contexts, identical cache, viewport and network profiles. Exercise the real preview control, variants, history, saved items, initial search and mobile navigation. Report local comparison and production measurements separately.
