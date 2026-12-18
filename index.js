import {hookErrorReporting as h} from "./edge-error-reporting.js";
var l = class extends HTMLElement {
    constructor() {
        super();
        this.ttvrLogged = !1;
        this.newTabPageApi = chrome.embeddedSearch.newTabPage;
        this.searchBoxApi = chrome.embeddedSearch.searchBox;
        this.fakebox = this.querySelector("#fakebox"),
        this.quicklinks = this.querySelector("ntp-quicklinks"),
        this.makeInteractive(),
        performance.mark("shell-interactive")
    }
    makeInteractive() {
        document.addEventListener("pointerdown", e => this.onDocumentPointerDown(e)),
        document.addEventListener("paste", e => this.onDocumentPaste(e)),
        document.addEventListener("keydown", e => this.onDocumentKeyDown(e)),
        chrome.ntpSettingsPrivate.onPrefsChanged.addListener(e => this.onPrefsChanged(e))
    }
    onDocumentPointerDown(e) {
        this.searchBoxApi.isKeyCaptureEnabled && this.searchBoxApi.stopCapturingKeyStrokes()
    }
    onDocumentPaste(e) {
        e.preventDefault();
        let t = e.clipboardData?.getData("text/plain");
        this.searchBoxApi.startCapturingKeyStrokes(t)
    }
    onDocumentKeyDown(e) {
        (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "v" || e.ctrlKey || e.metaKey || e.altKey || e.key.length !== 1 || e.key.trim() === "" || (e.preventDefault(),
        this.searchBoxApi.isKeyCaptureEnabled || this.searchBoxApi.startCapturingKeyStrokes(e.key))
    }
    onPrefsChanged(e) {
        let t, i;
        for (let r of e)
            if (r.key === "ntp.layout_mode" ? t = r.value === 0 ? "focused" : "inspirational" : r.key === "ntp.quick_links_options" && (i = String(r.value)),
            t !== void 0 && i !== void 0)
                break;
        t && document.body.setAttribute("data-layout", t),
        i && this.quicklinks.setAttribute("rows", i)
    }
}
;
customElements.define("ntp-shell", l);
var d = window.trustedTypes.createPolicy("fast-html", {
    createHTML: n => n
});
function a(n) {
    return new Promise( (o, e) => {
        let t = new XMLHttpRequest;
        t.onreadystatechange = function() {
            this.readyState === 4 && (this.status === 200 ? o(d.createHTML(t.responseText)) : e(this.status))
        }
        ,
        t.onerror = function() {
            e(t.statusText)
        }
        ,
        t.open("GET", n, !0),
        t.send()
    }
    )
}
var u = class extends HTMLElement {
    constructor(e=a) {
        super();
        this.webuiFetch = e
    }
    static get observedAttributes() {
        return ["rows"]
    }
    async attributeChangedCallback(e, t, i) {
        if (e === "rows") {
            if (i !== "0" && !this.children.length) {
                let r = await this.webuiFetch("./quicklinks-partial.html");
                this.innerHTML = r
            }
            this.importPartial(i)
        }
    }
    importPartial(e) {
        import("./quicklinks-partial-RKQOZ6ED.js").then( () => {
            this.querySelector("quicklinks-container")?.setAttribute("rows", e)
        }
        )
    }
}
;
customElements.define("ntp-quicklinks", u);
var s = class extends HTMLElement {
    constructor() {
        super();
        this.initialized = !1;
        this.addEventListener("toggle", e => this.onToggle(e))
    }
    static get observedAttributes() {
        return ["popover-endpoint"]
    }
    onToggle(e) {
        e.newState === "open" ? this.load().then( () => {
            this.onVisible(),
            this.initialized || (this.initialized = !0),
            this.dispatchEvent(new CustomEvent("shown"))
        }
        ) : this.dispatchEvent(new CustomEvent("hidden"))
    }
    async load() {
        this.initialized || this.popoverEndpoint && await a(this.popoverEndpoint).then(e => {
            this.innerHTML = e
        }
        )
    }
    attributeChangedCallback(e, t, i) {
        e === "popover-endpoint" && (this.popoverEndpoint = i)
    }
    onVisible() {}
}
;
var c = class extends s {
}
;
customElements.define("ntp-waffle", c);
var p = class extends s {
    onVisible() {
        this.initialized || this.importPartial()
    }
    importPartial() {
        import("./settings-partial-PJSIRZM3.js")
    }
}
;
customElements.define("ntp-settings", p);
h("webui-new-tab");
requestIdleCallback( () => import("./telemetry-6PICGFZG.js"));
