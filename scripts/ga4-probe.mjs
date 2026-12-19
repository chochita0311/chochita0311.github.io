import { createGoogleTag } from "../assets/js/shell/google-tag.mjs";

// The tag can drop the nonstandard port from server_container_url. Restore only
// that port, preserving the request method, parameters, body and referrer policy.
function routeToCollector(page, target) {
  function route(input) {
    const url = new URL(input.url ?? input, page.location.href);
    if (
      url.protocol !== target.protocol ||
      url.hostname !== target.hostname ||
      url.port ||
      url.pathname !== "/g/collect"
    ) {
      return input;
    }
    url.port = target.port;
    return input instanceof page.Request ? new page.Request(url, input) : url.href;
  }
  const fetch = page.fetch.bind(page);
  const beacon = page.navigator.sendBeacon.bind(page.navigator);
  page.fetch = (input, options) => fetch(route(input), options);
  page.navigator.sendBeacon = (url, body) => beacon(route(url), body);
}

// Browser entry for the isolated check. The site's normal shell never imports this module.
export function makeProbe(page, id, collector) {
  const target = new URL(collector);
  if (
    page !== page.top ||
    page.location.protocol !== "http:" ||
    !page.location.hostname.endsWith(".localhost") ||
    target.hostname !== page.location.hostname ||
    target.protocol !== "http:" ||
    target.origin !== collector ||
    !/^G-[A-Z0-9]+$/.test(id)
  ) {
    throw new Error("The tag check needs its own loopback host");
  }
  routeToCollector(page, target);
  return createGoogleTag(page, { id, collector });
}
