function m() {
    return new URLSearchParams(window.location.search).get("prerender") === "1"
}
function a(n, e) {
    let i = performance.getEntriesByType("visibility-state")
      , t = i.filter(r => r.name === "hidden").length
      , s = i.filter(r => r.name === "visible").length;
    if (m()) {
        if (t !== 1 || s > 1)
            return;
        let r = c => {
            chrome.embeddedSearch.newTabPage.logEventWithTimestamp(n, c, !0)
        }
        ;
        if (document.visibilityState === "visible") {
            r(e);
            return
        }
        window.addEventListener("visibilitychange", () => {
            document.visibilityState === "visible" && r(performance.now())
        }
        , {
            once: !0
        })
    } else {
        if (t !== 0 || s !== 1)
            return;
        chrome.embeddedSearch.newTabPage.logEventWithTimestamp(n, e, !1)
    }
}
var o = new PerformanceObserver(n => {
    for (let e of n.getEntries())
        if (e.name === "quicklinks-paint")
            a(11, e.startTime),
            performance.measure("most-visited-ttvr", "navigationStart", e.name);
        else if (e.name === "shell-interactive")
            a(62, e.startTime),
            a(63, e.startTime),
            performance.measure("shell-interactive", "navigationStart", e.name);
        else if (e.name === "image-paint" && e.identifier === "wallpaper")
            a(60, e.startTime),
            performance.measure("background-image-ttvr", {
                start: "navigationStart",
                end: e.startTime
            });
        else if (e.name === "quicklinks-clicked") {
            let i = "OTHER"
              , t = e.detail;
            switch (t.topsiteSource) {
            case 0:
                {
                    i = "MOST_VISITED";
                    break
                }
            case 3:
                {
                    i = "CUSTOM_LINK";
                    break
                }
            case 7:
                {
                    i = "NEXT_SITES";
                    break
                }
            case 8:
                {
                    i = "PROMOTED_MEDIA_SITES";
                    break
                }
            default:
                break
            }
            chrome.ntpSettingsPrivate.logTopSitesTileActivated(i, t.position, t.slotIndexByTileSource, t.url)
        }
}
);
o.observe({
    type: "mark",
    buffered: !0
});
o.observe({
    type: "element",
    buffered: !0
});
