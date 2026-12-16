import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { flickrCover, flickrCoverDetails } from "./flickrCover.ts";
import { pageMetadata } from "./seo.ts";

test("finds Flickr covers in MDX and Markdown", async () => {
  const content = await readFile(
    "contents/blog/2024/202402-03-review.mdx",
    "utf8",
  );
  assert.equal(
    flickrCover(content),
    "https://live.staticflickr.com/65535/53622539048_b0515668be_z.jpg",
  );
  assert.equal(
    flickrCover("![photo](https://live.staticflickr.com/65535/example.jpg)"),
    "https://live.staticflickr.com/65535/example.jpg",
  );
  assert.equal(
    flickrCover(
      "<img alt='test' src='https://live.staticflickr.com/example.jpg' />",
    ),
    "https://live.staticflickr.com/example.jpg",
  );
  assert.equal(flickrCover("No photo."), undefined);
  assert.equal(
    flickrCover("![other](https://example.com/first.jpg)\n\n![first](https://live.staticflickr.com/first.jpg)\n\n![second](https://live.staticflickr.com/second.jpg)"),
    "https://live.staticflickr.com/first.jpg",
  );
  assert.equal(flickrCover("![other](https://example.com/photo.jpg)"), undefined);
});

test("cover metadata uses meaningful authored alt or a safe fallback", () => {
  const url = "https://live.staticflickr.com/example.jpg";
  for (const content of [`![  People at a workshop  ](${url})`, `<img src="${url}" alt="  People at a workshop  " />`]) {
    const cover = flickrCoverDetails(content);
    assert.deepEqual(cover, { url, alt: "People at a workshop" });
    const metadata = pageMetadata("/blog/example", "Example", "Description", "article", cover);
    assert.equal(metadata.openGraph.images[0].alt, "People at a workshop");
    assert.equal(metadata.twitter.images[0].alt, "People at a workshop");
  }
  for (const alt of ["", "   ", "IMG_1100", "_DSF3620", "DSC06829", "PXL_20240101.jpg"]) {
    const cover = flickrCoverDetails(`![${alt}](${url})`);
    const metadata = pageMetadata("/blog/example", "Example", "Description", "article", cover);
    assert.equal(metadata.openGraph.images[0].alt, "Image from the blog post: Example");
    assert.equal(metadata.twitter.images[0].alt, "Image from the blog post: Example");
  }
  const missing = flickrCoverDetails(`<img src="${url}" alt={description} />`);
  assert.equal(missing.alt, undefined);
  assert.equal(pageMetadata("/blog/example", "Example", "Description", "article", missing).openGraph.images[0].alt, "Image from the blog post: Example");
  assert.equal(flickrCoverDetails(`<img src="${url}" alt="IMG_1100" />`).alt, undefined);
});
