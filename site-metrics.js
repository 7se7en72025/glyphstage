const { hostname, protocol } = window.location;
const isLocal = hostname === "localhost" || hostname.endsWith(".localhost")
  || hostname.startsWith("127.") || hostname === "[::1]" || hostname === "0.0.0.0";

if ((protocol === "https:" || protocol === "http:") && !isLocal) {
  window.va = window.va || function () {
    (window.vaq ||= []).push(arguments);
  };
  window.si = window.si || function () {
    (window.siq ||= []).push(arguments);
  };

  for (const src of ["/_vercel/insights/script.js", "/_vercel/speed-insights/script.js"]) {
    const script = document.createElement("script");
    script.src = src;
    script.async = true;
    document.head.append(script);
  }
}
