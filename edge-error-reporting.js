function g(o) {
    u(o),
    p(Error)
}
function u(o) {
    window.onerror = (r, e, n, t, i) => {
        let l = {
            column: t,
            component: o,
            line: n,
            message: i?.message ?? "",
            name: i?.name ?? "",
            source_url: e,
            stack: i?.stack
        };
        chrome.errorReporting.reportError(l)
    }
}
function c(o) {
    let r = new Map;
    for (let e of o) {
        let n = e.getFileName()
          , t = e.getScriptHash?.();
        n && t && r.set(n, t)
    }
    if (r.size) {
        let e = ["", "Source modules:"];
        for (let[n,t] of r.entries())
            e.push(`    ${n} ${t}`);
        return e.join(`
`)
    }
}
var a;
function s(o, r) {
    let e;
    return a ? e = a.apply(Error, [o, r]) : e = o.stack,
    c(r) ? e + `
` + c(r) : e
}
function p(o) {
    let r = o;
    if (r.prepareStackTrace === e || r.prepareStackTrace === s)
        return;
    function e(n, t) {
        if (t.length > 0) {
            if ("getScriptHash" in t[0].constructor.prototype)
                return r.prepareStackTrace = s,
                s.apply(r, [n, t]);
            r.prepareStackTrace = a
        }
        return typeof a == "function" ? a.apply(r, [n, t]) : n.stack
    }
    a = r.prepareStackTrace,
    r.prepareStackTrace = e
}
export {g as hookErrorReporting};
