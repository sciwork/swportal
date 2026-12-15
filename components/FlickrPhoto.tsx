import Image from "next/image";

const photos = {
  discussion: {
    file: "55475697287_f678031dba_h",
    alt: "Participants discussing code around a table at the Taipei scisprint",
  },
  coding: {
    file: "55476867174_91f3ddf216_h",
    alt: "Developers working on laptops at the Taipei scisprint",
  },
  conference: {
    file: "55695381774_8da4b04f59_b",
    alt: "sciwork conference 2026 group photo",
  },
  sprint: {
    file: "55475697157_2f6017fd07_b",
    alt: "Participants at the August 2026 Taipei scisprint",
  },
};

export default function FlickrPhoto({
  photo,
  className,
}: {
  photo: keyof typeof photos;
  className: string;
}) {
  const { file, alt } = photos[photo];
  return (
    <div className={`relative overflow-hidden ${className}`}>
      {photo === "discussion" ? (
        // Flickr supplies pre-sized images for the static export.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={`https://live.staticflickr.com/65535/${file}.jpg`}
          srcSet="https://live.staticflickr.com/65535/55475697287_050e49cf61_b.jpg 1024w, https://live.staticflickr.com/65535/55475697287_f678031dba_h.jpg 1600w, https://live.staticflickr.com/65535/55475697287_1896528769_k.jpg 2048w, https://live.staticflickr.com/65535/55475697287_b44097d62b_3k.jpg 3072w"
          sizes="(min-width: 1280px) 435px, (min-width: 1024px) calc(40vw - 76.8px), (min-width: 640px) calc(100vw - 64px), calc(100vw - 40px)"
          alt={alt}
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover"
        />
      ) : (
        <Image
          unoptimized
          fill
          loading="lazy"
          src={`https://live.staticflickr.com/65535/${file}.jpg`}
          alt={alt}
          className="object-cover"
        />
      )}
    </div>
  );
}
