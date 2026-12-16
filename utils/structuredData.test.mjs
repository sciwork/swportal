import assert from "node:assert/strict";
import test from "node:test";
import {
  articleStructuredData,
  dateOnly,
  serializeJsonLd,
} from "./structuredData.ts";

test("escapes script terminators without changing JSON values", () => {
  const data = { title: "</script><script>alert('x')</script>" };
  const serialized = serializeJsonLd(data);
  assert.ok(!serialized.includes("<"));
  assert.deepEqual(JSON.parse(serialized), data);
});

test("validates dates and handles YAML date objects", () => {
  assert.equal(dateOnly(new Date("2024-03-04T00:00:00Z")), "2024-03-04");
  assert.equal(dateOnly("2024-02-30"), undefined);
  assert.equal(dateOnly("2024-05-16 10:00"), "2024-05-16");
});

test("includes an explicit final day for multi-day events", () => {
  const event = articleStructuredData("training", "/training/2024/example", {
    title: "Training",
    date: "2024-07-16",
    eventDate: "2024-08-20",
    endDate: "2024-08-21",
  });
  assert.equal(event.startDate, "2024-08-20");
  assert.equal(event.endDate, "2024-08-21");
});

test("uses explicit event dates rather than publication dates", () => {
  const article = {
    title: "Seminar",
    date: "2024-05-09",
    eventDate: "2024-06-22",
  };
  assert.equal(
    articleStructuredData("conference", "/conference/2024/seminar", article)
      .startDate,
    "2024-06-22",
  );
  assert.equal(
    articleStructuredData("meetup", "/meetup/example", {
      title: "Meetup",
      date: "2024-05-09",
    }),
    undefined,
  );
  const meetup = articleStructuredData("meetup", "/meetup/example", {
    title: "Meetup",
    date: "2026-02-04 18:30",
    eventTime: "18:30 - 21:30",
    content: "**Date:** February 4th, 2026",
  });
  assert.equal(meetup.startDate, "2026-02-04T18:30:00+08:00");
  assert.equal(meetup.endDate, "2026-02-04T21:30:00+08:00");
  assert.equal(
    articleStructuredData("conference", "/conference/report", {
      ...article,
      title: "Conference Report",
    }),
    undefined,
  );
  const cancelled = articleStructuredData("sprint", "/sprint/example", {
    title: "Cancelled sprint",
    date: "2021-05-31",
    location: "Somewhere at NCTU",
  });
  assert.equal(cancelled.eventStatus, "https://schema.org/EventCancelled");
  assert.equal(cancelled.location, undefined);
});

test("a timed event needs no repeated date or address in its body", () => {
  const event = articleStructuredData("scitalks", "/scitalks/example", {
    title: "Talk",
    date: "2026-12-18",
    eventTime: "19:00 - 21:00",
    location: "Taiwan Talent Hub",
    address: "Taipei",
  });
  assert.equal(event.startDate, "2026-12-18T19:00:00+08:00");
  assert.equal(event.location.address, "Taipei");
  assert.equal(event.eventAttendanceMode, undefined);
  assert.deepEqual(event.location, {
    "@type": "Place",
    name: "Taiwan Talent Hub",
    address: "Taipei",
  });
});

test("marks online location labels without inventing a virtual URL", () => {
  for (const location of ["Online (Zoom)", "gather.town"]) {
    const event = articleStructuredData("sprint", "/sprint/example", {
      title: "Online event",
      date: "2021-08-01",
      location,
      address: "Not a physical venue",
    });
    assert.equal(event.eventAttendanceMode, "https://schema.org/OnlineEventAttendanceMode");
    assert.equal(event.location, undefined);
  }
});

test("uses an explicitly supplied virtual meeting URL", () => {
  const url = "https://gather.town/app/example/meeting";
  const event = articleStructuredData("sprint", "/sprint/example", {
    title: "Online event",
    date: "2021-08-01",
    location: url,
  });
  assert.equal(event.eventAttendanceMode, "https://schema.org/OnlineEventAttendanceMode");
  assert.deepEqual(event.location, { "@type": "VirtualLocation", url });
});

test("represents blog authors as separate people", () => {
  const blog = articleStructuredData("blog", "/blog/2024/review", {
    title: "Review",
    date: new Date("2024-03-04T00:00:00Z"),
    author: ["Ming-Jie Kuo", "Another author"],
  });
  assert.equal(blog.datePublished, "2024-03-04");
  assert.deepEqual(
    blog.author.map((author) => author.name),
    ["Ming-Jie Kuo", "Another author"],
  );
});
