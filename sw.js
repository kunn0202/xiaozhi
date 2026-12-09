/* 小智記帳 — 離線外殼 */
var C = "zj-shell-v8";
var SHELL = ["./", "./index.html", "./manifest.json",
             "./icon-192.png", "./icon-512.png", "./icon-maskable-512.png"];

self.addEventListener("install", function (e) {
  self.skipWaiting();
  e.waitUntil(caches.open(C).then(function (c) {
    return Promise.all(SHELL.map(function (u) {
      return c.add(u).catch(function () {});
    }));
  }));
});

self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.map(function (k) {
      return k === C ? null : caches.delete(k);
    }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET") return;                  // 寫入不攔
  var u;
  try { u = new URL(req.url); } catch (x) { return; }
  if (u.origin !== self.location.origin) return;     // 後端呼叫不攔

  // 先連網（拿得到新版），連不上才用快取
  e.respondWith(
    fetch(req).then(function (r) {
      var cp = r.clone();
      caches.open(C).then(function (c) { c.put(req, cp); });
      return r;
    }).catch(function () {
      return caches.match(req).then(function (m) {
        return m || caches.match("./index.html");
      });
    })
  );
});
