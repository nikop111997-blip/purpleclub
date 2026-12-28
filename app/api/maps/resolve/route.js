// app/api/maps/resolve/route.js
// Browsers can't follow maps.app.goo.gl redirects (CORS), so the server does it.

const ALLOWED = new Set([
  "maps.app.goo.gl",
  "goo.gl",
  "maps.google.com",
  "www.google.com",
  "google.com",
]);

function isAllowed(url) {
  return url.protocol === "https:" && ALLOWED.has(url.hostname);
}

export async function GET(request) {
  try {
    let url = new URL(new URL(request.url).searchParams.get("url"));

    // Follow redirects one by one so we only ever call Google.
    for (let hop = 0; hop < 5; hop++) {
      if (!isAllowed(url)) throw new Error("Not a Google Maps link");

      const res = await fetch(url, {
        redirect: "manual",
        next: { revalidate: 86400 },
      });
      const next = res.headers.get("location");
      if (!next) break;
      url = new URL(next, url);
    }

    const href = url.href;
    const place = href.match(/\/maps\/place\/([^/@?]+)/);
    // !3d!4d is the pin itself; @lat,lng is only the map's centre.
    const pin =
      href.match(/!3d(-?[\d.]+)!4d(-?[\d.]+)/) ||
      href.match(/@(-?[\d.]+),(-?[\d.]+)/);

    return Response.json({
      success: true,
      name: place ? decodeURIComponent(place[1].replace(/\+/g, " ")) : "",
      lat: pin ? Number(pin[1]) : null,
      lng: pin ? Number(pin[2]) : null,
    });
  } catch {
    return Response.json(
      { success: false, message: "Unable to read this map link." },
      { status: 400 }
    );
  }
}