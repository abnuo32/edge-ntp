var u = {
    PRERENDER: "msNewTabPageTriggerForPrerender2",
    PREFETCH: "NewTabPageTriggerForPrefetch"
}
  , d = {
    PRERENDER: "PRERENDER",
    PREFETCH: "PREFETCH",
    PRECONNECT: "PRECONNECT"
}
  , g = 0
  , p = 1
  , l = class {
    constructor() {
        this.hoveredSequence = 0;
        this.focusedSequence = 0;
        this.interactionSequence = 0;
        this.prerenderActive = !1;
        this.prerenderRequestPending = !1;
        this.cancelPrerenderOnResponse = !1;
        this.prerenderRequestGeneration = 0;
        this.preconnectAndPrerenderEnabled = !1;
        this.prefetchTriggerEnabled = !1;
        this.preconnectDelay = -1;
        this.prefetchDelay = -1;
        chrome.ntpSettingsPrivate.getConfigData(r => {
            let e = new Set(r.enabledFeatures ?? []);
            this.preconnectAndPrerenderEnabled = e.has(u.PRERENDER),
            this.prefetchTriggerEnabled = e.has(u.PREFETCH),
            this.preconnectDelay = r.preconnectStartDelayOnMouseHoverMs ?? -1,
            this.prefetchDelay = r.prefetchStartDelayOnMouseHoverMs ?? -1
        }
        )
    }
    setHovered(r, e) {
        e ? (this.hoveredUrl = r,
        this.hoveredSequence = ++this.interactionSequence) : this.hoveredUrl === r && (this.hoveredUrl = void 0),
        this.updateInteractionPreloads(e ? void 0 : r)
    }
    setFocused(r, e) {
        e ? (this.focusedUrl = r,
        this.focusedSequence = ++this.interactionSequence) : this.focusedUrl === r && (this.focusedUrl = void 0),
        this.updateInteractionPreloads(e ? void 0 : r)
    }
    reset() {
        this.hoveredUrl = void 0,
        this.focusedUrl = void 0,
        this.activeInteractionUrl = void 0,
        this.cleanupPreloadState()
    }
    updateInteractionPreloads(r) {
        let e = this.hoveredUrl !== void 0 && (this.focusedUrl === void 0 || this.hoveredSequence > this.focusedSequence) ? this.hoveredUrl : this.focusedUrl;
        if (e === this.activeInteractionUrl) {
            e === void 0 && r !== void 0 && r === this.prerenderUrl && this.cleanupPreloadState();
            return
        }
        this.cleanupPreloadState(),
        this.activeInteractionUrl = e,
        e !== void 0 && (this.prerenderActive || this.prerenderRequestPending || this.startHoverPreloads(e))
    }
    startHoverPreloads(r) {
        this.preconnectAndPrerenderEnabled && this.preconnectDelay >= 0 && (this.preconnectTimer = window.setTimeout( () => {
            this.preconnectTimer = void 0,
            chrome.ntpSettingsPrivate.initiatePreload(d.PRECONNECT, r, !1)
        }
        , this.preconnectDelay)),
        this.prefetchTriggerEnabled && this.prefetchDelay >= 0 && (this.prefetchTimer = window.setTimeout( () => {
            this.prefetchTimer = void 0,
            chrome.ntpSettingsPrivate.initiatePreload(d.PREFETCH, r, !1)
        }
        , this.prefetchDelay))
    }
    startPrerender(r, e) {
        this.clearPreloadTimers(),
        this.preconnectAndPrerenderEnabled && (this.cancelExistingPrerender(),
        this.maybeIssuePrefetch(r, e),
        this.issuePrerender(r, e))
    }
    cleanupPreloadState() {
        this.clearPreloadTimers(),
        this.prerenderActive ? (chrome.ntpSettingsPrivate.cancelPrerender(),
        this.prerenderActive = !1,
        this.prerenderUrl = void 0) : this.prerenderRequestPending && (this.cancelPrerenderOnResponse = !0)
    }
    cancelExistingPrerender() {
        (this.prerenderActive || this.prerenderRequestPending) && (chrome.ntpSettingsPrivate.cancelPrerender(),
        this.prerenderActive = !1,
        this.prerenderRequestPending = !1,
        this.prerenderUrl = void 0)
    }
    maybeIssuePrefetch(r, e) {
        !e && this.prefetchTriggerEnabled && chrome.ntpSettingsPrivate.initiatePreload(d.PREFETCH, r, e)
    }
    issuePrerender(r, e) {
        this.prerenderRequestPending = !0,
        this.cancelPrerenderOnResponse = !1,
        this.prerenderUrl = r;
        let i = ++this.prerenderRequestGeneration;
        chrome.ntpSettingsPrivate.initiatePreload(d.PRERENDER, r, e, n => {
            if (i === this.prerenderRequestGeneration) {
                if (this.prerenderRequestPending = !1,
                !n) {
                    this.cancelPrerenderOnResponse = !1,
                    this.prerenderUrl = void 0;
                    return
                }
                if (this.cancelPrerenderOnResponse) {
                    chrome.ntpSettingsPrivate.cancelPrerender(),
                    this.cancelPrerenderOnResponse = !1,
                    this.prerenderUrl = void 0;
                    return
                }
                this.prerenderActive = !0
            }
        }
        )
    }
    clearPreloadTimers() {
        this.preconnectTimer !== void 0 && (clearTimeout(this.preconnectTimer),
        this.preconnectTimer = void 0),
        this.prefetchTimer !== void 0 && (clearTimeout(this.prefetchTimer),
        this.prefetchTimer = void 0)
    }
}
  , h = class extends HTMLElement {
    constructor() {
        super();
        this.itemTemplate = this.querySelector("#quicklinks-item");
        this.prevWidth = 0;
        this.preloadManager = new l;
        this.resizeObserver = new ResizeObserver(e => {
            let i = e[0].contentRect.width;
            i !== this.prevWidth && window.requestAnimationFrame( () => this.renderItems(i))
        }
        )
    }
    static get observedAttributes() {
        return ["rows"]
    }
    get rows() {
        return parseInt(this.hasAttribute("rows") ? this.getAttribute("rows") : "1")
    }
    attributeChangedCallback(e) {
        e === "rows" && this.renderItems(this.clientWidth)
    }
    connectedCallback() {
        this.resizeObserver.observe(this),
        requestAnimationFrame( () => {
            setTimeout( () => {
                performance.mark("quicklinks-paint")
            }
            , 0)
        }
        )
    }
    disconnectedCallback() {
        this.resizeObserver.disconnect(),
        this.preloadManager.reset()
    }
    renderItems(e) {
        this.prevWidth = e;
        let i = Math.min(Math.floor((e + 6) / 85) * this.rows, chrome.embeddedSearch.newTabPage.mostVisited.length)
          , n = document.createDocumentFragment()
          , t = this.querySelectorAll(".quicklink");
        if (t.length > i) {
            this.preloadManager.reset();
            for (let s = i; s < t.length; s++)
                this.removeChild(t[s])
        } else if (t.length < i)
            for (let s = t.length; s < i; s++) {
                let o = this.createQuicklink(s);
                n.appendChild(o)
            }
        this.appendChild(n)
    }
    createClickLogger(e) {
        return function(i) {
            performance.mark("quicklinks-clicked", e)
        }
    }
    createQuicklink(e) {
        let i = chrome.embeddedSearch.newTabPage.mostVisited[e]
          , n = chrome.embeddedSearch.newTabPage.mostVisited.map(c => chrome.embeddedSearch.newTabPage.getMostVisitedItemData(c.rid))
          , t = n[e]
          , s = n.filter(c => c.tileSource === t.tileSource).indexOf(t)
          , o = this.itemTemplate.content.cloneNode(!0)
          , a = o.querySelector(".quicklink");
        a.href = t.url,
        a.title = t.title,
        a.onclick = this.createClickLogger({
            detail: {
                topsiteSource: t.tileSource,
                position: e,
                slotIndexByTileSource: s,
                url: t.url
            }
        }),
        a.onmouseenter = () => this.preloadManager.setHovered(t.url, !0),
        a.onmouseleave = () => this.preloadManager.setHovered(t.url, !1),
        a.onfocus = () => this.preloadManager.setFocused(t.url, !0),
        a.onblur = () => this.preloadManager.setFocused(t.url, !1),
        a.onmousedown = c => this.handleQuicklinkMouseDown(c, t.url),
        a.onkeydown = c => this.handleQuicklinkKeyDown(c, t.url);
        let m = o.querySelector(".quicklink-icon");
        m.src = i.faviconUrl;
        let P = o.querySelector(".quicklink-title");
        return P.textContent = t.title,
        o
    }
    handleQuicklinkMouseDown(e, i) {
        if (e.defaultPrevented || e.button !== g && e.button !== p || e.altKey || e.shiftKey && !e.ctrlKey && !e.metaKey)
            return;
        let n = e.button === p || e.ctrlKey || e.metaKey;
        this.preloadManager.startPrerender(i, n)
    }
    handleQuicklinkKeyDown(e, i) {
        e.defaultPrevented || e.repeat || e.key !== "Enter" || e.altKey || e.shiftKey && !e.ctrlKey && !e.metaKey || this.preloadManager.startPrerender(i, e.ctrlKey || e.metaKey)
    }
}
;
customElements.define("quicklinks-container", h);
export {u as PRELOAD_FEATURE, d as PRELOAD_TYPE, h as QuicklinksContainer};
