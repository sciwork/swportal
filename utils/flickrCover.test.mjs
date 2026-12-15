import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { flickrCover } from "./flickrCover.ts";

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
});
