const s="".replace(/\/$/,"");function n(t){if(!t)return"";if(/^https?:\/\//.test(t))return t;const e=t.startsWith("/")?t:`/${t}`;return`${s}${e}`}export{n as r};
