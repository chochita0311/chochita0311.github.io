// Only this library’s published entry can start the live tag. The optional
// loopback collector is supplied by the isolated test server.
export function createGoogleTag(page, localTest) {
  const live = page.location.origin === "https://chochita0311.github.io";
  if (page !== page.top || (!live && !localTest) || (live && localTest)) {
    throw new Error("Unexpected analytics origin");
  }
  const id = live ? "G-ES0GP7DQB5" : localTest.id;
  const prefix = live ? "chocheetah" : "preflight";
  const source = live ? "https://www.googletagmanager.com/gtag/js" : "/gtag/js";
  const collector = localTest?.collector;
  const disabled = "ga-disable-" + id;
  const denied = {
    analytics_storage: "denied",
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
  };
  let pending = [];
  let started = false;
  let ready = false;
  let active = false;
  let allowed;

  function gtag() {
    page.dataLayer.push(arguments);
  }

  function deliver() {
    if (!ready) return;
    if (!allowed?.()) {
      pending = [];
      return;
    }
    if (!active) {
      page[disabled] = false;
      gtag("consent", "update", { analytics_storage: "granted" });
      active = true;
    }
    for (const { event, params } of pending) {
      gtag("set", params);
      if (event) gtag("event", event, params);
    }
    pending = [];
  }

  function load({ config, params }) {
    started = true;
    page.dataLayer = [];
    page.gtag = gtag;
    gtag("consent", "default", denied);
    gtag("set", {
      ...config,
      ...params,
      ...(collector ? { server_container_url: collector } : {}),
      cookie_domain: "none",
      cookie_prefix: prefix,
      cookie_expires: 180 * 86400,
      cookie_update: false,
    });
    gtag("js", new Date());
    const script = page.document.createElement("script");
    script.referrerPolicy = "no-referrer";
    script.src = source + "?id=" + id;
    script.onload = () => {
      ready = true;
      deliver();
    };
    script.onerror = () => {
      pending = [];
      allowed = undefined;
      started = false;
    };
    page.document.head.append(script);
  }

  return {
    view(detail, isAllowed) {
      if (!isAllowed()) return;
      allowed = isAllowed;
      pending.push(detail);
      if (!started) load(detail);
      else deliver();
    },
    page(params) {
      if (!allowed?.()) return;
      pending.push({ params });
      deliver();
    },
    stop() {
      pending = [];
      allowed = undefined;
      if (started) {
        page[disabled] = true;
        if (active) gtag("consent", "update", { analytics_storage: "denied" });
        active = false;
      }
      // The settings page can revoke a choice after the measured document closed.
      // The prefix and host-only scope keep other projects’ analytics cookies intact.
      try {
        for (const cookie of page.document.cookie.split(";")) {
          const name = cookie.trim().split("=")[0];
          if (name === prefix + "_ga" || name === prefix + "_ga_" + id.slice(2)) {
            page.document.cookie = name + "=; Max-Age=0; Path=/";
          }
        }
      } catch (error) {
        console.warn("Cannot clear analytics cookies while cookie access is blocked", error);
      }
    },
  };
}
