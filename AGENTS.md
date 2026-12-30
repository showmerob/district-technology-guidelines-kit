# Agent Instructions

These instructions apply to anyone, including coding agents, who edits this toolkit.

## Keep the Google Drive copies in sync

The editable templates are also published as native Google Doc copies in the shared Google Drive folder [K-12 Toolkits Editable Templates](https://drive.google.com/drive/folders/1jZ1i-xzju28hl9Fc5HghKKdTjDM1gt_P). The "Make a Google Docs copy" links on the site point to those files, and the mapping from each template to its Drive file ID lives in `data/google-drive-copies.json`.

Whenever a template in this kit changes:

1. Rebuild the downloads (Word and PDF downloads, plus the ZIP bundles) with `tools/build_downloads.py`.
2. Update the matching Google Doc in the Drive folder in place, using the rebuilt file. Keep the same Drive file so its file ID, and every /copy link that uses it, stays the same. Do not delete and re-upload a file as a new file.
3. If a Drive file must be replaced and gets a new ID, update `data/google-drive-copies.json` with the new ID.
4. If you add a new template, add its Drive copy to the kit's Drive subfolder, share it the same way as the others, and add its ID to `data/google-drive-copies.json`.
5. Rebuild the site with `node tools/build-site.mjs` and run the site checks.

`tools/build_downloads.py` warns when a downloadable template has no Drive ID mapped, or when a mapped ID no longer matches a template.

## Walkthrough video

If a change alters the steps, buttons, page layout, or wording shown in the walkthrough video, flag that the walkthrough video needs a refresh. The refreshed video must be approved before it replaces the published one.

## Content rules

- No em dashes or en dashes in page copy.
- Keep the statement that this toolkit compiles existing research and practitioner guidance into repeatable school processes, and the link to https://showmerob.com/research/.
- Keep the clean documentation theme.
- Do not put machine names, local file paths, or private tooling details in this repository.
