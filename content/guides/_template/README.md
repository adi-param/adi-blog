---
title: "Page Title"
description: One sentence shown in the sidebar preview and meta description.
date: 2026-12-01
# Display name of the guide. Pages with the same topic form one guide.
topic: Networking
# Module within the guide; becomes a URL segment and a sidebar section.
group: The OSI Model
# Position within the guide. The lowest order is the guide's landing page.
order: 10
# Last URL segment: /guides/<topic>/<group>/<slug>/
slug: page-slug
# Optional tile image, relative to this file:
# image: assets/page.svg
# Remove this line to publish:
draft: true
---

# Page Title

Put guide pages under `content/guides/<topic>/<module>/`. Link to other pages
with relative paths to their `.md` files, e.g. `[OSI model](../osi-model.md)`;
the build turns them into site URLs and fails if a link points nowhere.
