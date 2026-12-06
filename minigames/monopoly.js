/** Monopoly v7.1 — registerGame adapter for the LodeRunner-style host.
 * Original gameplay source retained in monopolyOriginalRuntime; draft basket overflow fixed.
 * A same-origin iframe keeps the original DOM, styles, global handlers, audio and timers isolated.
 */
(function () {
    'use strict';
    const DOCUMENT_START = "<!DOCTYPE html>\n<html lang=\"ru\">\n<head>\n    <meta charset=\"UTF-8\">\n    <meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\">\n    <title>Монополия — Браузерная экономическая стратегия</title>\n    <link rel=\"icon\" type=\"image/svg+xml\" href=\"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%2064%2064%22%3E%3Cdefs%3E%3ClinearGradient%20id%3D%22bg%22%20x1%3D%220%22%20y1%3D%220%22%20x2%3D%221%22%20y2%3D%221%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%231e293b%22/%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%230f172a%22/%3E%3C/linearGradient%3E%3ClinearGradient%20id%3D%22gold%22%20x1%3D%220%22%20y1%3D%220%22%20x2%3D%221%22%20y2%3D%221%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23fde047%22/%3E%3Cstop%20offset%3D%2250%25%22%20stop-color%3D%22%23f59e0b%22/%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%23b45309%22/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect%20x%3D%223%22%20y%3D%223%22%20width%3D%2258%22%20height%3D%2258%22%20rx%3D%2215%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22url%28%23gold%29%22%20stroke-width%3D%223.5%22/%3E%3Cpath%20d%3D%22M19%2036%20L22%2016%20C22%2014%2025%2013%2032%2013%20C39%2013%2042%2014%2042%2016%20L45%2036%20Z%22%20fill%3D%22%23f8fafc%22/%3E%3Crect%20x%3D%2220.5%22%20y%3D%2230%22%20width%3D%2223%22%20height%3D%225.5%22%20rx%3D%221.5%22%20fill%3D%22url%28%23gold%29%22/%3E%3Cellipse%20cx%3D%2232%22%20cy%3D%2237.5%22%20rx%3D%2221%22%20ry%3D%224.5%22%20fill%3D%22%23e2e8f0%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%221.5%22/%3E%3Ccircle%20cx%3D%2247%22%20cy%3D%2246%22%20r%3D%2210%22%20fill%3D%22url%28%23gold%29%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222%22/%3E%3Ctext%20x%3D%2247%22%20y%3D%2250.5%22%20text-anchor%3D%22middle%22%20font-family%3D%22Arial%2Csans-serif%22%20font-weight%3D%22900%22%20font-size%3D%2212%22%20fill%3D%22%230f172a%22%3E%D0%9C%3C/text%3E%3C/svg%3E\">\n    <style id=\"monopoly-offline-css\">\n/*! tailwindcss v4.1.10 | MIT License | https://tailwindcss.com */\n@layer properties;\n@layer theme, base, components, utilities;\n@layer theme {\n  :root, :host {\n    --font-sans: ui-sans-serif, system-ui, sans-serif, \"Apple Color Emoji\",\n      \"Segoe UI Emoji\", \"Segoe UI Symbol\", \"Noto Color Emoji\";\n    --font-serif: ui-serif, Georgia, Cambria, \"Times New Roman\", Times, serif;\n    --font-mono: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, \"Liberation Mono\",\n      \"Courier New\", monospace;\n    --color-red-50: oklch(97.1% 0.013 17.38);\n    --color-red-100: oklch(93.6% 0.032 17.717);\n    --color-red-200: oklch(88.5% 0.062 18.334);\n    --color-red-300: oklch(80.8% 0.114 19.571);\n    --color-red-400: oklch(70.4% 0.191 22.216);\n    --color-red-500: oklch(63.7% 0.237 25.331);\n    --color-red-600: oklch(57.7% 0.245 27.325);\n    --color-red-700: oklch(50.5% 0.213 27.518);\n    --color-red-800: oklch(44.4% 0.177 26.899);\n    --color-red-900: oklch(39.6% 0.141 25.723);\n    --color-red-950: oklch(25.8% 0.092 26.042);\n    --color-orange-500: oklch(70.5% 0.213 47.604);\n    --color-orange-700: oklch(55.3% 0.195 38.402);\n    --color-amber-50: oklch(98.7% 0.022 95.277);\n    --color-amber-100: oklch(96.2% 0.059 95.617);\n    --color-amber-200: oklch(92.4% 0.12 95.746);\n    --color-amber-300: oklch(87.9% 0.169 91.605);\n    --color-amber-400: oklch(82.8% 0.189 84.429);\n    --color-amber-500: oklch(76.9% 0.188 70.08);\n    --color-amber-600: oklch(66.6% 0.179 58.318);\n    --color-amber-700: oklch(55.5% 0.163 48.998);\n    --color-amber-800: oklch(47.3% 0.137 46.201);\n    --color-amber-900: oklch(41.4% 0.112 45.904);\n    --color-amber-950: oklch(27.9% 0.077 45.635);\n    --color-yellow-300: oklch(90.5% 0.182 98.111);\n    --color-lime-400: oklch(84.1% 0.238 128.85);\n    --color-lime-500: oklch(76.8% 0.233 130.85);\n    --color-green-900: oklch(39.3% 0.095 152.535);\n    --color-green-950: oklch(26.6% 0.065 152.934);\n    --color-emerald-50: oklch(97.9% 0.021 166.113);\n    --color-emerald-200: oklch(90.5% 0.093 164.15);\n    --color-emerald-300: oklch(84.5% 0.143 164.978);\n    --color-emerald-400: oklch(76.5% 0.177 163.223);\n    --color-emerald-500: oklch(69.6% 0.17 162.48);\n    --color-emerald-600: oklch(59.6% 0.145 163.225);\n    --color-emerald-700: oklch(50.8% 0.118 165.612);\n    --color-emerald-800: oklch(43.2% 0.095 166.913);\n    --color-emerald-900: oklch(37.8% 0.077 168.94);\n    --color-emerald-950: oklch(26.2% 0.051 172.552);\n    --color-cyan-700: oklch(52% 0.105 223.128);\n    --color-sky-200: oklch(90.1% 0.058 230.902);\n    --color-sky-300: oklch(82.8% 0.111 230.318);\n    --color-sky-400: oklch(74.6% 0.16 232.661);\n    --color-sky-500: oklch(68.5% 0.169 237.323);\n    --color-sky-600: oklch(58.8% 0.158 241.966);\n    --color-sky-700: oklch(50% 0.134 242.749);\n    --color-sky-800: oklch(44.3% 0.11 240.79);\n    --color-sky-900: oklch(39.1% 0.09 240.876);\n    --color-blue-300: oklch(80.9% 0.105 251.813);\n    --color-blue-500: oklch(62.3% 0.214 259.815);\n    --color-blue-600: oklch(54.6% 0.245 262.881);\n    --color-blue-700: oklch(48.8% 0.243 264.376);\n    --color-blue-800: oklch(42.4% 0.199 265.638);\n    --color-blue-900: oklch(37.9% 0.146 265.522);\n    --color-blue-950: oklch(28.2% 0.091 267.935);\n    --color-indigo-100: oklch(93% 0.034 272.788);\n    --color-indigo-200: oklch(87% 0.065 274.039);\n    --color-indigo-300: oklch(78.5% 0.115 274.713);\n    --color-indigo-400: oklch(67.3% 0.182 276.935);\n    --color-indigo-500: oklch(58.5% 0.233 277.117);\n    --color-indigo-600: oklch(51.1% 0.262 276.966);\n    --color-indigo-700: oklch(45.7% 0.24 277.023);\n    --color-indigo-900: oklch(35.9% 0.144 278.697);\n    --color-indigo-950: oklch(25.7% 0.09 281.288);\n    --color-purple-200: oklch(90.2% 0.063 306.703);\n    --color-purple-300: oklch(82.7% 0.119 306.383);\n    --color-purple-500: oklch(62.7% 0.265 303.9);\n    --color-purple-600: oklch(55.8% 0.288 302.321);\n    --color-purple-700: oklch(49.6% 0.265 301.924);\n    --color-purple-900: oklch(38.1% 0.176 304.987);\n    --color-pink-600: oklch(59.2% 0.249 0.584);\n    --color-rose-100: oklch(94.1% 0.03 12.58);\n    --color-rose-200: oklch(89.2% 0.058 10.001);\n    --color-rose-300: oklch(81% 0.117 11.638);\n    --color-rose-400: oklch(71.2% 0.194 13.428);\n    --color-rose-500: oklch(64.5% 0.246 16.439);\n    --color-rose-600: oklch(58.6% 0.253 17.585);\n    --color-rose-700: oklch(51.4% 0.222 16.935);\n    --color-rose-900: oklch(41% 0.159 10.272);\n    --color-rose-950: oklch(27.1% 0.105 12.094);\n    --color-slate-50: oklch(98.4% 0.003 247.858);\n    --color-slate-100: oklch(96.8% 0.007 247.896);\n    --color-slate-200: oklch(92.9% 0.013 255.508);\n    --color-slate-300: oklch(86.9% 0.022 252.894);\n    --color-slate-400: oklch(70.4% 0.04 256.788);\n    --color-slate-500: oklch(55.4% 0.046 257.417);\n    --color-slate-600: oklch(44.6% 0.043 257.281);\n    --color-slate-700: oklch(37.2% 0.044 257.287);\n    --color-slate-800: oklch(27.9% 0.041 260.031);\n    --color-slate-900: oklch(20.8% 0.042 265.755);\n    --color-slate-950: oklch(12.9% 0.042 264.695);\n    --color-black: #000;\n    --color-white: #fff;\n    --spacing: 0.25rem;\n    --container-md: 28rem;\n    --container-2xl: 42rem;\n    --container-6xl: 72rem;\n    --text-xs: 0.75rem;\n    --text-xs--line-height: calc(1 / 0.75);\n    --text-sm: 0.875rem;\n    --text-sm--line-height: calc(1.25 / 0.875);\n    --text-base: 1rem;\n    --text-base--line-height: calc(1.5 / 1);\n    --text-lg: 1.125rem;\n    --text-lg--line-height: calc(1.75 / 1.125);\n    --text-xl: 1.25rem;\n    --text-xl--line-height: calc(1.75 / 1.25);\n    --text-2xl: 1.5rem;\n    --text-2xl--line-height: calc(2 / 1.5);\n    --text-3xl: 1.875rem;\n    --text-3xl--line-height: calc(2.25 / 1.875);\n    --text-4xl: 2.25rem;\n    --text-4xl--line-height: calc(2.5 / 2.25);\n    --text-5xl: 3rem;\n    --text-5xl--line-height: 1;\n    --font-weight-normal: 400;\n    --font-weight-semibold: 600;\n    --font-weight-bold: 700;\n    --font-weight-extrabold: 800;\n    --font-weight-black: 900;\n    --tracking-tighter: -0.05em;\n    --tracking-tight: -0.025em;\n    --tracking-normal: 0em;\n    --tracking-wide: 0.025em;\n    --tracking-wider: 0.05em;\n    --tracking-widest: 0.1em;\n    --leading-tight: 1.25;\n    --leading-snug: 1.375;\n    --leading-relaxed: 1.625;\n    --radius-xs: 0.125rem;\n    --radius-md: 0.375rem;\n    --radius-lg: 0.5rem;\n    --radius-xl: 0.75rem;\n    --radius-2xl: 1rem;\n    --ease-in-out: cubic-bezier(0.4, 0, 0.2, 1);\n    --animate-pulse: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;\n    --blur-xs: 4px;\n    --default-transition-duration: 150ms;\n    --default-transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1);\n    --default-font-family: var(--font-sans);\n    --default-mono-font-family: var(--font-mono);\n  }\n}\n@layer base {\n  *, ::after, ::before, ::backdrop, ::file-selector-button {\n    box-sizing: border-box;\n    margin: 0;\n    padding: 0;\n    border: 0 solid;\n  }\n  html, :host {\n    line-height: 1.5;\n    -webkit-text-size-adjust: 100%;\n    tab-size: 4;\n    font-family: var(--default-font-family, ui-sans-serif, system-ui, sans-serif, \"Apple Color Emoji\", \"Segoe UI Emoji\", \"Segoe UI Symbol\", \"Noto Color Emoji\");\n    font-feature-settings: var(--default-font-feature-settings, normal);\n    font-variation-settings: var(--default-font-variation-settings, normal);\n    -webkit-tap-highlight-color: transparent;\n  }\n  hr {\n    height: 0;\n    color: inherit;\n    border-top-width: 1px;\n  }\n  abbr:where([title]) {\n    -webkit-text-decoration: underline dotted;\n    text-decoration: underline dotted;\n  }\n  h1, h2, h3, h4, h5, h6 {\n    font-size: inherit;\n    font-weight: inherit;\n  }\n  a {\n    color: inherit;\n    -webkit-text-decoration: inherit;\n    text-decoration: inherit;\n  }\n  b, strong {\n    font-weight: bolder;\n  }\n  code, kbd, samp, pre {\n    font-family: var(--default-mono-font-family, ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, \"Liberation Mono\", \"Courier New\", monospace);\n    font-feature-settings: var(--default-mono-font-feature-settings, normal);\n    font-variation-settings: var(--default-mono-font-variation-settings, normal);\n    font-size: 1em;\n  }\n  small {\n    font-size: 80%;\n  }\n  sub, sup {\n    font-size: 75%;\n    line-height: 0;\n    position: relative;\n    vertical-align: baseline;\n  }\n  sub {\n    bottom: -0.25em;\n  }\n  sup {\n    top: -0.5em;\n  }\n  table {\n    text-indent: 0;\n    border-color: inherit;\n    border-collapse: collapse;\n  }\n  :-moz-focusring {\n    outline: auto;\n  }\n  progress {\n    vertical-align: baseline;\n  }\n  summary {\n    display: list-item;\n  }\n  ol, ul, menu {\n    list-style: none;\n  }\n  img, svg, video, canvas, audio, iframe, embed, object {\n    display: block;\n    vertical-align: middle;\n  }\n  img, video {\n    max-width: 100%;\n    height: auto;\n  }\n  button, input, select, optgroup, textarea, ::file-selector-button {\n    font: inherit;\n    font-feature-settings: inherit;\n    font-variation-settings: inherit;\n    letter-spacing: inherit;\n    color: inherit;\n    border-radius: 0;\n    background-color: transparent;\n    opacity: 1;\n  }\n  :where(select:is([multiple], [size])) optgroup {\n    font-weight: bolder;\n  }\n  :where(select:is([multiple], [size])) optgroup option {\n    padding-inline-start: 20px;\n  }\n  ::file-selector-button {\n    margin-inline-end: 4px;\n  }\n  ::placeholder {\n    opacity: 1;\n  }\n  @supports (not (-webkit-appearance: -apple-pay-button))  or (contain-intrinsic-size: 1px) {\n    ::placeholder {\n      color: currentcolor;\n      @supports (color: color-mix(in lab, red, red)) {\n        color: color-mix(in oklab, currentcolor 50%, transparent);\n      }\n    }\n  }\n  textarea {\n    resize: vertical;\n  }\n  ::-webkit-search-decoration {\n    -webkit-appearance: none;\n  }\n  ::-webkit-date-and-time-value {\n    min-height: 1lh;\n    text-align: inherit;\n  }\n  ::-webkit-datetime-edit {\n    display: inline-flex;\n  }\n  ::-webkit-datetime-edit-fields-wrapper {\n    padding: 0;\n  }\n  ::-webkit-datetime-edit, ::-webkit-datetime-edit-year-field, ::-webkit-datetime-edit-month-field, ::-webkit-datetime-edit-day-field, ::-webkit-datetime-edit-hour-field, ::-webkit-datetime-edit-minute-field, ::-webkit-datetime-edit-second-field, ::-webkit-datetime-edit-millisecond-field, ::-webkit-datetime-edit-meridiem-field {\n    padding-block: 0;\n  }\n  :-moz-ui-invalid {\n    box-shadow: none;\n  }\n  button, input:where([type=\"button\"], [type=\"reset\"], [type=\"submit\"]), ::file-selector-button {\n    appearance: button;\n  }\n  ::-webkit-inner-spin-button, ::-webkit-outer-spin-button {\n    height: auto;\n  }\n  [hidden]:where(:not([hidden=\"until-found\"])) {\n    display: none !important;\n  }\n}\n@layer utilities {\n  .pointer-events-none {\n    pointer-events: none;\n  }\n  .absolute {\n    position: absolute;\n  }\n  .fixed {\n    position: fixed;\n  }\n  .relative {\n    position: relative;\n  }\n  .inset-0 {\n    inset: calc(var(--spacing) * 0);\n  }\n  .inset-2 {\n    inset: calc(var(--spacing) * 2);\n  }\n  .top-0 {\n    top: calc(var(--spacing) * 0);\n  }\n  .top-0\\.5 {\n    top: calc(var(--spacing) * 0.5);\n  }\n  .top-1\\.5 {\n    top: calc(var(--spacing) * 1.5);\n  }\n  .top-2 {\n    top: calc(var(--spacing) * 2);\n  }\n  .top-11 {\n    top: calc(var(--spacing) * 11);\n  }\n  .-right-1\\.5 {\n    right: calc(var(--spacing) * -1.5);\n  }\n  .right-0\\.5 {\n    right: calc(var(--spacing) * 0.5);\n  }\n  .right-1\\.5 {\n    right: calc(var(--spacing) * 1.5);\n  }\n  .right-2 {\n    right: calc(var(--spacing) * 2);\n  }\n  .-bottom-1\\.5 {\n    bottom: calc(var(--spacing) * -1.5);\n  }\n  .bottom-0 {\n    bottom: calc(var(--spacing) * 0);\n  }\n  .bottom-1\\.5 {\n    bottom: calc(var(--spacing) * 1.5);\n  }\n  .bottom-3 {\n    bottom: calc(var(--spacing) * 3);\n  }\n  .left-0\\.5 {\n    left: calc(var(--spacing) * 0.5);\n  }\n  .left-1\\.5 {\n    left: calc(var(--spacing) * 1.5);\n  }\n  .left-1\\/2 {\n    left: calc(1/2 * 100%);\n  }\n  .left-3 {\n    left: calc(var(--spacing) * 3);\n  }\n  .z-10 {\n    z-index: 10;\n  }\n  .z-20 {\n    z-index: 20;\n  }\n  .z-30 {\n    z-index: 30;\n  }\n  .z-40 {\n    z-index: 40;\n  }\n  .z-50 {\n    z-index: 50;\n  }\n  .col-span-2 {\n    grid-column: span 2 / span 2;\n  }\n  .col-span-3 {\n    grid-column: span 3 / span 3;\n  }\n  .container {\n    width: 100%;\n    @media (width >= 40rem) {\n      max-width: 40rem;\n    }\n    @media (width >= 48rem) {\n      max-width: 48rem;\n    }\n    @media (width >= 64rem) {\n      max-width: 64rem;\n    }\n    @media (width >= 80rem) {\n      max-width: 80rem;\n    }\n    @media (width >= 96rem) {\n      max-width: 96rem;\n    }\n  }\n  .my-1 {\n    margin-block: calc(var(--spacing) * 1);\n  }\n  .my-2 {\n    margin-block: calc(var(--spacing) * 2);\n  }\n  .my-auto {\n    margin-block: auto;\n  }\n  .mt-0\\.5 {\n    margin-top: calc(var(--spacing) * 0.5);\n  }\n  .mt-1 {\n    margin-top: calc(var(--spacing) * 1);\n  }\n  .mt-1\\.5 {\n    margin-top: calc(var(--spacing) * 1.5);\n  }\n  .mt-2 {\n    margin-top: calc(var(--spacing) * 2);\n  }\n  .mt-2\\.5 {\n    margin-top: calc(var(--spacing) * 2.5);\n  }\n  .mt-3 {\n    margin-top: calc(var(--spacing) * 3);\n  }\n  .mt-auto {\n    margin-top: auto;\n  }\n  .mb-0\\.5 {\n    margin-bottom: calc(var(--spacing) * 0.5);\n  }\n  .mb-1 {\n    margin-bottom: calc(var(--spacing) * 1);\n  }\n  .mb-1\\.5 {\n    margin-bottom: calc(var(--spacing) * 1.5);\n  }\n  .mb-2 {\n    margin-bottom: calc(var(--spacing) * 2);\n  }\n  .mb-3 {\n    margin-bottom: calc(var(--spacing) * 3);\n  }\n  .mb-4 {\n    margin-bottom: calc(var(--spacing) * 4);\n  }\n  .mb-5 {\n    margin-bottom: calc(var(--spacing) * 5);\n  }\n  .ml-1 {\n    margin-left: calc(var(--spacing) * 1);\n  }\n  .ml-2 {\n    margin-left: calc(var(--spacing) * 2);\n  }\n  .block {\n    display: block;\n  }\n  .flex {\n    display: flex;\n  }\n  .grid {\n    display: grid;\n  }\n  .hidden {\n    display: none;\n  }\n  .inline-block {\n    display: inline-block;\n  }\n  .inline-flex {\n    display: inline-flex;\n  }\n  .h-1\\.5 {\n    height: calc(var(--spacing) * 1.5);\n  }\n  .h-2 {\n    height: calc(var(--spacing) * 2);\n  }\n  .h-2\\.5 {\n    height: calc(var(--spacing) * 2.5);\n  }\n  .h-3 {\n    height: calc(var(--spacing) * 3);\n  }\n  .h-3\\.5 {\n    height: calc(var(--spacing) * 3.5);\n  }\n  .h-4 {\n    height: calc(var(--spacing) * 4);\n  }\n  .h-5 {\n    height: calc(var(--spacing) * 5);\n  }\n  .h-6 {\n    height: calc(var(--spacing) * 6);\n  }\n  .h-7 {\n    height: calc(var(--spacing) * 7);\n  }\n  .h-8 {\n    height: calc(var(--spacing) * 8);\n  }\n  .h-9 {\n    height: calc(var(--spacing) * 9);\n  }\n  .h-10 {\n    height: calc(var(--spacing) * 10);\n  }\n  .h-11 {\n    height: calc(var(--spacing) * 11);\n  }\n  .h-12 {\n    height: calc(var(--spacing) * 12);\n  }\n  .h-24 {\n    height: calc(var(--spacing) * 24);\n  }\n  .h-full {\n    height: 100%;\n  }\n  .h-screen {\n    height: 100vh;\n  }\n  .max-h-32 {\n    max-height: calc(var(--spacing) * 32);\n  }\n  .max-h-60 {\n    max-height: calc(var(--spacing) * 60);\n  }\n  .max-h-\\[58vh\\] {\n    max-height: 58vh;\n  }\n  .max-h-\\[68vh\\] {\n    max-height: 68vh;\n  }\n  .max-h-\\[70vh\\] {\n    max-height: 70vh;\n  }\n  .max-h-\\[75vh\\] {\n    max-height: 75vh;\n  }\n  .max-h-\\[82vh\\] {\n    max-height: 82vh;\n  }\n  .max-h-\\[340px\\] {\n    max-height: 340px;\n  }\n  .min-h-\\[62px\\] {\n    min-height: 62px;\n  }\n  .min-h-screen {\n    min-height: 100vh;\n  }\n  .w-0\\.5 {\n    width: calc(var(--spacing) * 0.5);\n  }\n  .w-1 {\n    width: calc(var(--spacing) * 1);\n  }\n  .w-2\\.5 {\n    width: calc(var(--spacing) * 2.5);\n  }\n  .w-3 {\n    width: calc(var(--spacing) * 3);\n  }\n  .w-4 {\n    width: calc(var(--spacing) * 4);\n  }\n  .w-5 {\n    width: calc(var(--spacing) * 5);\n  }\n  .w-6 {\n    width: calc(var(--spacing) * 6);\n  }\n  .w-7 {\n    width: calc(var(--spacing) * 7);\n  }\n  .w-8 {\n    width: calc(var(--spacing) * 8);\n  }\n  .w-9 {\n    width: calc(var(--spacing) * 9);\n  }\n  .w-10 {\n    width: calc(var(--spacing) * 10);\n  }\n  .w-11 {\n    width: calc(var(--spacing) * 11);\n  }\n  .w-24 {\n    width: calc(var(--spacing) * 24);\n  }\n  .w-full {\n    width: 100%;\n  }\n  .w-screen {\n    width: 100vw;\n  }\n  .max-w-2xl {\n    max-width: var(--container-2xl);\n  }\n  .max-w-6xl {\n    max-width: var(--container-6xl);\n  }\n  .max-w-\\[68px\\] {\n    max-width: 68px;\n  }\n  .max-w-\\[130px\\] {\n    max-width: 130px;\n  }\n  .max-w-\\[230px\\] {\n    max-width: 230px;\n  }\n  .max-w-\\[270px\\] {\n    max-width: 270px;\n  }\n  .max-w-full {\n    max-width: 100%;\n  }\n  .max-w-md {\n    max-width: var(--container-md);\n  }\n  .min-w-0 {\n    min-width: calc(var(--spacing) * 0);\n  }\n  .flex-1 {\n    flex: 1;\n  }\n  .shrink-0 {\n    flex-shrink: 0;\n  }\n  .scale-90 {\n    --tw-scale-x: 90%;\n    --tw-scale-y: 90%;\n    --tw-scale-z: 90%;\n    scale: var(--tw-scale-x) var(--tw-scale-y);\n  }\n  .scale-\\[1\\.01\\] {\n    scale: 1.01;\n  }\n  .transform {\n    transform: var(--tw-rotate-x,) var(--tw-rotate-y,) var(--tw-rotate-z,) var(--tw-skew-x,) var(--tw-skew-y,);\n  }\n  .animate-pulse {\n    animation: var(--animate-pulse);\n  }\n  .cursor-not-allowed {\n    cursor: not-allowed;\n  }\n  .cursor-pointer {\n    cursor: pointer;\n  }\n  .resize {\n    resize: both;\n  }\n  .grid-cols-1 {\n    grid-template-columns: repeat(1, minmax(0, 1fr));\n  }\n  .grid-cols-2 {\n    grid-template-columns: repeat(2, minmax(0, 1fr));\n  }\n  .grid-cols-3 {\n    grid-template-columns: repeat(3, minmax(0, 1fr));\n  }\n  .grid-rows-3 {\n    grid-template-rows: repeat(3, minmax(0, 1fr));\n  }\n  .flex-col {\n    flex-direction: column;\n  }\n  .flex-wrap {\n    flex-wrap: wrap;\n  }\n  .items-center {\n    align-items: center;\n  }\n  .items-end {\n    align-items: flex-end;\n  }\n  .items-start {\n    align-items: flex-start;\n  }\n  .justify-between {\n    justify-content: space-between;\n  }\n  .justify-center {\n    justify-content: center;\n  }\n  .gap-0\\.5 {\n    gap: calc(var(--spacing) * 0.5);\n  }\n  .gap-1 {\n    gap: calc(var(--spacing) * 1);\n  }\n  .gap-1\\.5 {\n    gap: calc(var(--spacing) * 1.5);\n  }\n  .gap-2 {\n    gap: calc(var(--spacing) * 2);\n  }\n  .gap-2\\.5 {\n    gap: calc(var(--spacing) * 2.5);\n  }\n  .gap-3 {\n    gap: calc(var(--spacing) * 3);\n  }\n  .gap-3\\.5 {\n    gap: calc(var(--spacing) * 3.5);\n  }\n  .gap-4 {\n    gap: calc(var(--spacing) * 4);\n  }\n  .space-y-0\\.5 {\n    :where(& > :not(:last-child)) {\n      --tw-space-y-reverse: 0;\n      margin-block-start: calc(calc(var(--spacing) * 0.5) * var(--tw-space-y-reverse));\n      margin-block-end: calc(calc(var(--spacing) * 0.5) * calc(1 - var(--tw-space-y-reverse)));\n    }\n  }\n  .space-y-1 {\n    :where(& > :not(:last-child)) {\n      --tw-space-y-reverse: 0;\n      margin-block-start: calc(calc(var(--spacing) * 1) * var(--tw-space-y-reverse));\n      margin-block-end: calc(calc(var(--spacing) * 1) * calc(1 - var(--tw-space-y-reverse)));\n    }\n  }\n  .space-y-1\\.5 {\n    :where(& > :not(:last-child)) {\n      --tw-space-y-reverse: 0;\n      margin-block-start: calc(calc(var(--spacing) * 1.5) * var(--tw-space-y-reverse));\n      margin-block-end: calc(calc(var(--spacing) * 1.5) * calc(1 - var(--tw-space-y-reverse)));\n    }\n  }\n  .space-y-2 {\n    :where(& > :not(:last-child)) {\n      --tw-space-y-reverse: 0;\n      margin-block-start: calc(calc(var(--spacing) * 2) * var(--tw-space-y-reverse));\n      margin-block-end: calc(calc(var(--spacing) * 2) * calc(1 - var(--tw-space-y-reverse)));\n    }\n  }\n  .space-y-2\\.5 {\n    :where(& > :not(:last-child)) {\n      --tw-space-y-reverse: 0;\n      margin-block-start: calc(calc(var(--spacing) * 2.5) * var(--tw-space-y-reverse));\n      margin-block-end: calc(calc(var(--spacing) * 2.5) * calc(1 - var(--tw-space-y-reverse)));\n    }\n  }\n  .space-y-3 {\n    :where(& > :not(:last-child)) {\n      --tw-space-y-reverse: 0;\n      margin-block-start: calc(calc(var(--spacing) * 3) * var(--tw-space-y-reverse));\n      margin-block-end: calc(calc(var(--spacing) * 3) * calc(1 - var(--tw-space-y-reverse)));\n    }\n  }\n  .space-y-3\\.5 {\n    :where(& > :not(:last-child)) {\n      --tw-space-y-reverse: 0;\n      margin-block-start: calc(calc(var(--spacing) * 3.5) * var(--tw-space-y-reverse));\n      margin-block-end: calc(calc(var(--spacing) * 3.5) * calc(1 - var(--tw-space-y-reverse)));\n    }\n  }\n  .space-y-4 {\n    :where(& > :not(:last-child)) {\n      --tw-space-y-reverse: 0;\n      margin-block-start: calc(calc(var(--spacing) * 4) * var(--tw-space-y-reverse));\n      margin-block-end: calc(calc(var(--spacing) * 4) * calc(1 - var(--tw-space-y-reverse)));\n    }\n  }\n  .self-end {\n    align-self: flex-end;\n  }\n  .truncate {\n    overflow: hidden;\n    text-overflow: ellipsis;\n    white-space: nowrap;\n  }\n  .overflow-hidden {\n    overflow: hidden;\n  }\n  .overflow-visible {\n    overflow: visible;\n  }\n  .overflow-y-auto {\n    overflow-y: auto;\n  }\n  .rounded {\n    border-radius: 0.25rem;\n  }\n  .rounded-2xl {\n    border-radius: var(--radius-2xl);\n  }\n  .rounded-full {\n    border-radius: calc(infinity * 1px);\n  }\n  .rounded-lg {\n    border-radius: var(--radius-lg);\n  }\n  .rounded-md {\n    border-radius: var(--radius-md);\n  }\n  .rounded-xl {\n    border-radius: var(--radius-xl);\n  }\n  .rounded-xs {\n    border-radius: var(--radius-xs);\n  }\n  .border {\n    border-style: var(--tw-border-style);\n    border-width: 1px;\n  }\n  .border-2 {\n    border-style: var(--tw-border-style);\n    border-width: 2px;\n  }\n  .border-4 {\n    border-style: var(--tw-border-style);\n    border-width: 4px;\n  }\n  .border-t {\n    border-top-style: var(--tw-border-style);\n    border-top-width: 1px;\n  }\n  .border-b {\n    border-bottom-style: var(--tw-border-style);\n    border-bottom-width: 1px;\n  }\n  .border-\\[\\#f5b041\\] {\n    border-color: #f5b041;\n  }\n  .border-amber-300 {\n    border-color: var(--color-amber-300);\n  }\n  .border-amber-400 {\n    border-color: var(--color-amber-400);\n  }\n  .border-amber-400\\/40 {\n    border-color: color-mix(in srgb, oklch(82.8% 0.189 84.429) 40%, transparent);\n    @supports (color: color-mix(in lab, red, red)) {\n      border-color: color-mix(in oklab, var(--color-amber-400) 40%, transparent);\n    }\n  }\n  .border-amber-400\\/60 {\n    border-color: color-mix(in srgb, oklch(82.8% 0.189 84.429) 60%, transparent);\n    @supports (color: color-mix(in lab, red, red)) {\n      border-color: color-mix(in oklab, var(--color-amber-400) 60%, transparent);\n    }\n  }\n  .border-amber-400\\/70 {\n    border-color: color-mix(in srgb, oklch(82.8% 0.189 84.429) 70%, transparent);\n    @supports (color: color-mix(in lab, red, red)) {\n      border-color: color-mix(in oklab, var(--color-amber-400) 70%, transparent);\n    }\n  }\n  .border-amber-400\\/80 {\n    border-color: color-mix(in srgb, oklch(82.8% 0.189 84.429) 80%, transparent);\n    @supports (color: color-mix(in lab, red, red)) {\n      border-color: color-mix(in oklab, var(--color-amber-400) 80%, transparent);\n    }\n  }\n  .border-amber-500\\/25 {\n    border-color: color-mix(in srgb, oklch(76.9% 0.188 70.08) 25%, transparent);\n    @supports (color: color-mix(in lab, red, red)) {\n      border-color: color-mix(in oklab, var(--color-amber-500) 25%, transparent);\n    }\n  }\n  .border-amber-500\\/40 {\n    border-color: color-mix(in srgb, oklch(76.9% 0.188 70.08) 40%, transparent);\n    @supports (color: color-mix(in lab, red, red)) {\n      border-color: color-mix(in oklab, var(--color-amber-500) 40%, transparent);\n    }\n  }\n  .border-black {\n    border-color: var(--color-black);\n  }\n  .border-black\\/40 {\n    border-color: color-mix(in srgb, #000 40%, transparent);\n    @supports (color: color-mix(in lab, red, red)) {\n      border-color: color-mix(in oklab, var(--color-black) 40%, transparent);\n    }\n  }\n  .border-blue-600 {\n    border-color: var(--color-blue-600);\n  }\n  .border-emerald-400 {\n    border-color: var(--color-emerald-400);\n  }\n  .border-emerald-500\\/40 {\n    border-color: color-mix(in srgb, oklch(69.6% 0.17 162.48) 40%, transparent);\n    @supports (color: color-mix(in lab, red, red)) {\n      border-color: color-mix(in oklab, var(--color-emerald-500) 40%, transparent);\n    }\n  }\n  .border-emerald-500\\/60 {\n    border-color: color-mix(in srgb, oklch(69.6% 0.17 162.48) 60%, transparent);\n    @supports (color: color-mix(in lab, red, red)) {\n      border-color: color-mix(in oklab, var(--color-emerald-500) 60%, transparent);\n    }\n  }\n  .border-emerald-700 {\n    border-color: var(--color-emerald-700);\n  }\n  .border-emerald-700\\/50 {\n    border-color: color-mix(in srgb, oklch(50.8% 0.118 165.612) 50%, transparent);\n    @supports (color: color-mix(in lab, red, red)) {\n      border-color: color-mix(in oklab, var(--color-emerald-700) 50%, transparent);\n    }\n  }\n  .border-green-900 {\n    border-color: var(--color-green-900);\n  }\n  .border-indigo-400\\/30 {\n    border-color: color-mix(in srgb, oklch(67.3% 0.182 276.935) 30%, transparent);\n    @supports (color: color-mix(in lab, red, red)) {\n      border-color: color-mix(in oklab, var(--color-indigo-400) 30%, transparent);\n    }\n  }\n  .border-indigo-400\\/40 {\n    border-color: color-mix(in srgb, oklch(67.3% 0.182 276.935) 40%, transparent);\n    @supports (color: color-mix(in lab, red, red)) {\n      border-color: color-mix(in oklab, var(--color-indigo-400) 40%, transparent);\n    }\n  }\n  .border-purple-500 {\n    border-color: var(--color-purple-500);\n  }\n  .border-red-200 {\n    border-color: var(--color-red-200);\n  }\n  .border-red-500 {\n    border-color: var(--color-red-500);\n  }\n  .border-red-600 {\n    border-color: var(--color-red-600);\n  }\n  .border-rose-400 {\n    border-color: var(--color-rose-400);\n  }\n  .border-rose-500 {\n    border-color: var(--color-rose-500);\n  }\n  .border-rose-500\\/40 {\n    border-color: color-mix(in srgb, oklch(64.5% 0.246 16.439) 40%, transparent);\n    @supports (color: color-mix(in lab, red, red)) {\n      border-color: color-mix(in oklab, var(--color-rose-500) 40%, transparent);\n    }\n  }\n  .border-rose-700\\/50 {\n    border-color: color-mix(in srgb, oklch(51.4% 0.222 16.935) 50%, transparent);\n    @supports (color: color-mix(in lab, red, red)) {\n      border-color: color-mix(in oklab, var(--color-rose-700) 50%, transparent);\n    }\n  }\n  .border-slate-200 {\n    border-color: var(--color-slate-200);\n  }\n  .border-slate-300 {\n    border-color: var(--color-slate-300);\n  }\n  .border-slate-700 {\n    border-color: var(--color-slate-700);\n  }\n  .border-slate-700\\/40 {\n    border-color: color-mix(in srgb, oklch(37.2% 0.044 257.287) 40%, transparent);\n    @supports (color: color-mix(in lab, red, red)) {\n      border-color: color-mix(in oklab, var(--color-slate-700) 40%, transparent);\n    }\n  }\n  .border-slate-900 {\n    border-color: var(--color-slate-900);\n  }\n  .border-slate-900\\/20 {\n    border-color: color-mix(in srgb, oklch(20.8% 0.042 265.755) 20%, transparent);\n    @supports (color: color-mix(in lab, red, red)) {\n      border-color: color-mix(in oklab, var(--color-slate-900) 20%, transparent);\n    }\n  }\n  .border-white {\n    border-color: var(--color-white);\n  }\n  .border-white\\/5 {\n    border-color: color-mix(in srgb, #fff 5%, transparent);\n    @supports (color: color-mix(in lab, red, red)) {\n      border-color: color-mix(in oklab, var(--color-white) 5%, transparent);\n    }\n  }\n  .border-white\\/10 {\n    border-color: color-mix(in srgb, #fff 10%, transparent);\n    @supports (color: color-mix(in lab, red, red)) {\n      border-color: color-mix(in oklab, var(--color-white) 10%, transparent);\n    }\n  }\n  .border-white\\/15 {\n    border-color: color-mix(in srgb, #fff 15%, transparent);\n    @supports (color: color-mix(in lab, red, red)) {\n      border-color: color-mix(in oklab, var(--color-white) 15%, transparent);\n    }\n  }\n  .border-white\\/20 {\n    border-color: color-mix(in srgb, #fff 20%, transparent);\n    @supports (color: color-mix(in lab, red, red)) {\n      border-color: color-mix(in oklab, var(--color-white) 20%, transparent);\n    }\n  }\n  .border-white\\/25 {\n    border-color: color-mix(in srgb, #fff 25%, transparent);\n    @supports (color: color-mix(in lab, red, red)) {\n      border-color: color-mix(in oklab, var(--color-white) 25%, transparent);\n    }\n  }\n  .bg-\\[\\#1a1012\\]\\/95 {\n    background-color: color-mix(in oklab, #1a1012 95%, transparent);\n  }\n  .bg-\\[\\#1da1f2\\] {\n    background-color: #1da1f2;\n  }\n  .bg-\\[\\#1e2125\\] {\n    background-color: #1e2125;\n  }\n  .bg-\\[\\#1e2125\\]\\/95 {\n    background-color: color-mix(in oklab, #1e2125 95%, transparent);\n  }\n  .bg-\\[\\#2f3338\\] {\n    background-color: #2f3338;\n  }\n  .bg-\\[\\#005a2b\\] {\n    background-color: #005a2b;\n  }\n  .bg-\\[\\#9aa3ad\\] {\n    background-color: #9aa3ad;\n  }\n  .bg-\\[\\#0077FF\\] {\n    background-color: #0077FF;\n  }\n  .bg-\\[\\#363a40\\] {\n    background-color: #363a40;\n  }\n  .bg-\\[\\#363a40\\]\\/40 {\n    background-color: color-mix(in oklab, #363a40 40%, transparent);\n  }\n  .bg-\\[\\#363a40\\]\\/80 {\n    background-color: color-mix(in oklab, #363a40 80%, transparent);\n  }\n  .bg-\\[\\#363a40\\]\\/95 {\n    background-color: color-mix(in oklab, #363a40 95%, transparent);\n  }\n  .bg-\\[\\#003478\\] {\n    background-color: #003478;\n  }\n  .bg-\\[\\#26292e\\] {\n    background-color: #26292e;\n  }\n  .bg-\\[\\#26292e\\]\\/95 {\n    background-color: color-mix(in oklab, #26292e 95%, transparent);\n  }\n  .bg-\\[\\#f4f5f7\\] {\n    background-color: #f4f5f7;\n  }\n  .bg-\\[\\#f5b041\\] {\n    background-color: #f5b041;\n  }\n  .bg-\\[\\#fcaf17\\] {\n    background-color: #fcaf17;\n  }\n  .bg-\\[\\#ff0000\\] {\n    background-color: #ff0000;\n  }\n  .bg-amber-50 {\n    background-color: var(--color-amber-50);\n  }\n  .bg-amber-100 {\n    background-color: var(--color-amber-100);\n  }\n  .bg-amber-300 {\n    background-color: var(--color-amber-300);\n  }\n  .bg-amber-400 {\n    background-color: var(--color-amber-400);\n  }\n  .bg-amber-400\\/20 {\n    background-color: color-mix(in srgb, oklch(82.8% 0.189 84.429) 20%, transparent);\n    @supports (color: color-mix(in lab, red, red)) {\n      background-color: color-mix(in oklab, var(--color-amber-400) 20%, transparent);\n    }\n  }\n  .bg-amber-500 {\n    background-color: var(--color-amber-500);\n  }\n  .bg-amber-500\\/15 {\n    background-color: color-mix(in srgb, oklch(76.9% 0.188 70.08) 15%, transparent);\n    @supports (color: color-mix(in lab, red, red)) {\n      background-color: color-mix(in oklab, var(--color-amber-500) 15%, transparent);\n    }\n  }\n  .bg-amber-500\\/20 {\n    background-color: color-mix(in srgb, oklch(76.9% 0.188 70.08) 20%, transparent);\n    @supports (color: color-mix(in lab, red, red)) {\n      background-color: color-mix(in oklab, var(--color-amber-500) 20%, transparent);\n    }\n  }\n  .bg-amber-500\\/25 {\n    background-color: color-mix(in srgb, oklch(76.9% 0.188 70.08) 25%, transparent);\n    @supports (color: color-mix(in lab, red, red)) {\n      background-color: color-mix(in oklab, var(--color-amber-500) 25%, transparent);\n    }\n  }\n  .bg-amber-600 {\n    background-color: var(--color-amber-600);\n  }\n  .bg-amber-700 {\n    background-color: var(--color-amber-700);\n  }\n  .bg-amber-900 {\n    background-color: var(--color-amber-900);\n  }\n  .bg-amber-950\\/35 {\n    background-color: color-mix(in srgb, oklch(27.9% 0.077 45.635) 35%, transparent);\n    @supports (color: color-mix(in lab, red, red)) {\n      background-color: color-mix(in oklab, var(--color-amber-950) 35%, transparent);\n    }\n  }\n  .bg-black {\n    background-color: var(--color-black);\n  }\n  .bg-black\\/15 {\n    background-color: color-mix(in srgb, #000 15%, transparent);\n    @supports (color: color-mix(in lab, red, red)) {\n      background-color: color-mix(in oklab, var(--color-black) 15%, transparent);\n    }\n  }\n  .bg-black\\/20 {\n    background-color: color-mix(in srgb, #000 20%, transparent);\n    @supports (color: color-mix(in lab, red, red)) {\n      background-color: color-mix(in oklab, var(--color-black) 20%, transparent);\n    }\n  }\n  .bg-black\\/25 {\n    background-color: color-mix(in srgb, #000 25%, transparent);\n    @supports (color: color-mix(in lab, red, red)) {\n      background-color: color-mix(in oklab, var(--color-black) 25%, transparent);\n    }\n  }\n  .bg-black\\/30 {\n    background-color: color-mix(in srgb, #000 30%, transparent);\n    @supports (color: color-mix(in lab, red, red)) {\n      background-color: color-mix(in oklab, var(--color-black) 30%, transparent);\n    }\n  }\n  .bg-black\\/35 {\n    background-color: color-mix(in srgb, #000 35%, transparent);\n    @supports (color: color-mix(in lab, red, red)) {\n      background-color: color-mix(in oklab, var(--color-black) 35%, transparent);\n    }\n  }\n  .bg-black\\/45 {\n    background-color: color-mix(in srgb, #000 45%, transparent);\n    @supports (color: color-mix(in lab, red, red)) {\n      background-color: color-mix(in oklab, var(--color-black) 45%, transparent);\n    }\n  }\n  .bg-black\\/55 {\n    background-color: color-mix(in srgb, #000 55%, transparent);\n    @supports (color: color-mix(in lab, red, red)) {\n      background-color: color-mix(in oklab, var(--color-black) 55%, transparent);\n    }\n  }\n  .bg-black\\/75 {\n    background-color: color-mix(in srgb, #000 75%, transparent);\n    @supports (color: color-mix(in lab, red, red)) {\n      background-color: color-mix(in oklab, var(--color-black) 75%, transparent);\n    }\n  }\n  .bg-black\\/80 {\n    background-color: color-mix(in srgb, #000 80%, transparent);\n    @supports (color: color-mix(in lab, red, red)) {\n      background-color: color-mix(in oklab, var(--color-black) 80%, transparent);\n    }\n  }\n  .bg-black\\/95 {\n    background-color: color-mix(in srgb, #000 95%, transparent);\n    @supports (color: color-mix(in lab, red, red)) {\n      background-color: color-mix(in oklab, var(--color-black) 95%, transparent);\n    }\n  }\n  .bg-blue-800 {\n    background-color: var(--color-blue-800);\n  }\n  .bg-blue-900 {\n    background-color: var(--color-blue-900);\n  }\n  .bg-current {\n    background-color: currentcolor;\n  }\n  .bg-emerald-50 {\n    background-color: var(--color-emerald-50);\n  }\n  .bg-emerald-500 {\n    background-color: var(--color-emerald-500);\n  }\n  .bg-emerald-500\\/20 {\n    background-color: color-mix(in srgb, oklch(69.6% 0.17 162.48) 20%, transparent);\n    @supports (color: color-mix(in lab, red, red)) {\n      background-color: color-mix(in oklab, var(--color-emerald-500) 20%, transparent);\n    }\n  }\n  .bg-emerald-600 {\n    background-color: var(--color-emerald-600);\n  }\n  .bg-emerald-700 {\n    background-color: var(--color-emerald-700);\n  }\n  .bg-emerald-800 {\n    background-color: var(--color-emerald-800);\n  }\n  .bg-emerald-950\\/70 {\n    background-color: color-mix(in srgb, oklch(26.2% 0.051 172.552) 70%, transparent);\n    @supports (color: color-mix(in lab, red, red)) {\n      background-color: color-mix(in oklab, var(--color-emerald-950) 70%, transparent);\n    }\n  }\n  .bg-emerald-950\\/95 {\n    background-color: color-mix(in srgb, oklch(26.2% 0.051 172.552) 95%, transparent);\n    @supports (color: color-mix(in lab, red, red)) {\n      background-color: color-mix(in oklab, var(--color-emerald-950) 95%, transparent);\n    }\n  }\n  .bg-indigo-100 {\n    background-color: var(--color-indigo-100);\n  }\n  .bg-indigo-600 {\n    background-color: var(--color-indigo-600);\n  }\n  .bg-indigo-900 {\n    background-color: var(--color-indigo-900);\n  }\n  .bg-lime-400 {\n    background-color: var(--color-lime-400);\n  }\n  .bg-lime-500 {\n    background-color: var(--color-lime-500);\n  }\n  .bg-orange-500 {\n    background-color: var(--color-orange-500);\n  }\n  .bg-pink-600 {\n    background-color: var(--color-pink-600);\n  }\n  .bg-purple-600 {\n    background-color: var(--color-purple-600);\n  }\n  .bg-purple-700 {\n    background-color: var(--color-purple-700);\n  }\n  .bg-red-50 {\n    background-color: var(--color-red-50);\n  }\n  .bg-red-600 {\n    background-color: var(--color-red-600);\n  }\n  .bg-red-700 {\n    background-color: var(--color-red-700);\n  }\n  .bg-red-800 {\n    background-color: var(--color-red-800);\n  }\n  .bg-red-800\\/95 {\n    background-color: color-mix(in srgb, oklch(44.4% 0.177 26.899) 95%, transparent);\n    @supports (color: color-mix(in lab, red, red)) {\n      background-color: color-mix(in oklab, var(--color-red-800) 95%, transparent);\n    }\n  }\n  .bg-red-900 {\n    background-color: var(--color-red-900);\n  }\n  .bg-rose-600 {\n    background-color: var(--color-rose-600);\n  }\n  .bg-rose-950 {\n    background-color: var(--color-rose-950);\n  }\n  .bg-rose-950\\/70 {\n    background-color: color-mix(in srgb, oklch(27.1% 0.105 12.094) 70%, transparent);\n    @supports (color: color-mix(in lab, red, red)) {\n      background-color: color-mix(in oklab, var(--color-rose-950) 70%, transparent);\n    }\n  }\n  .bg-rose-950\\/95 {\n    background-color: color-mix(in srgb, oklch(27.1% 0.105 12.094) 95%, transparent);\n    @supports (color: color-mix(in lab, red, red)) {\n      background-color: color-mix(in oklab, var(--color-rose-950) 95%, transparent);\n    }\n  }\n  .bg-sky-300\\/60 {\n    background-color: color-mix(in srgb, oklch(82.8% 0.111 230.318) 60%, transparent);\n    @supports (color: color-mix(in lab, red, red)) {\n      background-color: color-mix(in oklab, var(--color-sky-300) 60%, transparent);\n    }\n  }\n  .bg-sky-500 {\n    background-color: var(--color-sky-500);\n  }\n  .bg-sky-600 {\n    background-color: var(--color-sky-600);\n  }\n  .bg-sky-700 {\n    background-color: var(--color-sky-700);\n  }\n  .bg-slate-50 {\n    background-color: var(--color-slate-50);\n  }\n  .bg-slate-200 {\n    background-color: var(--color-slate-200);\n  }\n  .bg-slate-600 {\n    background-color: var(--color-slate-600);\n  }\n  .bg-slate-700 {\n    background-color: var(--color-slate-700);\n  }\n  .bg-slate-700\\/60 {\n    background-color: color-mix(in srgb, oklch(37.2% 0.044 257.287) 60%, transparent);\n    @supports (color: color-mix(in lab, red, red)) {\n      background-color: color-mix(in oklab, var(--color-slate-700) 60%, transparent);\n    }\n  }\n  .bg-slate-800 {\n    background-color: var(--color-slate-800);\n  }\n  .bg-slate-900 {\n    background-color: var(--color-slate-900);\n  }\n  .bg-slate-900\\/95 {\n    background-color: color-mix(in srgb, oklch(20.8% 0.042 265.755) 95%, transparent);\n    @supports (color: color-mix(in lab, red, red)) {\n      background-color: color-mix(in oklab, var(--color-slate-900) 95%, transparent);\n    }\n  }\n  .bg-slate-950\\/95 {\n    background-color: color-mix(in srgb, oklch(12.9% 0.042 264.695) 95%, transparent);\n    @supports (color: color-mix(in lab, red, red)) {\n      background-color: color-mix(in oklab, var(--color-slate-950) 95%, transparent);\n    }\n  }\n  .bg-transparent {\n    background-color: transparent;\n  }\n  .bg-white {\n    background-color: var(--color-white);\n  }\n  .bg-white\\/5 {\n    background-color: color-mix(in srgb, #fff 5%, transparent);\n    @supports (color: color-mix(in lab, red, red)) {\n      background-color: color-mix(in oklab, var(--color-white) 5%, transparent);\n    }\n  }\n  .bg-white\\/10 {\n    background-color: color-mix(in srgb, #fff 10%, transparent);\n    @supports (color: color-mix(in lab, red, red)) {\n      background-color: color-mix(in oklab, var(--color-white) 10%, transparent);\n    }\n  }\n  .bg-white\\/20 {\n    background-color: color-mix(in srgb, #fff 20%, transparent);\n    @supports (color: color-mix(in lab, red, red)) {\n      background-color: color-mix(in oklab, var(--color-white) 20%, transparent);\n    }\n  }\n  .bg-gradient-to-b {\n    --tw-gradient-position: to bottom in oklab;\n    background-image: linear-gradient(var(--tw-gradient-stops));\n  }\n  .bg-gradient-to-br {\n    --tw-gradient-position: to bottom right in oklab;\n    background-image: linear-gradient(var(--tw-gradient-stops));\n  }\n  .bg-gradient-to-r {\n    --tw-gradient-position: to right in oklab;\n    background-image: linear-gradient(var(--tw-gradient-stops));\n  }\n  .bg-gradient-to-t {\n    --tw-gradient-position: to top in oklab;\n    background-image: linear-gradient(var(--tw-gradient-stops));\n  }\n  .from-\\[\\#1f2226\\] {\n    --tw-gradient-from: #1f2226;\n    --tw-gradient-stops: var(--tw-gradient-via-stops, var(--tw-gradient-position), var(--tw-gradient-from) var(--tw-gradient-from-position), var(--tw-gradient-to) var(--tw-gradient-to-position));\n  }\n  .from-\\[\\#f5b041\\] {\n    --tw-gradient-from: #f5b041;\n    --tw-gradient-stops: var(--tw-gradient-via-stops, var(--tw-gradient-position), var(--tw-gradient-from) var(--tw-gradient-from-position), var(--tw-gradient-to) var(--tw-gradient-to-position));\n  }\n  .from-amber-950 {\n    --tw-gradient-from: var(--color-amber-950);\n    --tw-gradient-stops: var(--tw-gradient-via-stops, var(--tw-gradient-position), var(--tw-gradient-from) var(--tw-gradient-from-position), var(--tw-gradient-to) var(--tw-gradient-to-position));\n  }\n  .from-emerald-300 {\n    --tw-gradient-from: var(--color-emerald-300);\n    --tw-gradient-stops: var(--tw-gradient-via-stops, var(--tw-gradient-position), var(--tw-gradient-from) var(--tw-gradient-from-position), var(--tw-gradient-to) var(--tw-gradient-to-position));\n  }\n  .from-emerald-600\\/45 {\n    --tw-gradient-from: color-mix(in srgb, oklch(59.6% 0.145 163.225) 45%, transparent);\n    @supports (color: color-mix(in lab, red, red)) {\n      --tw-gradient-from: color-mix(in oklab, var(--color-emerald-600) 45%, transparent);\n    }\n    --tw-gradient-stops: var(--tw-gradient-via-stops, var(--tw-gradient-position), var(--tw-gradient-from) var(--tw-gradient-from-position), var(--tw-gradient-to) var(--tw-gradient-to-position));\n  }\n  .from-emerald-900 {\n    --tw-gradient-from: var(--color-emerald-900);\n    --tw-gradient-stops: var(--tw-gradient-via-stops, var(--tw-gradient-position), var(--tw-gradient-from) var(--tw-gradient-from-position), var(--tw-gradient-to) var(--tw-gradient-to-position));\n  }\n  .from-emerald-950 {\n    --tw-gradient-from: var(--color-emerald-950);\n    --tw-gradient-stops: var(--tw-gradient-via-stops, var(--tw-gradient-position), var(--tw-gradient-from) var(--tw-gradient-from-position), var(--tw-gradient-to) var(--tw-gradient-to-position));\n  }\n  .from-red-600 {\n    --tw-gradient-from: var(--color-red-600);\n    --tw-gradient-stops: var(--tw-gradient-via-stops, var(--tw-gradient-position), var(--tw-gradient-from) var(--tw-gradient-from-position), var(--tw-gradient-to) var(--tw-gradient-to-position));\n  }\n  .from-red-700 {\n    --tw-gradient-from: var(--color-red-700);\n    --tw-gradient-stops: var(--tw-gradient-via-stops, var(--tw-gradient-position), var(--tw-gradient-from) var(--tw-gradient-from-position), var(--tw-gradient-to) var(--tw-gradient-to-position));\n  }\n  .from-red-800 {\n    --tw-gradient-from: var(--color-red-800);\n    --tw-gradient-stops: var(--tw-gradient-via-stops, var(--tw-gradient-position), var(--tw-gradient-from) var(--tw-gradient-from-position), var(--tw-gradient-to) var(--tw-gradient-to-position));\n  }\n  .from-red-950 {\n    --tw-gradient-from: var(--color-red-950);\n    --tw-gradient-stops: var(--tw-gradient-via-stops, var(--tw-gradient-position), var(--tw-gradient-from) var(--tw-gradient-from-position), var(--tw-gradient-to) var(--tw-gradient-to-position));\n  }\n  .from-rose-900 {\n    --tw-gradient-from: var(--color-rose-900);\n    --tw-gradient-stops: var(--tw-gradient-via-stops, var(--tw-gradient-position), var(--tw-gradient-from) var(--tw-gradient-from-position), var(--tw-gradient-to) var(--tw-gradient-to-position));\n  }\n  .from-slate-800 {\n    --tw-gradient-from: var(--color-slate-800);\n    --tw-gradient-stops: var(--tw-gradient-via-stops, var(--tw-gradient-position), var(--tw-gradient-from) var(--tw-gradient-from-position), var(--tw-gradient-to) var(--tw-gradient-to-position));\n  }\n  .from-slate-900 {\n    --tw-gradient-from: var(--color-slate-900);\n    --tw-gradient-stops: var(--tw-gradient-via-stops, var(--tw-gradient-position), var(--tw-gradient-from) var(--tw-gradient-from-position), var(--tw-gradient-to) var(--tw-gradient-to-position));\n  }\n  .via-\\[\\#26292e\\] {\n    --tw-gradient-via: #26292e;\n    --tw-gradient-via-stops: var(--tw-gradient-position), var(--tw-gradient-from) var(--tw-gradient-from-position), var(--tw-gradient-via) var(--tw-gradient-via-position), var(--tw-gradient-to) var(--tw-gradient-to-position);\n    --tw-gradient-stops: var(--tw-gradient-via-stops);\n  }\n  .via-amber-300 {\n    --tw-gradient-via: var(--color-amber-300);\n    --tw-gradient-via-stops: var(--tw-gradient-position), var(--tw-gradient-from) var(--tw-gradient-from-position), var(--tw-gradient-via) var(--tw-gradient-via-position), var(--tw-gradient-to) var(--tw-gradient-to-position);\n    --tw-gradient-stops: var(--tw-gradient-via-stops);\n  }\n  .via-amber-500\\/45 {\n    --tw-gradient-via: color-mix(in srgb, oklch(76.9% 0.188 70.08) 45%, transparent);\n    @supports (color: color-mix(in lab, red, red)) {\n      --tw-gradient-via: color-mix(in oklab, var(--color-amber-500) 45%, transparent);\n    }\n    --tw-gradient-via-stops: var(--tw-gradient-position), var(--tw-gradient-from) var(--tw-gradient-from-position), var(--tw-gradient-via) var(--tw-gradient-via-position), var(--tw-gradient-to) var(--tw-gradient-to-position);\n    --tw-gradient-stops: var(--tw-gradient-via-stops);\n  }\n  .via-red-800 {\n    --tw-gradient-via: var(--color-red-800);\n    --tw-gradient-via-stops: var(--tw-gradient-position), var(--tw-gradient-from) var(--tw-gradient-from-position), var(--tw-gradient-via) var(--tw-gradient-via-position), var(--tw-gradient-to) var(--tw-gradient-to-position);\n    --tw-gradient-stops: var(--tw-gradient-via-stops);\n  }\n  .via-slate-900 {\n    --tw-gradient-via: var(--color-slate-900);\n    --tw-gradient-via-stops: var(--tw-gradient-position), var(--tw-gradient-from) var(--tw-gradient-from-position), var(--tw-gradient-via) var(--tw-gradient-via-position), var(--tw-gradient-to) var(--tw-gradient-to-position);\n    --tw-gradient-stops: var(--tw-gradient-via-stops);\n  }\n  .via-slate-950 {\n    --tw-gradient-via: var(--color-slate-950);\n    --tw-gradient-via-stops: var(--tw-gradient-position), var(--tw-gradient-from) var(--tw-gradient-from-position), var(--tw-gradient-via) var(--tw-gradient-via-position), var(--tw-gradient-to) var(--tw-gradient-to-position);\n    --tw-gradient-stops: var(--tw-gradient-via-stops);\n  }\n  .via-white {\n    --tw-gradient-via: var(--color-white);\n    --tw-gradient-via-stops: var(--tw-gradient-position), var(--tw-gradient-from) var(--tw-gradient-from-position), var(--tw-gradient-via) var(--tw-gradient-via-position), var(--tw-gradient-to) var(--tw-gradient-to-position);\n    --tw-gradient-stops: var(--tw-gradient-via-stops);\n  }\n  .to-\\[\\#1a1d21\\] {\n    --tw-gradient-to: #1a1d21;\n    --tw-gradient-stops: var(--tw-gradient-via-stops, var(--tw-gradient-position), var(--tw-gradient-from) var(--tw-gradient-from-position), var(--tw-gradient-to) var(--tw-gradient-to-position));\n  }\n  .to-amber-600 {\n    --tw-gradient-to: var(--color-amber-600);\n    --tw-gradient-stops: var(--tw-gradient-via-stops, var(--tw-gradient-position), var(--tw-gradient-from) var(--tw-gradient-from-position), var(--tw-gradient-to) var(--tw-gradient-to-position));\n  }\n  .to-amber-900 {\n    --tw-gradient-to: var(--color-amber-900);\n    --tw-gradient-stops: var(--tw-gradient-via-stops, var(--tw-gradient-position), var(--tw-gradient-from) var(--tw-gradient-from-position), var(--tw-gradient-to) var(--tw-gradient-to-position));\n  }\n  .to-amber-950 {\n    --tw-gradient-to: var(--color-amber-950);\n    --tw-gradient-stops: var(--tw-gradient-via-stops, var(--tw-gradient-position), var(--tw-gradient-from) var(--tw-gradient-from-position), var(--tw-gradient-to) var(--tw-gradient-to-position));\n  }\n  .to-blue-700 {\n    --tw-gradient-to: var(--color-blue-700);\n    --tw-gradient-stops: var(--tw-gradient-via-stops, var(--tw-gradient-position), var(--tw-gradient-from) var(--tw-gradient-from-position), var(--tw-gradient-to) var(--tw-gradient-to-position));\n  }\n  .to-emerald-600\\/45 {\n    --tw-gradient-to: color-mix(in srgb, oklch(59.6% 0.145 163.225) 45%, transparent);\n    @supports (color: color-mix(in lab, red, red)) {\n      --tw-gradient-to: color-mix(in oklab, var(--color-emerald-600) 45%, transparent);\n    }\n    --tw-gradient-stops: var(--tw-gradient-via-stops, var(--tw-gradient-position), var(--tw-gradient-from) var(--tw-gradient-from-position), var(--tw-gradient-to) var(--tw-gradient-to-position));\n  }\n  .to-indigo-950\\/70 {\n    --tw-gradient-to: color-mix(in srgb, oklch(25.7% 0.09 281.288) 70%, transparent);\n    @supports (color: color-mix(in lab, red, red)) {\n      --tw-gradient-to: color-mix(in oklab, var(--color-indigo-950) 70%, transparent);\n    }\n    --tw-gradient-stops: var(--tw-gradient-via-stops, var(--tw-gradient-position), var(--tw-gradient-from) var(--tw-gradient-from-position), var(--tw-gradient-to) var(--tw-gradient-to-position));\n  }\n  .to-red-950 {\n    --tw-gradient-to: var(--color-red-950);\n    --tw-gradient-stops: var(--tw-gradient-via-stops, var(--tw-gradient-position), var(--tw-gradient-from) var(--tw-gradient-from-position), var(--tw-gradient-to) var(--tw-gradient-to-position));\n  }\n  .to-rose-400 {\n    --tw-gradient-to: var(--color-rose-400);\n    --tw-gradient-stops: var(--tw-gradient-via-stops, var(--tw-gradient-position), var(--tw-gradient-from) var(--tw-gradient-from-position), var(--tw-gradient-to) var(--tw-gradient-to-position));\n  }\n  .to-slate-900 {\n    --tw-gradient-to: var(--color-slate-900);\n    --tw-gradient-stops: var(--tw-gradient-via-stops, var(--tw-gradient-position), var(--tw-gradient-from) var(--tw-gradient-from-position), var(--tw-gradient-to) var(--tw-gradient-to-position));\n  }\n  .to-slate-950 {\n    --tw-gradient-to: var(--color-slate-950);\n    --tw-gradient-stops: var(--tw-gradient-via-stops, var(--tw-gradient-position), var(--tw-gradient-from) var(--tw-gradient-from-position), var(--tw-gradient-to) var(--tw-gradient-to-position));\n  }\n  .bg-clip-text {\n    background-clip: text;\n  }\n  .p-0\\.5 {\n    padding: calc(var(--spacing) * 0.5);\n  }\n  .p-1 {\n    padding: calc(var(--spacing) * 1);\n  }\n  .p-1\\.5 {\n    padding: calc(var(--spacing) * 1.5);\n  }\n  .p-2 {\n    padding: calc(var(--spacing) * 2);\n  }\n  .p-2\\.5 {\n    padding: calc(var(--spacing) * 2.5);\n  }\n  .p-3 {\n    padding: calc(var(--spacing) * 3);\n  }\n  .p-3\\.5 {\n    padding: calc(var(--spacing) * 3.5);\n  }\n  .p-4 {\n    padding: calc(var(--spacing) * 4);\n  }\n  .p-5 {\n    padding: calc(var(--spacing) * 5);\n  }\n  .p-6 {\n    padding: calc(var(--spacing) * 6);\n  }\n  .px-0\\.5 {\n    padding-inline: calc(var(--spacing) * 0.5);\n  }\n  .px-1 {\n    padding-inline: calc(var(--spacing) * 1);\n  }\n  .px-1\\.5 {\n    padding-inline: calc(var(--spacing) * 1.5);\n  }\n  .px-2 {\n    padding-inline: calc(var(--spacing) * 2);\n  }\n  .px-2\\.5 {\n    padding-inline: calc(var(--spacing) * 2.5);\n  }\n  .px-3 {\n    padding-inline: calc(var(--spacing) * 3);\n  }\n  .px-3\\.5 {\n    padding-inline: calc(var(--spacing) * 3.5);\n  }\n  .px-4 {\n    padding-inline: calc(var(--spacing) * 4);\n  }\n  .px-5 {\n    padding-inline: calc(var(--spacing) * 5);\n  }\n  .px-12 {\n    padding-inline: calc(var(--spacing) * 12);\n  }\n  .py-0 {\n    padding-block: calc(var(--spacing) * 0);\n  }\n  .py-0\\.5 {\n    padding-block: calc(var(--spacing) * 0.5);\n  }\n  .py-1 {\n    padding-block: calc(var(--spacing) * 1);\n  }\n  .py-1\\.5 {\n    padding-block: calc(var(--spacing) * 1.5);\n  }\n  .py-2 {\n    padding-block: calc(var(--spacing) * 2);\n  }\n  .py-2\\.5 {\n    padding-block: calc(var(--spacing) * 2.5);\n  }\n  .py-3 {\n    padding-block: calc(var(--spacing) * 3);\n  }\n  .py-3\\.5 {\n    padding-block: calc(var(--spacing) * 3.5);\n  }\n  .py-4 {\n    padding-block: calc(var(--spacing) * 4);\n  }\n  .pt-0\\.5 {\n    padding-top: calc(var(--spacing) * 0.5);\n  }\n  .pt-1 {\n    padding-top: calc(var(--spacing) * 1);\n  }\n  .pt-2 {\n    padding-top: calc(var(--spacing) * 2);\n  }\n  .pt-2\\.5 {\n    padding-top: calc(var(--spacing) * 2.5);\n  }\n  .pt-3 {\n    padding-top: calc(var(--spacing) * 3);\n  }\n  .pr-0\\.5 {\n    padding-right: calc(var(--spacing) * 0.5);\n  }\n  .pr-1 {\n    padding-right: calc(var(--spacing) * 1);\n  }\n  .text-center {\n    text-align: center;\n  }\n  .text-left {\n    text-align: left;\n  }\n  .text-right {\n    text-align: right;\n  }\n  .font-\\[\\'Inter\\'\\] {\n    font-family: 'Inter';\n  }\n  .font-mono {\n    font-family: var(--font-mono);\n  }\n  .font-serif {\n    font-family: var(--font-serif);\n  }\n  .text-2xl {\n    font-size: var(--text-2xl);\n    line-height: var(--tw-leading, var(--text-2xl--line-height));\n  }\n  .text-3xl {\n    font-size: var(--text-3xl);\n    line-height: var(--tw-leading, var(--text-3xl--line-height));\n  }\n  .text-4xl {\n    font-size: var(--text-4xl);\n    line-height: var(--tw-leading, var(--text-4xl--line-height));\n  }\n  .text-base {\n    font-size: var(--text-base);\n    line-height: var(--tw-leading, var(--text-base--line-height));\n  }\n  .text-lg {\n    font-size: var(--text-lg);\n    line-height: var(--tw-leading, var(--text-lg--line-height));\n  }\n  .text-sm {\n    font-size: var(--text-sm);\n    line-height: var(--tw-leading, var(--text-sm--line-height));\n  }\n  .text-xl {\n    font-size: var(--text-xl);\n    line-height: var(--tw-leading, var(--text-xl--line-height));\n  }\n  .text-xs {\n    font-size: var(--text-xs);\n    line-height: var(--tw-leading, var(--text-xs--line-height));\n  }\n  .text-\\[6\\.5px\\] {\n    font-size: 6.5px;\n  }\n  .text-\\[7px\\] {\n    font-size: 7px;\n  }\n  .text-\\[8px\\] {\n    font-size: 8px;\n  }\n  .text-\\[9px\\] {\n    font-size: 9px;\n  }\n  .text-\\[10px\\] {\n    font-size: 10px;\n  }\n  .text-\\[11px\\] {\n    font-size: 11px;\n  }\n  .leading-none {\n    --tw-leading: 1;\n    line-height: 1;\n  }\n  .leading-relaxed {\n    --tw-leading: var(--leading-relaxed);\n    line-height: var(--leading-relaxed);\n  }\n  .leading-snug {\n    --tw-leading: var(--leading-snug);\n    line-height: var(--leading-snug);\n  }\n  .leading-tight {\n    --tw-leading: var(--leading-tight);\n    line-height: var(--leading-tight);\n  }\n  .font-black {\n    --tw-font-weight: var(--font-weight-black);\n    font-weight: var(--font-weight-black);\n  }\n  .font-bold {\n    --tw-font-weight: var(--font-weight-bold);\n    font-weight: var(--font-weight-bold);\n  }\n  .font-extrabold {\n    --tw-font-weight: var(--font-weight-extrabold);\n    font-weight: var(--font-weight-extrabold);\n  }\n  .font-normal {\n    --tw-font-weight: var(--font-weight-normal);\n    font-weight: var(--font-weight-normal);\n  }\n  .font-semibold {\n    --tw-font-weight: var(--font-weight-semibold);\n    font-weight: var(--font-weight-semibold);\n  }\n  .tracking-normal {\n    --tw-tracking: var(--tracking-normal);\n    letter-spacing: var(--tracking-normal);\n  }\n  .tracking-tight {\n    --tw-tracking: var(--tracking-tight);\n    letter-spacing: var(--tracking-tight);\n  }\n  .tracking-tighter {\n    --tw-tracking: var(--tracking-tighter);\n    letter-spacing: var(--tracking-tighter);\n  }\n  .tracking-wide {\n    --tw-tracking: var(--tracking-wide);\n    letter-spacing: var(--tracking-wide);\n  }\n  .tracking-wider {\n    --tw-tracking: var(--tracking-wider);\n    letter-spacing: var(--tracking-wider);\n  }\n  .tracking-widest {\n    --tw-tracking: var(--tracking-widest);\n    letter-spacing: var(--tracking-widest);\n  }\n  .text-\\[\\#65a30d\\] {\n    color: #65a30d;\n  }\n  .text-\\[\\#124191\\] {\n    color: #124191;\n  }\n  .text-\\[\\#e61d2b\\] {\n    color: #e61d2b;\n  }\n  .text-\\[\\#f5b041\\] {\n    color: #f5b041;\n  }\n  .text-amber-100 {\n    color: var(--color-amber-100);\n  }\n  .text-amber-100\\/90 {\n    color: color-mix(in srgb, oklch(96.2% 0.059 95.617) 90%, transparent);\n    @supports (color: color-mix(in lab, red, red)) {\n      color: color-mix(in oklab, var(--color-amber-100) 90%, transparent);\n    }\n  }\n  .text-amber-200 {\n    color: var(--color-amber-200);\n  }\n  .text-amber-200\\/95 {\n    color: color-mix(in srgb, oklch(92.4% 0.12 95.746) 95%, transparent);\n    @supports (color: color-mix(in lab, red, red)) {\n      color: color-mix(in oklab, var(--color-amber-200) 95%, transparent);\n    }\n  }\n  .text-amber-300 {\n    color: var(--color-amber-300);\n  }\n  .text-amber-400 {\n    color: var(--color-amber-400);\n  }\n  .text-amber-500 {\n    color: var(--color-amber-500);\n  }\n  .text-amber-600 {\n    color: var(--color-amber-600);\n  }\n  .text-amber-800 {\n    color: var(--color-amber-800);\n  }\n  .text-amber-900 {\n    color: var(--color-amber-900);\n  }\n  .text-black {\n    color: var(--color-black);\n  }\n  .text-blue-800 {\n    color: var(--color-blue-800);\n  }\n  .text-blue-900 {\n    color: var(--color-blue-900);\n  }\n  .text-blue-950 {\n    color: var(--color-blue-950);\n  }\n  .text-cyan-700 {\n    color: var(--color-cyan-700);\n  }\n  .text-emerald-200 {\n    color: var(--color-emerald-200);\n  }\n  .text-emerald-300 {\n    color: var(--color-emerald-300);\n  }\n  .text-emerald-400 {\n    color: var(--color-emerald-400);\n  }\n  .text-emerald-600 {\n    color: var(--color-emerald-600);\n  }\n  .text-emerald-700 {\n    color: var(--color-emerald-700);\n  }\n  .text-emerald-800 {\n    color: var(--color-emerald-800);\n  }\n  .text-emerald-950 {\n    color: var(--color-emerald-950);\n  }\n  .text-green-950 {\n    color: var(--color-green-950);\n  }\n  .text-indigo-200 {\n    color: var(--color-indigo-200);\n  }\n  .text-indigo-300 {\n    color: var(--color-indigo-300);\n  }\n  .text-indigo-600 {\n    color: var(--color-indigo-600);\n  }\n  .text-indigo-700 {\n    color: var(--color-indigo-700);\n  }\n  .text-indigo-900 {\n    color: var(--color-indigo-900);\n  }\n  .text-orange-700 {\n    color: var(--color-orange-700);\n  }\n  .text-purple-200 {\n    color: var(--color-purple-200);\n  }\n  .text-purple-300 {\n    color: var(--color-purple-300);\n  }\n  .text-purple-700 {\n    color: var(--color-purple-700);\n  }\n  .text-purple-900 {\n    color: var(--color-purple-900);\n  }\n  .text-red-400 {\n    color: var(--color-red-400);\n  }\n  .text-red-600 {\n    color: var(--color-red-600);\n  }\n  .text-red-700 {\n    color: var(--color-red-700);\n  }\n  .text-red-800 {\n    color: var(--color-red-800);\n  }\n  .text-red-950 {\n    color: var(--color-red-950);\n  }\n  .text-rose-200 {\n    color: var(--color-rose-200);\n  }\n  .text-rose-300 {\n    color: var(--color-rose-300);\n  }\n  .text-rose-400 {\n    color: var(--color-rose-400);\n  }\n  .text-rose-500 {\n    color: var(--color-rose-500);\n  }\n  .text-rose-600 {\n    color: var(--color-rose-600);\n  }\n  .text-rose-700 {\n    color: var(--color-rose-700);\n  }\n  .text-sky-200 {\n    color: var(--color-sky-200);\n  }\n  .text-sky-400 {\n    color: var(--color-sky-400);\n  }\n  .text-sky-500 {\n    color: var(--color-sky-500);\n  }\n  .text-sky-600 {\n    color: var(--color-sky-600);\n  }\n  .text-sky-700 {\n    color: var(--color-sky-700);\n  }\n  .text-sky-800 {\n    color: var(--color-sky-800);\n  }\n  .text-sky-900 {\n    color: var(--color-sky-900);\n  }\n  .text-slate-100 {\n    color: var(--color-slate-100);\n  }\n  .text-slate-200 {\n    color: var(--color-slate-200);\n  }\n  .text-slate-300 {\n    color: var(--color-slate-300);\n  }\n  .text-slate-400 {\n    color: var(--color-slate-400);\n  }\n  .text-slate-500 {\n    color: var(--color-slate-500);\n  }\n  .text-slate-600 {\n    color: var(--color-slate-600);\n  }\n  .text-slate-700 {\n    color: var(--color-slate-700);\n  }\n  .text-slate-800 {\n    color: var(--color-slate-800);\n  }\n  .text-slate-900 {\n    color: var(--color-slate-900);\n  }\n  .text-slate-950 {\n    color: var(--color-slate-950);\n  }\n  .text-transparent {\n    color: transparent;\n  }\n  .text-white {\n    color: var(--color-white);\n  }\n  .text-white\\/80 {\n    color: color-mix(in srgb, #fff 80%, transparent);\n    @supports (color: color-mix(in lab, red, red)) {\n      color: color-mix(in oklab, var(--color-white) 80%, transparent);\n    }\n  }\n  .text-yellow-300 {\n    color: var(--color-yellow-300);\n  }\n  .uppercase {\n    text-transform: uppercase;\n  }\n  .italic {\n    font-style: italic;\n  }\n  .not-italic {\n    font-style: normal;\n  }\n  .underline {\n    text-decoration-line: underline;\n  }\n  .placeholder-slate-500 {\n    &::placeholder {\n      color: var(--color-slate-500);\n    }\n  }\n  .opacity-35 {\n    opacity: 35%;\n  }\n  .opacity-45 {\n    opacity: 45%;\n  }\n  .opacity-60 {\n    opacity: 60%;\n  }\n  .opacity-80 {\n    opacity: 80%;\n  }\n  .opacity-85 {\n    opacity: 85%;\n  }\n  .opacity-95 {\n    opacity: 95%;\n  }\n  .shadow {\n    --tw-shadow: 0 1px 3px 0 var(--tw-shadow-color, rgb(0 0 0 / 0.1)), 0 1px 2px -1px var(--tw-shadow-color, rgb(0 0 0 / 0.1));\n    box-shadow: var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow);\n  }\n  .shadow-2xl {\n    --tw-shadow: 0 25px 50px -12px var(--tw-shadow-color, rgb(0 0 0 / 0.25));\n    box-shadow: var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow);\n  }\n  .shadow-\\[0_0_8px_\\#f5b041\\] {\n    --tw-shadow: 0 0 8px var(--tw-shadow-color, #f5b041);\n    box-shadow: var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow);\n  }\n  .shadow-inner {\n    --tw-shadow: inset 0 2px 4px 0 var(--tw-shadow-color, rgb(0 0 0 / 0.05));\n    box-shadow: var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow);\n  }\n  .shadow-lg {\n    --tw-shadow: 0 10px 15px -3px var(--tw-shadow-color, rgb(0 0 0 / 0.1)), 0 4px 6px -4px var(--tw-shadow-color, rgb(0 0 0 / 0.1));\n    box-shadow: var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow);\n  }\n  .shadow-md {\n    --tw-shadow: 0 4px 6px -1px var(--tw-shadow-color, rgb(0 0 0 / 0.1)), 0 2px 4px -2px var(--tw-shadow-color, rgb(0 0 0 / 0.1));\n    box-shadow: var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow);\n  }\n  .shadow-sm {\n    --tw-shadow: 0 1px 3px 0 var(--tw-shadow-color, rgb(0 0 0 / 0.1)), 0 1px 2px -1px var(--tw-shadow-color, rgb(0 0 0 / 0.1));\n    box-shadow: var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow);\n  }\n  .shadow-xs {\n    --tw-shadow: 0 1px 2px 0 var(--tw-shadow-color, rgb(0 0 0 / 0.05));\n    box-shadow: var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow);\n  }\n  .ring-2 {\n    --tw-ring-shadow: var(--tw-ring-inset,) 0 0 0 calc(2px + var(--tw-ring-offset-width)) var(--tw-ring-color, currentcolor);\n    box-shadow: var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow);\n  }\n  .shadow-amber-500\\/30 {\n    --tw-shadow-color: color-mix(in srgb, oklch(76.9% 0.188 70.08) 30%, transparent);\n    @supports (color: color-mix(in lab, red, red)) {\n      --tw-shadow-color: color-mix(in oklab, color-mix(in oklab, var(--color-amber-500) 30%, transparent) var(--tw-shadow-alpha), transparent);\n    }\n  }\n  .ring-\\[\\#f5b041\\]\\/40 {\n    --tw-ring-color: color-mix(in oklab, #f5b041 40%, transparent);\n  }\n  .ring-amber-400 {\n    --tw-ring-color: var(--color-amber-400);\n  }\n  .ring-white {\n    --tw-ring-color: var(--color-white);\n  }\n  .ring-offset-1 {\n    --tw-ring-offset-width: 1px;\n    --tw-ring-offset-shadow: var(--tw-ring-inset,) 0 0 0 var(--tw-ring-offset-width) var(--tw-ring-offset-color);\n  }\n  .drop-shadow {\n    --tw-drop-shadow-size: drop-shadow(0 1px 2px var(--tw-drop-shadow-color, rgb(0 0 0 / 0.1))) drop-shadow(0 1px 1px var(--tw-drop-shadow-color, rgb(0 0 0 / 0.06)));\n    --tw-drop-shadow: drop-shadow(0 1px 2px rgb(0 0 0 / 0.1)) drop-shadow( 0 1px 1px rgb(0 0 0 / 0.06));\n    filter: var(--tw-blur,) var(--tw-brightness,) var(--tw-contrast,) var(--tw-grayscale,) var(--tw-hue-rotate,) var(--tw-invert,) var(--tw-saturate,) var(--tw-sepia,) var(--tw-drop-shadow,);\n  }\n  .grayscale {\n    --tw-grayscale: grayscale(100%);\n    filter: var(--tw-blur,) var(--tw-brightness,) var(--tw-contrast,) var(--tw-grayscale,) var(--tw-hue-rotate,) var(--tw-invert,) var(--tw-saturate,) var(--tw-sepia,) var(--tw-drop-shadow,);\n  }\n  .filter {\n    filter: var(--tw-blur,) var(--tw-brightness,) var(--tw-contrast,) var(--tw-grayscale,) var(--tw-hue-rotate,) var(--tw-invert,) var(--tw-saturate,) var(--tw-sepia,) var(--tw-drop-shadow,);\n  }\n  .backdrop-blur-xs {\n    --tw-backdrop-blur: blur(var(--blur-xs));\n    -webkit-backdrop-filter: var(--tw-backdrop-blur,) var(--tw-backdrop-brightness,) var(--tw-backdrop-contrast,) var(--tw-backdrop-grayscale,) var(--tw-backdrop-hue-rotate,) var(--tw-backdrop-invert,) var(--tw-backdrop-opacity,) var(--tw-backdrop-saturate,) var(--tw-backdrop-sepia,);\n    backdrop-filter: var(--tw-backdrop-blur,) var(--tw-backdrop-brightness,) var(--tw-backdrop-contrast,) var(--tw-backdrop-grayscale,) var(--tw-backdrop-hue-rotate,) var(--tw-backdrop-invert,) var(--tw-backdrop-opacity,) var(--tw-backdrop-saturate,) var(--tw-backdrop-sepia,);\n  }\n  .transition {\n    transition-property: color, background-color, border-color, outline-color, text-decoration-color, fill, stroke, --tw-gradient-from, --tw-gradient-via, --tw-gradient-to, opacity, box-shadow, transform, translate, scale, rotate, filter, -webkit-backdrop-filter, backdrop-filter, display, visibility, content-visibility, overlay, pointer-events;\n    transition-timing-function: var(--tw-ease, var(--default-transition-timing-function));\n    transition-duration: var(--tw-duration, var(--default-transition-duration));\n  }\n  .transition-all {\n    transition-property: all;\n    transition-timing-function: var(--tw-ease, var(--default-transition-timing-function));\n    transition-duration: var(--tw-duration, var(--default-transition-duration));\n  }\n  .transition-transform {\n    transition-property: transform, translate, scale, rotate;\n    transition-timing-function: var(--tw-ease, var(--default-transition-timing-function));\n    transition-duration: var(--tw-duration, var(--default-transition-duration));\n  }\n  .duration-300 {\n    --tw-duration: 300ms;\n    transition-duration: 300ms;\n  }\n  .duration-500 {\n    --tw-duration: 500ms;\n    transition-duration: 500ms;\n  }\n  .duration-1000 {\n    --tw-duration: 1000ms;\n    transition-duration: 1000ms;\n  }\n  .duration-\\[2600ms\\] {\n    --tw-duration: 2600ms;\n    transition-duration: 2600ms;\n  }\n  .ease-\\[cubic-bezier\\(0\\.12\\,0\\.85\\,0\\.2\\,1\\)\\] {\n    --tw-ease: cubic-bezier(0.12,0.85,0.2,1);\n    transition-timing-function: cubic-bezier(0.12,0.85,0.2,1);\n  }\n  .ease-in-out {\n    --tw-ease: var(--ease-in-out);\n    transition-timing-function: var(--ease-in-out);\n  }\n  .select-none {\n    -webkit-user-select: none;\n    user-select: none;\n  }\n  .hover\\:scale-\\[1\\.03\\] {\n    &:hover {\n      @media (hover: hover) {\n        scale: 1.03;\n      }\n    }\n  }\n  .hover\\:bg-\\[\\#42474f\\] {\n    &:hover {\n      @media (hover: hover) {\n        background-color: #42474f;\n      }\n    }\n  }\n  .hover\\:bg-\\[\\#e59e2d\\] {\n    &:hover {\n      @media (hover: hover) {\n        background-color: #e59e2d;\n      }\n    }\n  }\n  .hover\\:bg-\\[\\#f5b041\\] {\n    &:hover {\n      @media (hover: hover) {\n        background-color: #f5b041;\n      }\n    }\n  }\n  .hover\\:bg-amber-200 {\n    &:hover {\n      @media (hover: hover) {\n        background-color: var(--color-amber-200);\n      }\n    }\n  }\n  .hover\\:bg-amber-500 {\n    &:hover {\n      @media (hover: hover) {\n        background-color: var(--color-amber-500);\n      }\n    }\n  }\n  .hover\\:bg-amber-500\\/25 {\n    &:hover {\n      @media (hover: hover) {\n        background-color: color-mix(in srgb, oklch(76.9% 0.188 70.08) 25%, transparent);\n        @supports (color: color-mix(in lab, red, red)) {\n          background-color: color-mix(in oklab, var(--color-amber-500) 25%, transparent);\n        }\n      }\n    }\n  }\n  .hover\\:bg-amber-500\\/45 {\n    &:hover {\n      @media (hover: hover) {\n        background-color: color-mix(in srgb, oklch(76.9% 0.188 70.08) 45%, transparent);\n        @supports (color: color-mix(in lab, red, red)) {\n          background-color: color-mix(in oklab, var(--color-amber-500) 45%, transparent);\n        }\n      }\n    }\n  }\n  .hover\\:bg-black\\/40 {\n    &:hover {\n      @media (hover: hover) {\n        background-color: color-mix(in srgb, #000 40%, transparent);\n        @supports (color: color-mix(in lab, red, red)) {\n          background-color: color-mix(in oklab, var(--color-black) 40%, transparent);\n        }\n      }\n    }\n  }\n  .hover\\:bg-blue-500\\/25 {\n    &:hover {\n      @media (hover: hover) {\n        background-color: color-mix(in srgb, oklch(62.3% 0.214 259.815) 25%, transparent);\n        @supports (color: color-mix(in lab, red, red)) {\n          background-color: color-mix(in oklab, var(--color-blue-500) 25%, transparent);\n        }\n      }\n    }\n  }\n  .hover\\:bg-emerald-500 {\n    &:hover {\n      @media (hover: hover) {\n        background-color: var(--color-emerald-500);\n      }\n    }\n  }\n  .hover\\:bg-emerald-500\\/25 {\n    &:hover {\n      @media (hover: hover) {\n        background-color: color-mix(in srgb, oklch(69.6% 0.17 162.48) 25%, transparent);\n        @supports (color: color-mix(in lab, red, red)) {\n          background-color: color-mix(in oklab, var(--color-emerald-500) 25%, transparent);\n        }\n      }\n    }\n  }\n  .hover\\:bg-indigo-200 {\n    &:hover {\n      @media (hover: hover) {\n        background-color: var(--color-indigo-200);\n      }\n    }\n  }\n  .hover\\:bg-indigo-500 {\n    &:hover {\n      @media (hover: hover) {\n        background-color: var(--color-indigo-500);\n      }\n    }\n  }\n  .hover\\:bg-indigo-600\\/40 {\n    &:hover {\n      @media (hover: hover) {\n        background-color: color-mix(in srgb, oklch(51.1% 0.262 276.966) 40%, transparent);\n        @supports (color: color-mix(in lab, red, red)) {\n          background-color: color-mix(in oklab, var(--color-indigo-600) 40%, transparent);\n        }\n      }\n    }\n  }\n  .hover\\:bg-purple-500\\/25 {\n    &:hover {\n      @media (hover: hover) {\n        background-color: color-mix(in srgb, oklch(62.7% 0.265 303.9) 25%, transparent);\n        @supports (color: color-mix(in lab, red, red)) {\n          background-color: color-mix(in oklab, var(--color-purple-500) 25%, transparent);\n        }\n      }\n    }\n  }\n  .hover\\:bg-red-100 {\n    &:hover {\n      @media (hover: hover) {\n        background-color: var(--color-red-100);\n      }\n    }\n  }\n  .hover\\:bg-red-500\\/25 {\n    &:hover {\n      @media (hover: hover) {\n        background-color: color-mix(in srgb, oklch(63.7% 0.237 25.331) 25%, transparent);\n        @supports (color: color-mix(in lab, red, red)) {\n          background-color: color-mix(in oklab, var(--color-red-500) 25%, transparent);\n        }\n      }\n    }\n  }\n  .hover\\:bg-rose-100 {\n    &:hover {\n      @media (hover: hover) {\n        background-color: var(--color-rose-100);\n      }\n    }\n  }\n  .hover\\:bg-rose-500 {\n    &:hover {\n      @media (hover: hover) {\n        background-color: var(--color-rose-500);\n      }\n    }\n  }\n  .hover\\:bg-rose-500\\/25 {\n    &:hover {\n      @media (hover: hover) {\n        background-color: color-mix(in srgb, oklch(64.5% 0.246 16.439) 25%, transparent);\n        @supports (color: color-mix(in lab, red, red)) {\n          background-color: color-mix(in oklab, var(--color-rose-500) 25%, transparent);\n        }\n      }\n    }\n  }\n  .hover\\:bg-rose-600\\/30 {\n    &:hover {\n      @media (hover: hover) {\n        background-color: color-mix(in srgb, oklch(58.6% 0.253 17.585) 30%, transparent);\n        @supports (color: color-mix(in lab, red, red)) {\n          background-color: color-mix(in oklab, var(--color-rose-600) 30%, transparent);\n        }\n      }\n    }\n  }\n  .hover\\:bg-rose-700 {\n    &:hover {\n      @media (hover: hover) {\n        background-color: var(--color-rose-700);\n      }\n    }\n  }\n  .hover\\:bg-sky-500 {\n    &:hover {\n      @media (hover: hover) {\n        background-color: var(--color-sky-500);\n      }\n    }\n  }\n  .hover\\:bg-sky-500\\/25 {\n    &:hover {\n      @media (hover: hover) {\n        background-color: color-mix(in srgb, oklch(68.5% 0.169 237.323) 25%, transparent);\n        @supports (color: color-mix(in lab, red, red)) {\n          background-color: color-mix(in oklab, var(--color-sky-500) 25%, transparent);\n        }\n      }\n    }\n  }\n  .hover\\:bg-slate-100 {\n    &:hover {\n      @media (hover: hover) {\n        background-color: var(--color-slate-100);\n      }\n    }\n  }\n  .hover\\:bg-slate-200\\/70 {\n    &:hover {\n      @media (hover: hover) {\n        background-color: color-mix(in srgb, oklch(92.9% 0.013 255.508) 70%, transparent);\n        @supports (color: color-mix(in lab, red, red)) {\n          background-color: color-mix(in oklab, var(--color-slate-200) 70%, transparent);\n        }\n      }\n    }\n  }\n  .hover\\:bg-slate-300 {\n    &:hover {\n      @media (hover: hover) {\n        background-color: var(--color-slate-300);\n      }\n    }\n  }\n  .hover\\:bg-slate-400\\/25 {\n    &:hover {\n      @media (hover: hover) {\n        background-color: color-mix(in srgb, oklch(70.4% 0.04 256.788) 25%, transparent);\n        @supports (color: color-mix(in lab, red, red)) {\n          background-color: color-mix(in oklab, var(--color-slate-400) 25%, transparent);\n        }\n      }\n    }\n  }\n  .hover\\:bg-slate-500 {\n    &:hover {\n      @media (hover: hover) {\n        background-color: var(--color-slate-500);\n      }\n    }\n  }\n  .hover\\:bg-slate-600 {\n    &:hover {\n      @media (hover: hover) {\n        background-color: var(--color-slate-600);\n      }\n    }\n  }\n  .hover\\:bg-white\\/5 {\n    &:hover {\n      @media (hover: hover) {\n        background-color: color-mix(in srgb, #fff 5%, transparent);\n        @supports (color: color-mix(in lab, red, red)) {\n          background-color: color-mix(in oklab, var(--color-white) 5%, transparent);\n        }\n      }\n    }\n  }\n  .hover\\:bg-white\\/10 {\n    &:hover {\n      @media (hover: hover) {\n        background-color: color-mix(in srgb, #fff 10%, transparent);\n        @supports (color: color-mix(in lab, red, red)) {\n          background-color: color-mix(in oklab, var(--color-white) 10%, transparent);\n        }\n      }\n    }\n  }\n  .hover\\:bg-white\\/20 {\n    &:hover {\n      @media (hover: hover) {\n        background-color: color-mix(in srgb, #fff 20%, transparent);\n        @supports (color: color-mix(in lab, red, red)) {\n          background-color: color-mix(in oklab, var(--color-white) 20%, transparent);\n        }\n      }\n    }\n  }\n  .hover\\:from-emerald-500\\/65 {\n    &:hover {\n      @media (hover: hover) {\n        --tw-gradient-from: color-mix(in srgb, oklch(69.6% 0.17 162.48) 65%, transparent);\n        @supports (color: color-mix(in lab, red, red)) {\n          --tw-gradient-from: color-mix(in oklab, var(--color-emerald-500) 65%, transparent);\n        }\n        --tw-gradient-stops: var(--tw-gradient-via-stops, var(--tw-gradient-position), var(--tw-gradient-from) var(--tw-gradient-from-position), var(--tw-gradient-to) var(--tw-gradient-to-position));\n      }\n    }\n  }\n  .hover\\:to-amber-500\\/65 {\n    &:hover {\n      @media (hover: hover) {\n        --tw-gradient-to: color-mix(in srgb, oklch(76.9% 0.188 70.08) 65%, transparent);\n        @supports (color: color-mix(in lab, red, red)) {\n          --tw-gradient-to: color-mix(in oklab, var(--color-amber-500) 65%, transparent);\n        }\n        --tw-gradient-stops: var(--tw-gradient-via-stops, var(--tw-gradient-position), var(--tw-gradient-from) var(--tw-gradient-from-position), var(--tw-gradient-to) var(--tw-gradient-to-position));\n      }\n    }\n  }\n  .hover\\:text-amber-300 {\n    &:hover {\n      @media (hover: hover) {\n        color: var(--color-amber-300);\n      }\n    }\n  }\n  .hover\\:text-amber-700 {\n    &:hover {\n      @media (hover: hover) {\n        color: var(--color-amber-700);\n      }\n    }\n  }\n  .hover\\:text-blue-300 {\n    &:hover {\n      @media (hover: hover) {\n        color: var(--color-blue-300);\n      }\n    }\n  }\n  .hover\\:text-emerald-300 {\n    &:hover {\n      @media (hover: hover) {\n        color: var(--color-emerald-300);\n      }\n    }\n  }\n  .hover\\:text-purple-300 {\n    &:hover {\n      @media (hover: hover) {\n        color: var(--color-purple-300);\n      }\n    }\n  }\n  .hover\\:text-red-300 {\n    &:hover {\n      @media (hover: hover) {\n        color: var(--color-red-300);\n      }\n    }\n  }\n  .hover\\:text-rose-300 {\n    &:hover {\n      @media (hover: hover) {\n        color: var(--color-rose-300);\n      }\n    }\n  }\n  .hover\\:text-rose-700 {\n    &:hover {\n      @media (hover: hover) {\n        color: var(--color-rose-700);\n      }\n    }\n  }\n  .hover\\:text-sky-300 {\n    &:hover {\n      @media (hover: hover) {\n        color: var(--color-sky-300);\n      }\n    }\n  }\n  .hover\\:text-slate-950 {\n    &:hover {\n      @media (hover: hover) {\n        color: var(--color-slate-950);\n      }\n    }\n  }\n  .hover\\:text-white {\n    &:hover {\n      @media (hover: hover) {\n        color: var(--color-white);\n      }\n    }\n  }\n  .focus\\:border-amber-500 {\n    &:focus {\n      border-color: var(--color-amber-500);\n    }\n  }\n  .focus\\:outline-none {\n    &:focus {\n      --tw-outline-style: none;\n      outline-style: none;\n    }\n  }\n  .active\\:scale-95 {\n    &:active {\n      --tw-scale-x: 95%;\n      --tw-scale-y: 95%;\n      --tw-scale-z: 95%;\n      scale: var(--tw-scale-x) var(--tw-scale-y);\n    }\n  }\n  .active\\:scale-\\[0\\.98\\] {\n    &:active {\n      scale: 0.98;\n    }\n  }\n  .disabled\\:opacity-40 {\n    &:disabled {\n      opacity: 40%;\n    }\n  }\n  .sm\\:inset-4 {\n    @media (width >= 40rem) {\n      inset: calc(var(--spacing) * 4);\n    }\n  }\n  .sm\\:inline {\n    @media (width >= 40rem) {\n      display: inline;\n    }\n  }\n  .sm\\:h-6 {\n    @media (width >= 40rem) {\n      height: calc(var(--spacing) * 6);\n    }\n  }\n  .sm\\:h-8 {\n    @media (width >= 40rem) {\n      height: calc(var(--spacing) * 8);\n    }\n  }\n  .sm\\:w-6 {\n    @media (width >= 40rem) {\n      width: calc(var(--spacing) * 6);\n    }\n  }\n  .sm\\:w-8 {\n    @media (width >= 40rem) {\n      width: calc(var(--spacing) * 8);\n    }\n  }\n  .sm\\:w-auto {\n    @media (width >= 40rem) {\n      width: auto;\n    }\n  }\n  .sm\\:grid-cols-2 {\n    @media (width >= 40rem) {\n      grid-template-columns: repeat(2, minmax(0, 1fr));\n    }\n  }\n  .sm\\:grid-cols-4 {\n    @media (width >= 40rem) {\n      grid-template-columns: repeat(4, minmax(0, 1fr));\n    }\n  }\n  .sm\\:gap-5 {\n    @media (width >= 40rem) {\n      gap: calc(var(--spacing) * 5);\n    }\n  }\n  .sm\\:p-4 {\n    @media (width >= 40rem) {\n      padding: calc(var(--spacing) * 4);\n    }\n  }\n  .sm\\:p-5 {\n    @media (width >= 40rem) {\n      padding: calc(var(--spacing) * 5);\n    }\n  }\n  .sm\\:p-6 {\n    @media (width >= 40rem) {\n      padding: calc(var(--spacing) * 6);\n    }\n  }\n  .sm\\:p-7 {\n    @media (width >= 40rem) {\n      padding: calc(var(--spacing) * 7);\n    }\n  }\n  .sm\\:text-2xl {\n    @media (width >= 40rem) {\n      font-size: var(--text-2xl);\n      line-height: var(--tw-leading, var(--text-2xl--line-height));\n    }\n  }\n  .sm\\:text-3xl {\n    @media (width >= 40rem) {\n      font-size: var(--text-3xl);\n      line-height: var(--tw-leading, var(--text-3xl--line-height));\n    }\n  }\n  .sm\\:text-4xl {\n    @media (width >= 40rem) {\n      font-size: var(--text-4xl);\n      line-height: var(--tw-leading, var(--text-4xl--line-height));\n    }\n  }\n  .sm\\:text-5xl {\n    @media (width >= 40rem) {\n      font-size: var(--text-5xl);\n      line-height: var(--tw-leading, var(--text-5xl--line-height));\n    }\n  }\n  .sm\\:text-base {\n    @media (width >= 40rem) {\n      font-size: var(--text-base);\n      line-height: var(--tw-leading, var(--text-base--line-height));\n    }\n  }\n  .sm\\:text-lg {\n    @media (width >= 40rem) {\n      font-size: var(--text-lg);\n      line-height: var(--tw-leading, var(--text-lg--line-height));\n    }\n  }\n  .sm\\:text-sm {\n    @media (width >= 40rem) {\n      font-size: var(--text-sm);\n      line-height: var(--tw-leading, var(--text-sm--line-height));\n    }\n  }\n  .sm\\:text-xl {\n    @media (width >= 40rem) {\n      font-size: var(--text-xl);\n      line-height: var(--tw-leading, var(--text-xl--line-height));\n    }\n  }\n  .sm\\:text-xs {\n    @media (width >= 40rem) {\n      font-size: var(--text-xs);\n      line-height: var(--tw-leading, var(--text-xs--line-height));\n    }\n  }\n  .sm\\:text-\\[8px\\] {\n    @media (width >= 40rem) {\n      font-size: 8px;\n    }\n  }\n  .sm\\:text-\\[9px\\] {\n    @media (width >= 40rem) {\n      font-size: 9px;\n    }\n  }\n  .sm\\:text-\\[10px\\] {\n    @media (width >= 40rem) {\n      font-size: 10px;\n    }\n  }\n  .sm\\:text-\\[11px\\] {\n    @media (width >= 40rem) {\n      font-size: 11px;\n    }\n  }\n  .sm\\:text-\\[13px\\] {\n    @media (width >= 40rem) {\n      font-size: 13px;\n    }\n  }\n  .md\\:max-h-none {\n    @media (width >= 48rem) {\n      max-height: none;\n    }\n  }\n  .md\\:w-\\[320px\\] {\n    @media (width >= 48rem) {\n      width: 320px;\n    }\n  }\n  .md\\:flex-row {\n    @media (width >= 48rem) {\n      flex-direction: row;\n    }\n  }\n  .md\\:border-r {\n    @media (width >= 48rem) {\n      border-right-style: var(--tw-border-style);\n      border-right-width: 1px;\n    }\n  }\n  .md\\:border-b-0 {\n    @media (width >= 48rem) {\n      border-bottom-style: var(--tw-border-style);\n      border-bottom-width: 0px;\n    }\n  }\n  .lg\\:w-\\[clamp\\(240px\\,20vw\\,285px\\)\\] {\n    @media (width >= 64rem) {\n      width: clamp(240px, 20vw, 285px);\n    }\n  }\n  .lg\\:grid-cols-1 {\n    @media (width >= 64rem) {\n      grid-template-columns: repeat(1, minmax(0, 1fr));\n    }\n  }\n  .lg\\:flex-row {\n    @media (width >= 64rem) {\n      flex-direction: row;\n    }\n  }\n  .lg\\:border-r {\n    @media (width >= 64rem) {\n      border-right-style: var(--tw-border-style);\n      border-right-width: 1px;\n    }\n  }\n  .lg\\:border-b-0 {\n    @media (width >= 64rem) {\n      border-bottom-style: var(--tw-border-style);\n      border-bottom-width: 0px;\n    }\n  }\n}\n@property --tw-scale-x {\n  syntax: \"*\";\n  inherits: false;\n  initial-value: 1;\n}\n@property --tw-scale-y {\n  syntax: \"*\";\n  inherits: false;\n  initial-value: 1;\n}\n@property --tw-scale-z {\n  syntax: \"*\";\n  inherits: false;\n  initial-value: 1;\n}\n@property --tw-rotate-x {\n  syntax: \"*\";\n  inherits: false;\n}\n@property --tw-rotate-y {\n  syntax: \"*\";\n  inherits: false;\n}\n@property --tw-rotate-z {\n  syntax: \"*\";\n  inherits: false;\n}\n@property --tw-skew-x {\n  syntax: \"*\";\n  inherits: false;\n}\n@property --tw-skew-y {\n  syntax: \"*\";\n  inherits: false;\n}\n@property --tw-space-y-reverse {\n  syntax: \"*\";\n  inherits: false;\n  initial-value: 0;\n}\n@property --tw-border-style {\n  syntax: \"*\";\n  inherits: false;\n  initial-value: solid;\n}\n@property --tw-gradient-position {\n  syntax: \"*\";\n  inherits: false;\n}\n@property --tw-gradient-from {\n  syntax: \"<color>\";\n  inherits: false;\n  initial-value: #0000;\n}\n@property --tw-gradient-via {\n  syntax: \"<color>\";\n  inherits: false;\n  initial-value: #0000;\n}\n@property --tw-gradient-to {\n  syntax: \"<color>\";\n  inherits: false;\n  initial-value: #0000;\n}\n@property --tw-gradient-stops {\n  syntax: \"*\";\n  inherits: false;\n}\n@property --tw-gradient-via-stops {\n  syntax: \"*\";\n  inherits: false;\n}\n@property --tw-gradient-from-position {\n  syntax: \"<length-percentage>\";\n  inherits: false;\n  initial-value: 0%;\n}\n@property --tw-gradient-via-position {\n  syntax: \"<length-percentage>\";\n  inherits: false;\n  initial-value: 50%;\n}\n@property --tw-gradient-to-position {\n  syntax: \"<length-percentage>\";\n  inherits: false;\n  initial-value: 100%;\n}\n@property --tw-leading {\n  syntax: \"*\";\n  inherits: false;\n}\n@property --tw-font-weight {\n  syntax: \"*\";\n  inherits: false;\n}\n@property --tw-tracking {\n  syntax: \"*\";\n  inherits: false;\n}\n@property --tw-shadow {\n  syntax: \"*\";\n  inherits: false;\n  initial-value: 0 0 #0000;\n}\n@property --tw-shadow-color {\n  syntax: \"*\";\n  inherits: false;\n}\n@property --tw-shadow-alpha {\n  syntax: \"<percentage>\";\n  inherits: false;\n  initial-value: 100%;\n}\n@property --tw-inset-shadow {\n  syntax: \"*\";\n  inherits: false;\n  initial-value: 0 0 #0000;\n}\n@property --tw-inset-shadow-color {\n  syntax: \"*\";\n  inherits: false;\n}\n@property --tw-inset-shadow-alpha {\n  syntax: \"<percentage>\";\n  inherits: false;\n  initial-value: 100%;\n}\n@property --tw-ring-color {\n  syntax: \"*\";\n  inherits: false;\n}\n@property --tw-ring-shadow {\n  syntax: \"*\";\n  inherits: false;\n  initial-value: 0 0 #0000;\n}\n@property --tw-inset-ring-color {\n  syntax: \"*\";\n  inherits: false;\n}\n@property --tw-inset-ring-shadow {\n  syntax: \"*\";\n  inherits: false;\n  initial-value: 0 0 #0000;\n}\n@property --tw-ring-inset {\n  syntax: \"*\";\n  inherits: false;\n}\n@property --tw-ring-offset-width {\n  syntax: \"<length>\";\n  inherits: false;\n  initial-value: 0px;\n}\n@property --tw-ring-offset-color {\n  syntax: \"*\";\n  inherits: false;\n  initial-value: #fff;\n}\n@property --tw-ring-offset-shadow {\n  syntax: \"*\";\n  inherits: false;\n  initial-value: 0 0 #0000;\n}\n@property --tw-blur {\n  syntax: \"*\";\n  inherits: false;\n}\n@property --tw-brightness {\n  syntax: \"*\";\n  inherits: false;\n}\n@property --tw-contrast {\n  syntax: \"*\";\n  inherits: false;\n}\n@property --tw-grayscale {\n  syntax: \"*\";\n  inherits: false;\n}\n@property --tw-hue-rotate {\n  syntax: \"*\";\n  inherits: false;\n}\n@property --tw-invert {\n  syntax: \"*\";\n  inherits: false;\n}\n@property --tw-opacity {\n  syntax: \"*\";\n  inherits: false;\n}\n@property --tw-saturate {\n  syntax: \"*\";\n  inherits: false;\n}\n@property --tw-sepia {\n  syntax: \"*\";\n  inherits: false;\n}\n@property --tw-drop-shadow {\n  syntax: \"*\";\n  inherits: false;\n}\n@property --tw-drop-shadow-color {\n  syntax: \"*\";\n  inherits: false;\n}\n@property --tw-drop-shadow-alpha {\n  syntax: \"<percentage>\";\n  inherits: false;\n  initial-value: 100%;\n}\n@property --tw-drop-shadow-size {\n  syntax: \"*\";\n  inherits: false;\n}\n@property --tw-backdrop-blur {\n  syntax: \"*\";\n  inherits: false;\n}\n@property --tw-backdrop-brightness {\n  syntax: \"*\";\n  inherits: false;\n}\n@property --tw-backdrop-contrast {\n  syntax: \"*\";\n  inherits: false;\n}\n@property --tw-backdrop-grayscale {\n  syntax: \"*\";\n  inherits: false;\n}\n@property --tw-backdrop-hue-rotate {\n  syntax: \"*\";\n  inherits: false;\n}\n@property --tw-backdrop-invert {\n  syntax: \"*\";\n  inherits: false;\n}\n@property --tw-backdrop-opacity {\n  syntax: \"*\";\n  inherits: false;\n}\n@property --tw-backdrop-saturate {\n  syntax: \"*\";\n  inherits: false;\n}\n@property --tw-backdrop-sepia {\n  syntax: \"*\";\n  inherits: false;\n}\n@property --tw-duration {\n  syntax: \"*\";\n  inherits: false;\n}\n@property --tw-ease {\n  syntax: \"*\";\n  inherits: false;\n}\n@keyframes pulse {\n  50% {\n    opacity: 0.5;\n  }\n}\n@layer properties {\n  @supports ((-webkit-hyphens: none) and (not (margin-trim: inline))) or ((-moz-orient: inline) and (not (color:rgb(from red r g b)))) {\n    *, ::before, ::after, ::backdrop {\n      --tw-scale-x: 1;\n      --tw-scale-y: 1;\n      --tw-scale-z: 1;\n      --tw-rotate-x: initial;\n      --tw-rotate-y: initial;\n      --tw-rotate-z: initial;\n      --tw-skew-x: initial;\n      --tw-skew-y: initial;\n      --tw-space-y-reverse: 0;\n      --tw-border-style: solid;\n      --tw-gradient-position: initial;\n      --tw-gradient-from: #0000;\n      --tw-gradient-via: #0000;\n      --tw-gradient-to: #0000;\n      --tw-gradient-stops: initial;\n      --tw-gradient-via-stops: initial;\n      --tw-gradient-from-position: 0%;\n      --tw-gradient-via-position: 50%;\n      --tw-gradient-to-position: 100%;\n      --tw-leading: initial;\n      --tw-font-weight: initial;\n      --tw-tracking: initial;\n      --tw-shadow: 0 0 #0000;\n      --tw-shadow-color: initial;\n      --tw-shadow-alpha: 100%;\n      --tw-inset-shadow: 0 0 #0000;\n      --tw-inset-shadow-color: initial;\n      --tw-inset-shadow-alpha: 100%;\n      --tw-ring-color: initial;\n      --tw-ring-shadow: 0 0 #0000;\n      --tw-inset-ring-color: initial;\n      --tw-inset-ring-shadow: 0 0 #0000;\n      --tw-ring-inset: initial;\n      --tw-ring-offset-width: 0px;\n      --tw-ring-offset-color: #fff;\n      --tw-ring-offset-shadow: 0 0 #0000;\n      --tw-blur: initial;\n      --tw-brightness: initial;\n      --tw-contrast: initial;\n      --tw-grayscale: initial;\n      --tw-hue-rotate: initial;\n      --tw-invert: initial;\n      --tw-opacity: initial;\n      --tw-saturate: initial;\n      --tw-sepia: initial;\n      --tw-drop-shadow: initial;\n      --tw-drop-shadow-color: initial;\n      --tw-drop-shadow-alpha: 100%;\n      --tw-drop-shadow-size: initial;\n      --tw-backdrop-blur: initial;\n      --tw-backdrop-brightness: initial;\n      --tw-backdrop-contrast: initial;\n      --tw-backdrop-grayscale: initial;\n      --tw-backdrop-hue-rotate: initial;\n      --tw-backdrop-invert: initial;\n      --tw-backdrop-opacity: initial;\n      --tw-backdrop-saturate: initial;\n      --tw-backdrop-sepia: initial;\n      --tw-duration: initial;\n      --tw-ease: initial;\n    }\n  }\n}\n\n</style>\n    <!-- Original CDN optionally loaded by adapter. -->\n    <link href=\"https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=Roboto+Condensed:wght@700;800;900&display=swap\" rel=\"stylesheet\" media=\"print\" onload=\"this.media='all'\">\n    <style>\n        :root {\n            --bg-main: #26292e;\n            --bg-center: #2f3338;\n            --bg-card: #363a40;\n            --accent-gold: #f5b041;\n            --board-size: 720px;\n        }\n        * {\n            box-sizing: border-box;\n        }\n        /* Игровое поле 11x11 с адаптивным масштабом от --board-size */\n        #boardWrapper {\n            width: var(--board-size);\n            height: var(--board-size);\n            flex-shrink: 0;\n        }\n        .m1-board-grid {\n            display: grid;\n            grid-template-columns: 1.55fr repeat(9, 1fr) 1.55fr;\n            grid-template-rows: 1.55fr repeat(9, 1fr) 1.55fr;\n            width: 100%;\n            height: 100%;\n            background-color: #2f3338;\n            position: relative;\n        }\n\n        .board-cell {\n            background-color: #ffffff;\n            border: 1px solid #26292e;\n            position: relative;\n            display: flex;\n            align-items: center;\n            justify-content: center;\n            transition: filter 0.25s cubic-bezier(0.22, 1, 0.36, 1), transform 0.25s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.25s ease, background-color 0.25s ease;\n            cursor: pointer;\n        }\n        .board-cell:hover {\n            filter: brightness(0.96);\n            transform: scale(1.035);\n            box-shadow: 0 6px 16px rgba(0, 0, 0, 0.45);\n            z-index: 15;\n        }\n        .board-cell.mortgaged-cell {\n            background-color: #cbd5e1;\n        }\n\n        /* Внешняя цветная плашка цены/ренты пропорционально --board-size */\n        .price-tag {\n            position: absolute;\n            font-family: 'Roboto Condensed', 'Inter', sans-serif;\n            font-weight: 800;\n            color: #ffffff;\n            display: flex;\n            align-items: center;\n            justify-content: center;\n            text-shadow: 0 1px 2px rgba(0,0,0,0.65);\n            letter-spacing: -0.2px;\n            line-height: 1;\n            pointer-events: none;\n            font-size: clamp(9px, calc(var(--board-size) * 0.0155), 15px);\n        }\n        .side-top .price-tag {\n            top: calc(var(--board-size) * -0.029);\n            left: -1px; right: -1px;\n            height: calc(var(--board-size) * 0.028);\n            border-radius: 4px 4px 0 0;\n        }\n        .side-bottom .price-tag {\n            bottom: calc(var(--board-size) * -0.029);\n            left: -1px; right: -1px;\n            height: calc(var(--board-size) * 0.028);\n            border-radius: 0 0 4px 4px;\n        }\n        .side-left .price-tag {\n            left: calc(var(--board-size) * -0.034);\n            top: -1px; bottom: -1px;\n            width: calc(var(--board-size) * 0.033);\n            border-radius: 4px 0 0 4px;\n            writing-mode: vertical-rl;\n            transform: rotate(180deg);\n        }\n        .side-right .price-tag {\n            right: calc(var(--board-size) * -0.034);\n            top: -1px; bottom: -1px;\n            width: calc(var(--board-size) * 0.033);\n            border-radius: 0 4px 4px 0;\n            writing-mode: vertical-rl;\n        }\n\n        /* Звёзды филиалов на внутреннем краю клетки */\n        .stars-bar {\n            position: absolute;\n            display: flex;\n            align-items: center;\n            justify-content: center;\n            gap: 1px;\n            pointer-events: none;\n            z-index: 12;\n        }\n        .side-top .stars-bar { bottom: 2px; left: 0; right: 0; }\n        .side-bottom .stars-bar { top: 2px; left: 0; right: 0; }\n        .side-left .stars-bar { right: 2px; top: 0; bottom: 0; flex-direction: column; }\n        .side-right .stars-bar { left: 2px; top: 0; bottom: 0; flex-direction: column; }\n\n        /* Фишка игрока на поле */\n        @keyframes pawnHop {\n            0%   { transform: scale(0.82) translateY(3px); }\n            55%  { transform: scale(1.18) translateY(-5px); }\n            100% { transform: scale(1) translateY(0); }\n        }\n        .player-pawn {\n            width: clamp(20px, calc(var(--board-size) * 0.034), 38px);\n            height: clamp(20px, calc(var(--board-size) * 0.034), 38px);\n            border-radius: 50%;\n            border: 2.5px solid #ffffff;\n            box-shadow: 0 3px 9px rgba(0,0,0,0.75), inset 0 -2px 4px rgba(0,0,0,0.35);\n            transition: transform 0.28s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.28s ease;\n            animation: pawnHop 0.24s cubic-bezier(0.22, 1, 0.36, 1);\n            display: flex;\n            align-items: center;\n            justify-content: center;\n            font-size: clamp(10px, calc(var(--board-size) * 0.016), 16px);\n            font-weight: 900;\n            color: #fff;\n            z-index: 25;\n        }\n\n        /* Насмешки и Советские сюжетные плакаты */\n        @keyframes tauntFade {\n            0% { opacity: 0; transform: scale(0.72) rotate(-2deg); }\n            10% { opacity: 1; transform: scale(1.04) rotate(0deg); }\n            88% { opacity: 1; transform: scale(1) rotate(0deg); }\n            100% { opacity: 0; transform: scale(0.92); }\n        }\n        .taunt-banner {\n            animation: tauntFade 4.4s ease-in-out forwards;\n        }\n\n        @keyframes screenShake {\n            0%, 100% { transform: translate(0, 0) rotate(0deg); }\n            15% { transform: translate(-7px, 5px) rotate(-1deg); }\n            30% { transform: translate(7px, -5px) rotate(1deg); }\n            45% { transform: translate(-6px, -4px) rotate(-0.8deg); }\n            60% { transform: translate(6px, 4px) rotate(0.8deg); }\n            75% { transform: translate(-4px, 3px) rotate(0deg); }\n        }\n        .shake-active {\n            animation: screenShake 0.55s ease-in-out;\n        }\n\n        @keyframes mlgGlassesDrop {\n            0% { transform: translateY(-90px) rotate(-25deg) scale(0.5); opacity: 0; }\n            65% { transform: translateY(6px) rotate(4deg) scale(1.1); opacity: 1; }\n            100% { transform: translateY(0px) rotate(-2deg) scale(1); opacity: 1; }\n        }\n        .mlg-glasses {\n            display: inline-block;\n            animation: mlgGlassesDrop 0.65s cubic-bezier(0.22, 1, 0.36, 1) forwards;\n        }\n\n        @keyframes cloverSpin {\n            0% { transform: rotate(0deg) scale(0.9); }\n            50% { transform: rotate(180deg) scale(1.15); }\n            100% { transform: rotate(360deg) scale(0.9); }\n        }\n        .clover-spin {\n            display: inline-block;\n            animation: cloverSpin 2s linear infinite;\n        }\n\n        @keyframes firePulse {\n            0%, 100% { transform: scaleY(1) translateY(0); filter: brightness(1); }\n            50% { transform: scaleY(1.14) translateY(-4px); filter: brightness(1.3); }\n        }\n        .fire-flicker {\n            display: inline-block;\n            animation: firePulse 0.35s infinite alternate;\n        }\n\n        @keyframes sirenBlink {\n            0%, 100% { box-shadow: 0 0 28px rgba(239, 68, 68, 0.95), inset 0 0 18px rgba(239, 68, 68, 0.65); border-color: #ef4444; }\n            50% { box-shadow: 0 0 28px rgba(59, 130, 246, 0.95), inset 0 0 18px rgba(59, 130, 246, 0.65); border-color: #3b82f6; }\n        }\n        .obkhss-siren {\n            animation: sirenBlink 0.5s infinite alternate;\n        }\n\n        /* Кастомный скроллбар в стиле M1 */\n        ::-webkit-scrollbar { width: 5px; height: 5px; }\n        ::-webkit-scrollbar-track { background: rgba(0, 0, 0, 0.25); }\n        ::-webkit-scrollbar-thumb { background: rgba(255, 255, 255, 0.22); border-radius: 3px; }\n        ::-webkit-scrollbar-thumb:hover { background: rgba(255, 255, 255, 0.35); }\n\n        /* ==================== КОНТРАСТНЫЕ 3D КУБИКИ (CSS 3D) ==================== */\n        .dice-scene {\n            width: 58px;\n            height: 58px;\n            perspective: 460px;\n            filter: drop-shadow(0 8px 14px rgba(0, 0, 0, 0.65));\n        }\n        .dice-cube {\n            width: 100%;\n            height: 100%;\n            position: relative;\n            transform-style: preserve-3d;\n            transition: transform 0.95s cubic-bezier(0.18, 0.89, 0.32, 1.12);\n            will-change: transform;\n        }\n        .dice-cube.rolling {\n            animation: diceTumble 0.85s cubic-bezier(0.22, 1, 0.36, 1);\n        }\n        @keyframes diceTumble {\n            0%   { transform: translateY(-65px) scale(0.68) rotateX(0deg) rotateY(0deg) rotateZ(0deg); }\n            35%  { transform: translateY(10px) scale(1.14) rotateX(320deg) rotateY(210deg) rotateZ(120deg); }\n            65%  { transform: translateY(-18px) scale(1.05) rotateX(580deg) rotateY(440deg) rotateZ(240deg); }\n            100% { transform: translateY(0px) scale(1) rotateX(720deg) rotateY(720deg) rotateZ(360deg); }\n        }\n        .dice-face {\n            position: absolute;\n            width: 58px;\n            height: 58px;\n            border-radius: 12px;\n            display: flex;\n            align-items: center;\n            justify-content: center;\n            backface-visibility: hidden;\n            box-shadow: inset 0 0 0 2.5px rgba(15, 23, 42, 0.85), inset 0 2px 6px rgba(255, 255, 255, 0.45);\n        }\n        .face-1 { transform: rotateY(0deg) translateZ(29px); }\n        .face-2 { transform: rotateY(90deg) translateZ(29px); }\n        .face-3 { transform: rotateY(180deg) translateZ(29px); }\n        .face-4 { transform: rotateY(-90deg) translateZ(29px); }\n        .face-5 { transform: rotateX(90deg) translateZ(29px); }\n        .face-6 { transform: rotateX(-90deg) translateZ(29px); }\n\n        /* Сверхконтрастные скины кубиков (никогда не сливаются с фоном!) */\n        .skin-classic .dice-face {\n            background: linear-gradient(145deg, #ffffff 0%, #f1f5f9 100%);\n            color: #0f172a;\n            box-shadow: inset 0 0 0 2.5px #0f172a, inset 0 0 0 4.5px #ffffff, 0 0 12px rgba(255,255,255,0.22);\n        }\n        .skin-neon .dice-face {\n            background: #0f172a;\n            color: #38bdf8;\n            box-shadow: inset 0 0 0 2.5px #38bdf8, inset 0 0 12px rgba(56, 189, 248, 0.45), 0 0 14px rgba(56, 189, 248, 0.4);\n        }\n        .skin-ice .dice-face {\n            background: linear-gradient(135deg, #f0f9ff, #bae6fd);\n            color: #0c4a6e;\n            box-shadow: inset 0 0 0 2.5px #0284c7, inset 0 0 0 4.5px #ffffff;\n        }\n        .skin-avantgarde .dice-face {\n            background: linear-gradient(135deg, #1e1b4b, #312e81);\n            color: #fde047;\n            box-shadow: inset 0 0 0 2.5px #f59e0b, inset 0 0 10px rgba(245, 158, 11, 0.35);\n        }\n        .skin-lightning .dice-face {\n            background: linear-gradient(135deg, #1d4ed8, #1e40af);\n            color: #ffffff;\n            box-shadow: inset 0 0 0 2.5px #93c5fd, inset 0 0 10px rgba(147, 197, 253, 0.45);\n        }\n        .skin-soviet .dice-face {\n            background: linear-gradient(135deg, #dc2626, #991b1b);\n            color: #fde047;\n            box-shadow: inset 0 0 0 2.5px #fde047, inset 0 0 10px rgba(253, 224, 71, 0.35);\n        }\n        .pip-dot {\n            border-radius: 50%;\n            box-shadow: 0 1px 1px rgba(255,255,255,0.35), inset 0 1px 2px rgba(0,0,0,0.45);\n        }\n\n        /* Подсветка доступных целей для «Автобус» и «Трипл» */\n        @keyframes pulseTarget {\n            0%, 100% { box-shadow: inset 0 0 0 3px #f5b041, 0 0 14px rgba(245, 176, 65, 0.85); }\n            50% { box-shadow: inset 0 0 0 5px #fbbf24, 0 0 22px rgba(251, 191, 36, 1); }\n        }\n        .cell-selectable {\n            animation: pulseTarget 0.85s infinite;\n            z-index: 18;\n        }\n\n        /* Редкости скинов инвентаря */\n        .rarity-common    { border: 2px solid #94a3b8; }\n        .rarity-uncommon  { border: 2px solid #38bdf8; box-shadow: 0 0 10px rgba(56,189,248,0.25); }\n        .rarity-rare      { border: 2px solid #a855f7; box-shadow: 0 0 12px rgba(168,85,247,0.35); }\n        .rarity-mythical  { border: 2px solid #ec4899; box-shadow: 0 0 14px rgba(236,72,153,0.45); }\n        .rarity-legendary { border: 2px solid #f59e0b; box-shadow: 0 0 18px rgba(245,158,11,0.55); }\n\n        @keyframes modalPop {\n            0% { opacity: 0; transform: scale(0.93) translateY(12px); }\n            100% { opacity: 1; transform: scale(1) translateY(0); }\n        }\n        .modal-anim {\n            animation: modalPop 0.28s cubic-bezier(0.16, 1, 0.3, 1) forwards;\n        }\n        @keyframes logSlideIn {\n            0% { opacity: 0; transform: translateY(6px); }\n            100% { opacity: 1; transform: translateY(0); }\n        }\n        #eventFeed > div {\n            animation: logSlideIn 0.24s cubic-bezier(0.22, 1, 0.36, 1) forwards;\n        }\n        @keyframes floatCashDelta {\n            0%   { opacity: 0; transform: translate(-50%, 6px) scale(0.85); }\n            18%  { opacity: 1; transform: translate(-50%, -4px) scale(1.05); }\n            80%  { opacity: 1; transform: translate(-50%, -18px) scale(1); }\n            100% { opacity: 0; transform: translate(-50%, -28px) scale(0.95); }\n        }\n        .cash-delta-float {\n            position: absolute;\n            left: 50%;\n            top: 42%;\n            z-index: 40;\n            pointer-events: none;\n            font-weight: 900;\n            font-size: 13px;\n            padding: 2px 8px;\n            border-radius: 999px;\n            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.65);\n            white-space: nowrap;\n            animation: floatCashDelta 1.45s cubic-bezier(0.22, 1, 0.36, 1) forwards;\n        }\n        button {\n            transition: transform 0.18s cubic-bezier(0.22, 1, 0.36, 1), background-color 0.2s ease, box-shadow 0.2s ease, opacity 0.2s ease;\n        }\n\n        /* Подсветка всей отрасли при наведении */\n        .board-cell.industry-hover-highlight {\n            box-shadow: inset 0 0 0 3px #38bdf8, 0 0 14px rgba(56, 189, 248, 0.85) !important;\n            transform: scale(1.03);\n            z-index: 17;\n        }\n        @keyframes toastSlideIn {\n            0% { opacity: 0; transform: translateX(40px) scale(0.92); }\n            12% { opacity: 1; transform: translateX(0) scale(1); }\n            88% { opacity: 1; transform: translateX(0) scale(1); }\n            100% { opacity: 0; transform: translateX(30px) scale(0.95); }\n        }\n        .ach-toast {\n            animation: toastSlideIn 4.2s cubic-bezier(0.22, 1, 0.36, 1) forwards;\n        }\n    </style>\n</head>\n<body class=\"bg-[#26292e] text-slate-100 font-['Inter'] min-h-screen flex flex-col select-none\">\n\n    <!-- ==================== 1. ЛОББИ ВЫБОРА РЕЖИМА И ИНВЕНТАРЯ ==================== -->\n    <div id=\"lobbyScreen\" class=\"flex-1 flex items-center justify-center p-3 sm:p-6 bg-gradient-to-br from-[#1f2226] via-[#26292e] to-[#1a1d21]\">\n        <div class=\"w-full max-w-6xl bg-white text-slate-800 rounded-xl shadow-2xl overflow-hidden flex flex-col md:flex-row border border-slate-700/40\">\n            \n            <!-- Левая колонка: Список 6 режимов и карточка ранга -->\n            <div class=\"w-full md:w-[320px] bg-[#f4f5f7] border-b md:border-b-0 md:border-r border-slate-200 p-3 flex flex-col justify-between shrink-0\">\n                <div>\n                    <div class=\"px-2 py-1.5 mb-2 flex items-center justify-between\">\n                        <div class=\"flex items-center gap-2\">\n                            <div class=\"w-8 h-8 rounded-lg bg-slate-900 border border-amber-400/80 flex items-center justify-center shadow shrink-0\" title=\"Монополия\">\n                                <svg class=\"w-6 h-6\" viewBox=\"0 0 64 64\" fill=\"none\" xmlns=\"http://www.w3.org/2000/svg\">\n                                    <path d=\"M17 36 L20.5 15 C21 13 25 12 32 12 C39 12 43 13 43.5 15 L47 36 Z\" fill=\"#f8fafc\"/>\n                                    <rect x=\"19\" y=\"29.5\" width=\"26\" height=\"5.5\" rx=\"1.5\" fill=\"#f5b041\"/>\n                                    <ellipse cx=\"32\" cy=\"37.5\" rx=\"22\" ry=\"4.5\" fill=\"#e2e8f0\"/>\n                                    <circle cx=\"48\" cy=\"47\" r=\"10.5\" fill=\"#f5b041\" stroke=\"#0f172a\" stroke-width=\"2\"/>\n                                    <text x=\"48\" y=\"51.5\" text-anchor=\"middle\" font-family=\"Inter,Arial,sans-serif\" font-weight=\"900\" font-size=\"12.5\" fill=\"#0f172a\">М</text>\n                                </svg>\n                            </div>\n                            <div class=\"leading-none\">\n                                <span class=\"font-black text-sm tracking-tight text-slate-800 uppercase block\">Монополия</span>\n                                <span class=\"text-[9px] font-bold text-amber-600 uppercase tracking-wider\">Экономика</span>\n                            </div>\n                        </div>\n                        <div class=\"flex items-center gap-1.5\">\n                            <button id=\"openAchievementsLobbyBtn\" class=\"px-2.5 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-xs font-extrabold flex items-center gap-1 shadow-xs transition\" title=\"Достижения профиля\">\n                                <span>🏆</span>\n                                <span id=\"lobbyAchCountBadge\" class=\"bg-black/25 px-1.5 py-0.2 rounded text-[10px]\">0/8</span>\n                            </button>\n                            <button id=\"openInventoryLobbyBtn\" class=\"px-2.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-extrabold flex items-center gap-1 shadow-xs transition\">\n                                <span>🎒 Инвентарь</span>\n                                <span id=\"lobbyInvCountBadge\" class=\"bg-white/20 px-1.5 py-0.2 rounded text-[10px]\">3</span>\n                            </button>\n                        </div>\n                    </div>\n\n                    <!-- Карточка Ранга игрока в лобби -->\n                    <div id=\"lobbyRankCard\" class=\"mb-3 p-3 rounded-xl bg-gradient-to-r from-slate-800 to-slate-900 text-white shadow-md\">\n                        <!-- Заполняется JS -->\n                    </div>\n\n                    <div id=\"modeListContainer\" class=\"space-y-1 max-h-[340px] md:max-h-none overflow-y-auto pr-0.5\">\n                        <!-- 6 режимов генерируются JS -->\n                    </div>\n                </div>\n\n                <div class=\"mt-3 pt-2.5 border-t border-slate-200 px-2 flex items-center justify-between text-xs text-slate-500\">\n                    <span>Монополия • v7.1</span>\n                    <button id=\"openRulesModalBtn\" class=\"text-amber-600 hover:text-amber-700 font-bold underline\">\n                        Правила и режимы\n                    </button>\n                </div>\n            </div>\n\n            <!-- Правая колонка: Детали режима, цвета участников и инвентарь кубиков -->\n            <div class=\"flex-1 p-5 sm:p-7 flex flex-col justify-between bg-white\">\n                <div>\n                    <div class=\"flex flex-wrap items-start justify-between gap-2 mb-2\">\n                        <h1 id=\"lobbyModeTitle\" class=\"text-2xl sm:text-3xl font-extrabold text-slate-800\">Обычная игра</h1>\n                        <span id=\"lobbyModeBadge\" class=\"px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800\">Классика M1</span>\n                    </div>\n                    <p id=\"lobbyModeDesc\" class=\"text-sm text-slate-600 leading-relaxed mb-4\">\n                        Классические правила Monopoly One с равномерной постройкой филиалов, договорами, кредитами и прогрессивным налогом на аренду.\n                    </p>\n\n                    <!-- Плашка особенностей режима -->\n                    <div id=\"lobbyModeFeatures\" class=\"bg-[#9aa3ad] text-white rounded-lg p-3 mb-4 text-xs sm:text-sm grid grid-cols-2 sm:grid-cols-4 gap-2 shadow-inner\">\n                        <!-- Заполняется JS -->\n                    </div>\n\n                    <!-- Настройка участников матча и их цветов -->\n                    <div class=\"mb-4\">\n                        <div class=\"flex items-center justify-between mb-2\">\n                            <span class=\"text-xs font-bold uppercase tracking-wider text-slate-500\">Участники матча и цвета фишек</span>\n                            <div id=\"playerCountBtns\" class=\"flex gap-1.5\">\n                                <button type=\"button\" data-cnt=\"2\" class=\"cnt-btn px-3 py-1 rounded text-xs font-bold bg-slate-200 text-slate-700\">2 игрока</button>\n                                <button type=\"button\" data-cnt=\"3\" class=\"cnt-btn px-3 py-1 rounded text-xs font-bold bg-slate-200 text-slate-700\">3 игрока</button>\n                                <button type=\"button\" data-cnt=\"4\" class=\"cnt-btn px-3 py-1 rounded text-xs font-bold bg-[#f5b041] text-white\">4 игрока</button>\n                            </div>\n                        </div>\n                        <div id=\"lobbyPlayersGrid\" class=\"grid grid-cols-1 sm:grid-cols-2 gap-2.5\">\n                            <!-- Заполняется JS -->\n                        </div>\n                    </div>\n\n                    <!-- Скины кубиков и скорость времени -->\n                    <div class=\"grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5\">\n                        <div>\n                            <label class=\"block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5\">Скин 3D-кубиков</label>\n                            <div id=\"diceSkinsGrid\" class=\"grid grid-cols-3 gap-1.5\">\n                                <!-- Скины кубиков -->\n                            </div>\n                        </div>\n                        <div>\n                            <label class=\"block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5\">Скорость экономики (налоги)</label>\n                            <select id=\"timeScaleSelect\" class=\"w-full border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm font-semibold text-slate-700 bg-slate-50 focus:outline-none focus:border-amber-500\">\n                                <option value=\"1\">1× Стандартное время матча</option>\n                                <option value=\"15\">15× Ускоренная (тест налогов через 3 мин)</option>\n                                <option value=\"45\">45× Турбо-экономика (тест налогов через 1 мин)</option>\n                            </select>\n                            <p class=\"text-[11px] text-slate-400 mt-1\">Рейтинг (MMR) начисляется и сохраняется после каждого матча.</p>\n                        </div>\n                    </div>\n                </div>\n\n                <div id=\"resumeSavedMatchBox\" class=\"hidden mb-3 p-3 rounded-xl bg-emerald-50 border-2 border-emerald-500/60 flex flex-wrap items-center justify-between gap-2 shadow-xs\">\n                    <div class=\"text-xs text-emerald-950\">\n                        <div class=\"font-black flex items-center gap-1.5\">💾 Обнаружена незавершённая партия</div>\n                        <div id=\"resumeSavedMatchInfo\" class=\"text-[11px] text-emerald-800 mt-0.5\"></div>\n                    </div>\n                    <div class=\"flex items-center gap-1.5\">\n                        <button id=\"resumeSavedMatchBtn\" type=\"button\" class=\"px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs shadow\">\n                            ▶ Продолжить\n                        </button>\n                        <button id=\"deleteSavedMatchBtn\" type=\"button\" class=\"px-2.5 py-2 rounded-lg bg-slate-200 hover:bg-rose-100 text-slate-600 hover:text-rose-700 font-bold text-xs\" title=\"Удалить сохранение\">\n                            ✕\n                        </button>\n                    </div>\n                </div>\n\n                <div class=\"flex flex-wrap items-center justify-center gap-3 pt-2\">\n                    <button id=\"startMatchBtn\" class=\"w-full sm:w-auto px-12 py-3.5 rounded-lg bg-[#f5b041] hover:bg-[#e59e2d] text-white font-extrabold text-base tracking-wide shadow-lg shadow-amber-500/30 transition transform active:scale-[0.98] uppercase\">\n                        НАЧАТЬ МАТЧ\n                    </button>\n                    <button id=\"monopolyHostExitBtn\" type=\"button\" class=\"px-5 py-3 rounded-lg bg-slate-700 hover:bg-slate-600 text-white font-bold text-sm\">← В меню игр</button>\n                </div>\n            </div>\n        </div>\n    </div>\n\n    <!-- ==================== 2. ОСНОВНОЙ ИГРОВОЙ ЭКРАН (FULL-VIEWPORT 100vw × 100vh) ==================== -->\n    <div id=\"gameScreen\" class=\"hidden w-screen h-screen overflow-hidden flex flex-col lg:flex-row bg-[#26292e] text-slate-100\">\n        \n        <!-- ЛЕВАЯ ПАНЕЛЬ: ИГРОКИ, ДОГОВОР/КРЕДИТ И 10 НАСМЕШЕК С ВЫБОРОМ ЦЕЛИ -->\n        <aside id=\"leftSidebar\" class=\"w-full lg:w-[clamp(240px,20vw,285px)] bg-[#26292e] p-2 flex flex-col gap-1.5 shrink-0 border-b lg:border-b-0 lg:border-r border-black/40 overflow-y-auto\">\n            \n            <!-- Верхняя инфо-панель матча -->\n            <div class=\"bg-[#363a40] rounded-lg px-2.5 py-1.5 flex items-center justify-between text-xs shadow\">\n                <div class=\"flex items-center gap-1.5 truncate\">\n                    <span id=\"hudModeName\" class=\"font-bold text-[#f5b041] truncate\">Обычная игра</span>\n                    <span class=\"text-slate-400\">•</span>\n                    <span id=\"hudRoundBadge\" class=\"text-slate-300 font-semibold shrink-0\">Раунд 1</span>\n                </div>\n                <div class=\"flex items-center gap-1 shrink-0\">\n                    <span id=\"hudClockBadge\" class=\"font-mono text-[11px] text-slate-300 bg-black/30 px-1.5 py-0.5 rounded\" title=\"Время матча\">00:00</span>\n                    <button id=\"soundBtn\" class=\"p-1 hover:bg-white/10 rounded text-slate-300\" title=\"Звук\">🔊</button>\n                    <button id=\"menuBtn\" class=\"p-1 hover:bg-white/10 rounded text-slate-300\" title=\"Выйти в лобби\">☰</button>\n                </div>\n            </div>\n\n            <!-- Индикатор «ВАШ ЦВЕТ» и текущего ранга в HUD -->\n            <div id=\"hudMyIdentityBar\" class=\"bg-[#363a40] border-2 rounded-lg px-2.5 py-1 flex items-center justify-between text-xs shadow-sm\">\n                <!-- Заполняется JS -->\n            </div>\n\n            <!-- Статус налоговой экономики -->\n            <div id=\"economyStatusBar\" class=\"bg-[#363a40]/80 border border-white/5 rounded-lg px-2.5 py-1 text-[11px] flex items-center justify-between text-slate-300\">\n                <span id=\"hudLapLabel\">Круг: <strong id=\"hudLapBonus\" class=\"text-emerald-400\">+2,000k</strong></span>\n                <span id=\"hudTaxLabel\">Налог: <strong id=\"hudRentTax\" class=\"text-slate-200\">0%</strong></span>\n            </div>\n\n            <!-- Вертикальный стек карточек игроков -->\n            <div id=\"playersStack\" class=\"grid grid-cols-2 lg:grid-cols-1 gap-1.5\">\n                <!-- Карточки игроков генерируются JS -->\n            </div>\n\n            <!-- Кнопки экономики и аналитики игрока -->\n            <div class=\"grid grid-cols-3 gap-1 pt-0.5\">\n                <button id=\"openTradeBtn\" class=\"py-1.5 px-1.5 rounded-lg bg-[#363a40] hover:bg-[#42474f] border border-white/10 text-[11px] font-bold text-slate-200 flex items-center justify-center gap-1 transition\" title=\"Предложить договор (клавиша T)\">\n                    <span>🤝</span> Договор\n                </button>\n                <button id=\"openCreditBtn\" class=\"py-1.5 px-1.5 rounded-lg bg-[#363a40] hover:bg-[#42474f] border border-white/10 text-[11px] font-bold text-slate-200 flex items-center justify-center gap-1 transition\" title=\"Кредит / Ссуда (клавиша C)\">\n                    <span>💳</span> <span id=\"creditBtnText\">Кредит</span>\n                </button>\n                <button id=\"openAnalyticsBtn\" class=\"py-1.5 px-1.5 rounded-lg bg-[#363a40] hover:bg-indigo-600/40 border border-indigo-400/30 text-[11px] font-bold text-indigo-200 flex items-center justify-center gap-1 transition\" title=\"Портфель активов, карта монополий и риск броска (клавиша P)\">\n                    <span>📊</span> Активы\n                </button>\n            </div>\n\n            <!-- Расширенная панель 10 насмешек M1 с выбором цели -->\n            <div class=\"mt-auto bg-[#363a40] rounded-lg p-2 border border-white/10 shadow-inner\">\n                <div class=\"flex items-center justify-between gap-1 mb-1.5 px-0.5\">\n                    <span class=\"text-[10px] uppercase tracking-wider text-amber-400 font-black shrink-0\">🎭 Насмешки</span>\n                    <select id=\"tauntTargetSelect\" class=\"bg-[#26292e] text-[10px] font-bold text-slate-200 rounded px-1.5 py-0.5 border border-white/10 max-w-[130px] truncate focus:outline-none\" title=\"Кому адресовать насмешку\">\n                        <option value=\"auto\">🎯 Активному</option>\n                    </select>\n                </div>\n                <div class=\"grid grid-cols-3 gap-1\">\n                    <button onclick=\"triggerTaunt('lucker')\" class=\"col-span-3 py-1.5 px-2 rounded bg-gradient-to-r from-emerald-600/45 via-amber-500/45 to-emerald-600/45 hover:from-emerald-500/65 hover:to-amber-500/65 border border-amber-400/60 text-[11px] font-black text-amber-200 transition flex items-center justify-center gap-1 shadow-xs\" title=\"Слот-машина 777 и сертификат подкрутки!\">\n                        <span>🎰🍀</span> Лакерный хуесос\n                    </button>\n                    <button onclick=\"triggerTaunt('eralash')\" class=\"py-1.5 px-1 rounded bg-[#26292e] hover:bg-amber-500/25 hover:text-amber-300 text-[10px] font-bold text-slate-200 transition truncate\" title=\"Всё! Парам-парам-пам! Фьить-ха!\">\n                        🎬 Всё!\n                    </button>\n                    <button onclick=\"triggerTaunt('fatality')\" class=\"py-1.5 px-1 rounded bg-[#26292e] hover:bg-rose-600/30 hover:text-rose-300 text-[10px] font-bold text-slate-200 transition truncate\" title=\"FATALITY!\">\n                        💀 Фаталити\n                    </button>\n                    <button onclick=\"triggerTaunt('curb')\" class=\"py-1.5 px-1 rounded bg-[#26292e] hover:bg-sky-500/25 hover:text-sky-300 text-[10px] font-bold text-slate-200 transition truncate\" title=\"Directed by Robert B. Weide\">\n                        🎺 Титры\n                    </button>\n                    <button onclick=\"triggerTaunt('clown')\" class=\"py-1.5 px-1 rounded bg-[#26292e] hover:bg-rose-500/25 hover:text-rose-300 text-[10px] font-bold text-slate-200 transition truncate\" title=\"Цирк уехал, а главный артист остался!\">\n                        🤡 Цирк уехал\n                    </button>\n                    <button onclick=\"triggerTaunt('salt')\" class=\"py-1.5 px-1 rounded bg-[#26292e] hover:bg-slate-400/25 hover:text-white text-[10px] font-bold text-slate-200 transition truncate\" title=\"Солевой завод\">\n                        🧂 Соль\n                    </button>\n                    <button onclick=\"triggerTaunt('stonks')\" class=\"py-1.5 px-1 rounded bg-[#26292e] hover:bg-red-500/25 hover:text-red-300 text-[10px] font-bold text-slate-200 transition truncate\" title=\"Мамкин бизнесмен\">\n                        📉 Бизнесмен\n                    </button>\n                    <button onclick=\"triggerTaunt('iq200')\" class=\"py-1.5 px-1 rounded bg-[#26292e] hover:bg-emerald-500/25 hover:text-emerald-300 text-[10px] font-bold text-slate-200 transition truncate\" title=\"Гений 200 IQ\">\n                        🧠 200 IQ\n                    </button>\n                    <button onclick=\"triggerTaunt('major')\" class=\"py-1.5 px-1 rounded bg-[#26292e] hover:bg-blue-500/25 hover:text-blue-300 text-[10px] font-bold text-slate-200 transition truncate\" title=\"Алло, ОБХСС?\">\n                        🚨 ОБХСС\n                    </button>\n                    <button onclick=\"triggerTaunt('pressf')\" class=\"py-1.5 px-1 rounded bg-[#26292e] hover:bg-purple-500/25 hover:text-purple-300 text-[10px] font-bold text-slate-200 transition truncate\" title=\"Press F (Помянем)\">\n                        ⚰️ Press F\n                    </button>\n                </div>\n            </div>\n        </aside>\n\n        <!-- ЦЕНТРАЛЬНАЯ ОБЛАСТЬ: ИГРОВОЕ ПОЛЕ НА ВЕСЬ ЭКРАН БЕЗ ПУСТЫХ ПОЛЕЙ -->\n        <main id=\"boardStage\" class=\"flex-1 relative flex items-center justify-center p-5 sm:p-6 overflow-hidden\">\n            \n            <!-- Плавающая мини-карточка при наведении на клетку поля -->\n            <div id=\"cellHoverTooltip\" class=\"hidden pointer-events-none absolute bottom-3 left-3 z-40 bg-[#1e2125]/95 border border-white/20 rounded-xl px-3 py-2 text-xs shadow-2xl max-w-[230px] backdrop-blur-xs\"></div>\n\n            <!-- Контейнер всплывающих достижений -->\n            <div id=\"achievementToastContainer\" class=\"pointer-events-none absolute top-11 right-2 z-40 flex flex-col gap-2 max-w-[270px]\"></div>\n            \n            <!-- Плавающая кнопка разворота поля на весь экран -->\n            <button id=\"toggleFullscreenBoardBtn\" class=\"absolute top-2 right-2 z-40 px-2.5 py-1.5 rounded-lg bg-[#363a40]/95 hover:bg-[#f5b041] hover:text-slate-950 border border-white/15 text-[11px] font-extrabold text-slate-200 shadow-lg flex items-center gap-1.5 transition\" title=\"Свернуть левую панель и растянуть поле на весь экран\">\n                <span id=\"fsBtnIcon\">⛶</span>\n                <span id=\"fsBtnText\">Во весь экран</span>\n            </button>\n\n            <div id=\"boardWrapper\" class=\"relative shadow-2xl\">\n                \n                <!-- Сетка 11x11 -->\n                <div id=\"boardGrid\" class=\"m1-board-grid\">\n                    <!-- 40 клеток по периметру генерируются JS -->\n\n                    <!-- ЦЕНТРАЛЬНАЯ ЗОНА ВНУТРИ ПОЛЯ (строки 2..10, колонки 2..10) -->\n                    <div style=\"grid-column: 2 / 11; grid-row: 2 / 11;\" class=\"relative bg-[#2f3338] flex flex-col justify-between p-2.5 sm:p-4 overflow-hidden\">\n                        \n                        <!-- Canvas для визуальных спецэффектов (клеверы, соль, матрица, монеты, телепорт) -->\n                        <canvas id=\"fxCanvas\" class=\"absolute inset-0 w-full h-full pointer-events-none z-20\"></canvas>\n\n                        <!-- Оверлей насмешки / советских сюжетных плакатов -->\n                        <div id=\"tauntOverlay\" class=\"hidden absolute inset-2 sm:inset-4 z-30 pointer-events-none flex items-center justify-center\"></div>\n\n                        <!-- Верхняя зона центра: Контрастные 3D Кубики + Чёткая панель результата -->\n                        <div class=\"relative z-10 flex flex-col items-center\">\n                            <!-- Контейнер 3D-кубиков -->\n                            <div id=\"diceArena\" class=\"flex items-center justify-center gap-3.5 sm:gap-5 my-1 min-h-[62px]\">\n                                <div class=\"dice-scene skin-classic\" id=\"die1Scene\">\n                                    <div class=\"dice-cube\" id=\"die1Cube\"></div>\n                                </div>\n                                <div class=\"dice-scene skin-classic\" id=\"die2Scene\">\n                                    <div class=\"dice-cube\" id=\"die2Cube\"></div>\n                                </div>\n                                <!-- Третий «Быстрый кубик» -->\n                                <div class=\"dice-scene skin-classic hidden\" id=\"die3Scene\" title=\"Быстрый кубик\">\n                                    <div class=\"dice-cube\" id=\"die3Cube\"></div>\n                                </div>\n                            </div>\n\n                            <!-- Крупная контрастная панель результата броска -->\n                            <div id=\"diceResultReadout\" class=\"hidden mb-1.5 px-3.5 py-1 rounded-lg bg-[#1e2125] border border-white/20 shadow-md flex items-center justify-center gap-2 text-xs sm:text-sm font-black tracking-wide\">\n                                <!-- Заполняется JS после остановки кубиков -->\n                            </div>\n\n                            <!-- Кнопки текущего действия -->\n                            <div id=\"centerActionControls\" class=\"w-full max-w-md flex flex-wrap items-center justify-center gap-2 mt-0.5\">\n                                <!-- Динамически обновляется JS -->\n                            </div>\n                        </div>\n\n                        <!-- Средняя зона: Живая лента событий M1 -->\n                        <div id=\"eventFeed\" class=\"relative z-10 flex-1 my-2 overflow-y-auto space-y-1 pr-1 text-xs sm:text-[13px] leading-snug\">\n                            <!-- Сообщения лога партии -->\n                        </div>\n\n                        <!-- Нижняя зона центра: Строка чата + быстрая кнопка насмешки -->\n                        <form id=\"chatForm\" class=\"relative z-10 flex items-center gap-1.5 bg-[#26292e]/95 border border-white/10 rounded-md px-2.5 py-1.5\">\n                            <span class=\"text-[11px] font-bold text-slate-400 bg-white/5 px-1.5 py-0.5 rounded\">Всем</span>\n                            <input id=\"chatInput\" type=\"text\" maxlength=\"90\" placeholder=\"Введите сообщение...\" class=\"flex-1 bg-transparent text-xs text-white placeholder-slate-500 focus:outline-none\">\n                            <button type=\"button\" onclick=\"triggerTaunt('lucker')\" class=\"px-1.5 py-0.5 rounded bg-amber-500/25 hover:bg-amber-500/45 text-amber-300 text-xs font-bold\" title=\"Быстрая насмешка: Лакерный хуесос\">🍀</button>\n                            <button type=\"submit\" class=\"text-xs font-bold text-slate-400 hover:text-white px-1\">↵</button>\n                        </form>\n                    </div>\n                </div>\n\n            </div>\n        </main>\n    </div>\n\n    <!-- ==================== 3. МОДАЛЬНЫЕ ОКНА ==================== -->\n    <div id=\"modalBackdrop\" class=\"fixed inset-0 z-50 hidden items-center justify-center p-3 sm:p-5 bg-black/80 backdrop-blur-xs overflow-y-auto\">\n        <div id=\"modalBox\" class=\"w-full max-w-2xl bg-[#2f3338] border border-white/15 rounded-xl shadow-2xl overflow-hidden text-slate-100 my-auto modal-anim\">\n            <!-- Контент подставляется JS -->\n        </div>\n    </div>\n\n";
    const DOCUMENT_END = "\n</body>\n</html>";
    const INTEGRATION = "\n        // Integration only: no modifications to the original game functions.\n        (() => {\n            const options = window.__monopolyConfig || {};\n            if ([2,3,4].includes(Number(options.playerCount))) lobbyState.playerCount = Number(options.playerCount);\n            if ([1,15,45].includes(Number(options.timeScale))) {\n                lobbyState.timeScale = Number(options.timeScale);\n                document.getElementById('timeScaleSelect').value = String(lobbyState.timeScale);\n            }\n            renderLobby();\n            const exit = () => {\n                if (window.frameElement) window.frameElement.dispatchEvent(new Event('monopoly-host-exit'));\n            };\n            document.getElementById('monopolyHostExitBtn').onclick = exit;\n            document.addEventListener('keydown', (event) => {\n                if (event.key === 'Escape' && !document.getElementById('lobbyScreen').classList.contains('hidden') && document.getElementById('modalBackdrop').classList.contains('hidden') && !['INPUT','TEXTAREA','SELECT'].includes(event.target?.tagName)) {\n                    event.preventDefault(); exit();\n                }\n            });\n            window.__monopolyDispose = () => {\n                if (!document.getElementById('gameScreen').classList.contains('hidden') && game.phase !== 'GAME_OVER') saveActiveMatch();\n                clearInterval(game.turnInterval); clearInterval(game.clockInterval); clearInterval(game.selectInterval);\n                sfx.stopAnthem();\n                if (sfx.ctx && sfx.ctx.state !== 'closed') { try { sfx.ctx.close().catch(() => {}); } catch (_) {} }\n            };\n        })();\n";
    function monopolyOriginalRuntime() {
        /**
         * ============================================================================
         * 1. ЗВУКОВОЙ СИНТЕЗАТОР (WEB AUDIO API) + СОВЕТСКИЕ ФАНФАРЫ И СИРЕНА
         * ============================================================================
         */
        class M1SoundEngine {
            constructor() {
                this.enabled = true;
                this.volume = 0.85;
                this.ctx = null;
                this.anthemNodes = [];
            }
            stopAnthem() {
                if (!this.ctx || this.anthemNodes.length === 0) return;
                const now = this.ctx.currentTime;
                this.anthemNodes.forEach(({ osc, gain }) => {
                    try {
                        gain.gain.cancelScheduledValues(now);
                        gain.gain.setValueAtTime(Math.max(0.0001, gain.gain.value), now);
                        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);
                        osc.stop(now + 0.09);
                    } catch (e) {}
                });
                this.anthemNodes = [];
            }
            playSovietAnthem() {
                if (!this.enabled) return;
                this.init();
                if (!this.ctx) return;
                this.stopAnthem();

                // Торжественный Гимн СССР (муз. А. В. Александрова) — мелодия и басовый аккомпанемент
                const melody = [
                    // Вступление: G4 -> C5 G4 A4 B4 E4 E4 A4
                    [392.00, 0.00, 0.36],
                    [523.25, 0.38, 0.72],
                    [392.00, 1.12, 0.52],
                    [440.00, 1.66, 0.24],
                    [493.88, 1.92, 0.72],
                    [329.63, 2.66, 0.36],
                    [329.63, 3.04, 0.36],
                    [440.00, 3.42, 0.72],
                    // G4 F4 G4 C4 C4 D4 D4 E4 F4 F4 G4 A4 B4 C5 D5
                    [392.00, 4.16, 0.52],
                    [349.23, 4.70, 0.24],
                    [392.00, 4.96, 0.72],
                    [261.63, 5.70, 0.36],
                    [261.63, 6.08, 0.36],
                    [293.66, 6.46, 0.72],
                    [293.66, 7.20, 0.36],
                    [329.63, 7.58, 0.36],
                    [349.23, 7.96, 0.72],
                    [349.23, 8.70, 0.36],
                    [392.00, 9.08, 0.36],
                    [440.00, 9.46, 0.72],
                    [493.88, 10.20, 0.36],
                    [523.25, 10.58, 0.36],
                    [587.33, 10.96, 1.05],
                    // Кульминация: G4 E5 D5 C5 D5 B4 G4 C5 B4 A4 B4 E4 E4 A4 G4 F4 G4 C4 C4 C5
                    [392.00, 12.06, 0.36],
                    [659.25, 12.44, 0.72],
                    [587.33, 13.18, 0.52],
                    [523.25, 13.72, 0.24],
                    [587.33, 13.98, 0.72],
                    [493.88, 14.72, 0.36],
                    [392.00, 15.10, 0.36],
                    [523.25, 15.48, 0.72],
                    [493.88, 16.22, 0.52],
                    [440.00, 16.76, 0.24],
                    [493.88, 17.02, 0.72],
                    [329.63, 17.76, 0.36],
                    [329.63, 18.14, 0.36],
                    [440.00, 18.52, 0.72],
                    [392.00, 19.26, 0.52],
                    [349.23, 19.80, 0.24],
                    [392.00, 20.06, 0.72],
                    [261.63, 20.80, 0.36],
                    [261.63, 21.18, 0.36],
                    [523.25, 21.56, 1.45]
                ];

                const bass = [
                    [130.81, 0.38, 1.45],
                    [196.00, 1.92, 1.45],
                    [110.00, 3.42, 1.45],
                    [130.81, 4.96, 1.45],
                    [146.83, 6.46, 1.45],
                    [174.61, 7.96, 1.45],
                    [174.61, 9.46, 1.45],
                    [196.00, 10.96, 1.45],
                    [130.81, 12.44, 1.45],
                    [196.00, 13.98, 1.45],
                    [110.00, 15.48, 1.45],
                    [164.81, 17.02, 1.45],
                    [110.00, 18.52, 1.45],
                    [196.00, 20.06, 1.45],
                    [130.81, 21.56, 1.50]
                ];

                const baseT = this.ctx.currentTime + 0.05;
                const scheduleVoice = (freq, offset, dur, type, peakVol) => {
                    const t0 = baseT + offset;
                    const osc = this.ctx.createOscillator();
                    const filter = this.ctx.createBiquadFilter();
                    const gain = this.ctx.createGain();

                    osc.type = type;
                    osc.frequency.setValueAtTime(freq, t0);

                    filter.type = 'lowpass';
                    filter.frequency.setValueAtTime(type === 'sawtooth' ? 1400 : 2400, t0);

                    gain.gain.setValueAtTime(0.0001, t0);
                    gain.gain.linearRampToValueAtTime(peakVol * this.volume, t0 + 0.04);
                    gain.gain.setValueAtTime(peakVol * 0.88 * this.volume, t0 + Math.max(0.05, dur - 0.08));
                    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur + 0.06);

                    osc.connect(filter);
                    filter.connect(gain);
                    gain.connect(this.ctx.destination);

                    osc.start(t0);
                    osc.stop(t0 + dur + 0.08);
                    this.anthemNodes.push({ osc, gain });
                };

                melody.forEach(([f, d, dur]) => {
                    scheduleVoice(f, d, dur, 'triangle', 0.13);
                    scheduleVoice(f * 0.5, d, dur, 'sawtooth', 0.045);
                });
                bass.forEach(([f, d, dur]) => {
                    scheduleVoice(f, d, dur, 'triangle', 0.11);
                });
            }
            init() {
                if (!this.ctx) {
                    const AC = window.AudioContext || window.webkitAudioContext;
                    if (AC) this.ctx = new AC();
                }
                if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
            }
            tone(freq, type = 'sine', dur = 0.1, vol = 0.12, delay = 0) {
                if (!this.enabled) return;
                this.init();
                if (!this.ctx) return;
                const t = this.ctx.currentTime + delay;
                const osc = this.ctx.createOscillator();
                const g = this.ctx.createGain();
                osc.type = type;
                osc.frequency.setValueAtTime(freq, t);
                g.gain.setValueAtTime(vol * this.volume, t);
                g.gain.exponentialRampToValueAtTime(0.001, t + dur);
                osc.connect(g);
                g.connect(this.ctx.destination);
                osc.start(t);
                osc.stop(t + dur);
            }
            diceRoll() {
                for (let i = 0; i < 6; i++) {
                    this.tone(180 + Math.random() * 260, 'triangle', 0.055, 0.12, i * 0.075);
                }
            }
            step() { this.tone(360, 'sine', 0.05, 0.07, 0); }
            cashIn() {
                this.tone(880, 'sine', 0.1, 0.11, 0);
                this.tone(1318.5, 'sine', 0.22, 0.11, 0.07);
            }
            cashOut() {
                this.tone(390, 'sawtooth', 0.11, 0.08, 0);
                this.tone(290, 'sawtooth', 0.18, 0.08, 0.09);
            }
            build() {
                this.tone(523.25, 'triangle', 0.09, 0.12, 0);
                this.tone(659.25, 'triangle', 0.09, 0.12, 0.06);
                this.tone(1046.5, 'triangle', 0.18, 0.12, 0.12);
            }
            chance() {
                this.tone(587.33, 'sine', 0.1, 0.11, 0);
                this.tone(880, 'sine', 0.2, 0.11, 0.09);
            }
            jail() {
                this.tone(145, 'sawtooth', 0.22, 0.15, 0);
                this.tone(105, 'sawtooth', 0.35, 0.15, 0.18);
            }
            obkhssSiren() {
                // Двухтональная милицейская сирена СССР
                for (let i = 0; i < 4; i++) {
                    this.tone(680, 'sawtooth', 0.22, 0.12, i * 0.45);
                    this.tone(510, 'sawtooth', 0.22, 0.12, i * 0.45 + 0.22);
                }
            }
            sovietAnthemFanfare() {
                // Торжественный аккордовый мотив «Партия вас не забудет!»
                const notes = [
                    [392.00, 0.0, 0.25], [523.25, 0.26, 0.45], [392.00, 0.72, 0.2],
                    [440.00, 0.94, 0.2], [493.88, 1.16, 0.45], [329.63, 1.62, 0.25],
                    [329.63, 1.88, 0.25], [440.00, 2.15, 0.55]
                ];
                notes.forEach(([f, d, dur]) => this.tone(f, 'triangle', dur, 0.14, d));
            }
            bid() {
                this.tone(660, 'triangle', 0.07, 0.1, 0);
                this.tone(880, 'triangle', 0.09, 0.11, 0.05);
            }
            tradeOffer() {
                this.tone(587.33, 'sine', 0.1, 0.11, 0);
                this.tone(880, 'sine', 0.16, 0.12, 0.08);
            }
            achievement() {
                [523.25, 659.25, 783.99, 1046.50].forEach((f, i) => {
                    this.tone(f, 'triangle', 0.18, 0.13, i * 0.09);
                });
            }
            caseTick() {
                this.tone(720, 'sine', 0.035, 0.08, 0);
            }
            caseWin(rarity) {
                if (rarity === 'legendary' || rarity === 'mythical') {
                    this.tone(523.25, 'triangle', 0.14, 0.14, 0);
                    this.tone(659.25, 'triangle', 0.14, 0.14, 0.1);
                    this.tone(783.99, 'triangle', 0.14, 0.14, 0.2);
                    this.tone(1046.50, 'triangle', 0.4, 0.16, 0.3);
                } else {
                    this.cashIn();
                }
            }
            taunt(kind) {
                if (kind === 'lucker') {
                    // Слот-машина 7-7-7 + клоунский гудок "Уэ-уэээ!"
                    [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98].forEach((f, idx) => {
                        this.tone(f, 'square', 0.085, 0.11, idx * 0.06);
                    });
                    this.tone(440, 'sawtooth', 0.22, 0.14, 0.42);
                    this.tone(220, 'sawtooth', 0.42, 0.15, 0.62);
                } else if (kind === 'clown') {
                    // Цирковой марш «Выход гладиаторов»
                    const notes = [523, 494, 466, 440, 392, 415, 440, 392, 330, 392];
                    notes.forEach((f, i) => this.tone(f, 'square', 0.1, 0.1, i * 0.1));
                } else if (kind === 'salt') {
                    // Сыпучий солевой шторм + звон
                    for (let i = 0; i < 10; i++) {
                        this.tone(1800 + Math.random() * 1400, 'sine', 0.05, 0.06, i * 0.06);
                    }
                    this.tone(330, 'triangle', 0.3, 0.12, 0.62);
                } else if (kind === 'stonks') {
                    // Грустный тромбон Womp-womp-wooooomp!
                    this.tone(293.66, 'sawtooth', 0.24, 0.13, 0.0);
                    this.tone(277.18, 'sawtooth', 0.24, 0.13, 0.26);
                    this.tone(261.63, 'sawtooth', 0.24, 0.13, 0.52);
                    this.tone(246.94, 'sawtooth', 0.65, 0.15, 0.78);
                } else if (kind === 'major') {
                    // Звонок дискового телефона + сирена ОБХСС
                    this.tone(1100, 'sine', 0.08, 0.1, 0);
                    this.tone(1100, 'sine', 0.08, 0.1, 0.12);
                    this.obkhssSiren();
                } else if (kind === 'iq200') {
                    // Мистический аккорд X-Files
                    const xf = [329.63, 493.88, 440.00, 493.88, 587.33, 493.88];
                    xf.forEach((f, i) => this.tone(f, 'sine', 0.26, 0.13, i * 0.24));
                } else if (kind === 'pressf') {
                    // Coffin Dance (Astronomia) мотив
                    const cd = [392, 392, 587, 523, 466, 440, 440, 440, 523, 466, 440];
                    cd.forEach((f, i) => this.tone(f, 'triangle', 0.14, 0.14, i * 0.15));
                } else if (kind === 'eralash') {
                    this.tone(523, 'square', 0.1, 0.09, 0);
                    this.tone(659, 'square', 0.1, 0.09, 0.12);
                    this.tone(784, 'square', 0.1, 0.09, 0.24);
                    this.tone(1046, 'square', 0.18, 0.1, 0.36);
                    this.tone(1400, 'sine', 0.15, 0.1, 0.62);
                    this.tone(320, 'triangle', 0.22, 0.14, 0.78);
                } else if (kind === 'fatality') {
                    this.tone(110, 'sawtooth', 0.3, 0.16, 0);
                    this.tone(92, 'sawtooth', 0.45, 0.16, 0.28);
                } else if (kind === 'donate') {
                    // Кассовый звон «Дзынь-дзынь! Спасибо за донат!»
                    this.tone(987.77, 'sine', 0.12, 0.14, 0.0);
                    this.tone(1318.51, 'sine', 0.28, 0.15, 0.09);
                    this.tone(1567.98, 'triangle', 0.35, 0.13, 0.2);
                } else {
                    // Curb Your Enthusiasm (Directed by Robert B. Weide)
                    this.tone(392, 'triangle', 0.18, 0.12, 0);
                    this.tone(349, 'triangle', 0.18, 0.12, 0.22);
                    this.tone(329, 'triangle', 0.18, 0.12, 0.44);
                    this.tone(261, 'triangle', 0.35, 0.12, 0.66);
                }
            }
        }
        const sfx = new M1SoundEngine();

        /**
         * ============================================================================
         * 2. СИСТЕМА РАНГОВ MONOPOLY ONE (MMR + LOCALSTORAGE)
         * ============================================================================
         */
        const RANK_TIERS = [
            { name: 'Новичок',           minMmr: 0,    icon: '🔰', color: '#94a3b8' },
            { name: 'Бронза I',          minMmr: 850,  icon: '🥉', color: '#cd7f32' },
            { name: 'Бронза II',         minMmr: 950,  icon: '🥉', color: '#cd7f32' },
            { name: 'Бронза III',        minMmr: 1050, icon: '🥉', color: '#cd7f32' },
            { name: 'Серебро I',         minMmr: 1150, icon: '🥈', color: '#cbd5e1' },
            { name: 'Серебро II',        minMmr: 1250, icon: '🥈', color: '#cbd5e1' },
            { name: 'Серебро III',       minMmr: 1350, icon: '🥈', color: '#cbd5e1' },
            { name: 'Золото I',          minMmr: 1450, icon: '🥇', color: '#f5b041' },
            { name: 'Золото II',         minMmr: 1550, icon: '🥇', color: '#f5b041' },
            { name: 'Золото III',        minMmr: 1650, icon: '🥇', color: '#f5b041' },
            { name: 'Платина I',         minMmr: 1750, icon: '💠', color: '#38bdf8' },
            { name: 'Платина II',        minMmr: 1850, icon: '💠', color: '#38bdf8' },
            { name: 'Платина III',       minMmr: 1950, icon: '💠', color: '#38bdf8' },
            { name: 'Алмаз',             minMmr: 2100, icon: '💎', color: '#a855f7' },
            { name: 'Мастер монополий',  minMmr: 2300, icon: '👑', color: '#ec4899' },
            { name: 'Легенда M1',        minMmr: 2550, icon: '🔥', color: '#f43f5e' }
        ];

        function getRankInfo(profile) {
            if (profile.matchesPlayed < 3) {
                return {
                    isCalibrating: true,
                    title: `Калибровка (${profile.matchesPlayed}/3)`,
                    icon: '⏳',
                    color: '#94a3b8',
                    mmr: profile.mmr,
                    progressPct: Math.round((profile.matchesPlayed / 3) * 100),
                    nextLabel: `Осталось ${3 - profile.matchesPlayed} матчей до ранга`
                };
            }
            let tierIdx = 0;
            for (let i = 0; i < RANK_TIERS.length; i++) {
                if (profile.mmr >= RANK_TIERS[i].minMmr) tierIdx = i;
            }
            const cur = RANK_TIERS[tierIdx];
            const next = RANK_TIERS[tierIdx + 1];
            let progressPct = 100;
            let nextLabel = 'Максимальный ранг!';
            if (next) {
                const span = next.minMmr - cur.minMmr;
                progressPct = Math.max(0, Math.min(100, Math.round(((profile.mmr - cur.minMmr) / span) * 100)));
                nextLabel = `До «${next.name}»: ${next.minMmr - profile.mmr} MMR`;
            }
            return {
                isCalibrating: false,
                title: cur.name,
                icon: cur.icon,
                color: cur.color,
                mmr: profile.mmr,
                progressPct,
                nextLabel
            };
        }

        /**
         * ============================================================================
         * 3. КАТАЛОГ 28 СКИНОВ ПО РЕДКОСТИ (С БОНУСОМ К РЕНТЕ И НОВЫМИ БРЕНДАМИ)
         * ============================================================================
         */
        const RARITY_META = {
            common:    { name: 'Обычный',     bonusPct: 5,  color: '#94a3b8', badgeBg: 'bg-slate-600 text-white' },
            uncommon:  { name: 'Необычный',   bonusPct: 10, color: '#38bdf8', badgeBg: 'bg-sky-600 text-white' },
            rare:      { name: 'Редкий',      bonusPct: 15, color: '#a855f7', badgeBg: 'bg-purple-600 text-white' },
            mythical:  { name: 'Мифический',  bonusPct: 22, color: '#ec4899', badgeBg: 'bg-pink-600 text-white' },
            legendary: { name: 'Легендарный', bonusPct: 30, color: '#f59e0b', badgeBg: 'bg-amber-500 text-slate-950' }
        };

        // 28 уникальных скинов для стандартных клеток фирм
        const SKIN_CATALOG = [
            // Фастфуд / Рестораны (26: Burger King, 29: KFC)
            { id: 'sk_tacobell',   targetCell: 26, name: 'Taco Bell',        rarity: 'uncommon',  logoHtml: `<div class="font-black text-[9px] text-purple-700 leading-tight text-center">🔔<br>TACO BELL</div>` },
            { id: 'sk_subway',     targetCell: 26, name: 'Subway',           rarity: 'common',    logoHtml: `<div class="px-1 py-0.5 bg-emerald-700 text-amber-300 font-black text-[8px] rounded-xs">SUBWAY</div>` },
            { id: 'sk_pizzahut',   targetCell: 29, name: 'Pizza Hut',        rarity: 'rare',      logoHtml: `<div class="w-7 h-7 rounded-full bg-red-600 text-white font-black text-[8px] flex items-center justify-center text-center leading-none">PIZZA<br>HUT</div>` },
            { id: 'sk_blackbear',  targetCell: 29, name: 'BlackBear Grill',  rarity: 'mythical',  logoHtml: `<div class="font-black text-[8px] text-orange-700 text-center leading-tight">🐻<br>BLACKBEAR</div>` },

            // Напитки (16: Coca-Cola, 18: Pepsi, 19: Fanta)
            { id: 'sk_sprite',     targetCell: 16, name: 'Sprite',           rarity: 'common',    logoHtml: `<div class="px-1.5 py-0.5 bg-emerald-600 text-yellow-300 font-black italic text-[9px] rounded-full">Sprite</div>` },
            { id: 'sk_mtndew',     targetCell: 18, name: 'Mountain Dew',     rarity: 'rare',      logoHtml: `<div class="px-1 py-0.5 bg-lime-500 text-red-700 font-black italic text-[8px] border border-green-900">Mtn Dew</div>` },
            { id: 'sk_mirinda',    targetCell: 19, name: 'Mirinda',          rarity: 'uncommon',  logoHtml: `<div class="px-1.5 py-0.5 bg-orange-500 text-green-950 font-black text-[8px] rounded-xs">MIRINDA</div>` },
            { id: 'sk_drpepper',   targetCell: 16, name: 'Dr Pepper',        rarity: 'legendary', logoHtml: `<div class="px-1.5 py-0.5 bg-rose-950 text-amber-200 font-serif font-black text-[8px] rounded-xs">Dr Pepper</div>` },

            // Автомобили (5: Mercedes, 15: Audi, 25: Ford, 35: Land Rover)
            { id: 'sk_skoda',      targetCell: 5,  name: 'Škoda',            rarity: 'uncommon',  logoHtml: `<div class="w-7 h-7 rounded-full border-2 border-emerald-700 text-emerald-700 font-black text-[7px] flex items-center justify-center">ŠKODA</div>` },
            { id: 'sk_mazda',      targetCell: 15, name: 'Mazda',            rarity: 'common',    logoHtml: `<div class="font-extrabold text-[9px] text-slate-700 tracking-wider">Ⓜ mazda</div>` },
            { id: 'sk_infiniti',   targetCell: 25, name: 'Infiniti',         rarity: 'mythical',  logoHtml: `<div class="font-black text-[8px] text-slate-900 text-center leading-none">⋀<br>INFINITI</div>` },
            { id: 'sk_benefactor', targetCell: 35, name: 'Benefactor',       rarity: 'legendary', logoHtml: `<div class="px-1 py-0.5 bg-slate-900 text-amber-400 font-black text-[7px] tracking-widest">BENEFACTOR</div>` },

            // Одежда и Парфюмерия (1: Chanel, 3: Hugo Boss, 6: Adidas, 8: Puma, 9: Lacoste)
            { id: 'sk_hm',         targetCell: 6,  name: 'H&M',              rarity: 'mythical',  logoHtml: `<div class="font-serif italic font-black text-sm text-red-600">H&M</div>` },
            { id: 'sk_prada',      targetCell: 1,  name: 'Prada',            rarity: 'uncommon',  logoHtml: `<div class="font-serif font-black text-[9px] tracking-widest text-slate-900">PRADA</div>` },
            { id: 'sk_mulberry',   targetCell: 3,  name: 'Mulberry',         rarity: 'mythical',  logoHtml: `<div class="font-serif font-bold text-[8px] text-amber-900">🌳 MULBERRY</div>` },
            { id: 'sk_balenciaga', targetCell: 8,  name: 'Balenciaga',       rarity: 'rare',      logoHtml: `<div class="font-black text-[7px] tracking-tighter text-black uppercase">BALENCIAGA</div>` },
            { id: 'sk_wella',      targetCell: 9,  name: 'Wella',            rarity: 'common',    logoHtml: `<div class="font-bold text-[9px] text-rose-700">WELLA</div>` },

            // Веб-сервисы и Разработчики (11: ВК, 12: Rockstar, 13: YouTube, 14: Twitter, 28: Rovio)
            { id: 'sk_viber',      targetCell: 11, name: 'Viber',            rarity: 'uncommon',  logoHtml: `<div class="px-1.5 py-0.5 rounded-full bg-purple-700 text-white font-bold text-[8px]">📞 Viber</div>` },
            { id: 'sk_yt_gold',    targetCell: 13, name: 'YouTube Premium',  rarity: 'mythical',  logoHtml: `<div class="px-1.5 py-0.5 rounded bg-red-600 text-amber-300 font-black text-[8px] border border-amber-300">▶ YT★</div>` },
            { id: 'sk_eyefind',    targetCell: 14, name: 'Eyefind.info',     rarity: 'rare',      logoHtml: `<div class="font-black text-[8px] text-sky-600">eyefind<span class="text-amber-500">.info</span></div>` },
            { id: 'sk_gameon',     targetCell: 12, name: 'Game On Studio',   rarity: 'mythical',  logoHtml: `<div class="px-1 py-0.5 rounded bg-lime-500 text-white font-black text-[8px]">GAME ON</div>` },
            { id: 'sk_zerodmg',    targetCell: 28, name: 'Zero Damage',      rarity: 'legendary', logoHtml: `<div class="font-black text-[8px] text-rose-600">zero🎯damage</div>` },

            // Авиалинии и Отели (21: AA, 23: Lufthansa, 24: BA, 31: Holiday Inn, 32: Radisson, 34: Novotel)
            { id: 'sk_airfrance',  targetCell: 21, name: 'Air France',       rarity: 'rare',      logoHtml: `<div class="font-extrabold text-[8px] text-blue-950">AIRFRANCE<span class="text-red-600">/</span></div>` },
            { id: 'sk_airbaltic',  targetCell: 23, name: 'airBaltic',        rarity: 'uncommon',  logoHtml: `<div class="px-1 py-0.5 bg-lime-400 text-blue-950 font-black text-[8px]">airBaltic</div>` },
            { id: 'sk_ryanair',    targetCell: 24, name: 'Ryanair',          rarity: 'common',    logoHtml: `<div class="font-black text-[8px] text-blue-900">👑 RYANAIR</div>` },
            { id: 'sk_sheraton',   targetCell: 31, name: 'Sheraton',         rarity: 'uncommon',  logoHtml: `<div class="font-serif font-bold text-[8px] text-slate-900">Ⓢ Sheraton</div>` },
            { id: 'sk_hyatt',      targetCell: 32, name: 'Hyatt Regency',    rarity: 'common',    logoHtml: `<div class="font-bold text-[9px] tracking-widest text-sky-800">HYATT</div>` },
            { id: 'sk_serenity',   targetCell: 34, name: 'Serenity Suites',  rarity: 'legendary', logoHtml: `<div class="font-serif italic font-bold text-[8px] text-purple-900">✦ Serenity</div>` },

            // Электроника (37: Apple, 39: Nokia)
            { id: 'sk_logitech',   targetCell: 37, name: 'Logitech G',       rarity: 'mythical',  logoHtml: `<div class="font-black text-[9px] text-cyan-700">logitech</div>` },
            { id: 'sk_meizu',      targetCell: 39, name: 'Meizu',            rarity: 'uncommon',  logoHtml: `<div class="font-extrabold text-[9px] text-sky-500 tracking-wider">MEIZU</div>` }
        ];

        const PROFILE_STORAGE_KEY = 'm1_player_profile_v5';

        const ACHIEVEMENTS_CATALOG = [
            { id: 'first_monopoly', icon: '👑', title: 'Монополист',          desc: 'Соберите полный комплект фирм одной отрасли',        mmrBonus: 20 },
            { id: 'auction_shark',  icon: '🔨', title: 'Акула аукциона',      desc: 'Выиграйте торги за предприятие на аукционе',        mmrBonus: 15 },
            { id: 'tycoon_50k',     icon: '💎', title: 'Олигарх M1',          desc: 'Достигните общего капитала 50,000+ в матче',         mmrBonus: 30 },
            { id: 'soviet_hero',    icon: '☭',  title: 'Герой пятилетки',     desc: 'Одержите победу в режиме «Советская Классика»',     mmrBonus: 25 },
            { id: 'debt_survivor',  icon: '🔥', title: 'Из пепла',            desc: 'Выйдите из долга ниже -1,500 и выиграйте партию',   mmrBonus: 35 },
            { id: 'jackpot_king',   icon: '🎰', title: 'Счастливчик',         desc: 'Сорвите Джекпот или выиграйте в Спортлото-82',      mmrBonus: 20 },
            { id: 'clean_record',   icon: '🛡️', title: 'Неприкасаемый',      desc: 'Выиграйте партию ни разу не попав в тюрьму / ОБХСС', mmrBonus: 25 },
            { id: 'skin_collector', icon: '🎒', title: 'Коллекционер брендов',desc: 'Соберите 8 или более скинов фирм в инвентаре',      mmrBonus: 20 }
        ];

        function unlockAchievement(achId) {
            const ach = ACHIEVEMENTS_CATALOG.find(a => a.id === achId);
            if (!ach) return;
            if (!Array.isArray(playerProfile.achievements)) playerProfile.achievements = [];
            if (playerProfile.achievements.includes(achId)) return;

            playerProfile.achievements.push(achId);
            playerProfile.mmr += ach.mmrBonus;
            savePlayerProfile();
            sfx.achievement();

            const badge = document.getElementById('lobbyAchCountBadge');
            if (badge) badge.textContent = `${playerProfile.achievements.length}/${ACHIEVEMENTS_CATALOG.length}`;

            const container = document.getElementById('achievementToastContainer');
            if (container) {
                const toast = document.createElement('div');
                toast.className = 'ach-toast bg-gradient-to-r from-amber-950 via-slate-900 to-slate-950 border-2 border-amber-400 rounded-xl p-2.5 shadow-2xl flex items-center gap-2.5 text-white';
                toast.innerHTML = `
                    <div class="w-9 h-9 rounded-lg bg-amber-400/20 border border-amber-400 flex items-center justify-center text-xl shrink-0">${ach.icon}</div>
                    <div class="min-w-0">
                        <div class="text-[9px] font-black uppercase tracking-wider text-amber-400">🏆 Достижение (+${ach.mmrBonus} MMR)</div>
                        <div class="font-extrabold text-xs text-white truncate">${ach.title}</div>
                        <div class="text-[10px] text-slate-300 leading-tight">${ach.desc}</div>
                    </div>
                `;
                container.appendChild(toast);
                setTimeout(() => toast.remove(), 4300);
            }
            if (document.getElementById('gameScreen') && !document.getElementById('gameScreen').classList.contains('hidden')) {
                logEvent(`🏆 Получено достижение «${ach.title}» (+${ach.mmrBonus} MMR)!`, '#fbbf24');
            }
        }

        function loadPlayerProfile() {
            try {
                const raw = localStorage.getItem(PROFILE_STORAGE_KEY);
                if (raw) {
                    const parsed = JSON.parse(raw);
                    if (parsed && Array.isArray(parsed.ownedSkins)) {
                        if (!Array.isArray(parsed.achievements)) parsed.achievements = [];
                        return parsed;
                    }
                }
            } catch (e) {}
            // Стартовый профиль: 3 начальных скина в инвентаре
            return {
                mmr: 1000,
                matchesPlayed: 0,
                wins: 0,
                achievements: [],
                ownedSkins: ['sk_skoda', 'sk_viber', 'sk_pizzahut'],
                equippedByCell: {
                    5: 'sk_skoda',
                    11: 'sk_viber',
                    29: 'sk_pizzahut'
                }
            };
        }

        function savePlayerProfile() {
            try {
                localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(playerProfile));
            } catch (e) {}
        }

        let playerProfile = loadPlayerProfile();

        /**
         * ============================================================================
         * 4. КОНФИГУРАЦИЯ ВСЕХ 6 РЕЖИМОВ ИГРЫ (ВКЛЮЧАЯ «СОВЕТСКУЮ КЛАССИКУ»)
         * ============================================================================
         */
        const GAME_MODES = {
            classic: {
                id: 'classic',
                name: 'Обычная игра',
                shortDesc: 'Классические правила игры.',
                badge: 'Классика M1',
                currency: 'k',
                fullDesc: 'Классическая экономическая стратегия Monopoly One. Покупайте фирмы одной отрасли, равномерно стройте филиалы, заключайте договоры и побеждайте соперников.',
                startCash: 15000,
                lapBonus: 2000,
                turnTimer: 75,
                mortgageTurns: 15,
                lapStopMin: 46,
                rentTaxStartMin: 61,
                features: [
                    ['Старт капитал', '15,000k'],
                    ['Таймер хода', '75 сек'],
                    ['Срок залога', '15 раундов'],
                    ['Постройка', 'Равномерная']
                ]
            },
            fast: {
                id: 'fast',
                name: 'Быстрая игра',
                shortDesc: 'Третий кубик и дополнительные правила, ускоряющие матч.',
                badge: 'Динамика + 3-й кубик',
                currency: 'k',
                fullDesc: 'После 7-го раунда в игру вступает третий «Быстрый кубик» с бонусами «Автобус», «Трипл» и «M1». Разрешена неравномерная постройка филиалов до большой звезды!',
                startCash: 17500,
                lapBonus: 2000,
                turnTimer: 45,
                mortgageTurns: 7,
                lapStopMin: 30,
                rentTaxStartMin: 40,
                features: [
                    ['Старт капитал', '17,500k'],
                    ['Таймер хода', '45 сек'],
                    ['Срок залога', '7 раундов'],
                    ['3-й кубик', 'После 7 раунда']
                ]
            },
            soviet: {
                id: 'soviet',
                name: 'Советская Классика',
                shortDesc: 'Советские предприятия, Госплан, ОБХСС и сюжетные плакаты!',
                badge: '★ Особый режим СССР',
                currency: ' руб.',
                fullDesc: 'Легендарные советские бренды (Красная Москва, Жигули, Пломбир 48 коп., Аэрофлот, Электроника), зарплата по ведомости 2,000 руб., Касса взаимопомощи, Спортлото-82, ОБХСС и сюжетные плакаты!',
                startCash: 15000,
                lapBonus: 2000,
                turnTimer: 75,
                mortgageTurns: 15,
                lapStopMin: 50,
                rentTaxStartMin: 65,
                features: [
                    ['Оклад старта', '15,000 руб.'],
                    ['Зарплата круга', '+2,000 руб.'],
                    ['Вместо кредита', 'Касса взаимопомощи'],
                    ['Вместо тюрьмы', 'Кабинет ОБХСС']
                ]
            },
            draft: {
                id: 'draft',
                name: 'Расклад',
                shortDesc: 'Быстрая игра на троих, в которой все поля уже раскуплены.',
                badge: '3 игрока • Готовые активы',
                currency: 'k',
                fullDesc: 'Все 27 фирм распределяются по 3 корзинам на старте из бюджета 25,000k. Мгновенная постройка без лимита «1 в ход», аукцион заложенных полей, «Апокалипсис» в Шансе и обновлённый Портал.',
                startCash: 25000,
                lapBonus: 2000,
                turnTimer: 45,
                mortgageTurns: 7,
                lapStopMin: 30,
                rentTaxStartMin: 40,
                fixedPlayers: 3,
                features: [
                    ['Бюджет старта', '25,000k'],
                    ['Раздача полей', 'Все 27 фирм'],
                    ['Продажа звёзд', '75% цены'],
                    ['Апокалипсис', 'В колоде Шанс']
                ]
            },
            shuffle: {
                id: 'shuffle',
                name: 'Перестановка 3',
                shortDesc: 'Поля перемешаны, строить можно сразу, без монополии.',
                badge: 'Хаос и свобода',
                currency: 'k',
                fullDesc: 'Все фирмы на доске перемешиваются случайным образом перед началом партии. Филиалы можно строить на любой купленной фирме сразу, не собирая полный комплект отрасли!',
                startCash: 15000,
                lapBonus: 2000,
                turnTimer: 60,
                mortgageTurns: 15,
                lapStopMin: 46,
                rentTaxStartMin: 61,
                features: [
                    ['Старт капитал', '15,000k'],
                    ['Поле', 'Перемешано'],
                    ['Монополия', 'Не требуется'],
                    ['Таймер хода', '60 сек']
                ]
            },
            retro: {
                id: 'retro',
                name: 'Ретро',
                shortDesc: 'Играйте на поле и по правилам из лета 2015.',
                badge: 'Лето 2015',
                currency: 'k',
                fullDesc: 'Ностальгический режим 2015 года: без разработчиков игр и аукционов, бессрочный залог, Парк отдыха вместо Джекпота, клетки «Бонус/Штраф» и Круговой налог вместо налога на аренду.',
                startCash: 15000,
                lapBonus: 2000,
                turnTimer: 75,
                mortgageTurns: 999,
                lapStopMin: 60,
                rentTaxStartMin: 999,
                features: [
                    ['Старт капитал', '15,000k'],
                    ['Залог и аукцион', 'Бессрочно / Нет'],
                    ['Вместо Джекпота', 'Парк отдыха'],
                    ['Поздняя игра', 'Круговой налог']
                ]
            }
        };

        const DICE_SKINS = [
            { id: 'classic',    name: 'Классика',  cls: 'skin-classic',    previewBg: '#ffffff', previewFg: '#0f172a' },
            { id: 'neon',       name: 'Неон',      cls: 'skin-neon',       previewBg: '#0f172a', previewFg: '#38bdf8' },
            { id: 'ice',        name: 'Лёд',       cls: 'skin-ice',        previewBg: '#bae6fd', previewFg: '#0c4a6e' },
            { id: 'avantgarde', name: 'Авангард',  cls: 'skin-avantgarde', previewBg: '#312e81', previewFg: '#fde047' },
            { id: 'lightning',  name: 'Молния',    cls: 'skin-lightning',  previewBg: '#1d4ed8', previewFg: '#ffffff' },
            { id: 'soviet',     name: 'Звезда СССР',cls: 'skin-soviet',    previewBg: '#dc2626', previewFg: '#fde047' }
        ];

        const PLAYER_THEMES = [
            { name: 'Кораллово-красный', grad: 'linear-gradient(135deg, #ef4444, #b91c1c)', solid: '#ef4444', border: '#fca5a5', avatar: '🧑‍🚀' },
            { name: 'Небесно-синий',     grad: 'linear-gradient(135deg, #3b82f6, #1d4ed8)', solid: '#3b82f6', border: '#93c5fd', avatar: '🕵️' },
            { name: 'Фиолетовый',        grad: 'linear-gradient(135deg, #a855f7, #7e22ce)', solid: '#a855f7', border: '#d8b4fe', avatar: '👩‍🎤' },
            { name: 'Изумрудный',        grad: 'linear-gradient(135deg, #10b981, #047857)', solid: '#10b981', border: '#6ee7b7', avatar: '🦊' }
        ];

        /**
         * ============================================================================
         * 5. ДАННЫЕ ПОЛЯ MONOPOLY ONE И СОВЕТСКОЙ КЛАССИКИ (40 КЛЕТОК)
         * ============================================================================
         */
        const INDUSTRIES = {
            perfume:     { name: 'Парфюмерия', sovietName: 'Советская парфюмерия', color: '#ec4899', branchCost: 500 },
            clothing:    { name: 'Одежда', sovietName: 'Универмаги СССР', color: '#f59e0b', branchCost: 500 },
            web:         { name: 'Веб-сервисы', sovietName: 'Культура и пресса', color: '#14b8a6', branchCost: 750 },
            drinks:      { name: 'Напитки', sovietName: 'Напитки и сладости', color: '#3b82f6', branchCost: 1000 },
            airlines:    { name: 'Авиалинии', sovietName: 'Транспорт СССР', color: '#38bdf8', branchCost: 1250 },
            restaurants: { name: 'Рестораны', sovietName: 'Общепит СССР', color: '#84cc16', branchCost: 1500 },
            hotels:      { name: 'Отели', sovietName: 'Санатории и гостиницы', color: '#8b5cf6', branchCost: 1750 },
            electronics: { name: 'Электроника', sovietName: 'Радиотехника и фото', color: '#ef4444', branchCost: 2000 },
            auto:        { name: 'Автомобили', sovietName: 'Советский автопром', color: '#64748b', branchCost: 0 },
            gamedev:     { name: 'Разработчики игр', sovietName: 'Госфинансы СССР', color: '#6366f1', branchCost: 0 }
        };

        function getBrandSvg(brandId) {
            const logos = {
                // Стандартные бренды
                chanel: `<div class="font-serif font-black text-[11px] sm:text-xs tracking-widest text-black flex flex-col items-center leading-none"><span class="text-sm sm:text-base">ƆC</span><span class="text-[7px] mt-0.5">CHANEL</span></div>`,
                boss: `<div class="bg-sky-300/60 px-1.5 py-0.5 rounded font-black text-[10px] sm:text-xs tracking-tight text-slate-900 border border-slate-900/20">BOSS</div>`,
                adidas: `<div class="flex flex-col items-center leading-none text-black"><div class="flex items-end gap-0.5 h-3 mb-0.5"><span class="w-1 h-1.5 bg-black"></span><span class="w-1 h-2.5 bg-black"></span><span class="w-1 h-3.5 bg-black"></span></div><span class="font-extrabold text-[8px] sm:text-[9px]">adidas</span></div>`,
                puma: `<div class="font-black italic text-[10px] sm:text-xs text-red-700 tracking-tight">PUMA 🐆</div>`,
                lacoste: `<div class="flex flex-col items-center leading-none"><span class="text-sm sm:text-base">🐊</span><span class="font-extrabold text-[7px] sm:text-[8px] text-emerald-800 tracking-wider">LACOSTE</span></div>`,
                vk: `<div class="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-[#0077FF] text-white font-black text-xs sm:text-sm flex items-center justify-center shadow-xs">VK</div>`,
                rockstar: `<div class="w-7 h-7 sm:w-8 sm:h-8 rounded bg-[#fcaf17] text-black font-black text-xs sm:text-sm flex items-center justify-center border border-black">R★</div>`,
                youtube: `<div class="px-1.5 py-0.5 rounded bg-[#ff0000] text-white font-black text-[9px] sm:text-[10px] flex items-center gap-0.5">▶ <span class="hidden sm:inline">YT</span></div>`,
                twitter: `<div class="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#1da1f2] text-white font-black text-xs sm:text-sm flex items-center justify-center">🐦</div>`,
                cocacola: `<div class="font-serif italic font-black text-[10px] sm:text-xs text-[#e61d2b] leading-tight text-center">Coca-Cola</div>`,
                pepsi: `<div class="flex flex-col items-center leading-none"><div class="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-gradient-to-b from-red-600 via-white to-blue-700 border border-slate-300"></div><span class="font-bold text-[7px] text-blue-900 mt-0.5">pepsi</span></div>`,
                fanta: `<div class="px-1.5 py-0.5 rounded-full bg-orange-500 text-white font-black text-[9px] sm:text-[10px] border border-blue-600">Fanta</div>`,
                ba: `<div class="font-extrabold text-[8px] sm:text-[9px] text-blue-900 text-center leading-tight">BRITISH<br><span class="text-red-600">AIRWAYS</span></div>`,
                lufthansa: `<div class="flex flex-col items-center text-blue-950 leading-none"><span class="text-sm">🛫</span><span class="font-bold text-[7px] sm:text-[8px] mt-0.5">Lufthansa</span></div>`,
                aa: `<div class="font-black text-[9px] sm:text-[10px] text-sky-700 text-center leading-tight">American<br><span class="text-red-600">Airlines</span></div>`,
                kfc: `<div class="px-1.5 py-0.5 bg-red-600 text-white font-black text-[10px] sm:text-xs rounded-xs tracking-wider">KFC</div>`,
                bk: `<div class="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-amber-400 border-2 border-red-600 flex items-center justify-center font-black text-[8px] text-blue-900 leading-none text-center">BURGER<br>KING</div>`,
                novotel: `<div class="px-1 py-0.5 bg-indigo-900 text-white font-bold text-[7px] sm:text-[8px] tracking-widest rounded-xs">NOVOTEL</div>`,
                radisson: `<div class="font-serif italic font-bold text-[9px] sm:text-[10px] text-sky-800 text-center leading-tight">Radisson<br><span class="text-[7px] uppercase not-italic bg-sky-700 text-white px-1">BLU</span></div>`,
                holiday: `<div class="px-1.5 py-0.5 bg-emerald-700 text-white font-extrabold text-[8px] sm:text-[9px] rounded-xs text-center leading-tight">Holiday<br>Inn</div>`,
                nokia: `<div class="font-black text-[10px] sm:text-xs text-[#124191] tracking-wider">NOKIA</div>`,
                apple: `<div class="text-lg sm:text-xl text-slate-900 leading-none"></div>`,
                mercedes: `<div class="w-7 h-7 sm:w-8 sm:h-8 rounded-full border-2 border-slate-700 flex items-center justify-center font-bold text-xs text-slate-800">✪</div>`,
                audi: `<div class="font-black text-[10px] sm:text-xs tracking-tighter text-slate-800">OOOO<div class="text-[7px] font-bold tracking-normal">Audi</div></div>`,
                ford: `<div class="px-2 py-0.5 rounded-full bg-[#003478] text-white font-serif italic font-bold text-[9px] sm:text-[10px] border border-slate-300">Ford</div>`,
                landrover: `<div class="px-1.5 py-0.5 rounded-full bg-[#005a2b] text-white font-bold text-[7px] sm:text-[8px] text-center leading-none border border-amber-300">LAND-<br>ROVER</div>`,
                rovio: `<div class="font-black text-[10px] sm:text-xs text-red-600 tracking-wider">ROVIO</div>`,
                valve: `<div class="px-1.5 py-0.5 bg-slate-900 text-white font-black text-[9px] sm:text-[10px] tracking-widest">VALVE</div>`,

                // Советские бренды («Советская Классика»)
                red_moscow: `<div class="font-serif font-black text-[8px] sm:text-[9px] text-red-700 text-center leading-tight">🌹 КРАСНАЯ<br>МОСКВА</div>`,
                triple_cologne: `<div class="px-1 py-0.5 bg-emerald-800 text-amber-200 font-bold text-[7px] sm:text-[8px] text-center leading-tight rounded-xs">ТРОЙНОЙ<br>ОДЕКОЛОН</div>`,
                gum: `<div class="px-2 py-0.5 bg-red-700 text-amber-300 font-black text-[10px] sm:text-xs tracking-widest border border-amber-300">ГУМ</div>`,
                tsum: `<div class="px-2 py-0.5 bg-amber-600 text-white font-black text-[10px] sm:text-xs tracking-widest">ЦУМ</div>`,
                detsky_mir: `<div class="font-extrabold text-[8px] sm:text-[9px] text-sky-700 text-center leading-tight">🧸 ДЕТСКИЙ<br>МИР</div>`,
                mosfilm: `<div class="font-black text-[8px] sm:text-[9px] text-slate-900 text-center leading-tight">🗿<br>МОСФИЛЬМ</div>`,
                soyuzmult: `<div class="font-extrabold text-[7px] sm:text-[8px] text-orange-700 text-center leading-tight">🎞️ СОЮЗ-<br>МУЛЬТФИЛЬМ</div>`,
                pravda: `<div class="px-1 py-0.5 bg-red-800 text-white font-serif font-black text-[8px] sm:text-[9px] tracking-wider">ПРАВДА</div>`,
                baikal: `<div class="px-1.5 py-0.5 bg-amber-900 text-amber-200 font-black text-[8px] sm:text-[9px] rounded-xs">БАЙКАЛ</div>`,
                tarhun: `<div class="px-1.5 py-0.5 bg-emerald-600 text-white font-black text-[8px] sm:text-[9px] rounded-xs">ТАРХУН</div>`,
                plombir: `<div class="font-black text-[8px] text-sky-900 text-center leading-tight">🍦 ПЛОМБИР<br><span class="text-red-600">48 КОП.</span></div>`,
                aeroflot: `<div class="font-black text-[8px] sm:text-[9px] text-blue-800 text-center leading-tight">✈️<br>АЭРОФЛОТ</div>`,
                transsib: `<div class="font-bold text-[8px] text-slate-800 text-center leading-tight">🚂<br>ТРАНССИБ</div>`,
                metro: `<div class="w-7 h-7 rounded-full border-2 border-red-600 text-red-600 font-black text-sm flex items-center justify-center">М</div>`,
                pelmennaya: `<div class="font-extrabold text-[8px] text-red-800 text-center leading-tight">🥟<br>ПЕЛЬМЕННАЯ</div>`,
                stolovaya: `<div class="px-1 py-0.5 bg-amber-700 text-white font-bold text-[7px] text-center leading-tight">СТОЛОВАЯ<br>№1</div>`,
                sochi_san: `<div class="font-bold text-[8px] text-emerald-800 text-center leading-tight">🌴 САНАТОРИЙ<br>«СОЧИ»</div>`,
                cosmos_hotel: `<div class="font-black text-[8px] text-indigo-900 text-center leading-tight">🚀 ГОСТИНИЦА<br>«КОСМОС»</div>`,
                intourist: `<div class="px-1 py-0.5 bg-blue-900 text-amber-300 font-black text-[7px] tracking-wider">ИНТУРИСТ</div>`,
                electronika: `<div class="font-black text-[8px] text-slate-900 tracking-tighter">ЭЛЕКТРОНИКА</div>`,
                zenit: `<div class="px-1.5 py-0.5 bg-slate-800 text-white font-black text-[9px] tracking-widest">📷 ЗЕНИТ</div>`,
                moskvich: `<div class="font-black text-[8px] text-blue-900">МОСКВИЧ</div>`,
                zhiguli: `<div class="font-black text-[8px] text-red-700">🚗 ЖИГУЛИ</div>`,
                volga: `<div class="font-serif font-black text-[9px] text-slate-800">🦌 ВОЛГА</div>`,
                zil: `<div class="px-1.5 py-0.5 bg-blue-800 text-white font-black text-[9px]">ЗИЛ</div>`,
                sberkassa: `<div class="px-1 py-0.5 bg-emerald-700 text-amber-200 font-bold text-[7px] text-center leading-tight">СБЕР-<br>КАССА</div>`,
                gosstrakh: `<div class="px-1 py-0.5 bg-red-800 text-amber-200 font-bold text-[7px] text-center leading-tight">ГОС-<br>СТРАХ</div>`
            };
            return logos[brandId] || `<span class="font-bold text-[10px] text-slate-800">${brandId}</span>`;
        }

        const BASE_CELLS_TEMPLATE = [
            { id: 0,  type: 'start',   name: 'Старт' },
            { id: 1,  type: 'firm',    industry: 'perfume',     brand: 'chanel',    name: 'Chanel',           price: 600,  rent: [20, 100, 300, 900, 1600, 2500] },
            { id: 2,  type: 'chance',  name: 'Шанс' },
            { id: 3,  type: 'firm',    industry: 'perfume',     brand: 'boss',      name: 'Hugo Boss',        price: 600,  rent: [40, 200, 600, 1800, 3200, 4500] },
            { id: 4,  type: 'tax',     name: 'Налог на доход', amount: 2000 },
            { id: 5,  type: 'firm',    industry: 'auto',        brand: 'mercedes',  name: 'Mercedes-Benz',    price: 2000, rent: [250, 500, 1000, 2000] },
            { id: 6,  type: 'firm',    industry: 'clothing',    brand: 'adidas',    name: 'Adidas',           price: 1000, rent: [60, 300, 900, 2700, 4000, 5500] },
            { id: 7,  type: 'chance',  name: 'Шанс' },
            { id: 8,  type: 'firm',    industry: 'clothing',    brand: 'puma',      name: 'Puma',             price: 1000, rent: [60, 300, 900, 2700, 4000, 5500] },
            { id: 9,  type: 'firm',    industry: 'clothing',    brand: 'lacoste',   name: 'Lacoste',          price: 1200, rent: [80, 400, 1000, 3000, 4500, 6000] },
            { id: 10, type: 'jail',    name: 'Тюрьма / Посещение' },
            { id: 11, type: 'firm',    industry: 'web',         brand: 'vk',        name: 'ВКонтакте',        price: 1400, rent: [100, 500, 1500, 4500, 6250, 7500] },
            { id: 12, type: 'firm',    industry: 'gamedev',     brand: 'rockstar',  name: 'Rockstar Games',   price: 1500, rent: [40, 100] },
            { id: 13, type: 'firm',    industry: 'web',         brand: 'youtube',   name: 'YouTube',          price: 1400, rent: [100, 500, 1500, 4500, 6250, 7500] },
            { id: 14, type: 'firm',    industry: 'web',         brand: 'twitter',   name: 'Twitter',          price: 1600, rent: [120, 600, 1800, 5000, 7000, 9000] },
            { id: 15, type: 'firm',    industry: 'auto',        brand: 'audi',      name: 'Audi',             price: 2000, rent: [250, 500, 1000, 2000] },
            { id: 16, type: 'firm',    industry: 'drinks',      brand: 'cocacola',  name: 'Coca-Cola',        price: 1800, rent: [140, 700, 2000, 5500, 7500, 9500] },
            { id: 17, type: 'chance',  name: 'Шанс' },
            { id: 18, type: 'firm',    industry: 'drinks',      brand: 'pepsi',     name: 'Pepsi',            price: 1800, rent: [140, 700, 2000, 5500, 7500, 9500] },
            { id: 19, type: 'firm',    industry: 'drinks',      brand: 'fanta',     name: 'Fanta',            price: 2000, rent: [160, 800, 2200, 6000, 8000, 10000] },
            { id: 20, type: 'jackpot', name: 'Джекпот' },
            { id: 21, type: 'firm',    industry: 'airlines',    brand: 'aa',        name: 'American Airlines',price: 2200, rent: [180, 900, 2500, 7000, 8750, 10500] },
            { id: 22, type: 'chance',  name: 'Шанс' },
            { id: 23, type: 'firm',    industry: 'airlines',    brand: 'lufthansa', name: 'Lufthansa',        price: 2200, rent: [180, 900, 2500, 7000, 8750, 10500] },
            { id: 24, type: 'firm',    industry: 'airlines',    brand: 'ba',        name: 'British Airways',  price: 2400, rent: [200, 1000, 3000, 7500, 9250, 11000] },
            { id: 25, type: 'firm',    industry: 'auto',        brand: 'ford',      name: 'Ford',             price: 2000, rent: [250, 500, 1000, 2000] },
            { id: 26, type: 'firm',    industry: 'restaurants', brand: 'bk',        name: 'Burger King',      price: 2600, rent: [220, 1100, 3300, 8000, 9750, 11500] },
            { id: 27, type: 'portal',  name: 'Портал' },
            { id: 28, type: 'firm',    industry: 'gamedev',     brand: 'rovio',     name: 'Rovio',            price: 1500, rent: [40, 100] },
            { id: 29, type: 'firm',    industry: 'restaurants', brand: 'kfc',       name: 'KFC',              price: 2800, rent: [240, 1200, 3600, 8500, 10250, 12000] },
            { id: 30, type: 'police',  name: 'Полиция' },
            { id: 31, type: 'firm',    industry: 'hotels',      brand: 'holiday',   name: 'Holiday Inn',      price: 3000, rent: [260, 1300, 3900, 9000, 11000, 12750] },
            { id: 32, type: 'firm',    industry: 'hotels',      brand: 'radisson',  name: 'Radisson Blu',     price: 3000, rent: [260, 1300, 3900, 9000, 11000, 12750] },
            { id: 33, type: 'chance',  name: 'Шанс' },
            { id: 34, type: 'firm',    industry: 'hotels',      brand: 'novotel',   name: 'Novotel',          price: 3200, rent: [280, 1500, 4500, 10000, 12000, 14000] },
            { id: 35, type: 'firm',    industry: 'auto',        brand: 'landrover', name: 'Land Rover',       price: 2000, rent: [250, 500, 1000, 2000] },
            { id: 36, type: 'tax',     name: 'Налог на роскошь', amount: 1000 },
            { id: 37, type: 'firm',    industry: 'electronics', brand: 'apple',     name: 'Apple',            price: 3500, rent: [350, 1750, 5000, 11000, 13000, 15000] },
            { id: 38, type: 'chance',  name: 'Шанс' },
            { id: 39, type: 'firm',    industry: 'electronics', brand: 'nokia',     name: 'Nokia',            price: 4000, rent: [500, 2000, 6000, 14000, 17000, 20000] }
        ];

        // Карта переименования клеток для режима «Советская Классика»
        const SOVIET_CELL_OVERRIDES = {
            0:  { name: 'Зарплата по ведомости' },
            1:  { brand: 'red_moscow',     name: 'Красная Москва' },
            2:  { name: 'Политбюро / Госплан' },
            3:  { brand: 'triple_cologne', name: 'Тройной Одеколон' },
            4:  { name: 'Взнос в ДОСААФ' },
            5:  { brand: 'moskvich',       name: 'Москвич' },
            6:  { brand: 'gum',            name: 'ГУМ' },
            7:  { name: 'Профком' },
            8:  { brand: 'tsum',           name: 'ЦУМ' },
            9:  { brand: 'detsky_mir',     name: 'Детский Мир' },
            10: { name: 'Кабинет Товарища Майора (ОБХСС)' },
            11: { brand: 'mosfilm',        name: 'Мосфильм' },
            12: { brand: 'sberkassa',      name: 'Сберкасса' },
            13: { brand: 'soyuzmult',      name: 'Союзмультфильм' },
            14: { brand: 'pravda',         name: 'Газета «Правда»' },
            15: { brand: 'zhiguli',        name: 'Жигули (ВАЗ)' },
            16: { brand: 'baikal',         name: 'Байкал' },
            17: { name: 'Политбюро / Госплан' },
            18: { brand: 'tarhun',         name: 'Тархун' },
            19: { brand: 'plombir',        name: 'Пломбир 48 коп.' },
            20: { name: 'Спортлото-82' },
            21: { brand: 'aeroflot',       name: 'Аэрофлот' },
            22: { name: 'Профком' },
            23: { brand: 'transsib',       name: 'Транссиб' },
            24: { brand: 'metro',          name: 'Метрополитен' },
            25: { brand: 'volga',          name: 'Волга (ГАЗ)' },
            26: { brand: 'pelmennaya',     name: 'Пельменная' },
            27: { name: 'Агитпоезд' },
            28: { brand: 'gosstrakh',      name: 'Госстрах' },
            29: { brand: 'stolovaya',      name: 'Столовая №1' },
            30: { name: 'Сигнал от бдительных соседей' },
            31: { brand: 'sochi_san',      name: 'Санаторий «Сочи»' },
            32: { brand: 'cosmos_hotel',   name: 'Гостиница «Космос»' },
            33: { name: 'Политбюро / Госплан' },
            34: { brand: 'intourist',      name: 'Интурист' },
            35: { brand: 'zil',            name: 'ЗИЛ' },
            36: { name: 'Партвзносы' },
            37: { brand: 'electronika',    name: 'Электроника' },
            38: { name: 'Профком' },
            39: { brand: 'zenit',          name: 'Зенит' }
        };

        const CHANCE_EVENTS = [
            { text: 'Возврат налога! Банк перечисляет вам 500k.', type: 'money', val: 500 },
            { text: 'Вы выиграли турнир по киберспорту! Получите 1,000k.', type: 'money', val: 1000 },
            { text: 'Штраф за нарушение правил дорожного движения: -300k.', type: 'money', val: -300 },
            { text: 'Оплата услуг адвоката: -500k.', type: 'money', val: -500 },
            { text: 'Отправляйтесь на поле «Старт» и получите бонус круга!', type: 'move', target: 0 },
            { text: 'Срочная командировка на клетку 39. Если пройдёте «Старт», получите бонус!', type: 'move', target: 39 },
            { text: 'Встреча на клетке 11. Если пройдёте «Старт», получите бонус!', type: 'move', target: 11 },
            { text: 'Вас арестовала Полиция! Отправляйтесь в тюрьму.', type: 'jail' },
            { text: 'Переместитесь на 3 клетки назад.', type: 'rel', steps: -3 },
            { text: 'Реконструкция филиалов: заплатите по 250k за каждую обычную звезду и 1,000k за большую.', type: 'repair', star: 250, bigStar: 1000 },
            { text: 'День рождения компании! Каждый соперник дарит вам по 250k.', type: 'collectAll', val: 250 }
        ];

        const SOVIET_CHANCE_EVENTS = [
            { text: 'Премия от Профкома за перевыполнение плана! Получите 1,000 руб.', type: 'money', val: 1000 },
            { text: 'Выигрыш по облигации Государственного займа: +500 руб.', type: 'money', val: 500 },
            { text: 'Штраф от дружинников за нарушение тишины: -300 руб.', type: 'money', val: -300 },
            { text: 'Добровольно-принудительная подписка на журнал «Огонёк»: -400 руб.', type: 'money', val: -400 },
            { text: 'Вызов в Кабинет Товарища Майора (ОБХСС) для дачи объяснений!', type: 'jail' },
            { text: 'Путёвка на ВДНХ (клетка 0 — Зарплата по ведомости)!', type: 'move', target: 0 },
            { text: 'Командировка на завод «Зенит» (клетка 39)!', type: 'move', target: 39 },
            { text: 'Субботник на всех комбинатах: 250 руб. за малую звезду и 1,000 руб. за большую.', type: 'repair', star: 250, bigStar: 1000 },
            { text: 'Товарищеская взаимовыручка! Каждый гражданин скидывается вам по 250 руб.', type: 'collectAll', val: 250 }
        ];

        /**
         * ============================================================================
         * 6. ГЛОБАЛЬНОЕ СОСТОЯНИЕ ИГРЫ
         * ============================================================================
         */
        const BOT_PERSONALITIES = {
            shark:      { id: 'shark',      name: 'Акула',       icon: '🦈', buyReserve: 600,  aucMult: 1.28, buildReserve: 1200, desc: 'Агрессивно скупает всё и давит на аукционах' },
            banker:     { id: 'banker',     name: 'Банкир',      icon: '🏦', buyReserve: 2200, aucMult: 1.05, buildReserve: 3000, desc: 'Держит кэш-резерв и охотится за монополиями' },
            adventurer: { id: 'adventurer', name: 'Авантюрист',  icon: '🎲', buyReserve: 900,  aucMult: 1.18, buildReserve: 1800, desc: 'Любит рисковать, дорогие отрасли и сделки' }
        };

        const ACTIVE_MATCH_STORAGE_KEY = 'm1_saved_match_v3';

        const lobbyState = {
            mode: 'classic',
            playerCount: 4,
            skin: 'classic',
            timeScale: 1,
            players: [
                { name: 'Artur_Volkov', isAI: false, personality: 'banker' },
                { name: 'Sanya_2010',   isAI: true,  personality: 'shark' },
                { name: 'Esteban',      isAI: true,  personality: 'banker' },
                { name: 'Ruppert',      isAI: true,  personality: 'adventurer' }
            ]
        };

        const game = {
            mode: 'classic',
            skin: 'classic',
            timeScale: 1,
            cells: [],
            players: [],
            currentIdx: 0,
            round: 1,
            phase: 'ROLL',
            dice: [1, 1, null],
            doublesStreak: 0,
            props: {},
            builtThisTurnInGroup: {},
            draftSoldAnyBranch: false,
            selectableTargets: [],
            targetDefaultCell: 0,
            selectTimer: 10,
            selectInterval: null,
            turnTimer: 75,
            turnInterval: null,
            matchSeconds: 0,
            clockInterval: null,
            pendingCellId: null,
            nextPhaseAfterBuy: 'END_TURN',
            pendingM1Bonus: false,
            jackpotPool: 2000,
            debtPlayerId: null,
            debtResumeCallback: null,
            pendingRentCredit: null,
            debtQueue: [],
            lastTradeRoundByBot: {},
            stats: {
                totalRentTurnover: 0,
                rentCollectedByPlayer: {},
                rentPaidByPlayer: {},
                branchesBuilt: 0,
                firmsBought: 0,
                taxesPaid: 0
            }
        };

        /**
         * ============================================================================
         * 7. ИНИЦИАЛИЗАЦИЯ ЛОББИ ВЫБОРА РЕЖИМА И РАНГА
         * ============================================================================
         */
        function renderLobby() {
            // Обновляем бейджи инвентаря, достижений и карточку ранга
            document.getElementById('lobbyInvCountBadge').textContent = playerProfile.ownedSkins.length;
            const achCount = Array.isArray(playerProfile.achievements) ? playerProfile.achievements.length : 0;
            const achBadgeEl = document.getElementById('lobbyAchCountBadge');
            if (achBadgeEl) achBadgeEl.textContent = `${achCount}/${ACHIEVEMENTS_CATALOG.length}`;
            updateSavedMatchBanner();
            const rInfo = getRankInfo(playerProfile);
            document.getElementById('lobbyRankCard').innerHTML = `
                <div class="flex items-center justify-between mb-1.5">
                    <div class="flex items-center gap-2">
                        <span class="text-xl">${rInfo.icon}</span>
                        <div>
                            <div class="text-xs font-extrabold" style="color:${rInfo.color}">${rInfo.title}</div>
                            <div class="text-[10px] text-slate-400">Рейтинг: <strong class="text-white">${rInfo.mmr} MMR</strong> • Побед: ${playerProfile.wins}/${playerProfile.matchesPlayed}</div>
                        </div>
                    </div>
                </div>
                <div class="w-full h-1.5 bg-slate-700 rounded-full overflow-hidden">
                    <div class="h-full transition-all duration-500" style="width:${rInfo.progressPct}%; background:${rInfo.color}"></div>
                </div>
                <div class="text-[10px] text-slate-400 mt-1 text-right">${rInfo.nextLabel}</div>
            `;

            const listEl = document.getElementById('modeListContainer');
            listEl.innerHTML = '';

            Object.values(GAME_MODES).forEach(m => {
                const active = lobbyState.mode === m.id;
                const isSoviet = m.id === 'soviet';
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.className = `w-full text-left p-3 rounded-lg transition ${
                    active
                        ? (isSoviet ? 'bg-red-700 text-amber-200 shadow-md ring-2 ring-amber-400' : 'bg-[#f5b041] text-white shadow-md')
                        : (isSoviet ? 'bg-red-50 hover:bg-red-100 text-red-950 border border-red-200' : 'hover:bg-slate-200/70 text-slate-700')
                }`;
                btn.innerHTML = `
                    <div class="font-extrabold text-sm sm:text-base leading-tight flex items-center justify-between">
                        <span>${isSoviet ? '☭ ' : ''}${m.name}</span>
                        ${isSoviet ? '<span class="text-[10px] px-1.5 py-0.5 rounded bg-amber-400 text-red-950 font-black">ХИТ</span>' : ''}
                    </div>
                    <div class="text-xs mt-0.5 ${active ? 'opacity-95' : 'text-slate-500'}">${m.shortDesc}</div>
                `;
                btn.onclick = () => {
                    lobbyState.mode = m.id;
                    if (m.fixedPlayers) lobbyState.playerCount = m.fixedPlayers;
                    if (m.id === 'soviet' && lobbyState.skin === 'classic') lobbyState.skin = 'soviet';
                    renderLobby();
                };
                listEl.appendChild(btn);
            });

            const curMode = GAME_MODES[lobbyState.mode];
            document.getElementById('lobbyModeTitle').textContent = curMode.name;
            const badgeEl = document.getElementById('lobbyModeBadge');
            badgeEl.textContent = curMode.badge;
            badgeEl.className = curMode.id === 'soviet'
                ? 'px-3 py-1 rounded-full text-xs font-extrabold bg-red-700 text-amber-300'
                : 'px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800';
            document.getElementById('lobbyModeDesc').textContent = curMode.fullDesc;

            const featEl = document.getElementById('lobbyModeFeatures');
            featEl.className = curMode.id === 'soviet'
                ? 'bg-red-900 text-amber-100 rounded-lg p-3 mb-4 text-xs sm:text-sm grid grid-cols-2 sm:grid-cols-4 gap-2 shadow-inner border border-amber-400/40'
                : 'bg-[#9aa3ad] text-white rounded-lg p-3 mb-4 text-xs sm:text-sm grid grid-cols-2 sm:grid-cols-4 gap-2 shadow-inner';
            featEl.innerHTML = curMode.features.map(([k, v]) => `
                <div class="bg-black/20 rounded px-2.5 py-1.5">
                    <div class="text-[10px] uppercase opacity-80">${k}</div>
                    <div class="font-extrabold text-xs sm:text-sm">${v}</div>
                </div>
            `).join('');

            // Кнопки количества игроков
            document.querySelectorAll('.cnt-btn').forEach(b => {
                const cnt = parseInt(b.dataset.cnt, 10);
                const disabled = curMode.fixedPlayers && cnt !== curMode.fixedPlayers;
                b.disabled = disabled;
                b.className = `cnt-btn px-3 py-1 rounded text-xs font-bold transition ${
                    disabled ? 'opacity-35 cursor-not-allowed bg-slate-200 text-slate-500' :
                    lobbyState.playerCount === cnt ? 'bg-[#f5b041] text-white shadow-xs' : 'bg-slate-200 hover:bg-slate-300 text-slate-700'
                }`;
            });

            // Карточки настройки игроков с яркой индикацией цвета
            const pGrid = document.getElementById('lobbyPlayersGrid');
            pGrid.innerHTML = '';
            const activeHumansCount = lobbyState.players.slice(0, lobbyState.playerCount).filter(x => !x.isAI).length;
            for (let i = 0; i < lobbyState.playerCount; i++) {
                const p = lobbyState.players[i];
                const theme = PLAYER_THEMES[i];
                const pers = BOT_PERSONALITIES[p.personality || 'banker'];
                const row = document.createElement('div');
                row.className = 'flex items-center gap-2 p-2 rounded-lg border-2 bg-slate-50';
                row.style.borderColor = theme.solid;
                row.innerHTML = `
                    <div class="w-8 h-8 rounded-full flex items-center justify-center text-sm shrink-0 text-white shadow-xs ring-2 ring-offset-1" style="background:${theme.solid}; --tw-ring-color:${theme.solid}">${theme.avatar}</div>
                    <div class="flex-1 min-w-0">
                        <input type="text" value="${p.name}" maxlength="15" class="w-full bg-white border border-slate-300 rounded px-2 py-0.5 text-xs font-bold text-slate-800 focus:outline-none focus:border-amber-500">
                        <div class="flex items-center justify-between gap-1 mt-0.5">
                            <span class="text-[10px] font-bold truncate" style="color:${theme.solid}">${theme.name} ${!p.isAI ? (activeHumansCount > 1 ? '• Hotseat' : '• ВЫ') : ''}</span>
                            ${p.isAI ? `
                                <select class="bot-pers-sel bg-white border border-slate-300 rounded px-1 py-0 text-[10px] font-bold text-slate-700 focus:outline-none" title="${pers.desc}">
                                    <option value="shark" ${p.personality === 'shark' ? 'selected' : ''}>🦈 Акула</option>
                                    <option value="banker" ${p.personality === 'banker' ? 'selected' : ''}>🏦 Банкир</option>
                                    <option value="adventurer" ${p.personality === 'adventurer' ? 'selected' : ''}>🎲 Авантюрист</option>
                                </select>
                            ` : ''}
                        </div>
                    </div>
                    <button type="button" class="toggle-ai-btn px-2 py-1 rounded text-[11px] font-bold shrink-0 ${p.isAI ? 'bg-indigo-100 hover:bg-indigo-200 text-indigo-700' : 'bg-emerald-600 hover:bg-emerald-500 text-white'}">
                        ${p.isAI ? '🤖 Бот' : '👤 Игрок'}
                    </button>
                `;
                row.querySelector('input').oninput = (e) => { p.name = e.target.value || `Игрок ${i + 1}`; };
                const persSel = row.querySelector('.bot-pers-sel');
                if (persSel) {
                    persSel.onchange = (e) => { p.personality = e.target.value; renderLobby(); };
                }
                row.querySelector('.toggle-ai-btn').onclick = () => {
                    if (!p.isAI && activeHumansCount <= 1) {
                        sfx.cashOut();
                        return;
                    }
                    p.isAI = !p.isAI;
                    renderLobby();
                };
                pGrid.appendChild(row);
            }

            // Инвентарь скинов кубиков
            const skinsEl = document.getElementById('diceSkinsGrid');
            skinsEl.innerHTML = '';
            DICE_SKINS.forEach(s => {
                const sel = lobbyState.skin === s.id;
                const card = document.createElement('button');
                card.type = 'button';
                card.className = `p-1.5 rounded-lg border text-center transition flex flex-col items-center gap-1 ${
                    sel ? 'border-[#f5b041] bg-amber-50 ring-2 ring-[#f5b041]/40' : 'border-slate-200 bg-slate-50 hover:bg-slate-100'
                }`;
                card.innerHTML = `
                    <div class="w-7 h-7 rounded-md flex items-center justify-center font-black text-xs shadow-xs border-2 border-slate-900" style="background:${s.previewBg}; color:${s.previewFg}">⚄</div>
                    <span class="text-[10px] font-bold text-slate-700 truncate w-full">${s.name}</span>
                `;
                card.onclick = () => { lobbyState.skin = s.id; renderLobby(); };
                skinsEl.appendChild(card);
            });
        }

        document.querySelectorAll('.cnt-btn').forEach(b => {
            b.onclick = () => {
                lobbyState.playerCount = parseInt(b.dataset.cnt, 10);
                renderLobby();
            };
        });

        document.getElementById('startMatchBtn').onclick = () => {
            sfx.init();
            sfx.chance();
            lobbyState.timeScale = parseInt(document.getElementById('timeScaleSelect').value, 10);
            startMatch();
        };

        /**
         * ============================================================================
         * 8. ИНВЕНТАРЬ СКИНОВ КАРТОЧЕК И РУЛЕТКА ВЫПАДЕНИЯ КЕЙСОВ ПОСЛЕ МАТЧА
         * ============================================================================
         */
        document.getElementById('openInventoryLobbyBtn').onclick = openInventoryModal;

        function openInventoryModal() {
            const renderInv = () => {
                const cardsHtml = SKIN_CATALOG.map(sk => {
                    const owned = playerProfile.ownedSkins.includes(sk.id);
                    const equipped = playerProfile.equippedByCell[sk.targetCell] === sk.id;
                    const rMeta = RARITY_META[sk.rarity];
                    const baseCell = BASE_CELLS_TEMPLATE[sk.targetCell];

                    return `
                        <div data-skin-id="${sk.id}" class="inv-card relative bg-white rounded-lg p-2.5 flex flex-col justify-between text-slate-800 shadow transition rarity-${sk.rarity} ${
                            owned ? 'cursor-pointer hover:scale-[1.03]' : 'opacity-45 grayscale'
                        }">
                            ${equipped ? `<div class="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-emerald-500 text-white text-xs font-black flex items-center justify-center shadow">✓</div>` : ''}
                            <div class="flex items-center justify-between text-[9px] font-extrabold uppercase mb-1">
                                <span style="color:${rMeta.color}">${rMeta.name}</span>
                                <span class="px-1.5 py-0.2 rounded ${rMeta.badgeBg}">+${rMeta.bonusPct}% рента</span>
                            </div>
                            <div class="h-12 flex items-center justify-center my-1">
                                ${sk.logoHtml}
                            </div>
                            <div class="text-center">
                                <div class="font-extrabold text-xs truncate">${sk.name}</div>
                                <div class="text-[10px] text-slate-500 truncate">Слот: ${baseCell.name}</div>
                            </div>
                        </div>
                    `;
                }).join('');

                openModal(`
                    <div class="p-4 bg-[#26292e] font-extrabold text-base flex items-center justify-between">
                        <div class="flex items-center gap-2">
                            <span>🎒 Инвентарь брендов (${playerProfile.ownedSkins.length}/${SKIN_CATALOG.length})</span>
                        </div>
                        <button onclick="closeModal(); renderLobby();" class="text-slate-400 hover:text-white">✕</button>
                    </div>
                    <div class="p-4 bg-[#1e2125] space-y-3">
                        <div class="text-xs text-slate-300 bg-[#2f3338] p-2.5 rounded-lg border border-white/10">
                            Кликните по открытому скину, чтобы надеть его. Экипированный скин меняет бренд на поле и даёт <strong>постоянный бонус к ренте (+5% … +30%)</strong>! Новые скины выпадают после завершения матчей.
                        </div>
                        <div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5 max-h-[58vh] overflow-y-auto pr-1">
                            ${cardsHtml}
                        </div>
                    </div>
                `);

                document.querySelectorAll('.inv-card').forEach(el => {
                    el.onclick = () => {
                        const skId = el.dataset.skinId;
                        if (!playerProfile.ownedSkins.includes(skId)) return;
                        const sk = SKIN_CATALOG.find(s => s.id === skId);
                        if (playerProfile.equippedByCell[sk.targetCell] === skId) {
                            delete playerProfile.equippedByCell[sk.targetCell];
                        } else {
                            playerProfile.equippedByCell[sk.targetCell] = skId;
                        }
                        sfx.build();
                        savePlayerProfile();
                        renderInv();
                    };
                });
            };
            renderInv();
        }

        function rollLootSkin(didWin) {
            // Веса редкости (при победе шанс редких и легендарных значительно выше)
            const weights = didWin
                ? { common: 25, uncommon: 32, rare: 23, mythical: 13, legendary: 7 }
                : { common: 45, uncommon: 30, rare: 15, mythical: 7,  legendary: 3 };

            const r = Math.random() * 100;
            let acc = 0;
            let chosenRarity = 'common';
            for (const [rar, w] of Object.entries(weights)) {
                acc += w;
                if (r <= acc) { chosenRarity = rar; break; }
            }

            const unownedOfRarity = SKIN_CATALOG.filter(s => s.rarity === chosenRarity && !playerProfile.ownedSkins.includes(s.id));
            const allUnowned = SKIN_CATALOG.filter(s => !playerProfile.ownedSkins.includes(s.id));
            const pool = unownedOfRarity.length > 0 ? unownedOfRarity : (allUnowned.length > 0 ? allUnowned : SKIN_CATALOG);
            return pool[Math.floor(Math.random() * pool.length)];
        }

        /**
         * ============================================================================
         * 9. ПОДГОТОВКА И СТАРТ МАТЧА ПО ВЫБРАННОМУ РЕЖИМУ
         * ============================================================================
         */
        function buildCellsForMode(modeId) {
            let cells = JSON.parse(JSON.stringify(BASE_CELLS_TEMPLATE));

            // Применяем экипированные скины игрока из инвентаря (кроме Советской Классики и Ретро)
            if (modeId !== 'soviet' && modeId !== 'retro') {
                Object.entries(playerProfile.equippedByCell).forEach(([cellIdStr, skinId]) => {
                    const cid = parseInt(cellIdStr, 10);
                    const sk = SKIN_CATALOG.find(s => s.id === skinId);
                    if (sk && cells[cid] && cells[cid].type === 'firm') {
                        cells[cid].name = sk.name;
                        cells[cid].skinId = sk.id;
                        cells[cid].skinRarity = sk.rarity;
                        cells[cid].skinBonusPct = RARITY_META[sk.rarity].bonusPct;
                    }
                });
            }

            // Режим «Советская Классика»
            if (modeId === 'soviet') {
                cells.forEach(c => {
                    const ov = SOVIET_CELL_OVERRIDES[c.id];
                    if (ov) {
                        if (ov.name) c.name = ov.name;
                        if (ov.brand) c.brand = ov.brand;
                    }
                });
            }

            // Режим «Ретро» (лето 2015)
            if (modeId === 'retro') {
                cells.forEach(c => {
                    if (c.industry === 'gamedev') {
                        if (c.id === 12) { c.type = 'bonus'; c.name = 'Бонус'; c.amount = 1000; delete c.industry; delete c.price; }
                        if (c.id === 28) { c.type = 'tax'; c.name = 'Штраф'; c.amount = 1000; delete c.industry; delete c.price; }
                    }
                    if (c.type === 'chance') {
                        if ([2, 17, 33].includes(c.id)) {
                            c.type = 'bonus'; c.name = 'Бонус'; c.amount = 750;
                        } else {
                            c.type = 'tax'; c.name = 'Штраф'; c.amount = 750;
                        }
                    }
                    if (c.type === 'jackpot') {
                        c.type = 'park'; c.name = 'Парк отдыха';
                    }
                    if (c.type === 'firm') {
                        const uniform = {
                            perfume: [600, [30, 150, 450, 1200, 2200, 3500]],
                            clothing: [1000, [60, 300, 900, 2700, 4000, 5500]],
                            web: [1400, [100, 500, 1500, 4500, 6250, 7500]],
                            drinks: [1800, [140, 700, 2000, 5500, 7500, 9500]],
                            airlines: [2200, [180, 900, 2500, 7000, 8750, 10500]],
                            restaurants: [2600, [220, 1100, 3300, 8000, 9750, 11500]],
                            hotels: [3000, [260, 1300, 3900, 9000, 11000, 12750]],
                            electronics: [3500, [350, 1750, 5000, 11000, 13000, 15000]]
                        };
                        if (uniform[c.industry]) {
                            c.price = uniform[c.industry][0];
                            c.rent = uniform[c.industry][1];
                        }
                    }
                });
            }

            // Режим «Перестановка 3»: перемешиваем все фирмы случайным образом
            if (modeId === 'shuffle') {
                const firmIndices = [];
                const firmData = [];
                cells.forEach((c, idx) => {
                    if (c.type === 'firm') {
                        firmIndices.push(idx);
                        firmData.push({ ...c });
                    }
                });
                for (let i = firmData.length - 1; i > 0; i--) {
                    const j = Math.floor(Math.random() * (i + 1));
                    [firmData[i], firmData[j]] = [firmData[j], firmData[i]];
                }
                firmIndices.forEach((cellIdx, i) => {
                    const oldId = cells[cellIdx].id;
                    cells[cellIdx] = { ...firmData[i], id: oldId };
                });
            }

            return cells;
        }

        document.getElementById('openAchievementsLobbyBtn').onclick = openAchievementsModal;

        function openAchievementsModal() {
            const unlocked = Array.isArray(playerProfile.achievements) ? playerProfile.achievements : [];
            const listHtml = ACHIEVEMENTS_CATALOG.map(ach => {
                const isDone = unlocked.includes(ach.id);
                return `
                    <div class="p-3 rounded-xl border ${isDone ? 'bg-amber-950/35 border-amber-400/70' : 'bg-[#26292e] border-white/10 opacity-60'} flex items-center gap-3">
                        <div class="w-11 h-11 rounded-xl ${isDone ? 'bg-amber-400/20 border border-amber-400' : 'bg-slate-800 border border-white/10 grayscale'} flex items-center justify-center text-2xl shrink-0">
                            ${ach.icon}
                        </div>
                        <div class="flex-1 min-w-0">
                            <div class="flex items-center justify-between gap-2">
                                <span class="font-extrabold text-xs sm:text-sm ${isDone ? 'text-amber-300' : 'text-slate-300'}">${ach.title}</span>
                                <span class="px-2 py-0.5 rounded text-[10px] font-black ${isDone ? 'bg-emerald-500 text-slate-950' : 'bg-slate-700 text-slate-400'}">
                                    ${isDone ? '✓ Открыто' : `+${ach.mmrBonus} MMR`}
                                </span>
                            </div>
                            <div class="text-xs text-slate-400 mt-0.5">${ach.desc}</div>
                        </div>
                    </div>
                `;
            }).join('');

            openModal(`
                <div class="p-4 bg-[#26292e] font-extrabold text-base flex items-center justify-between">
                    <span>🏆 Достижения игрока (${unlocked.length}/${ACHIEVEMENTS_CATALOG.length})</span>
                    <button onclick="closeModal(); renderLobby();" class="text-slate-400 hover:text-white">✕</button>
                </div>
                <div class="p-4 bg-[#1e2125] space-y-2.5 max-h-[68vh] overflow-y-auto">
                    ${listHtml}
                </div>
            `);
        }

        function saveActiveMatch() {
            if (game.phase === 'GAME_OVER' || !game.players || game.players.length === 0) return;
            try {
                const snapshot = {
                    mode: game.mode,
                    skin: game.skin,
                    timeScale: game.timeScale,
                    cells: game.cells,
                    players: game.players,
                    currentIdx: game.currentIdx,
                    round: game.round,
                    phase: 'ROLL',
                    dice: game.dice,
                    doublesStreak: 0,
                    props: game.props,
                    builtThisTurnInGroup: game.builtThisTurnInGroup,
                    draftSoldAnyBranch: game.draftSoldAnyBranch,
                    matchSeconds: game.matchSeconds,
                    jackpotPool: game.jackpotPool,
                    stats: game.stats,
                    savedAt: Date.now()
                };
                localStorage.setItem(ACTIVE_MATCH_STORAGE_KEY, JSON.stringify(snapshot));
            } catch (e) {}
        }

        function clearSavedMatch() {
            try { localStorage.removeItem(ACTIVE_MATCH_STORAGE_KEY); } catch (e) {}
            updateSavedMatchBanner();
        }

        function loadSavedMatchSnapshot() {
            try {
                const raw = localStorage.getItem(ACTIVE_MATCH_STORAGE_KEY);
                if (!raw) return null;
                const parsed = JSON.parse(raw);
                if (parsed && Array.isArray(parsed.players) && Array.isArray(parsed.cells) && parsed.cells.length === 40) {
                    return parsed;
                }
            } catch (e) {}
            return null;
        }

        function updateSavedMatchBanner() {
            const box = document.getElementById('resumeSavedMatchBox');
            const info = document.getElementById('resumeSavedMatchInfo');
            if (!box || !info) return;
            const snap = loadSavedMatchSnapshot();
            if (!snap) {
                box.classList.add('hidden');
                return;
            }
            const modeCfg = GAME_MODES[snap.mode] || GAME_MODES.classic;
            const human = snap.players.find(p => !p.isAI) || snap.players[0];
            box.classList.remove('hidden');
            info.textContent = `Режим: «${modeCfg.name}» • Раунд ${snap.round} • Баланс ${human.name}: ${Number(human.money).toLocaleString('en-US')}${modeCfg.currency}`;
        }

        function resumeSavedMatch() {
            const snap = loadSavedMatchSnapshot();
            if (!snap) return;
            sfx.init();
            sfx.chance();

            game.mode = snap.mode;
            game.skin = snap.skin;
            game.timeScale = snap.timeScale || 1;
            game.cells = snap.cells;
            game.players = snap.players;
            game.currentIdx = snap.currentIdx || 0;
            game.round = snap.round || 1;
            game.phase = 'ROLL';
            game.dice = snap.dice || [1, 1, null];
            game.doublesStreak = 0;
            game.props = snap.props;
            game.builtThisTurnInGroup = snap.builtThisTurnInGroup || {};
            game.draftSoldAnyBranch = !!snap.draftSoldAnyBranch;
            game.matchSeconds = snap.matchSeconds || 0;
            game.jackpotPool = snap.jackpotPool || 2000;
            game.debtPlayerId = null;
            game.debtResumeCallback = null;
            game.pendingRentCredit = null;
            game.debtQueue = [];
            game.lastTradeRoundByBot = {};
            game.debtQueue = [];
            game.lastTradeRoundByBot = {};
            game.stats = snap.stats || {
                totalRentTurnover: 0,
                rentCollectedByPlayer: {},
                rentPaidByPlayer: {},
                branchesBuilt: 0,
                firmsBought: 0,
                taxesPaid: 0
            };

            ['die1Scene', 'die2Scene', 'die3Scene'].forEach(id => {
                const el = document.getElementById(id);
                el.className = `dice-scene skin-${game.skin}${id === 'die3Scene' ? ' hidden' : ''}`;
            });
            document.getElementById('diceResultReadout').classList.add('hidden');
            initDiceFaces();

            document.getElementById('lobbyScreen').classList.add('hidden');
            document.getElementById('gameScreen').classList.remove('hidden');
            document.getElementById('eventFeed').innerHTML = '';
            document.getElementById('creditBtnText').textContent = game.mode === 'soviet' ? 'Ссуда' : 'Кредит';

            const tauntSel = document.getElementById('tauntTargetSelect');
            if (tauntSel) {
                tauntSel.innerHTML = `<option value="auto">🎯 Активному</option>` +
                    game.players.map(pl => `<option value="${pl.id}">👤 ${pl.name}</option>`).join('');
            }

            logEvent(`💾 Партия восстановлена! Режим «${GAME_MODES[game.mode].name}», раунд ${game.round}.`, '#34d399');
            updateBoardScale();
            startMatchTimers();
            renderBoard();
            updateAllHUD();
            saveActiveMatch();
            startTurnTimer();
            scheduleAI();
        }

        document.getElementById('resumeSavedMatchBtn').onclick = resumeSavedMatch;
        document.getElementById('deleteSavedMatchBtn').onclick = clearSavedMatch;

        function startMatch() {
            const modeCfg = GAME_MODES[lobbyState.mode];
            game.mode = modeCfg.id;
            game.skin = lobbyState.skin;
            game.timeScale = lobbyState.timeScale;
            game.cells = buildCellsForMode(game.mode);
            game.currentIdx = 0;
            game.round = 1;
            game.phase = 'ROLL';
            game.dice = [1, 1, null];
            game.doublesStreak = 0;
            game.builtThisTurnInGroup = {};
            game.draftSoldAnyBranch = false;
            game.matchSeconds = 0;
            game.jackpotPool = 2000;
            game.debtPlayerId = null;
            game.debtResumeCallback = null;
            game.pendingRentCredit = null;
            game.stats = {
                totalRentTurnover: 0,
                rentCollectedByPlayer: { 0: 0, 1: 0, 2: 0, 3: 0 },
                rentPaidByPlayer: { 0: 0, 1: 0, 2: 0, 3: 0 },
                branchesBuilt: 0,
                firmsBought: 0,
                taxesPaid: 0
            };

            game.players = [];
            for (let i = 0; i < lobbyState.playerCount; i++) {
                const cfg = lobbyState.players[i];
                const theme = PLAYER_THEMES[i];
                game.players.push({
                    id: i,
                    name: cfg.name.trim() || `Игрок ${i + 1}`,
                    isAI: cfg.isAI,
                    personality: cfg.personality || 'banker',
                    theme,
                    money: modeCfg.startCash,
                    minMoneySeen: modeCfg.startCash,
                    wentToJailCount: 0,
                    pos: 0,
                    inJail: false,
                    jailAttempts: 0,
                    bankrupt: false,
                    credit: null,
                    creditCooldown: 0,
                    luckerBadgeTurns: 0
                });
            }

            game.props = {};
            game.cells.forEach(c => {
                if (c.type === 'firm') {
                    game.props[c.id] = { owner: null, stars: 0, mortgageTurns: 0 };
                }
            });

            if (game.mode === 'draft') {
                distributeDraftProperties();
            }

            ['die1Scene', 'die2Scene', 'die3Scene'].forEach(id => {
                const el = document.getElementById(id);
                el.className = `dice-scene skin-${game.skin}${id === 'die3Scene' ? ' hidden' : ''}`;
            });
            document.getElementById('diceResultReadout').classList.add('hidden');
            initDiceFaces();

            document.getElementById('lobbyScreen').classList.add('hidden');
            document.getElementById('gameScreen').classList.remove('hidden');
            document.getElementById('eventFeed').innerHTML = '';

            document.getElementById('creditBtnText').textContent = game.mode === 'soviet' ? 'Ссуда' : 'Кредит';

            // Заполняем селектор цели насмешек
            const tauntSel = document.getElementById('tauntTargetSelect');
            if (tauntSel) {
                tauntSel.innerHTML = `<option value="auto">🎯 Активному</option>` +
                    game.players.map(pl => `<option value="${pl.id}">👤 ${pl.name}</option>`).join('');
            }

            logEvent(`Матч начался в режиме <strong class="text-[#f5b041]">«${modeCfg.name}»</strong>!`, '#f5b041');
            if (game.mode === 'soviet') {
                logEvent(`☭ Товарищи! Трудитесь на благо Республики, выполняйте пятилетку и остерегайтесь ОБХСС!`, '#fde047');
            }

            updateBoardScale();
            startMatchTimers();
            renderBoard();
            updateAllHUD();
            startTurnTimer();
            scheduleAI();
        }

        function distributeDraftProperties() {
            const basket1Industries = ['clothing', 'web', 'drinks', 'airlines', 'restaurants', 'hotels'];
            const basket2Industries = ['auto', 'gamedev'];
            const basket3Industries = ['perfume', 'electronics'];
            const shuffleArr = arr => [...arr].sort(() => Math.random() - 0.5);

            const b1 = shuffleArr(game.cells.filter(c => c.type === 'firm' && basket1Industries.includes(c.industry)));
            const b2 = shuffleArr(game.cells.filter(c => c.type === 'firm' && basket2Industries.includes(c.industry)));
            const b3 = shuffleArr(game.cells.filter(c => c.type === 'firm' && basket3Industries.includes(c.industry)));

            const assignCell = (playerIdx, cell) => {
                game.props[cell.id].owner = playerIdx;
                game.players[playerIdx].money -= cell.price;
            };

            for (let p = 0; p < 3; p++) {
                for (let k = 0; k < 6 && p * 6 + k < b1.length; k++) assignCell(p, b1[p * 6 + k]);
                for (let k = 0; k < 2; k++) assignCell(p, b2[p * 2 + k]);
                assignCell(p, b3[p]);
            }

            let richestIdx = 0;
            for (let p = 1; p < 3; p++) {
                if (game.players[p].money > game.players[richestIdx].money) richestIdx = p;
            }
            assignCell(richestIdx, b3[3]);
        }

        /**
         * ============================================================================
         * 10. ТАЙМЕРЫ ЭКОНОМИКИ И НАЛОГОВ MONOPOLY ONE
         * ============================================================================
         */
        function getEffectiveMinutes() {
            return Math.floor((game.matchSeconds * game.timeScale) / 60);
        }

        function getCurrentRentTaxPercent() {
            if (game.mode === 'retro') return 0;
            const mins = getEffectiveMinutes();
            const startMin = GAME_MODES[game.mode].rentTaxStartMin;
            if (mins < startMin) return 0;
            const steps = Math.floor((mins - startMin) / 10);
            return Math.min(99, 50 + steps * 15);
        }

        function getCurrentLapEffect() {
            const mins = getEffectiveMinutes();
            const cfg = GAME_MODES[game.mode];

            if (game.mode === 'retro') {
                if (mins >= 120) return -50000;
                if (mins >= 90) return -10000;
                if (mins >= 60) return -3500;
                return cfg.lapBonus;
            }

            return mins >= cfg.lapStopMin ? 0 : cfg.lapBonus;
        }

        function startMatchTimers() {
            clearInterval(game.clockInterval);
            game.clockInterval = setInterval(() => {
                if (game.phase === 'GAME_OVER') return;
                game.matchSeconds++;
                const effMin = getEffectiveMinutes();
                const mm = String(effMin).padStart(2, '0');
                const ss = String((game.matchSeconds * game.timeScale) % 60).padStart(2, '0');
                document.getElementById('hudClockBadge').textContent = `${mm}:${ss}`;

                const lapVal = getCurrentLapEffect();
                const lapEl = document.getElementById('hudLapBonus');
                if (lapVal > 0) {
                    lapEl.textContent = `+${formatMoney(lapVal)}`;
                    lapEl.className = 'text-emerald-400';
                } else if (lapVal === 0) {
                    lapEl.textContent = formatMoney(0);
                    lapEl.className = 'text-amber-400';
                } else {
                    lapEl.textContent = `${formatMoney(lapVal)}`;
                    lapEl.className = 'text-rose-400';
                }

                const taxPct = getCurrentRentTaxPercent();
                const taxEl = document.getElementById('hudRentTax');
                taxEl.textContent = `${taxPct}%`;
                taxEl.className = taxPct > 0 ? 'text-rose-400 font-extrabold' : 'text-slate-200';
            }, 1000);
        }

        function startTurnTimer() {
            clearInterval(game.turnInterval);
            game.turnTimer = GAME_MODES[game.mode].turnTimer;
            updatePlayersStack();

            game.turnInterval = setInterval(() => {
                if (game.phase === 'GAME_OVER' || game.phase === 'MOVING') return;
                if (game.phase === 'DEBT_RESOLUTION') {
                    // Во время погашения долга игрок сам выбирает, что продать или заложить
                    if (game.turnTimer > 1) {
                        game.turnTimer--;
                        const badge = document.getElementById('activeTurnTimerBadge');
                        if (badge) badge.textContent = game.turnTimer;
                    }
                    return;
                }
                game.turnTimer--;
                const badge = document.getElementById('activeTurnTimerBadge');
                if (badge) badge.textContent = game.turnTimer;

                if (game.turnTimer <= 0) {
                    clearInterval(game.turnInterval);
                    const p = getCurrentPlayer();
                    if (!p.isAI) {
                        logEvent(`Время хода игрока ${p.name} истекло!`, '#f87171', p);
                        if (game.phase === 'ROLL') rollDice();
                        else if (game.phase === 'BUY_OR_AUCTION') handleDeclinePurchase();
                        else if (game.phase === 'PORTAL') executePortalJump(Math.floor(Math.random() * 40));
                        else finishTurn();
                    }
                }
            }, 1000);
        }

        /**
         * ============================================================================
         * 11. ОТРИСОВКА ИГРОВОГО ПОЛЯ 11×11 (ЦВЕТНЫЕ РАМКИ ВЛАДЕЛЬЦЕВ И СКИНЫ)
         * ============================================================================
         */
        function getGridCoords(cellId) {
            if (cellId === 0) return { r: 1, c: 1, side: 'corner' };
            if (cellId >= 1 && cellId <= 9) return { r: 1, c: cellId + 1, side: 'top' };
            if (cellId === 10) return { r: 1, c: 11, side: 'corner' };
            if (cellId >= 11 && cellId <= 19) return { r: cellId - 9, c: 11, side: 'right' };
            if (cellId === 20) return { r: 11, c: 11, side: 'corner' };
            if (cellId >= 21 && cellId <= 29) return { r: 11, c: 31 - cellId, side: 'bottom' };
            if (cellId === 30) return { r: 11, c: 1, side: 'corner' };
            return { r: 41 - cellId, c: 1, side: 'left' };
        }

        function getBranchCost(cell) {
            if (game.mode === 'retro') {
                if (cell.industry === 'web') return 1000;
                if (cell.industry === 'airlines') return 1500;
                if (cell.industry === 'hotels') return 2000;
            }
            return INDUSTRIES[cell.industry]?.branchCost || 0;
        }

        function calculateRent(cell) {
            const prop = game.props[cell.id];
            if (!prop || prop.owner === null || prop.mortgageTurns > 0) return 0;

            let baseRent = 0;

            if (cell.industry === 'auto') {
                const count = game.cells.filter(c =>
                    c.industry === 'auto' &&
                    game.props[c.id].owner === prop.owner &&
                    (game.mode !== 'retro' || game.props[c.id].mortgageTurns === 0)
                ).length;
                baseRent = cell.rent[Math.max(0, count - 1)];
            } else if (cell.industry === 'gamedev') {
                const count = game.cells.filter(c =>
                    c.industry === 'gamedev' &&
                    game.props[c.id].owner === prop.owner &&
                    game.props[c.id].mortgageTurns === 0
                ).length;
                const sum = (game.dice[0] || 3) + (game.dice[1] || 4);
                baseRent = sum * (count >= 2 ? 100 : 40);
            } else if (prop.stars > 0) {
                baseRent = cell.rent[prop.stars];
            } else {
                const isMono = hasFullIndustry(prop.owner, cell.industry);
                baseRent = isMono ? cell.rent[0] * 2 : cell.rent[0];
            }

            // Постоянный бонус ренты от экипированного скина по редкости (+5% … +30%)
            if (cell.skinBonusPct) {
                baseRent = Math.round(baseRent * (1 + cell.skinBonusPct / 100));
            }

            return baseRent;
        }

        function hasFullIndustry(playerIdx, industry) {
            if (game.mode === 'shuffle') return true;
            const groupCells = game.cells.filter(c => c.industry === industry);
            return groupCells.every(c => game.props[c.id].owner === playerIdx && game.props[c.id].mortgageTurns === 0);
        }

        function showCellHoverTooltip(cell) {
            const tip = document.getElementById('cellHoverTooltip');
            if (!tip) return;
            if (cell.type !== 'firm') {
                tip.innerHTML = `
                    <div class="font-extrabold text-white">${cell.name}</div>
                    <div class="text-[11px] text-slate-400 mt-0.5">${
                        cell.type === 'jackpot' ? `Призовой фонд: <strong class="text-amber-400">${formatMoney(game.jackpotPool)}</strong>` :
                        cell.type === 'tax' ? `Списание: <strong class="text-rose-400">-${formatMoney(cell.amount)}</strong>` :
                        cell.type === 'bonus' ? `Награда: <strong class="text-emerald-400">+${formatMoney(cell.amount)}</strong>` :
                        'Особое поле Monopoly One'
                    }</div>
                `;
                tip.classList.remove('hidden');
                return;
            }
            const prop = game.props[cell.id];
            const ind = INDUSTRIES[cell.industry];
            const owner = prop.owner !== null ? game.players[prop.owner] : null;
            const rentNow = calculateRent(cell);
            const bCost = getBranchCost(cell);
            tip.innerHTML = `
                <div class="flex items-center gap-1.5 mb-1">
                    <span class="w-2.5 h-2.5 rounded-xs shrink-0" style="background:${ind.color}"></span>
                    <span class="font-extrabold text-white truncate">${cell.name}</span>
                </div>
                <div class="text-[10px] text-slate-400">${game.mode === 'soviet' ? ind.sovietName : ind.name}</div>
                <div class="mt-1 space-y-0.5 text-[11px]">
                    <div class="flex justify-between gap-3">
                        <span class="text-slate-400">Владелец:</span>
                        <strong style="color:${owner ? owner.theme.solid : '#94a3b8'}">${owner ? owner.name : 'Свободно'}</strong>
                    </div>
                    <div class="flex justify-between gap-3">
                        <span class="text-slate-400">${owner ? 'Текущая рента:' : 'Цена покупки:'}</span>
                        <strong class="text-amber-300">${owner ? (prop.mortgageTurns > 0 ? 'Заложено (0)' : formatMoney(rentNow)) : formatMoney(cell.price)}</strong>
                    </div>
                    ${bCost > 0 ? `<div class="flex justify-between gap-3"><span class="text-slate-400">Филиал:</span><span class="text-slate-200 font-bold">${formatMoney(bCost)}</span></div>` : ''}
                </div>
            `;
            tip.classList.remove('hidden');
        }

        function hideCellHoverTooltip() {
            const tip = document.getElementById('cellHoverTooltip');
            if (tip) tip.classList.add('hidden');
        }

        function renderBoard() {
            const grid = document.getElementById('boardGrid');
            grid.querySelectorAll('.board-cell').forEach(el => el.remove());
            const isSoviet = game.mode === 'soviet';

            game.cells.forEach(cell => {
                const { r, c, side } = getGridCoords(cell.id);
                const el = document.createElement('div');
                el.dataset.cellId = cell.id;
                el.style.gridRow = r;
                el.style.gridColumn = c;

                const prop = game.props[cell.id];
                const isMortgaged = prop && prop.mortgageTurns > 0;
                const isSelectable = game.phase === 'SELECT_TARGET' && game.selectableTargets.some(t => t.cellId === cell.id);

                el.className = `board-cell side-${side}${isMortgaged ? ' mortgaged-cell' : ''}${isSelectable ? ' cell-selectable' : ''}`;

                if (cell.type === 'start') {
                    el.innerHTML = isSoviet
                        ? `<div class="flex flex-col items-center justify-center"><span class="text-xl sm:text-3xl">☭</span><span class="text-[7px] font-black uppercase text-red-700 mt-0.5 text-center leading-none">ЗАРПЛАТА</span></div>`
                        : `<div class="flex flex-col items-center justify-center"><span class="text-xl sm:text-3xl">🚀</span><span class="text-[8px] font-black uppercase text-slate-700 mt-0.5">СТАРТ</span></div>`;
                } else if (cell.type === 'jail') {
                    el.innerHTML = isSoviet
                        ? `<div class="w-full h-full flex flex-col items-center justify-center bg-red-50 p-1"><span class="text-lg sm:text-2xl">🕵️‍♂️</span><span class="text-[7px] font-black text-red-800 uppercase">ОБХСС</span></div>`
                        : `<div class="w-full h-full relative overflow-hidden flex flex-col justify-between p-1">
                            <div class="self-end text-sm sm:text-lg">🍩</div>
                            <div class="flex items-center gap-0.5 text-xs sm:text-base">⛓️<span class="bg-rose-600 text-white text-[8px] font-black px-1 rounded-full">1</span></div>
                        </div>`;
                } else if (cell.type === 'jackpot') {
                    el.innerHTML = isSoviet
                        ? `<div class="flex flex-col items-center justify-center"><span class="text-xl sm:text-3xl">🎱</span><span class="text-[7px] font-black uppercase text-blue-800 text-center leading-none">СПОРТЛОТО</span></div>`
                        : `<div class="flex flex-col items-center justify-center"><span class="text-xl sm:text-3xl">🎰</span><span class="text-[8px] font-black uppercase text-amber-600">JACKPOT</span></div>`;
                } else if (cell.type === 'park') {
                    el.innerHTML = `<div class="flex flex-col items-center justify-center"><span class="text-xl sm:text-3xl">🌳</span><span class="text-[8px] font-black uppercase text-emerald-700">ОТДЫХ</span></div>`;
                } else if (cell.type === 'police') {
                    el.innerHTML = isSoviet
                        ? `<div class="flex flex-col items-center justify-center"><span class="text-xl sm:text-3xl">🚨</span><span class="text-[7px] font-black uppercase text-red-700 text-center leading-none">МИЛИЦИЯ</span></div>`
                        : `<div class="flex flex-col items-center justify-center"><span class="text-xl sm:text-3xl">👮</span><span class="text-[8px] font-black uppercase text-blue-900">ПОЛИЦИЯ</span></div>`;
                } else if (cell.type === 'chance') {
                    el.innerHTML = isSoviet
                        ? `<div class="flex flex-col items-center justify-center"><span class="text-lg sm:text-2xl text-red-700">★</span><span class="text-[6.5px] font-black uppercase text-red-800">ГОСПЛАН</span></div>`
                        : `<span class="font-black text-2xl sm:text-3xl text-[#65a30d] select-none">?</span>`;
                } else if (cell.type === 'bonus') {
                    el.innerHTML = `<div class="flex flex-col items-center"><span class="text-lg sm:text-xl">🎁</span><span class="text-[8px] font-extrabold text-emerald-600">+${formatShort(cell.amount)}</span></div>`;
                } else if (cell.type === 'tax') {
                    el.innerHTML = `<div class="flex flex-col items-center"><span class="text-lg sm:text-2xl">${isSoviet ? '📕' : '💎'}</span><span class="text-[8px] font-extrabold text-rose-600">-${formatShort(cell.amount)}</span></div>`;
                } else if (cell.type === 'portal') {
                    el.innerHTML = isSoviet
                        ? `<div class="flex flex-col items-center"><span class="text-lg sm:text-2xl">🚂</span><span class="text-[6.5px] font-extrabold uppercase text-red-700">АГИТПОЕЗД</span></div>`
                        : `<div class="flex flex-col items-center"><span class="text-lg sm:text-2xl">🌀</span><span class="text-[7px] font-extrabold uppercase text-indigo-600">ПОРТАЛ</span></div>`;
                } else if (cell.type === 'firm') {
                    const ind = INDUSTRIES[cell.industry];
                    const owner = prop.owner !== null ? game.players[prop.owner] : null;
                    const tagBg = isMortgaged ? '#64748b' : (owner ? owner.theme.solid : ind.color);

                    let tagText = formatShort(cell.price);
                    if (isMortgaged) {
                        tagText = '0';
                    } else if (owner) {
                        if (cell.industry === 'gamedev') {
                            const count = game.cells.filter(x => x.industry === 'gamedev' && game.props[x.id].owner === prop.owner && game.props[x.id].mortgageTurns === 0).length;
                            tagText = `×${count >= 2 ? 100 : 40}`;
                        } else {
                            tagText = formatShort(calculateRent(cell));
                        }
                    }

                    // Звёзды филиалов (в СССР — красные звёзды!)
                    let starsHtml = '';
                    const starColor = isSoviet ? 'text-red-600' : 'text-amber-400';
                    const smallStarColor = isSoviet ? 'text-red-600' : 'text-slate-800';
                    if (prop.stars === 5) {
                        starsHtml = `<div class="stars-bar"><span class="${starColor} drop-shadow text-xs sm:text-sm">★</span></div>`;
                    } else if (prop.stars > 0) {
                        starsHtml = `<div class="stars-bar">${`<span class="${smallStarColor} text-[9px] sm:text-[11px] leading-none">★</span>`.repeat(prop.stars)}</div>`;
                    }

                    // Бейдж залога
                    const lockHtml = isMortgaged
                        ? `<div class="absolute -bottom-1.5 -right-1.5 z-20 bg-rose-600 text-white text-[9px] font-black px-1.5 py-0.2 rounded-full shadow flex items-center gap-0.5">🔒${prop.mortgageTurns === 999 ? '∞' : prop.mortgageTurns}</div>`
                        : '';

                    // Бейдж бонуса от скина по редкости (+5% … +30%)
                    let skinBadgeHtml = '';
                    if (cell.skinId && !isMortgaged) {
                        const rMeta = RARITY_META[cell.skinRarity];
                        skinBadgeHtml = `<div class="absolute top-0.5 left-0.5 z-10 px-1 rounded text-[7px] font-black text-white shadow-xs" style="background:${rMeta.color}">+${cell.skinBonusPct}%</div>`;
                    }

                    // Чёткое выделение цвета владельца на клетке (рамка + цветной уголок + тонировка)
                    let ownerHighlightStyle = '';
                    let ownerCornerDot = '';
                    if (owner && !isMortgaged) {
                        ownerHighlightStyle = `background-color: ${owner.theme.solid}2b; box-shadow: inset 0 0 0 2.5px ${owner.theme.solid};`;
                        ownerCornerDot = `<div class="absolute top-0.5 right-0.5 w-2.5 h-2.5 rounded-full border border-white shadow-xs z-10" style="background:${owner.theme.solid}" title="Владелец: ${owner.name}"></div>`;
                    }

                    const skinObj = cell.skinId ? SKIN_CATALOG.find(s => s.id === cell.skinId) : null;
                    const logoMarkup = skinObj ? skinObj.logoHtml : getBrandSvg(cell.brand);

                    el.innerHTML = `
                        <div class="w-full h-full flex items-center justify-center p-0.5" style="${ownerHighlightStyle}">
                            ${logoMarkup}
                        </div>
                        <div class="price-tag" style="background-color: ${tagBg};">${tagText}</div>
                        ${skinBadgeHtml}
                        ${ownerCornerDot}
                        ${starsHtml}
                        ${lockHtml}
                    `;
                }

                // Фишки игроков
                const pawnsHere = game.players.filter(p => !p.bankrupt && p.pos === cell.id);
                if (pawnsHere.length > 0) {
                    const pawnWrap = document.createElement('div');
                    pawnWrap.className = 'absolute inset-0 flex flex-wrap items-center justify-center gap-0.5 pointer-events-none z-20';
                    pawnsHere.forEach(p => {
                        const pawn = document.createElement('div');
                        pawn.className = 'player-pawn';
                        pawn.style.background = p.theme.grad;
                        pawn.title = `${p.name} (${p.theme.name})`;
                        pawn.textContent = p.inJail ? '⛓' : '';
                        pawnWrap.appendChild(pawn);
                    });
                    el.appendChild(pawnWrap);
                }

                el.onmouseenter = () => {
                    showCellHoverTooltip(cell);
                    if (cell.type === 'firm' && cell.industry) {
                        game.cells.forEach(other => {
                            if (other.industry === cell.industry) {
                                const targetEl = grid.querySelector(`[data-cell-id="${other.id}"]`);
                                if (targetEl) targetEl.classList.add('industry-hover-highlight');
                            }
                        });
                    }
                };
                el.onmouseleave = () => {
                    hideCellHoverTooltip();
                    grid.querySelectorAll('.industry-hover-highlight').forEach(node => node.classList.remove('industry-hover-highlight'));
                };
                el.onclick = () => {
                    if (game.phase === 'SELECT_TARGET' && isSelectable) {
                        confirmTargetSelection(cell.id);
                    } else {
                        openCellModal(cell);
                    }
                };

                grid.appendChild(el);
            });
        }

        /**
         * ============================================================================
         * 12. КОНТРАСТНЫЕ 3D-КУБИКИ И ПАНЕЛЬ РЕЗУЛЬТАТА БРОСКА
         * ============================================================================
         */
        function initDiceFaces() {
            const pipsMap = {
                1: [4],
                2: [0, 8],
                3: [0, 4, 8],
                4: [0, 2, 6, 8],
                5: [0, 2, 4, 6, 8],
                6: [0, 2, 3, 5, 6, 8]
            };

            ['die1Cube', 'die2Cube'].forEach(cubeId => {
                const cube = document.getElementById(cubeId);
                cube.innerHTML = '';
                for (let f = 1; f <= 6; f++) {
                    const face = document.createElement('div');
                    face.className = `dice-face face-${f}`;
                    const grid = document.createElement('div');
                    grid.className = 'grid grid-cols-3 grid-rows-3 w-9 h-9 gap-0.5';
                    for (let idx = 0; idx < 9; idx++) {
                        const dot = document.createElement('span');
                        if (pipsMap[f].includes(idx)) {
                            const isRedPip = (f === 1 || f === 4) && game.skin === 'classic';
                            dot.className = `pip-dot ${f === 1 ? 'w-3 h-3' : 'w-2.5 h-2.5'} ${isRedPip ? 'bg-rose-600' : 'bg-current'}`;
                        }
                        grid.appendChild(dot);
                    }
                    face.appendChild(grid);
                    cube.appendChild(face);
                }
            });

            // 3-й Быстрый кубик
            const fastFaces = [
                { html: '<span class="font-black text-2xl">1</span>' },
                { html: '<span class="font-black text-2xl">2</span>' },
                { html: '<span class="font-black text-2xl">3</span>' },
                { html: '<div class="flex flex-col items-center leading-none"><span class="text-xl">🚌</span><span class="text-[8px] font-black uppercase mt-0.5">АВТОБУС</span></div>' },
                { html: '<div class="flex flex-col items-center leading-none"><span class="text-xl">🚌</span><span class="text-[8px] font-black uppercase mt-0.5">АВТОБУС</span></div>' },
                { html: '<span class="font-black text-sm px-2 py-0.5 rounded bg-[#f5b041] text-slate-950 border border-slate-900">M1</span>' }
            ];
            const cube3 = document.getElementById('die3Cube');
            cube3.innerHTML = '';
            fastFaces.forEach((item, idx) => {
                const face = document.createElement('div');
                face.className = `dice-face face-${idx + 1}`;
                face.innerHTML = item.html;
                cube3.appendChild(face);
            });
        }

        function setCubeOrientation(cubeId, faceIdx) {
            const rotations = {
                1: 'rotateX(0deg) rotateY(0deg)',
                2: 'rotateX(0deg) rotateY(-90deg)',
                3: 'rotateX(0deg) rotateY(180deg)',
                4: 'rotateX(0deg) rotateY(90deg)',
                5: 'rotateX(-90deg) rotateY(0deg)',
                6: 'rotateX(90deg) rotateY(0deg)'
            };
            const cube = document.getElementById(cubeId);
            cube.style.transform = rotations[faceIdx] || rotations[1];
        }

        function renderDiceResultReadout(d1, d2, d3, isDouble, isTriple) {
            const box = document.getElementById('diceResultReadout');
            box.classList.remove('hidden');

            let thirdChip = '';
            let totalText = `= <span class="text-[#f5b041] text-base">${d1 + d2}</span>`;

            if (d3 === '1' || d3 === '2' || d3 === '3') {
                const n3 = parseInt(d3, 10);
                thirdChip = `<span>+</span><span class="px-2 py-0.5 rounded bg-sky-500 text-slate-950">${n3}</span>`;
                totalText = `= <span class="text-[#f5b041] text-base">${d1 + d2 + n3}</span>`;
            } else if (d3 === 'bus') {
                thirdChip = `<span>+</span><span class="px-2 py-0.5 rounded bg-emerald-500 text-slate-950">🚌 Автобус</span>`;
                totalText = '';
            } else if (d3 === 'm1') {
                thirdChip = `<span>+</span><span class="px-2 py-0.5 rounded bg-amber-400 text-slate-950">⚡ M1</span>`;
            }

            let badge = '';
            if (isTriple) {
                badge = `<span class="ml-1 px-2 py-0.5 rounded bg-amber-400 text-slate-950 text-[10px] font-black uppercase">ТРИПЛ!</span>`;
            } else if (isDouble) {
                badge = `<span class="ml-1 px-2 py-0.5 rounded bg-emerald-500 text-slate-950 text-[10px] font-black uppercase">ДУБЛЬ!</span>`;
            }

            box.innerHTML = `
                <span class="px-2 py-0.5 rounded bg-white text-slate-900 shadow-xs">${d1}</span>
                <span class="text-slate-400">+</span>
                <span class="px-2 py-0.5 rounded bg-white text-slate-900 shadow-xs">${d2}</span>
                ${thirdChip}
                ${totalText}
                ${badge}
            `;
        }

        function isFastDieActive() {
            return (game.mode === 'fast' || game.mode === 'draft') && game.round > 7;
        }

        function rollDice() {
            if (game.phase !== 'ROLL') return;
            const player = getCurrentPlayer();

            sfx.diceRoll();
            document.getElementById('diceResultReadout').classList.add('hidden');
            const useFastDie = isFastDieActive();
            const d3Scene = document.getElementById('die3Scene');
            if (useFastDie) d3Scene.classList.remove('hidden');
            else d3Scene.classList.add('hidden');

            ['die1Cube', 'die2Cube', 'die3Cube'].forEach(id => {
                const el = document.getElementById(id);
                el.classList.remove('rolling');
                void el.offsetWidth;
                el.classList.add('rolling');
            });

            game.phase = 'MOVING';
            updateCenterControls();

            setTimeout(() => {
                const d1 = Math.floor(Math.random() * 6) + 1;
                const d2 = Math.floor(Math.random() * 6) + 1;
                const fastOutcomes = ['1', '2', '3', 'bus', 'bus', 'm1'];
                const d3Idx = Math.floor(Math.random() * 6);
                const d3 = useFastDie ? fastOutcomes[d3Idx] : null;

                game.dice = [d1, d2, d3];
                setCubeOrientation('die1Cube', d1);
                setCubeOrientation('die2Cube', d2);
                if (useFastDie) setCubeOrientation('die3Cube', d3Idx + 1);

                const isDouble = d1 === d2;
                const isTriple = d3 && ['1', '2', '3'].includes(d3) && d1 === d2 && d2 === parseInt(d3, 10);
                renderDiceResultReadout(d1, d2, d3, isDouble && !isTriple, isTriple);

                processDiceOutcome(player, d1, d2, d3);
            }, 780);
        }

        function processDiceOutcome(player, d1, d2, d3) {
            const isDouble = d1 === d2;
            const isTriple = d3 && ['1', '2', '3'].includes(d3) && d1 === d2 && d2 === parseInt(d3, 10);

            // Если бот или игрок выбросил 6:6 или трипл — с шансом срабатывает прикол «Лакерный хуесос»!
            if (((d1 === 6 && d2 === 6) || isTriple) && Math.random() < 0.65) {
                const observer = game.players.find(pl => !pl.bankrupt && pl.id !== player.id) || player;
                setTimeout(() => triggerTaunt('lucker', observer, player), 350);
            }

            let rollDesc = `${d1}:${d2}`;
            if (d3 === '1' || d3 === '2' || d3 === '3') rollDesc += `:${d3}`;
            if (d3 === 'bus') rollDesc += ` + 🚌 Автобус`;
            if (d3 === 'm1') rollDesc += ` + ⚡ Бонус M1`;

            // Проверка тюрьмы / ОБХСС
            if (player.inJail) {
                const jailName = game.mode === 'soviet' ? 'Кабинета ОБХСС' : 'тюрьмы';
                if (isDouble && !isTriple) {
                    player.inJail = false;
                    player.jailAttempts = 0;
                    game.doublesStreak = 0;
                    logEvent(`выбрасывает дубль (${d1}:${d2}) и выходит из ${jailName}!`, '#34d399', player);
                    moveSteps(player, d1 + d2, false, d3 === 'm1');
                } else {
                    player.jailAttempts++;
                    if (player.jailAttempts >= 3) {
                        logEvent(`3-я неудачная попытка. Выход под залог ${formatMoney(500)}.`, '#fbbf24', player);
                        adjustMoney(player, -500);
                        player.inJail = false;
                        player.jailAttempts = 0;
                        const afterBail = () => {
                            if (game.mode === 'retro') {
                                logEvent(`(Правило Ретро) Пропуск хода после выхода из тюрьмы.`, '#94a3b8', player);
                                game.phase = 'END_TURN';
                                updateAllHUD();
                                scheduleAI();
                            } else if (!player.bankrupt) {
                                moveSteps(player, d1 + d2, false, false);
                            }
                        };
                        if (game.phase === 'DEBT_RESOLUTION') {
                            game.debtResumeCallback = afterBail;
                        } else {
                            afterBail();
                        }
                    } else {
                        logEvent(`выбрасывает ${d1}:${d2} и остаётся в ${jailName} (${player.jailAttempts}/3).`, '#94a3b8', player);
                        game.phase = 'END_TURN';
                        updateAllHUD();
                        scheduleAI();
                    }
                }
                return;
            }

            // Проверка 3 дублей подряд
            if (isDouble && !isTriple) {
                game.doublesStreak++;
                if (game.doublesStreak >= 3) {
                    logEvent(`выбрасывает 3 дубля подряд и попадает под проверку!`, '#f87171', player);
                    imprisonPlayer(player);
                    return;
                }
            } else {
                game.doublesStreak = 0;
            }

            if (isTriple) {
                logEvent(`выбрасывает ТРИПЛ (${rollDesc})! Выберите любую клетку поля за 10 сек.`, '#f5b041', player);
                const allTargets = game.cells.map(c => ({ cellId: c.id, label: c.name }));
                startTargetSelection(player, allTargets, 0, false);
                return;
            }

            if (d3 === 'bus') {
                logEvent(`выбрасывает ${rollDesc}! Выберите ход на ${d1}, ${d2} или ${d1 + d2} клеток.`, '#38bdf8', player);
                const candidates = Array.from(new Set([d1, d2, d1 + d2])).map(steps => {
                    const tid = (player.pos + steps) % 40;
                    return { cellId: tid, label: `${game.cells[tid].name} (+${steps})` };
                });
                const defTarget = (player.pos + d1 + d2) % 40;
                startTargetSelection(player, candidates, defTarget, isDouble);
                return;
            }

            const extraSteps = (d3 === '1' || d3 === '2' || d3 === '3') ? parseInt(d3, 10) : 0;
            const totalSteps = d1 + d2 + extraSteps;
            logEvent(`выбрасывает ${rollDesc}${isDouble ? ' и получает ещё один ход!' : ''}`, '#e2e8f0', player);
            moveSteps(player, totalSteps, isDouble, d3 === 'm1');
        }

        function startTargetSelection(player, targets, defaultCellId, extraTurnOnDouble) {
            game.phase = 'SELECT_TARGET';
            game.selectableTargets = targets;
            game.targetDefaultCell = defaultCellId;
            game.pendingExtraTurn = extraTurnOnDouble;
            game.selectTimer = 10;

            renderBoard();
            updateCenterControls();

            clearInterval(game.selectInterval);
            game.selectInterval = setInterval(() => {
                game.selectTimer--;
                const el = document.getElementById('selectTimerCountdown');
                if (el) el.textContent = game.selectTimer;
                if (game.selectTimer <= 0) {
                    confirmTargetSelection(game.targetDefaultCell);
                }
            }, 1000);

            if (player.isAI) {
                setTimeout(() => {
                    const best = targets.find(t => {
                        const c = game.cells[t.cellId];
                        return c.type === 'firm' && game.props[c.id].owner === null && player.money >= c.price;
                    }) || targets.find(t => t.cellId === 0) || targets[targets.length - 1];
                    confirmTargetSelection(best.cellId);
                }, 900);
            }
        }

        function confirmTargetSelection(targetCellId) {
            if (game.phase !== 'SELECT_TARGET') return;
            clearInterval(game.selectInterval);
            const player = getCurrentPlayer();
            const steps = (targetCellId - player.pos + 40) % 40;
            game.selectableTargets = [];
            renderBoard();

            if (steps === 0) {
                handleLanding(player, game.pendingExtraTurn, false);
            } else {
                moveSteps(player, steps, game.pendingExtraTurn, false);
            }
        }

        /**
         * ============================================================================
         * 13. ПЕРЕМЕЩЕНИЕ ПО КЛЕТКАМ, СОБЫТИЯ И СОВЕТСКИЕ СЮЖЕТНЫЕ АНИМАЦИИ
         * ============================================================================
         */
        function triggerSovietPoster(kind, playerName = '', extraText = '') {
            const overlay = document.getElementById('tauntOverlay');
            overlay.classList.remove('hidden');

            if (kind === 'obkhss') {
                sfx.obkhssSiren();
                overlay.innerHTML = `
                    <div class="taunt-banner obkhss-siren bg-[#1a1012]/95 border-4 border-red-500 rounded-2xl p-4 sm:p-6 text-center max-w-md shadow-2xl">
                        <div class="inline-block px-3 py-0.5 rounded bg-red-600 text-white font-black text-[10px] tracking-widest uppercase mb-2">
                            🚨 СОВЕРШЕННО СЕКРЕТНО • ОБХСС СССР 🚨
                        </div>
                        <div class="text-3xl sm:text-4xl mb-2">🕵️‍♂️🔦</div>
                        <div class="font-extrabold text-sm sm:text-lg text-amber-200 leading-snug">
                            «Товарищу майору будет интересно знать, откуда у гражданина <span class="text-white underline">${playerName}</span> столько денег!»
                        </div>
                    </div>`;
            } else if (kind === 'party_rent') {
                sfx.sovietAnthemFanfare();
                spawnConfetti();
                overlay.innerHTML = `
                    <div class="taunt-banner bg-gradient-to-b from-red-800 to-red-950 border-4 border-amber-400 rounded-2xl p-4 sm:p-6 text-center max-w-md shadow-2xl">
                        <div class="text-3xl sm:text-4xl mb-1">🎖️☭🎖️</div>
                        <div class="font-black text-base sm:text-xl text-amber-300 leading-snug">
                            «Партия вас не забудет, товарищ ${playerName}, вы верно служили Родине!»
                        </div>
                        <div class="text-xs text-amber-100/90 mt-2 font-semibold">${extraText}</div>
                    </div>`;
            } else if (kind === 'five_year_plan') {
                sfx.sovietAnthemFanfare();
                overlay.innerHTML = `
                    <div class="taunt-banner bg-red-800/95 border-4 border-amber-300 rounded-2xl p-4 sm:p-5 text-center max-w-md shadow-2xl">
                        <div class="text-3xl mb-1">🏭★🚩</div>
                        <div class="font-black text-base sm:text-lg text-amber-300 uppercase">
                            «Пятилетку — в три года! Ударный труд на благо Республики!»
                        </div>
                    </div>`;
            } else if (kind === 'nationalized') {
                sfx.jail();
                overlay.innerHTML = `
                    <div class="taunt-banner bg-slate-950/95 border-4 border-red-600 rounded-2xl p-4 sm:p-5 text-center max-w-md shadow-2xl">
                        <div class="text-3xl mb-1">📜☭</div>
                        <div class="font-black text-base sm:text-lg text-red-400">
                            «Активы гражданина ${playerName} национализированы в фонд пятилетки!»
                        </div>
                    </div>`;
            }

            setTimeout(() => overlay.classList.add('hidden'), 4200);
        }

        function moveSteps(player, steps, extraTurn, triggerM1Bonus) {
            game.phase = 'MOVING';
            updateCenterControls();

            let left = steps;
            const timer = setInterval(() => {
                player.pos = (player.pos + 1) % 40;
                sfx.step();

                if (player.pos === 0) {
                    const lapVal = getCurrentLapEffect();
                    if (lapVal > 0) {
                        adjustMoney(player, lapVal);
                        const msg = game.mode === 'soviet'
                            ? `получает зарплату по ведомости +${formatMoney(lapVal)}!`
                            : `проходит поле «Старт» и получает +${formatMoney(lapVal)}`;
                        logEvent(msg, '#38bdf8', player);
                    } else if (lapVal < 0) {
                        adjustMoney(player, lapVal);
                        logEvent(`проходит круг и платит Круговой налог ${formatMoney(Math.abs(lapVal))}!`, '#f87171', player);
                    } else {
                        logEvent(`проходит «Старт» (выплаты завершены по времени матча).`, '#94a3b8', player);
                    }
                }

                renderBoard();
                updatePlayersStack();
                left--;

                if (left <= 0) {
                    clearInterval(timer);
                    if (game.phase === 'DEBT_RESOLUTION') {
                        game.debtResumeCallback = () => handleLanding(player, extraTurn, triggerM1Bonus);
                    } else {
                        handleLanding(player, extraTurn, triggerM1Bonus);
                    }
                }
            }, 170);
        }

        function handleLanding(player, extraTurn, triggerM1Bonus) {
            if (player.bankrupt) { finishTurn(); return; }
            const cell = game.cells[player.pos];
            const nextPhase = extraTurn ? 'ROLL' : 'END_TURN';

            if (cell.type === 'start' && game.mode !== 'retro') {
                const lapVal = getCurrentLapEffect();
                if (lapVal > 0) {
                    adjustMoney(player, 1000);
                    logEvent(`останавливается точно на старте и получает премию +${formatMoney(1000)}!`, '#34d399', player);
                }
            }

            if (cell.type === 'police') {
                const msg = game.mode === 'soviet'
                    ? `попадает под проверку по сигналу бдительных соседей и вызывается в ОБХСС!`
                    : `попадает на поле «Полиция» и отправляется в тюрьму!`;
                logEvent(msg, '#f87171', player);
                imprisonPlayer(player);
                return;
            }

            if (cell.type === 'jackpot') {
                const win = Math.random() < 0.45;
                const title = game.mode === 'soviet' ? 'Спортлото-82' : 'ДЖЕКПОТ';
                if (win) {
                    const prize = game.jackpotPool;
                    game.jackpotPool = 2000;
                    adjustMoney(player, prize);
                    spawnConfetti();
                    if (!player.isAI) unlockAchievement('jackpot_king');
                    logEvent(`угадывает 6 из 49 в «${title}» и выигрывает +${formatMoney(prize)}!`, '#f5b041', player);
                } else {
                    adjustMoney(player, -500);
                    game.jackpotPool += 500;
                    logEvent(`покупает билет «${title}» за ${formatMoney(500)} (призовой фонд: ${formatMoney(game.jackpotPool)}).`, '#94a3b8', player);
                }
                finalizeStepOrM1(player, nextPhase, triggerM1Bonus);
                return;
            }

            if (cell.type === 'tax') {
                logEvent(`попадает на «${cell.name}» и вносит ${formatMoney(cell.amount)}.`, '#f87171', player);
                game.stats.taxesPaid += cell.amount;
                adjustMoney(player, -cell.amount);
                finalizeStepOrM1(player, nextPhase, triggerM1Bonus);
                return;
            }

            if (cell.type === 'bonus') {
                logEvent(`получает «${cell.name}» +${formatMoney(cell.amount)}!`, '#34d399', player);
                adjustMoney(player, cell.amount);
                finalizeStepOrM1(player, nextPhase, triggerM1Bonus);
                return;
            }

            if (cell.type === 'portal') {
                handlePortalCell(player, nextPhase);
                return;
            }

            if (cell.type === 'chance') {
                handleChanceCell(player, nextPhase, triggerM1Bonus);
                return;
            }

            if (cell.type === 'firm') {
                const prop = game.props[cell.id];
                if (prop.owner === null) {
                    game.phase = 'BUY_OR_AUCTION';
                    game.pendingCellId = cell.id;
                    game.nextPhaseAfterBuy = nextPhase;
                    game.pendingM1Bonus = triggerM1Bonus;
                    updateAllHUD();

                    if (player.isAI) {
                        setTimeout(() => aiDecideBuyOrAuction(player, cell), 750);
                    }
                    return;
                } else if (prop.owner === player.id) {
                    logEvent(`посещает своё предприятие «${cell.name}».`, '#94a3b8', player);
                } else {
                    const owner = game.players[prop.owner];
                    if (prop.mortgageTurns > 0) {
                        logEvent(`попадает на «${cell.name}» и ничего не платит, так как объект на консервации.`, '#94a3b8', player);
                    } else {
                        const grossRent = calculateRent(cell);
                        const taxPct = getCurrentRentTaxPercent();
                        const ownerReceives = Math.floor(grossRent * (1 - taxPct / 100));

                        logEvent(`попадает на «${cell.name}» и платит ${formatMoney(grossRent)} владельцу ${owner.name}${taxPct > 0 ? ` (налог ${taxPct}%, получено ${formatMoney(ownerReceives)})` : ''}.`, '#f87171', player);
                        const availableBefore = Math.max(0, player.money);
                        adjustMoney(player, -grossRent);
                        if (game.phase === 'DEBT_RESOLUTION') {
                            game.pendingRentCredit = {
                                ownerId: owner.id,
                                grossRent,
                                ownerReceives,
                                availableBefore
                            };
                        } else {
                            const actualPaid = player.bankrupt ? availableBefore : grossRent;
                            const actualOwnerGets = player.bankrupt ? Math.floor(availableBefore * (1 - taxPct / 100)) : ownerReceives;
                            game.stats.totalRentTurnover += actualPaid;
                            game.stats.rentPaidByPlayer[player.id] = (game.stats.rentPaidByPlayer[player.id] || 0) + actualPaid;
                            game.stats.rentCollectedByPlayer[owner.id] = (game.stats.rentCollectedByPlayer[owner.id] || 0) + actualOwnerGets;
                            if (actualOwnerGets > 0) adjustMoney(owner, actualOwnerGets);
                        }

                        // Советский сюжетный прикол при крупной аренде (>= 1,500 руб.)!
                        if (game.mode === 'soviet' && grossRent >= 1500) {
                            triggerSovietPoster('party_rent', player.name, `Вклад в фонд «${cell.name}»: ${formatMoney(grossRent)}`);
                        } else if (grossRent >= 2000 && owner.isAI && Math.random() < 0.5) {
                            // Бот радуется получению жирной ренты!
                            setTimeout(() => triggerTaunt('donate', owner, player), 300);
                        }
                    }
                }
            }

            finalizeStepOrM1(player, nextPhase, triggerM1Bonus);
        }

        function finalizeStepOrM1(player, nextPhase, triggerM1Bonus) {
            if (player.bankrupt) { finishTurn(); return; }
            if (game.phase === 'DEBT_RESOLUTION') {
                game.debtResumeCallback = () => finalizeStepOrM1(player, nextPhase, triggerM1Bonus);
                return;
            }

            if (triggerM1Bonus) {
                let targetId = null;
                for (let step = 1; step < 40; step++) {
                    const cid = (player.pos + step) % 40;
                    const c = game.cells[cid];
                    if (c.type === 'firm' && game.props[cid].owner === null) { targetId = cid; break; }
                }
                if (targetId === null) {
                    for (let step = 1; step < 40; step++) {
                        const cid = (player.pos + step) % 40;
                        const c = game.cells[cid];
                        if (c.type === 'firm' && game.props[cid].owner !== player.id && game.props[cid].mortgageTurns === 0) { targetId = cid; break; }
                    }
                }
                if (targetId !== null) {
                    logEvent(`⚡ Бонус M1 переносит игрока на «${game.cells[targetId].name}»!`, '#f5b041', player);
                    player.pos = targetId;
                    spawnTeleportBurst();
                    renderBoard();
                    handleLanding(player, nextPhase === 'ROLL', false);
                    return;
                }
            }

            game.phase = nextPhase;
            updateAllHUD();
            scheduleAI();
        }

        function handleChanceCell(player, nextPhase, triggerM1Bonus) {
            sfx.chance();
            if (game.mode === 'draft' && Math.random() < 0.25) {
                logEvent(`☄️ ШАНС — УНИЧТОЖЕНИЕ ПОЛЕЙ! Фирмы на расстоянии ±3 клеток теряют филиал или закладываются!`, '#f43f5e', player);
                for (let offset = -3; offset <= 3; offset++) {
                    if (offset === 0) continue;
                    const cid = (player.pos + offset + 40) % 40;
                    const c = game.cells[cid];
                    if (c.type === 'firm' && game.props[cid].owner !== null) {
                        const p = game.props[cid];
                        if (p.stars > 0) p.stars--;
                        else if (p.mortgageTurns === 0) p.mortgageTurns = GAME_MODES[game.mode].mortgageTurns;
                    }
                }
                renderBoard();
                finalizeStepOrM1(player, nextPhase, triggerM1Bonus);
                return;
            }

            const pool = game.mode === 'soviet' ? SOVIET_CHANCE_EVENTS : CHANCE_EVENTS;
            const ev = pool[Math.floor(Math.random() * pool.length)];
            const cellTitle = game.mode === 'soviet' ? 'Госплан / Профком' : 'Шанс';
            logEvent(`попадает на «${cellTitle}»: ${ev.text}`, '#a3e635', player);

            if (ev.type === 'money') {
                adjustMoney(player, ev.val);
                finalizeStepOrM1(player, nextPhase, triggerM1Bonus);
            } else if (ev.type === 'jail') {
                imprisonPlayer(player);
            } else if (ev.type === 'move') {
                const steps = (ev.target - player.pos + 40) % 40;
                moveSteps(player, steps, nextPhase === 'ROLL', triggerM1Bonus);
            } else if (ev.type === 'rel') {
                player.pos = (player.pos + ev.steps + 40) % 40;
                renderBoard();
                handleLanding(player, nextPhase === 'ROLL', triggerM1Bonus);
            } else if (ev.type === 'repair') {
                let cost = 0;
                Object.entries(game.props).forEach(([cid, p]) => {
                    if (p.owner === player.id) cost += (p.stars === 5) ? ev.bigStar : p.stars * ev.star;
                });
                logEvent(`тратит ${formatMoney(cost)} на содержание объектов.`, '#f87171', player);
                adjustMoney(player, -cost);
                finalizeStepOrM1(player, nextPhase, triggerM1Bonus);
            } else if (ev.type === 'collectAll') {
                let collectedTotal = 0;
                game.players.forEach(other => {
                    if (!other.bankrupt && other.id !== player.id) {
                        const avail = Math.max(0, other.money);
                        adjustMoney(other, -ev.val);
                        collectedTotal += other.bankrupt ? avail : ev.val;
                    }
                });
                if (collectedTotal > 0) adjustMoney(player, collectedTotal);
                finalizeStepOrM1(player, nextPhase, triggerM1Bonus);
            }
        }

        function handlePortalCell(player, nextPhase) {
            game.phase = 'PORTAL';
            game.pendingNextPhasePortal = nextPhase;
            const pool = game.cells.filter(c => c.type !== 'portal').map(c => c.id);
            game.portalOptions = pool.sort(() => Math.random() - 0.5).slice(0, 3);

            const pName = game.mode === 'soviet' ? 'Агитпоезд' : 'Портал';
            logEvent(`садится на «${pName}»! Выберите станцию назначения.`, '#818cf8', player);
            updateAllHUD();

            if (player.isAI) {
                setTimeout(() => executePortalJump(game.portalOptions[0]), 850);
            }
        }

        function buyExtraPortalOption() {
            const player = getCurrentPlayer();
            if (game.phase !== 'PORTAL' || player.money < 500 || game.portalOptions.length >= 6) return;
            adjustMoney(player, -500);
            const available = game.cells.filter(c => c.type !== 'portal' && !game.portalOptions.includes(c.id));
            if (available.length > 0) {
                game.portalOptions.push(available[Math.floor(Math.random() * available.length)].id);
            }
            updateAllHUD();
        }

        function executePortalJump(targetCellId) {
            const player = getCurrentPlayer();
            const targetCell = game.cells[targetCellId];
            sfx.chance();
            spawnTeleportBurst();
            player.pos = targetCellId;
            logEvent(`переносится на «${targetCell.name}»!`, '#818cf8', player);
            renderBoard();
            handleLanding(player, game.pendingNextPhasePortal === 'ROLL', false);
        }

        /**
         * ============================================================================
         * 14. ПОКУПКА, АУКЦИОН, ТЮРЬМА/ОБХСС И ЗАВЕРШЕНИЕ МАТЧА (РАНГ + КЕЙС)
         * ============================================================================
         */
        function handleBuyProperty() {
            if (game.phase !== 'BUY_OR_AUCTION') return;
            const player = getCurrentPlayer();
            const cell = game.cells[game.pendingCellId];
            if (player.money < cell.price) return;

            adjustMoney(player, -cell.price);
            game.props[cell.id].owner = player.id;
            game.stats.firmsBought++;
            logEvent(`приобретает «${cell.name}» за ${formatMoney(cell.price)}.`, '#34d399', player);

            if (!player.isAI && hasFullIndustry(player.id, cell.industry)) unlockAchievement('first_monopoly');
            if (game.mode === 'soviet' && hasFullIndustry(player.id, cell.industry)) {
                triggerSovietPoster('five_year_plan', player.name);
            }

            game.pendingCellId = null;
            renderBoard();
            finalizeStepOrM1(player, game.nextPhaseAfterBuy, game.pendingM1Bonus);
        }

        function handleDeclinePurchase() {
            if (game.phase !== 'BUY_OR_AUCTION') return;
            const player = getCurrentPlayer();
            const cell = game.cells[game.pendingCellId];

            if (game.mode === 'retro') {
                logEvent(`отказывается от покупки «${cell.name}» (в Ретро аукционы отключены).`, '#94a3b8', player);
                game.pendingCellId = null;
                finalizeStepOrM1(player, game.nextPhaseAfterBuy, game.pendingM1Bonus);
                return;
            }

            logEvent(`выставляет «${cell.name}» на аукцион!`, '#f5b041', player);
            startAuctionModal(cell, Math.floor(cell.price * 0.5), false);
        }

        function startAuctionModal(cell, startBid, isMortgagedAuction) {
            let currentBid = startBid;
            let highestBidder = null;
            let auctionFinished = false;
            let botBidTimeout = null;
            const bidders = game.players.filter(p => !p.bankrupt);
            const skinObj = cell.skinId ? SKIN_CATALOG.find(s => s.id === cell.skinId) : null;
            const logoMarkup = skinObj ? skinObj.logoHtml : getBrandSvg(cell.brand);

            const getBotMaxBid = (bot) => {
                const pers = BOT_PERSONALITIES[bot.personality || 'banker'];
                const groupCells = game.cells.filter(c => c.industry === cell.industry);
                const ownedInGroup = groupCells.filter(c => game.props[c.id].owner === bot.id).length;
                const completesMono = (ownedInGroup + 1) === groupCells.length;
                const mult = completesMono ? Math.max(1.35, pers.aucMult + 0.15) : pers.aucMult;
                return Math.min(bot.money - 200, Math.floor(cell.price * mult));
            };

            const renderAuction = () => {
                if (auctionFinished) return;
                const activeCur = getCurrentPlayer();
                const human = (!activeCur.isAI && !activeCur.bankrupt ? activeCur : bidders.find(p => !p.isAI && p.money >= currentBid + 100 && highestBidder?.id !== p.id)) || bidders.find(p => !p.isAI);
                const canHumanBid = human && human.money >= currentBid + 100 && highestBidder?.id !== human.id;

                openModal(`
                    <div class="p-4 bg-[#f5b041] text-slate-950 font-extrabold text-lg flex items-center justify-between">
                        <span>🔨 Аукцион: ${cell.name}</span>
                        <span class="text-xs bg-black/15 px-2 py-1 rounded">Номинал: ${formatMoney(cell.price)}</span>
                    </div>
                    <div class="p-5 space-y-4">
                        <div class="flex items-center justify-center p-4 bg-white rounded-lg">
                            ${logoMarkup}
                        </div>
                        <div class="bg-[#26292e] p-3.5 rounded-lg flex items-center justify-between">
                            <div>
                                <div class="text-xs text-slate-400">Текущая ставка</div>
                                <div class="text-2xl font-black text-[#f5b041]">${formatMoney(currentBid)}</div>
                            </div>
                            <div class="text-right">
                                <div class="text-xs text-slate-400">Лидер торгов</div>
                                <div class="text-sm font-bold" style="color:${highestBidder ? highestBidder.theme.solid : '#ffffff'}">${highestBidder ? highestBidder.name : 'Нет ставок'}</div>
                            </div>
                        </div>
                        <div class="flex gap-2">
                            ${human ? `
                                <button id="aucBidBtn" ${!canHumanBid ? 'disabled' : ''} class="flex-1 py-3 rounded-lg font-extrabold text-sm ${canHumanBid ? 'bg-emerald-600 hover:bg-emerald-500 text-white' : 'bg-slate-700 text-slate-500 cursor-not-allowed'}">
                                    Поставить ${formatMoney(currentBid + 100)}
                                </button>
                            ` : ''}
                            <button id="aucFinishBtn" class="flex-1 py-3 rounded-lg bg-slate-600 hover:bg-slate-500 font-bold text-sm text-white">
                                ${highestBidder ? 'Завершить торги' : 'Закрыть без ставок'}
                            </button>
                        </div>
                    </div>
                `);

                const bidBtn = document.getElementById('aucBidBtn');
                if (bidBtn) {
                    bidBtn.onclick = () => {
                        if (auctionFinished || !canHumanBid) return;
                        currentBid += 100;
                        highestBidder = human;
                        sfx.bid();
                        renderAuction();
                        scheduleBotBids();
                    };
                }
                document.getElementById('aucFinishBtn').onclick = finishAuction;
            };

            const scheduleBotBids = () => {
                clearTimeout(botBidTimeout);
                botBidTimeout = setTimeout(() => {
                    if (auctionFinished) return;
                    let raised = false;
                    for (const bot of bidders) {
                        if (!bot.isAI || bot.id === highestBidder?.id) continue;
                        if (currentBid + 100 <= getBotMaxBid(bot)) {
                            currentBid += 100;
                            highestBidder = bot;
                            sfx.bid();
                            raised = true;
                            break;
                        }
                    }
                    renderAuction();
                    if (raised) {
                        scheduleBotBids();
                    } else if (!bidders.some(b => !b.isAI)) {
                        setTimeout(finishAuction, 450);
                    }
                }, 420);
            };

            const finishAuction = () => {
                if (auctionFinished) return;
                auctionFinished = true;
                clearTimeout(botBidTimeout);
                closeModal();
                if (highestBidder) {
                    adjustMoney(highestBidder, -currentBid);
                    game.props[cell.id].owner = highestBidder.id;
                    if (isMortgagedAuction) game.props[cell.id].mortgageTurns = 0;
                    else game.stats.firmsBought++;
                    if (!highestBidder.isAI) {
                        unlockAchievement('auction_shark');
                        if (hasFullIndustry(highestBidder.id, cell.industry)) unlockAchievement('first_monopoly');
                    }
                    logEvent(`побеждает в аукционе за «${cell.name}» со ставкой ${formatMoney(currentBid)}!`, '#34d399', highestBidder);
                } else if (isMortgagedAuction) {
                    game.props[cell.id].owner = null;
                    game.props[cell.id].mortgageTurns = 0;
                    logEvent(`никто не выкупил заложенную «${cell.name}» — поле освобождено.`, '#94a3b8');
                }
                renderBoard();
                if (game.phase === 'BUY_OR_AUCTION') {
                    const p = getCurrentPlayer();
                    game.pendingCellId = null;
                    finalizeStepOrM1(p, game.nextPhaseAfterBuy, game.pendingM1Bonus);
                } else {
                    updateAllHUD();
                }
            };

            renderAuction();
            scheduleBotBids();
        }

        function imprisonPlayer(player) {
            if (game.mode === 'soviet') {
                triggerSovietPoster('obkhss', player.name);
            } else {
                sfx.jail();
            }
            player.pos = 10;
            player.inJail = true;
            player.wentToJailCount = (player.wentToJailCount || 0) + 1;
            player.jailAttempts = 0;
            game.doublesStreak = 0;
            game.phase = 'END_TURN';
            renderBoard();
            updateAllHUD();
            scheduleAI();
        }

        function payJailBail() {
            const p = getCurrentPlayer();
            if (!p.inJail || p.money < 500) return;
            adjustMoney(p, -500);
            p.inJail = false;
            p.jailAttempts = 0;
            const msg = game.mode === 'soviet'
                ? `вносит возмещение в бюджет (${formatMoney(500)}) и покидает кабинет ОБХСС.`
                : `выходит из тюрьмы под залог ${formatMoney(500)}.`;
            logEvent(msg, '#34d399', p);
            updateAllHUD();
        }

        function showFloatingCashDelta(playerId, delta) {
            if (!delta) return;
            const card = document.querySelector(`[data-player-card-id="${playerId}"]`);
            if (!card) return;
            const badge = document.createElement('div');
            badge.className = `cash-delta-float ${delta > 0 ? 'bg-emerald-500 text-slate-950' : 'bg-rose-600 text-white'}`;
            badge.textContent = `${delta > 0 ? '+' : '-'}${formatMoney(Math.abs(delta))}`;
            card.appendChild(badge);
            setTimeout(() => badge.remove(), 1480);
        }

        function canRaiseAnyCash(player) {
            const owned = game.cells.filter(c => game.props[c.id]?.owner === player.id);
            return owned.some(c => {
                const p = game.props[c.id];
                return p.stars > 0 || p.mortgageTurns === 0;
            });
        }

        function adjustMoney(player, delta) {
            if (delta > 0) sfx.cashIn();
            if (delta < 0) sfx.cashOut();
            player.money += delta;
            if (typeof player.minMoneySeen !== 'number' || player.money < player.minMoneySeen) {
                player.minMoneySeen = player.money;
            }
            if (!player.isAI && player.money > 0 && calculatePlayerTotalWealth(player) >= 50000) {
                unlockAchievement('tycoon_50k');
            }
            updatePlayersStack();
            showFloatingCashDelta(player.id, delta);

            if (player.money < 0 && !player.bankrupt) {
                if (player.isAI) {
                    autoLiquidate(player);
                    if (player.money < 0 && !player.bankrupt) bankruptPlayer(player);
                    updatePlayersStack();
                } else {
                    // Для живого игрока НЕ продаём звёзды автоматически — даём выбрать самому!
                    if (!canRaiseAnyCash(player)) {
                        bankruptPlayer(player);
                    } else {
                        enterDebtResolution(player);
                    }
                }
            }
        }

        function enterDebtResolution(player) {
            if (game.phase !== 'DEBT_RESOLUTION') {
                game.debtPlayerId = player.id;
                game.phase = 'DEBT_RESOLUTION';
                updateCenterControls();
                openDebtResolutionModal(player);
            } else if (game.debtPlayerId !== player.id) {
                // Если второй живой игрок (Hotseat) ушёл в минус одновременно — ставим в очередь
                if (!game.debtQueue.some(item => item.playerId === player.id)) {
                    game.debtQueue.push({
                        playerId: player.id,
                        resumeCallback: null,
                        pendingRentCredit: null
                    });
                }
            } else {
                openDebtResolutionModal(player);
            }
        }

        function openDebtResolutionModal(player) {
            const deficit = Math.max(0, -player.money);
            const refundRate = game.mode === 'draft' ? 0.75 : 0.5;
            const owned = game.cells.filter(c => game.props[c.id]?.owner === player.id);

            const rowsHtml = owned.map(c => {
                const prop = game.props[c.id];
                const ind = INDUSTRIES[c.industry];
                const bCost = getBranchCost(c);
                const starGain = Math.floor(bCost * refundRate);
                const mortGain = Math.floor(c.price / 2);

                let canSellStar = prop.stars > 0;
                if (canSellStar && (game.mode === 'classic' || game.mode === 'retro' || game.mode === 'soviet' || (game.mode === 'draft' && game.draftSoldAnyBranch))) {
                    const groupCells = game.cells.filter(x => x.industry === c.industry);
                    const maxStars = Math.max(...groupCells.map(x => game.props[x.id].stars));
                    if (prop.stars < maxStars) canSellStar = false;
                }
                const canMortgage = prop.stars === 0 && prop.mortgageTurns === 0;

                const starsBadge = prop.stars === 5
                    ? `<span class="text-amber-400 font-black">★ Большая звезда</span>`
                    : prop.stars > 0
                        ? `<span class="text-amber-300 font-bold">${'★'.repeat(prop.stars)} (${prop.stars})</span>`
                        : prop.mortgageTurns > 0
                            ? `<span class="text-rose-400 font-bold">🔒 Заложено</span>`
                            : `<span class="text-slate-400">Без филиалов</span>`;

                return `
                    <div class="flex items-center justify-between gap-2 p-2.5 rounded-lg bg-[#26292e] border border-white/10">
                        <div class="min-w-0">
                            <div class="flex items-center gap-1.5">
                                <span class="w-2.5 h-2.5 rounded-xs shrink-0" style="background:${ind.color}"></span>
                                <span class="font-extrabold text-xs text-white truncate">${c.name}</span>
                            </div>
                            <div class="text-[11px] mt-0.5">${starsBadge}</div>
                        </div>
                        <div class="flex items-center gap-1.5 shrink-0">
                            ${prop.stars > 0 ? `
                                <button onclick="debtSellStar(${c.id})" ${!canSellStar ? 'disabled' : ''} class="px-2.5 py-1.5 rounded text-[11px] font-bold ${canSellStar ? 'bg-amber-600 hover:bg-amber-500 text-white' : 'bg-slate-700 text-slate-500 cursor-not-allowed'}" title="${!canSellStar ? 'Сначала продайте звезду с более застроенного поля отрасли' : 'Продать филиал'}">
                                    Продать ★ (+${formatMoney(starGain)})
                                </button>
                            ` : ''}
                            ${prop.mortgageTurns === 0 ? `
                                <button onclick="debtMortgageFirm(${c.id})" ${!canMortgage ? 'disabled' : ''} class="px-2.5 py-1.5 rounded text-[11px] font-bold ${canMortgage ? 'bg-sky-600 hover:bg-sky-500 text-white' : 'bg-slate-700 text-slate-500 cursor-not-allowed'}" title="${!canMortgage ? 'Сначала продайте все филиалы' : 'Заложить объект'}">
                                    Заложить (+${formatMoney(mortGain)})
                                </button>
                            ` : ''}
                        </div>
                    </div>
                `;
            }).join('');

            const isResolved = player.money >= 0;
            const stillHasAssets = canRaiseAnyCash(player);

            openModal(`
                <div class="p-4 ${isResolved ? 'bg-emerald-600' : 'bg-rose-600'} text-white font-extrabold text-base flex items-center justify-between">
                    <span>${isResolved ? '✅ Задолженность погашена!' : '⚠️ Недостаточно средств — Погашение долга'}</span>
                    <span class="text-xs bg-black/25 px-2.5 py-1 rounded font-mono">Баланс: ${formatMoney(player.money)}</span>
                </div>
                <div class="p-4 space-y-3 text-xs">
                    ${isResolved ? `
                        <div class="p-3 rounded-lg bg-emerald-950/70 border border-emerald-500/40 text-emerald-200 font-semibold">
                            Отлично! Вы успешно закрыли долг. Нажмите кнопку ниже, чтобы продолжить партию.
                        </div>
                        <button onclick="completeDebtResolution()" class="w-full py-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-black text-sm uppercase shadow-lg">
                            Продолжить игру ▶
                        </button>
                    ` : `
                        <div class="p-3 rounded-lg bg-rose-950/70 border border-rose-500/40 flex items-center justify-between">
                            <span class="text-rose-200">Необходимо погасить дефицит, продавая филиалы или закладывая объекты:</span>
                            <strong class="text-sm text-white shrink-0 ml-2">${formatMoney(deficit)}</strong>
                        </div>
                        <div class="max-h-60 overflow-y-auto space-y-1.5 pr-1">
                            ${rowsHtml || '<div class="text-slate-400 text-center py-4">У вас не осталось активов для продажи или залога.</div>'}
                        </div>
                        <div class="pt-2 border-t border-white/10 flex gap-2">
                            <button onclick="surrenderFromDebt()" class="w-full py-2.5 rounded-lg bg-slate-700 hover:bg-rose-700 text-slate-200 hover:text-white font-bold text-xs">
                                ${stillHasAssets ? '🏳️ Сдаться и объявить банкротство' : '🏳️ Зафиксировать банкротство'}
                            </button>
                        </div>
                    `}
                </div>
            `);
        }

        function debtSellStar(cellId) {
            const player = game.players[game.debtPlayerId];
            const cell = game.cells[cellId];
            const prop = game.props[cellId];
            if (!player || !prop || prop.owner !== player.id || prop.stars <= 0) return;

            if (game.mode === 'classic' || game.mode === 'retro' || game.mode === 'soviet' || (game.mode === 'draft' && game.draftSoldAnyBranch)) {
                const groupCells = game.cells.filter(c => c.industry === cell.industry);
                const maxStars = Math.max(...groupCells.map(c => game.props[c.id].stars));
                if (prop.stars < maxStars) return;
            }

            prop.stars--;
            if (game.mode === 'draft') game.draftSoldAnyBranch = true;
            const refundRate = game.mode === 'draft' ? 0.75 : 0.5;
            const gain = Math.floor(getBranchCost(cell) * refundRate);
            player.money += gain;
            sfx.cashIn();
            logEvent(`продаёт филиал «${cell.name}» для погашения долга (+${formatMoney(gain)}).`, '#fbbf24', player);
            renderBoard();
            updatePlayersStack();
            showFloatingCashDelta(player.id, gain);
            openDebtResolutionModal(player);
        }

        function debtMortgageFirm(cellId) {
            const player = game.players[game.debtPlayerId];
            const cell = game.cells[cellId];
            const prop = game.props[cellId];
            if (!player || !prop || prop.owner !== player.id || prop.stars > 0 || prop.mortgageTurns > 0) return;

            prop.mortgageTurns = GAME_MODES[game.mode].mortgageTurns;
            const gain = Math.floor(cell.price / 2);
            player.money += gain;
            sfx.cashIn();
            logEvent(`закладывает «${cell.name}» для погашения долга (+${formatMoney(gain)}).`, '#fbbf24', player);
            renderBoard();
            updatePlayersStack();
            showFloatingCashDelta(player.id, gain);
            openDebtResolutionModal(player);
        }

        function completeDebtResolution() {
            const player = game.players[game.debtPlayerId];
            if (!player || player.money < 0) return;

            if (game.pendingRentCredit) {
                const { ownerId, grossRent, ownerReceives } = game.pendingRentCredit;
                game.pendingRentCredit = null;
                const owner = game.players[ownerId];
                game.stats.totalRentTurnover += grossRent;
                game.stats.rentPaidByPlayer[player.id] = (game.stats.rentPaidByPlayer[player.id] || 0) + grossRent;
                if (owner && !owner.bankrupt) {
                    game.stats.rentCollectedByPlayer[owner.id] = (game.stats.rentCollectedByPlayer[owner.id] || 0) + ownerReceives;
                    if (ownerReceives > 0) adjustMoney(owner, ownerReceives);
                }
            }

            const cb = game.debtResumeCallback;
            game.debtPlayerId = null;
            game.debtResumeCallback = null;

            if (game.debtQueue.length > 0) {
                const nextDebt = game.debtQueue.shift();
                const nextPlayer = game.players[nextDebt.playerId];
                if (nextPlayer && !nextPlayer.bankrupt && nextPlayer.money < 0) {
                    game.debtPlayerId = nextPlayer.id;
                    game.debtResumeCallback = cb;
                    updateAllHUD();
                    openDebtResolutionModal(nextPlayer);
                    return;
                }
            }

            game.phase = 'END_TURN';
            closeModal();
            renderBoard();
            updateAllHUD();
            if (cb) cb();
        }

        function surrenderFromDebt() {
            const player = game.players[game.debtPlayerId];
            if (!player) return;

            if (game.pendingRentCredit) {
                const { ownerId, availableBefore } = game.pendingRentCredit;
                game.pendingRentCredit = null;
                const owner = game.players[ownerId];
                const taxPct = getCurrentRentTaxPercent();
                const partial = Math.floor(availableBefore * (1 - taxPct / 100));
                game.stats.totalRentTurnover += availableBefore;
                game.stats.rentPaidByPlayer[player.id] = (game.stats.rentPaidByPlayer[player.id] || 0) + availableBefore;
                if (owner && !owner.bankrupt && partial > 0) {
                    game.stats.rentCollectedByPlayer[owner.id] = (game.stats.rentCollectedByPlayer[owner.id] || 0) + partial;
                    adjustMoney(owner, partial);
                }
            }

            const cb = game.debtResumeCallback;
            game.debtPlayerId = null;
            game.debtResumeCallback = null;
            closeModal();
            bankruptPlayer(player);

            if (game.phase !== 'GAME_OVER' && game.debtQueue.length > 0) {
                const nextDebt = game.debtQueue.shift();
                const nextPlayer = game.players[nextDebt.playerId];
                if (nextPlayer && !nextPlayer.bankrupt && nextPlayer.money < 0) {
                    game.debtPlayerId = nextPlayer.id;
                    game.debtResumeCallback = cb;
                    game.phase = 'DEBT_RESOLUTION';
                    updateAllHUD();
                    openDebtResolutionModal(nextPlayer);
                    return;
                }
            }

            if (game.phase !== 'GAME_OVER' && cb) cb();
        }

        function autoLiquidate(player) {
            const owned = game.cells.filter(c => game.props[c.id]?.owner === player.id);
            const refundRate = game.mode === 'draft' ? 0.75 : 0.5;

            for (const c of owned) {
                const prop = game.props[c.id];
                while (prop.stars > 0 && player.money < 0) {
                    prop.stars--;
                    const gain = Math.floor(getBranchCost(c) * refundRate);
                    player.money += gain;
                    logEvent(`вынужденно продаёт филиал «${c.name}» (+${formatMoney(gain)}).`, '#fbbf24', player);
                }
            }
            for (const c of owned) {
                const prop = game.props[c.id];
                if (prop.mortgageTurns === 0 && prop.stars === 0 && player.money < 0) {
                    prop.mortgageTurns = GAME_MODES[game.mode].mortgageTurns;
                    const gain = Math.floor(c.price / 2);
                    player.money += gain;
                    logEvent(`закладывает «${c.name}» (+${formatMoney(gain)}).`, '#fbbf24', player);
                }
            }
            renderBoard();
        }

        function bankruptPlayer(player) {
            player.bankrupt = true;
            player.money = 0;
            if (game.mode === 'soviet') {
                triggerSovietPoster('nationalized', player.name);
                logEvent(`объявлен банкротом — активы национализированы в фонд пятилетки!`, '#f43f5e', player);
            } else {
                logEvent(`объявлен БАНКРОТОМ и выбывает из игры!`, '#f43f5e', player);
            }

            Object.values(game.props).forEach(p => {
                if (p.owner === player.id) {
                    p.owner = null;
                    p.stars = 0;
                    p.mortgageTurns = 0;
                }
            });

            renderBoard();
            const alive = game.players.filter(p => !p.bankrupt);
            if (alive.length === 1) {
                handleMatchVictory(alive[0]);
            }
        }

        function calculatePlayerTotalWealth(player) {
            let total = Math.max(0, player.money);
            game.cells.forEach(c => {
                const p = game.props[c.id];
                if (p && p.owner === player.id) {
                    total += (p.mortgageTurns > 0 ? Math.floor(c.price / 2) : c.price);
                    total += p.stars * getBranchCost(c);
                }
            });
            return total;
        }

        let lastComparisonVariantIdx = -1;
        function generateCapitalComparisons(capital, isSoviet) {
            const cap = Math.max(2000, capital);
            const fmtN = (n) => Math.max(1, Math.floor(n)).toLocaleString('ru-RU');

            const sovietPools = [
                [
                    `🚗 Закупить <strong>${fmtN(cap / 2000)} шт.</strong> новеньких седанов «Волга» ГАЗ-24 без очереди в парткоме`,
                    `🍦 Угостить целый город: <strong>${fmtN(cap * 2)} стаканчиков</strong> настоящего пломбира по 48 копеек`,
                    `🌴 Оплатить <strong>${fmtN(cap / 350)} путёвок</strong> «Всё включено» в санаторий «Сочи» на бархатный сезон`
                ],
                [
                    `🚀 Профинансировать <strong>${fmtN(cap / 4500)} запуска</strong> метеорологического спутника с Байконура`,
                    `🥟 Обеспечить <strong>${fmtN(cap * 1.5)} порций</strong> горячих пельменей со сметаной в «Пельменной №1»`,
                    `📷 Оснастить фотокружок: <strong>${fmtN(cap / 180)} зеркальных фотоаппаратов</strong> «Зенит-Е»`
                ],
                [
                    `🚂 Проложить <strong>${fmtN(cap / 900)} км</strong> новой ветки скоростного метрополитена`,
                    `🥤 Выкупить <strong>${fmtN(cap * 1.2)} бутылок</strong> легендарного «Тархуна» и «Байкала» на весь район`,
                    `🎞️ Снять <strong>${fmtN(cap / 3000)} полнометражных</strong> комедий на киностудии «Мосфильм»`
                ],
                [
                    `🎟️ Приобрести <strong>${fmtN(cap * 3)} лотерейных билетов</strong> «Спортлото-82» и забрать все джекпоты`,
                    `🌹 Открыть <strong>${fmtN(cap / 600)} фирменных</strong> парфюмерных салонов «Красная Москва»`,
                    `🎹 Построить <strong>${fmtN(cap / 2500)} Дворцов культуры</strong> с кружками авиамоделирования`
                ]
            ];

            const generalPools = [
                [
                    `🏢 Открыть <strong>${fmtN(cap / 2800)} флагманских</strong> ресторанов быстрого питания на центральном проспекте`,
                    `✈️ Оплатить <strong>${fmtN(cap / 650)} перелётов</strong> первым классом трансатлантическими авиалиниями`,
                    `🏎️ Собрать гараж из <strong>${fmtN(cap / 2200)} премиальных</strong> бизнес-седанов последней модели`
                ],
                [
                    `🎮 Профинансировать разработку и релиз <strong>${fmtN(cap / 3500)} инди-игр</strong> с мировым маркетингом`,
                    `☕ Заказать <strong>${fmtN(cap * 1.8)} чашек</strong> спешелти-эспрессо в бизнес-лаунже аэропорта`,
                    `🏨 Выкупить <strong>${fmtN(cap / 1200)} ночей</strong> в президентском люксе пятизвёздочного отеля`
                ],
                [
                    `🛰️ Запустить на низкую околоземную орбиту <strong>${fmtN(cap / 5000)} микроспутника</strong> связи`,
                    `🍔 Устроить банкет на весь стадион: <strong>${fmtN(cap * 1.4)} фирменных</strong> бургеров с колой`,
                    `👟 Скупить лимитированную коллекцию из <strong>${fmtN(cap / 220)} пар</strong> дизайнерских кроссовок`
                ],
                [
                    `🏙️ Приобрести <strong>${fmtN(cap / 450)} м²</strong> видового пентхауса прямо над клеткой «Старт»`,
                    `📱 Подарить <strong>${fmtN(cap / 850)} флагманских</strong> смартфонов всем участникам турнира`,
                    `🎬 Спродюсировать <strong>${fmtN(cap / 4000)} вирусных</strong> рекламных ролика для Суперкубка`
                ]
            ];

            const pools = isSoviet ? sovietPools : generalPools;
            let idx = Math.floor(Math.random() * pools.length);
            if (idx === lastComparisonVariantIdx) {
                idx = (idx + 1) % pools.length;
            }
            lastComparisonVariantIdx = idx;
            return pools[idx];
        }

        // Итоги матча: статистика, примеры вложений, Гимн СССР, ранг MMR и кейс!
        function handleMatchVictory(winner) {
            game.phase = 'GAME_OVER';
            clearInterval(game.turnInterval);
            spawnConfetti();
            logEvent(`🏆 ПОБЕДА В МАТЧЕ! Победитель: ${winner.name}!`, '#f5b041', winner);

            const isSoviet = game.mode === 'soviet';
            if (isSoviet) {
                sfx.playSovietAnthem();
            }

            const humanPlayer = game.players.find(p => !p.isAI) || game.players[0];
            const didHumanWin = winner.id === humanPlayer.id;

            clearSavedMatch();
            const oldRank = getRankInfo(playerProfile);

            // Выпадение скина по редкости после матча
            const droppedSkin = rollLootSkin(didHumanWin);
            const isNewSkin = !playerProfile.ownedSkins.includes(droppedSkin.id);
            if (isNewSkin) {
                playerProfile.ownedSkins.push(droppedSkin.id);
            }
            const dupBonusMmr = isNewSkin ? 0 : 15;

            const mmrDelta = (didHumanWin ? (32 + Math.floor(Math.random() * 14)) : -18) + dupBonusMmr;
            playerProfile.matchesPlayed++;
            if (didHumanWin) playerProfile.wins++;
            playerProfile.mmr = Math.max(500, playerProfile.mmr + mmrDelta);

            if (didHumanWin) {
                if (isSoviet) unlockAchievement('soviet_hero');
                if ((humanPlayer.minMoneySeen || 0) <= -1500) unlockAchievement('debt_survivor');
                if ((humanPlayer.wentToJailCount || 0) === 0) unlockAchievement('clean_record');
                if (calculatePlayerTotalWealth(humanPlayer) >= 50000) unlockAchievement('tycoon_50k');
            }
            if (playerProfile.ownedSkins.length >= 8) {
                unlockAchievement('skin_collector');
            }
            const newRank = getRankInfo(playerProfile);
            savePlayerProfile();

            const rMeta = RARITY_META[droppedSkin.rarity];

            // Статистика матча
            const winnerWealth = calculatePlayerTotalWealth(winner);
            const humanRentCollected = game.stats.rentCollectedByPlayer[humanPlayer.id] || 0;
            const humanRentPaid = game.stats.rentPaidByPlayer[humanPlayer.id] || 0;
            const mm = String(Math.floor(game.matchSeconds / 60)).padStart(2, '0');
            const ss = String(game.matchSeconds % 60).padStart(2, '0');
            const initialExamples = generateCapitalComparisons(winnerWealth, isSoviet);

            // Генерируем ленту для анимации рулетки кейса
            const reelItems = [];
            for (let i = 0; i < 24; i++) {
                const item = (i === 20) ? droppedSkin : SKIN_CATALOG[Math.floor(Math.random() * SKIN_CATALOG.length)];
                const im = RARITY_META[item.rarity];
                reelItems.push(`
                    <div class="w-24 h-24 shrink-0 bg-white rounded-lg p-1.5 flex flex-col items-center justify-between text-slate-800 rarity-${item.rarity} shadow">
                        <span class="text-[8px] font-black uppercase" style="color:${im.color}">+${im.bonusPct}%</span>
                        <div class="scale-90">${item.logoHtml}</div>
                        <span class="text-[9px] font-extrabold truncate w-full text-center">${item.name}</span>
                    </div>
                `);
            }

            openModal(`
                <div class="p-4 ${isSoviet ? 'bg-gradient-to-r from-red-700 via-red-800 to-amber-600 text-amber-200' : 'bg-gradient-to-r from-[#f5b041] to-amber-600 text-slate-950'} font-black text-base sm:text-lg flex flex-wrap items-center justify-between gap-2">
                    <span>🏆 Итоги матча • Победитель: ${winner.name}</span>
                    <div class="flex items-center gap-1.5">
                        ${isSoviet ? `<button id="replayAnthemBtn" class="px-2.5 py-1 rounded bg-amber-300 hover:bg-amber-200 text-red-950 font-black text-xs shadow">🎺 Гимн СССР</button>` : ''}
                        <span class="text-xs bg-black/20 px-2 py-1 rounded">${GAME_MODES[game.mode].name}</span>
                    </div>
                </div>
                <div class="p-4 sm:p-5 space-y-3.5 max-h-[82vh] overflow-y-auto">
                    <!-- Послематчевая статистика для всех режимов -->
                    <div class="bg-[#26292e] p-3.5 rounded-xl border border-white/10 space-y-2.5">
                        <div class="flex items-center justify-between text-xs">
                            <span class="font-extrabold uppercase tracking-wider text-amber-400">📊 Статистика партии</span>
                            <span class="text-slate-400">Раундов: <strong class="text-white">${game.round}</strong> • Время: <strong class="text-white">${mm}:${ss}</strong></span>
                        </div>
                        <div class="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                            <div class="bg-[#1e2125] p-2 rounded-lg border border-white/5">
                                <div class="text-[10px] text-slate-400">Капитал победителя</div>
                                <div class="font-black text-emerald-400 text-sm">${formatMoney(winnerWealth)}</div>
                            </div>
                            <div class="bg-[#1e2125] p-2 rounded-lg border border-white/5">
                                <div class="text-[10px] text-slate-400">Ваша рента (доход)</div>
                                <div class="font-black text-sky-400 text-sm">+${formatMoney(humanRentCollected)}</div>
                            </div>
                            <div class="bg-[#1e2125] p-2 rounded-lg border border-white/5">
                                <div class="text-[10px] text-slate-400">Оборот аренды</div>
                                <div class="font-black text-amber-300 text-sm">${formatMoney(game.stats.totalRentTurnover)}</div>
                            </div>
                            <div class="bg-[#1e2125] p-2 rounded-lg border border-white/5">
                                <div class="text-[10px] text-slate-400">Построено филиалов</div>
                                <div class="font-black text-white text-sm">${game.stats.branchesBuilt} ★ <span class="text-[10px] font-normal text-slate-400">(вы уплатили ${formatMoney(humanRentPaid)})</span></div>
                            </div>
                        </div>

                        <!-- Примеры: что можно было построить / сделать на этот капитал -->
                        <div class="bg-[#1e2125] p-3 rounded-lg border border-amber-500/25">
                            <div class="flex items-center justify-between gap-2 mb-1.5">
                                <span class="text-[11px] font-extrabold text-amber-300">💡 Что можно было построить / сделать на ${formatMoney(winnerWealth)}:</span>
                                <button id="shuffleExamplesBtn" type="button" class="px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 text-[10px] font-bold text-slate-200 shrink-0">
                                    🔄 Другие примеры
                                </button>
                            </div>
                            <ul id="capitalExamplesList" class="space-y-1 text-xs text-slate-200 leading-snug">
                                ${initialExamples.map(ex => `<li>• ${ex}</li>`).join('')}
                            </ul>
                        </div>
                    </div>

                    <!-- Блок обновления ранга MMR -->
                    <div class="bg-[#26292e] p-3 rounded-xl border border-white/10">
                        <div class="flex items-center justify-between mb-1.5">
                            <div class="flex items-center gap-2">
                                <span class="text-2xl">${newRank.icon}</span>
                                <div>
                                    <div class="font-extrabold text-sm" style="color:${newRank.color}">${newRank.title}</div>
                                    <div class="text-xs text-slate-400">Рейтинг: <strong>${newRank.mmr} MMR</strong> (${mmrDelta >= 0 ? `<span class="text-emerald-400">+${mmrDelta}</span>` : `<span class="text-rose-400">${mmrDelta}</span>`})</div>
                                </div>
                            </div>
                            ${oldRank.title !== newRank.title ? `<span class="px-2 py-1 rounded bg-emerald-500/20 text-emerald-300 text-[11px] font-extrabold">Новый ранг!</span>` : ''}
                        </div>
                        <div class="w-full h-2 bg-slate-700 rounded-full overflow-hidden">
                            <div class="h-full transition-all duration-1000" style="width:${newRank.progressPct}%; background:${newRank.color}"></div>
                        </div>
                    </div>

                    <!-- Рулетка выпадения скина после матча -->
                    <div class="bg-[#1e2125] p-3 rounded-xl border border-white/10">
                        <div class="text-xs font-extrabold uppercase tracking-wider text-amber-400 mb-2 flex items-center justify-between">
                            <span>🎁 Награда за матч: Кейс брендов</span>
                            <span class="text-[10px] text-slate-400">${didHumanWin ? 'Повышенный шанс за победу!' : 'Утешительный кейс'}</span>
                        </div>
                        <div class="relative overflow-hidden rounded-lg bg-[#26292e] py-2 border border-white/10">
                            <div class="absolute top-0 bottom-0 left-1/2 w-0.5 bg-amber-400 z-20 shadow-[0_0_8px_#f5b041]"></div>
                            <div id="lootReelTrack" class="flex gap-2 px-2 transition-transform duration-[2600ms] ease-[cubic-bezier(0.12,0.85,0.2,1)]">
                                ${reelItems.join('')}
                            </div>
                        </div>

                        <div id="lootRewardReveal" class="hidden mt-2.5 p-2.5 rounded-lg bg-[#2f3338] border flex items-center justify-between" style="border-color:${rMeta.color}">
                            <div class="flex items-center gap-3">
                                <div class="w-11 h-11 rounded-lg bg-white flex items-center justify-center p-1 rarity-${droppedSkin.rarity}">
                                    ${droppedSkin.logoHtml}
                                </div>
                                <div>
                                    <div class="text-[10px] font-black uppercase" style="color:${rMeta.color}">${rMeta.name} • +${rMeta.bonusPct}% к ренте</div>
                                    <div class="font-extrabold text-sm text-white">${droppedSkin.name}</div>
                                    <div class="text-[11px] text-slate-400">${isNewSkin ? 'Добавлен в ваш инвентарь!' : 'Дубликат (+15 MMR бонусом)'}</div>
                                </div>
                            </div>
                            <button id="equipDroppedBtn" class="px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs">
                                Надеть
                            </button>
                        </div>
                    </div>

                    <button onclick="sfx.stopAnthem(); closeModal(); document.getElementById('gameScreen').classList.add('hidden'); document.getElementById('lobbyScreen').classList.remove('hidden'); renderLobby();" class="w-full py-3 rounded-lg bg-[#f5b041] hover:bg-amber-500 text-slate-950 font-black text-sm uppercase">
                        Вернуться в лобби
                    </button>
                </div>
            `);

            const replayBtn = document.getElementById('replayAnthemBtn');
            if (replayBtn) {
                replayBtn.onclick = () => sfx.playSovietAnthem();
            }

            const shuffleExBtn = document.getElementById('shuffleExamplesBtn');
            if (shuffleExBtn) {
                shuffleExBtn.onclick = () => {
                    const listEl = document.getElementById('capitalExamplesList');
                    if (listEl) {
                        const fresh = generateCapitalComparisons(winnerWealth, isSoviet);
                        listEl.innerHTML = fresh.map(ex => `<li>• ${ex}</li>`).join('');
                    }
                };
            }

            // Запуск прокрутки рулетки скинов
            setTimeout(() => {
                const track = document.getElementById('lootReelTrack');
                if (track && track.parentElement) {
                    sfx.caseTick();
                    const containerW = track.parentElement.clientWidth || 320;
                    const itemCenter = 8 + 20 * 104 + 48;
                    const offset = Math.round((containerW / 2) - itemCenter);
                    track.style.transform = `translateX(${offset}px)`;
                }
            }, 80);

            setTimeout(() => {
                sfx.caseWin(droppedSkin.rarity);
                const rev = document.getElementById('lootRewardReveal');
                if (rev) rev.classList.remove('hidden');
                const eqBtn = document.getElementById('equipDroppedBtn');
                if (eqBtn) {
                    eqBtn.onclick = () => {
                        playerProfile.equippedByCell[droppedSkin.targetCell] = droppedSkin.id;
                        savePlayerProfile();
                        eqBtn.textContent = 'Надето ✓';
                        eqBtn.disabled = true;
                        eqBtn.className = 'px-3 py-2 rounded-lg bg-slate-600 text-white font-bold text-xs';
                    };
                }
            }, 2750);
        }

        function finishTurn() {
            if (game.phase === 'GAME_OVER') return;
            clearInterval(game.turnInterval);

            const endingPlayer = getCurrentPlayer();

            if (endingPlayer && !endingPlayer.bankrupt) {
                if (endingPlayer.luckerBadgeTurns > 0) endingPlayer.luckerBadgeTurns--;
                if (endingPlayer.creditCooldown > 0) endingPlayer.creditCooldown--;
                if (endingPlayer.credit) {
                    endingPlayer.credit.roundsLeft--;
                    if (endingPlayer.credit.roundsLeft <= 0) {
                        const repay = endingPlayer.credit.repayAmount;
                        endingPlayer.credit = null;
                        endingPlayer.creditCooldown = 3;
                        if (game.mode === 'soviet') {
                            logEvent(`возвращает ссуду в Кассу взаимопомощи (${formatMoney(repay)}).`, '#fbbf24', endingPlayer);
                        } else {
                            logEvent(`автоматически погашает банковский кредит (${formatMoney(repay)}).`, '#fbbf24', endingPlayer);
                        }
                        adjustMoney(endingPlayer, -repay);
                        if (game.phase === 'DEBT_RESOLUTION') {
                            game.debtResumeCallback = () => advanceToNextPlayerTurn();
                            return;
                        }
                    }
                }
            }

            advanceToNextPlayerTurn();
        }

        function advanceToNextPlayerTurn() {
            if (game.phase === 'GAME_OVER') return;
            let guard = 0;
            do {
                game.currentIdx = (game.currentIdx + 1) % game.players.length;
                if (game.currentIdx === 0) {
                    game.round++;
                    if (game.mode !== 'retro') {
                        Object.entries(game.props).forEach(([cid, p]) => {
                            if (p.owner !== null && p.mortgageTurns > 0) {
                                p.mortgageTurns--;
                                if (p.mortgageTurns <= 0) {
                                    const ownerName = game.players[p.owner].name;
                                    p.owner = null;
                                    p.mortgageTurns = 0;
                                    logEvent(`Срок залога «${game.cells[cid].name}» (${ownerName}) истёк — объект снова свободен!`, '#38bdf8');
                                }
                            }
                        });
                        renderBoard();
                    }
                }
                guard++;
            } while (getCurrentPlayer().bankrupt && guard <= game.players.length);

            game.doublesStreak = 0;
            game.builtThisTurnInGroup = {};
            game.phase = 'ROLL';
            saveActiveMatch();
            updateAllHUD();
            startTurnTimer();
            scheduleAI();
        }

        /**
         * ============================================================================
         * 15. КАРТОЧКА ФИРМЫ, ПОСТРОЙКА ФИЛИАЛОВ, КРЕДИТ/ССУДА И ДОГОВОР
         * ============================================================================
         */
        function canBuildBranch(playerIdx, cell) {
            if (cell.type !== 'firm' || !INDUSTRIES[cell.industry].branchCost) return false;
            const prop = game.props[cell.id];
            if (!prop || prop.owner !== playerIdx || prop.mortgageTurns > 0 || prop.stars >= 5) return false;
            if (!hasFullIndustry(playerIdx, cell.industry)) return false;

            const player = game.players[playerIdx];
            const cost = getBranchCost(cell);
            if (player.money < cost) return false;

            const unlimitedInTurn =
                game.mode === 'fast' ||
                game.mode === 'shuffle' ||
                (game.mode === 'draft' && !game.draftSoldAnyBranch);

            if (!unlimitedInTurn) {
                if (game.builtThisTurnInGroup[cell.industry]) return false;
                const groupCells = game.cells.filter(c => c.industry === cell.industry);
                const minStars = Math.min(...groupCells.map(c => game.props[c.id].stars));
                if (prop.stars > minStars) return false;
            }

            return true;
        }

        function buildBranch(cellId) {
            const cell = game.cells[cellId];
            const player = getCurrentPlayer();
            if (!canBuildBranch(player.id, cell)) return;

            const cost = getBranchCost(cell);
            adjustMoney(player, -cost);
            game.props[cellId].stars++;
            game.stats.branchesBuilt++;
            game.builtThisTurnInGroup[cell.industry] = true;
            sfx.build();

            if (game.mode === 'soviet' && game.props[cellId].stars === 5) {
                triggerSovietPoster('five_year_plan', player.name);
            }

            logEvent(`строит филиал компании ${cell.name}. Аренда возрастает!`, '#34d399', player);
            renderBoard();
            openCellModal(cell);
        }

        function sellBranch(cellId) {
            const cell = game.cells[cellId];
            const player = getCurrentPlayer();
            const prop = game.props[cellId];
            if (!prop || prop.owner !== player.id || prop.stars <= 0) return;

            if (game.mode === 'classic' || game.mode === 'retro' || game.mode === 'soviet' || (game.mode === 'draft' && game.draftSoldAnyBranch)) {
                const groupCells = game.cells.filter(c => c.industry === cell.industry);
                const maxStars = Math.max(...groupCells.map(c => game.props[c.id].stars));
                if (prop.stars < maxStars) return;
            }

            prop.stars--;
            if (game.mode === 'draft') game.draftSoldAnyBranch = true;
            const refundRate = game.mode === 'draft' ? 0.75 : 0.5;
            const gain = Math.floor(getBranchCost(cell) * refundRate);
            adjustMoney(player, gain);

            logEvent(`продаёт филиал «${cell.name}» за +${formatMoney(gain)}.`, '#fbbf24', player);
            renderBoard();
            openCellModal(cell);
        }

        function toggleMortgage(cellId) {
            const cell = game.cells[cellId];
            const player = getCurrentPlayer();
            const prop = game.props[cellId];
            if (!prop || prop.owner !== player.id || prop.stars > 0) return;

            if (prop.mortgageTurns === 0) {
                prop.mortgageTurns = GAME_MODES[game.mode].mortgageTurns;
                const gain = Math.floor(cell.price / 2);
                adjustMoney(player, gain);
                logEvent(`закладывает «${cell.name}» за +${formatMoney(gain)}.`, '#fbbf24', player);
            } else {
                const cost = Math.ceil((cell.price / 2) * 1.1);
                if (player.money < cost) return;
                prop.mortgageTurns = 0;
                adjustMoney(player, -cost);
                logEvent(`выкупает из залога «${cell.name}» за ${formatMoney(cost)}.`, '#34d399', player);
            }
            renderBoard();
            openCellModal(cell);
        }

        function openCellModal(cell) {
            if (cell.type !== 'firm') {
                openModal(`
                    <div class="p-4 bg-[#26292e] font-extrabold text-base flex justify-between items-center">
                        <span>${cell.name}</span>
                        <button onclick="closeModal()" class="text-slate-400 hover:text-white">✕</button>
                    </div>
                    <div class="p-5 text-sm text-slate-300">
                        Клетка игрового поля «${cell.name}». Кликните по любой фирме на доске, чтобы управлять филиалами или залогом.
                    </div>
                `);
                return;
            }

            const prop = game.props[cell.id];
            const ind = INDUSTRIES[cell.industry];
            const indLabel = game.mode === 'soviet' ? ind.sovietName : ind.name;
            const owner = prop.owner !== null ? game.players[prop.owner] : null;
            const curPlayer = getCurrentPlayer();
            const canManageNow = owner && owner.id === curPlayer.id && !curPlayer.isAI && ['ROLL', 'END_TURN', 'BUY_OR_AUCTION'].includes(game.phase);
            const isMine = canManageNow;
            const bCost = getBranchCost(cell);
            const unmortCost = Math.ceil((cell.price / 2) * 1.1);
            const mult = cell.skinBonusPct ? (1 + cell.skinBonusPct / 100) : 1;
            const fmtRent = (val) => formatMoney(Math.round(val * mult));

            let rentTableHtml = '';
            if (cell.industry === 'auto') {
                rentTableHtml = `
                    <div class="space-y-1 text-xs">
                        <div class="flex justify-between"><span>1 объект:</span><strong>${fmtRent(250)}</strong></div>
                        <div class="flex justify-between"><span>2 объекта:</span><strong>${fmtRent(500)}</strong></div>
                        <div class="flex justify-between"><span>3 объекта:</span><strong>${fmtRent(1000)}</strong></div>
                        <div class="flex justify-between text-amber-400"><span>4 объекта:</span><strong>${fmtRent(2000)}</strong></div>
                    </div>`;
            } else if (cell.industry === 'gamedev') {
                rentTableHtml = `<p class="text-xs text-slate-300">Аренда равна <strong>40×</strong> (1 объект) или <strong>100×</strong> (оба объекта) от суммы выпавших кубиков${cell.skinBonusPct ? ` (+${cell.skinBonusPct}% от скина)` : ''}.</p>`;
            } else {
                rentTableHtml = `
                    <div class="space-y-1 text-xs">
                        <div class="flex justify-between"><span>Базовая аренда:</span><strong>${fmtRent(cell.rent[0])}</strong></div>
                        <div class="flex justify-between text-emerald-400"><span>С монополией (×2):</span><strong>${fmtRent(cell.rent[0] * 2)}</strong></div>
                        <div class="flex justify-between"><span>★ (1 филиал):</span><strong>${fmtRent(cell.rent[1])}</strong></div>
                        <div class="flex justify-between"><span>★★ (2 филиала):</span><strong>${fmtRent(cell.rent[2])}</strong></div>
                        <div class="flex justify-between"><span>★★★ (3 филиала):</span><strong>${fmtRent(cell.rent[3])}</strong></div>
                        <div class="flex justify-between"><span>★★★★ (4 филиала):</span><strong>${fmtRent(cell.rent[4])}</strong></div>
                        <div class="flex justify-between text-[#f5b041] font-bold"><span>★ Большая звезда:</span><strong>${fmtRent(cell.rent[5])}</strong></div>
                    </div>`;
            }

            let actionsHtml = '';
            if (isMine) {
                const canB = canBuildBranch(curPlayer.id, cell);
                const canS = prop.stars > 0;
                const canM = prop.stars === 0;
                const canDraftAuc = game.mode === 'draft' && prop.mortgageTurns > 0;

                actionsHtml = `
                    <div class="pt-3 border-t border-white/10 grid grid-cols-2 gap-2">
                        ${bCost > 0 ? `
                            <button onclick="buildBranch(${cell.id})" ${!canB ? 'disabled' : ''} class="py-2 px-2 rounded-lg text-xs font-bold ${canB ? 'bg-emerald-600 hover:bg-emerald-500 text-white' : 'bg-slate-700/60 text-slate-500 cursor-not-allowed'}">
                                + Филиал (${formatMoney(bCost)})
                            </button>
                            <button onclick="sellBranch(${cell.id})" ${!canS ? 'disabled' : ''} class="py-2 px-2 rounded-lg text-xs font-bold ${canS ? 'bg-amber-600 hover:bg-amber-500 text-white' : 'bg-slate-700/60 text-slate-500 cursor-not-allowed'}">
                                - Продать филиал
                            </button>
                        ` : ''}
                        <button onclick="toggleMortgage(${cell.id})" ${!canM ? 'disabled' : ''} class="col-span-2 py-2 px-2 rounded-lg text-xs font-bold ${canM ? 'bg-slate-600 hover:bg-slate-500 text-white' : 'bg-slate-700/60 text-slate-500 cursor-not-allowed'}">
                            ${prop.mortgageTurns > 0 ? `Выкупить из залога (${formatMoney(unmortCost)})` : `Заложить поле (+${formatMoney(cell.price / 2)})`}
                        </button>
                        ${canDraftAuc ? `
                            <button id="draftMortgageAucBtn" class="col-span-2 py-2 px-2 rounded-lg text-xs font-bold bg-[#f5b041] hover:bg-amber-500 text-slate-950">
                                🔨 Выставить залог на аукцион (${formatMoney(cell.price / 2)})
                            </button>
                        ` : ''}
                    </div>
                `;
            }

            const skinObj = cell.skinId ? SKIN_CATALOG.find(s => s.id === cell.skinId) : null;
            const logoMarkup = skinObj ? skinObj.logoHtml : getBrandSvg(cell.brand);

            openModal(`
                <div class="p-3.5 text-white font-extrabold flex items-center justify-between" style="background-color: ${ind.color}">
                    <span>${cell.name} • ${indLabel}</span>
                    <button onclick="closeModal()" class="bg-black/20 hover:bg-black/40 w-6 h-6 rounded flex items-center justify-center text-xs">✕</button>
                </div>
                <div class="p-4 space-y-3">
                    <div class="flex items-center justify-between bg-white rounded-lg p-3">
                        <div>
                            ${logoMarkup}
                            ${skinObj ? `<div class="text-[10px] font-black mt-1" style="color:${RARITY_META[cell.skinRarity].color}">Скин: ${RARITY_META[cell.skinRarity].name} (+${cell.skinBonusPct}% к ренте)</div>` : ''}
                        </div>
                        <div class="text-right text-slate-800">
                            <div class="text-xs text-slate-500">Стоимость: <strong>${formatMoney(cell.price)}</strong></div>
                            <div class="text-xs">Владелец: <strong style="color:${owner ? owner.theme.solid : '#475569'}">${owner ? owner.name : 'Свободно'}</strong></div>
                        </div>
                    </div>
                    ${rentTableHtml}
                    ${actionsHtml}
                </div>
            `);

            const draftAucBtn = document.getElementById('draftMortgageAucBtn');
            if (draftAucBtn) {
                draftAucBtn.onclick = () => {
                    closeModal();
                    startAuctionModal(cell, Math.floor(cell.price / 2), true);
                };
            }
        }

        document.getElementById('openCreditBtn').onclick = () => {
            const p = getCurrentPlayer();
            if (!p || p.isAI || p.bankrupt || !['ROLL', 'END_TURN', 'BUY_OR_AUCTION'].includes(game.phase)) return;

            const isSoviet = game.mode === 'soviet';
            const minRound = (game.mode === 'fast' || game.mode === 'draft') ? 10 : 1;
            const canTake = !p.credit && p.creditCooldown <= 0 && game.round >= minRound;
            const canRepayEarly = p.credit && p.money >= p.credit.repayAmount && game.mode !== 'retro';
            const repayVal = isSoviet ? 5200 : 6000;

            openModal(`
                <div class="p-4 bg-[#26292e] font-extrabold text-base flex justify-between items-center">
                    <span>💳 ${isSoviet ? 'Касса взаимопомощи СССР' : 'Банковский кредит'}</span>
                    <button onclick="closeModal()" class="text-slate-400 hover:text-white">✕</button>
                </div>
                <div class="p-5 space-y-4 text-sm">
                    <p class="text-slate-300 text-xs leading-relaxed">
                        ${isSoviet
                            ? `Вы можете получить льготную ссуду <strong>5,000 руб.</strong> на 15 раундов. Через 15 раундов спишется <strong>5,200 руб.</strong>`
                            : `Вы можете взять в банке <strong>5,000k</strong> на 15 раундов. По истечении 15 раундов с вашего счёта автоматически спишется <strong>6,000k</strong>.`}
                    </p>
                    ${p.credit ? `
                        <div class="p-3 rounded-lg bg-amber-500/15 border border-amber-500/40 text-xs space-y-1">
                            <div class="font-bold text-amber-300">Активная ссуда: ${formatMoney(p.credit.repayAmount)}</div>
                            <div>Осталось раундов до списания: <strong>${p.credit.roundsLeft}</strong></div>
                        </div>
                        <button id="repayCreditBtn" ${!canRepayEarly ? 'disabled' : ''} class="w-full py-2.5 rounded-lg font-bold text-xs ${canRepayEarly ? 'bg-emerald-600 hover:bg-emerald-500 text-white' : 'bg-slate-700 text-slate-500 cursor-not-allowed'}">
                            Погасить досрочно (${formatMoney(p.credit.repayAmount)})
                        </button>
                    ` : `
                        ${game.round < minRound ? `<div class="text-xs text-amber-400">Доступно после ${minRound}-го раунда (сейчас ${game.round}).</div>` : ''}
                        ${p.creditCooldown > 0 ? `<div class="text-xs text-amber-400">Повторно доступно через ${p.creditCooldown} раунд(а).</div>` : ''}
                        <button id="takeCreditBtn" ${!canTake ? 'disabled' : ''} class="w-full py-3 rounded-lg font-extrabold text-xs ${canTake ? 'bg-[#f5b041] hover:bg-amber-500 text-slate-950' : 'bg-slate-700 text-slate-500 cursor-not-allowed'}">
                            Получить ${formatMoney(5000)} на 15 раундов
                        </button>
                    `}
                </div>
            `);

            const takeBtn = document.getElementById('takeCreditBtn');
            if (takeBtn) {
                takeBtn.onclick = () => {
                    p.credit = { roundsLeft: 15, repayAmount: repayVal };
                    adjustMoney(p, 5000);
                    logEvent(`берёт ${isSoviet ? 'ссуду в Кассе взаимопомощи' : 'кредит в Банке'} ${formatMoney(5000)} на 15 раундов.`, '#38bdf8', p);
                    closeModal();
                    updateAllHUD();
                };
            }
            const repayBtn = document.getElementById('repayCreditBtn');
            if (repayBtn) {
                repayBtn.onclick = () => {
                    const amt = p.credit.repayAmount;
                    p.credit = null;
                    p.creditCooldown = 3;
                    adjustMoney(p, -amt);
                    logEvent(`досрочно погашает задолженность (${formatMoney(amt)}).`, '#34d399', p);
                    closeModal();
                    updateAllHUD();
                };
            }
        };

        document.getElementById('openTradeBtn').onclick = () => {
            const me = getCurrentPlayer();
            if (!me || me.isAI || me.bankrupt || !['ROLL', 'END_TURN', 'BUY_OR_AUCTION'].includes(game.phase)) return;
            const partners = game.players.filter(p => !p.bankrupt && p.id !== me.id);
            if (partners.length === 0) return;

            let partnerId = partners[0].id;
            let mySelectedProps = new Set();
            let theirSelectedProps = new Set();
            let myCashOffer = 0;
            let theirCashOffer = 0;

            const calcAssetValue = (cellIds, cash) => {
                let sum = cash;
                cellIds.forEach(cid => {
                    const c = game.cells[cid];
                    const p = game.props[cid];
                    sum += (p.mortgageTurns > 0 ? Math.floor(c.price / 2) : c.price) + p.stars * getBranchCost(c);
                });
                return sum;
            };

            const renderTradeModal = () => {
                const partner = game.players[partnerId];
                const isIndustryFreeOfStars = (ind) => game.cells.filter(x => x.industry === ind).every(x => game.props[x.id].stars === 0);
                const myProps = game.cells.filter(c => game.props[c.id]?.owner === me.id && isIndustryFreeOfStars(c.industry) && (game.mode !== 'retro' || game.props[c.id].mortgageTurns === 0));
                const theirProps = game.cells.filter(c => game.props[c.id]?.owner === partner.id && isIndustryFreeOfStars(c.industry) && (game.mode !== 'retro' || game.props[c.id].mortgageTurns === 0));

                const myTotal = calcAssetValue(mySelectedProps, myCashOffer);
                const theirTotal = calcAssetValue(theirSelectedProps, theirCashOffer);

                const maxSide = Math.max(myTotal, theirTotal);
                const minSide = Math.min(myTotal, theirTotal);
                const diffRatio = maxSide > 0 ? ((maxSide - minSide) / maxSide) * 100 : 0;
                const isBalanced = maxSide > 0 && diffRatio <= 50;

                openModal(`
                    <div class="p-4 bg-[#26292e] font-extrabold text-base flex justify-between items-center">
                        <span>🤝 Предложить договор</span>
                        <button onclick="closeModal()" class="text-slate-400 hover:text-white">✕</button>
                    </div>
                    <div class="p-4 space-y-3 text-xs">
                        <div class="flex items-center justify-between bg-[#26292e] p-2 rounded-lg">
                            <span>Партнёр по сделке:</span>
                            <select id="tradePartnerSel" class="bg-[#363a40] text-white font-bold px-2.5 py-1 rounded">
                                ${partners.map(p => `<option value="${p.id}" ${p.id === partnerId ? 'selected' : ''}>${p.name} (${formatMoney(p.money)})</option>`).join('')}
                            </select>
                        </div>

                        <div class="grid grid-cols-2 gap-3">
                            <div class="bg-[#26292e] p-2.5 rounded-lg space-y-2">
                                <div class="font-bold text-emerald-400">Вы отдаёте (${formatMoney(myTotal)})</div>
                                <input id="myCashInp" type="number" min="0" max="${me.money}" step="100" value="${myCashOffer}" class="w-full bg-[#363a40] px-2 py-1 rounded text-white font-bold" placeholder="Наличные">
                                <div class="max-h-32 overflow-y-auto space-y-1">
                                    ${myProps.map(c => `
                                        <label class="flex items-center gap-1.5 cursor-pointer p-1 rounded hover:bg-white/5">
                                            <input type="checkbox" data-side="my" value="${c.id}" ${mySelectedProps.has(c.id) ? 'checked' : ''}>
                                            <span class="w-2.5 h-2.5 rounded-xs" style="background:${INDUSTRIES[c.industry].color}"></span>
                                            <span class="truncate">${c.name}</span>
                                        </label>
                                    `).join('') || '<div class="text-slate-500">Нет доступных полей</div>'}
                                </div>
                            </div>

                            <div class="bg-[#26292e] p-2.5 rounded-lg space-y-2">
                                <div class="font-bold text-sky-400">Вы получаете (${formatMoney(theirTotal)})</div>
                                <input id="theirCashInp" type="number" min="0" max="${partner.money}" step="100" value="${theirCashOffer}" class="w-full bg-[#363a40] px-2 py-1 rounded text-white font-bold" placeholder="Наличные">
                                <div class="max-h-32 overflow-y-auto space-y-1">
                                    ${theirProps.map(c => `
                                        <label class="flex items-center gap-1.5 cursor-pointer p-1 rounded hover:bg-white/5">
                                            <input type="checkbox" data-side="their" value="${c.id}" ${theirSelectedProps.has(c.id) ? 'checked' : ''}>
                                            <span class="w-2.5 h-2.5 rounded-xs" style="background:${INDUSTRIES[c.industry].color}"></span>
                                            <span class="truncate">${c.name}</span>
                                        </label>
                                    `).join('') || '<div class="text-slate-500">Нет доступных полей</div>'}
                                </div>
                            </div>
                        </div>

                        <div class="p-2.5 rounded-lg text-center font-semibold ${isBalanced ? 'bg-emerald-950/70 text-emerald-300 border border-emerald-700/50' : 'bg-rose-950/70 text-rose-300 border border-rose-700/50'}">
                            Разница оценки активов: ${Math.round(diffRatio)}% (по правилам M1 допускается не более 50%)
                        </div>

                        <button id="sendTradeBtn" ${!isBalanced ? 'disabled' : ''} class="w-full py-2.5 rounded-lg font-extrabold ${isBalanced ? 'bg-[#f5b041] hover:bg-amber-500 text-slate-950' : 'bg-slate-700 text-slate-500 cursor-not-allowed'}">
                            Отправить предложение
                        </button>
                    </div>
                `);

                document.getElementById('tradePartnerSel').onchange = (e) => {
                    partnerId = parseInt(e.target.value, 10);
                    theirSelectedProps.clear();
                    theirCashOffer = 0;
                    renderTradeModal();
                };
                document.getElementById('myCashInp').onchange = (e) => {
                    myCashOffer = Math.max(0, Math.min(me.money, parseInt(e.target.value, 10) || 0));
                    renderTradeModal();
                };
                document.getElementById('theirCashInp').onchange = (e) => {
                    theirCashOffer = Math.max(0, Math.min(partner.money, parseInt(e.target.value, 10) || 0));
                    renderTradeModal();
                };
                document.querySelectorAll('#modalBox input[type="checkbox"]').forEach(cb => {
                    cb.onchange = () => {
                        const cid = parseInt(cb.value, 10);
                        const set = cb.dataset.side === 'my' ? mySelectedProps : theirSelectedProps;
                        if (cb.checked) set.add(cid); else set.delete(cid);
                        renderTradeModal();
                    };
                });

                let tradeSubmitted = false;
                const sendBtn = document.getElementById('sendTradeBtn');
                if (sendBtn) {
                    sendBtn.onclick = () => {
                        if (tradeSubmitted || !isBalanced) return;
                        tradeSubmitted = true;
                        sendBtn.disabled = true;

                        // Бот охотнее соглашается, если сделка даёт ему монополию
                        const partnerGetsMono = Array.from(mySelectedProps).some(cid => {
                            const ind = game.cells[cid].industry;
                            const grp = game.cells.filter(x => x.industry === ind);
                            return grp.every(x => game.props[x.id].owner === partner.id || mySelectedProps.has(x.id));
                        });
                        const tolerance = partnerGetsMono ? 1.25 : 1.12;
                        const accepts = theirTotal <= myTotal * tolerance;
                        closeModal();
                        if (accepts) {
                            sfx.tradeOffer();
                            adjustMoney(me, theirCashOffer - myCashOffer);
                            adjustMoney(partner, myCashOffer - theirCashOffer);
                            mySelectedProps.forEach(cid => { game.props[cid].owner = partner.id; });
                            theirSelectedProps.forEach(cid => { game.props[cid].owner = me.id; });
                            if (!me.isAI) {
                                Array.from(theirSelectedProps).forEach(cid => {
                                    if (hasFullIndustry(me.id, game.cells[cid].industry)) unlockAchievement('first_monopoly');
                                });
                            }
                            logEvent(`заключает успешный договор с игроком ${partner.name}!`, '#34d399', me);
                            renderBoard();
                            updateAllHUD();
                        } else {
                            logEvent(`отклоняет предложение договора от ${me.name}.`, '#f87171', partner);
                        }
                    };
                }
            };

            renderTradeModal();
        };

        document.getElementById('openAnalyticsBtn').onclick = openAnalyticsModal;

        function computeRollDangerStats(player) {
            if (!player || player.bankrupt) return { dangerPct: 0, expectedLoss: 0, worstCell: null, worstRent: 0 };
            // Распределение вероятностей броска 2d6 (из 36 комбинаций)
            const ways2d6 = { 2: 1, 3: 2, 4: 3, 5: 4, 6: 5, 7: 6, 8: 5, 9: 4, 10: 3, 11: 2, 12: 1 };
            let dangerWays = 0;
            let weightedLoss = 0;
            let worstCell = null;
            let worstRent = 0;

            for (let steps = 2; steps <= 12; steps++) {
                const w = ways2d6[steps];
                const cid = (player.pos + steps) % 40;
                const cell = game.cells[cid];
                if (cell.type === 'firm') {
                    const prop = game.props[cid];
                    if (prop && prop.owner !== null && prop.owner !== player.id && prop.mortgageTurns === 0) {
                        const rent = calculateRent(cell);
                        dangerWays += w;
                        weightedLoss += (w / 36) * rent;
                        if (rent > worstRent) {
                            worstRent = rent;
                            worstCell = cell;
                        }
                    }
                } else if (cell.type === 'tax') {
                    dangerWays += w;
                    weightedLoss += (w / 36) * cell.amount;
                    if (cell.amount > worstRent) {
                        worstRent = cell.amount;
                        worstCell = cell;
                    }
                }
            }
            return {
                dangerPct: Math.round((dangerWays / 36) * 100),
                expectedLoss: Math.round(weightedLoss),
                worstCell,
                worstRent
            };
        }

        function openAnalyticsModal() {
            const human = game.players.find(p => !p.isAI) || getCurrentPlayer();
            const danger = computeRollDangerStats(human);

            const playersSummaryHtml = game.players.map(p => {
                const wealth = calculatePlayerTotalWealth(p);
                const ownedFirms = game.cells.filter(c => game.props[c.id]?.owner === p.id);
                const maxRent = ownedFirms.reduce((mx, c) => Math.max(mx, calculateRent(c)), 0);
                return `
                    <div class="p-2.5 rounded-lg bg-[#26292e] border ${p.bankrupt ? 'border-white/5 opacity-45' : 'border-white/10'} flex items-center justify-between gap-2">
                        <div class="flex items-center gap-2 min-w-0">
                            <span class="w-3 h-3 rounded-full shrink-0" style="background:${p.theme.solid}"></span>
                            <div class="min-w-0">
                                <div class="font-extrabold text-xs text-white truncate">${p.name} ${p.bankrupt ? '(Банкрот)' : ''}</div>
                                <div class="text-[10px] text-slate-400">Фирм: ${ownedFirms.length} • Макс. рента: <strong class="text-amber-300">${formatMoney(maxRent)}</strong></div>
                            </div>
                        </div>
                        <div class="text-right shrink-0">
                            <div class="font-black text-xs text-emerald-400">${formatMoney(wealth)}</div>
                            <div class="text-[10px] text-slate-400">Кэш: ${formatMoney(p.money)}</div>
                        </div>
                    </div>
                `;
            }).join('');

            const industriesHtml = Object.entries(INDUSTRIES).map(([indKey, indMeta]) => {
                const grp = game.cells.filter(c => c.industry === indKey);
                if (grp.length === 0) return '';
                const dots = grp.map(c => {
                    const pr = game.props[c.id];
                    const ow = pr.owner !== null ? game.players[pr.owner] : null;
                    const bg = ow ? ow.theme.solid : '#475569';
                    const starsTxt = pr.stars > 0 ? `★${pr.stars}` : (pr.mortgageTurns > 0 ? '🔒' : '');
                    return `
                        <span class="px-1.5 py-0.5 rounded text-[10px] font-bold text-white flex items-center gap-1" style="background:${bg}" title="${c.name}${ow ? ' — ' + ow.name : ' — Свободно'}">
                            <span class="truncate max-w-[68px]">${c.name}</span>
                            ${starsTxt ? `<span class="text-[9px] bg-black/30 px-1 rounded">${starsTxt}</span>` : ''}
                        </span>
                    `;
                }).join('');
                return `
                    <div class="flex flex-wrap items-center justify-between gap-1.5 p-2 rounded-lg bg-[#26292e] border border-white/5">
                        <div class="flex items-center gap-1.5 text-[11px] font-extrabold text-slate-200">
                            <span class="w-2.5 h-2.5 rounded-xs" style="background:${indMeta.color}"></span>
                            <span>${game.mode === 'soviet' ? indMeta.sovietName : indMeta.name}</span>
                        </div>
                        <div class="flex flex-wrap gap-1">${dots}</div>
                    </div>
                `;
            }).join('');

            openModal(`
                <div class="p-4 bg-[#26292e] font-extrabold text-base flex items-center justify-between">
                    <span>📊 Портфель активов и аналитика партии</span>
                    <button onclick="closeModal()" class="text-slate-400 hover:text-white">✕</button>
                </div>
                <div class="p-4 bg-[#1e2125] space-y-3.5 max-h-[75vh] overflow-y-auto text-xs">
                    <!-- Калькулятор риска следующего броска -->
                    <div class="p-3 rounded-xl bg-gradient-to-r from-slate-900 to-indigo-950/70 border border-indigo-400/40 flex flex-wrap items-center justify-between gap-2">
                        <div>
                            <div class="text-[10px] font-black uppercase tracking-wider text-indigo-300">🎲 Риск следующего броска (${human.name})</div>
                            <div class="text-xs text-slate-200 mt-0.5">
                                Шанс попасть на платное поле: <strong class="${danger.dangerPct >= 45 ? 'text-rose-400' : 'text-amber-300'}">${danger.dangerPct}%</strong> • Ожидаемый расход: <strong>${formatMoney(danger.expectedLoss)}</strong>
                            </div>
                        </div>
                        ${danger.worstCell ? `
                            <div class="px-2.5 py-1.5 rounded-lg bg-rose-950/70 border border-rose-500/40 text-right">
                                <div class="text-[9px] text-rose-300 uppercase font-bold">Главная угроза впереди</div>
                                <div class="font-extrabold text-white">${danger.worstCell.name} (-${formatMoney(danger.worstRent)})</div>
                            </div>
                        ` : `<span class="text-emerald-400 font-bold">Впереди безопасный сектор ✓</span>`}
                    </div>

                    <!-- Капитал игроков -->
                    <div class="space-y-1.5">
                        <div class="text-[10px] font-black uppercase tracking-wider text-slate-400">Чистый капитал участников</div>
                        ${playersSummaryHtml}
                    </div>

                    <!-- Карта отраслей -->
                    <div class="space-y-1.5">
                        <div class="text-[10px] font-black uppercase tracking-wider text-slate-400">Распределение отраслей и монополий</div>
                        ${industriesHtml}
                    </div>
                </div>
            `);
        }

        function tryBotProposeTrade(bot) {
            if (!bot || !bot.isAI || bot.bankrupt) return false;
            if ((game.lastTradeRoundByBot[bot.id] || 0) + 3 > game.round) return false;
            const human = game.players.find(p => !p.isAI && !p.bankrupt);
            if (!human) return false;

            const isIndustryFree = (ind) => game.cells.filter(x => x.industry === ind).every(x => game.props[x.id].stars === 0);

            // Ищем отрасль, где боту не хватает 1 фирмы, и она есть у игрока
            let wantedCell = null;
            for (const indKey of Object.keys(INDUSTRIES)) {
                if (!isIndustryFree(indKey)) continue;
                const grp = game.cells.filter(c => c.industry === indKey);
                const botOwned = grp.filter(c => game.props[c.id].owner === bot.id);
                const humanOwned = grp.filter(c => game.props[c.id].owner === human.id);
                if (botOwned.length === grp.length - 1 && humanOwned.length === 1) {
                    wantedCell = humanOwned[0];
                    break;
                }
            }
            if (!wantedCell) return false;

            // Ищем фирму бота, которую он может отдать взамен (желательно нужную игроку)
            const botCandidates = game.cells.filter(c =>
                game.props[c.id]?.owner === bot.id &&
                c.industry !== wantedCell.industry &&
                isIndustryFree(c.industry)
            );
            if (botCandidates.length === 0) return false;

            botCandidates.sort((a, b) => Math.abs(a.price - wantedCell.price) - Math.abs(b.price - wantedCell.price));
            const offeredCell = botCandidates[0];
            const diff = wantedCell.price - offeredCell.price;
            const botCash = diff > 0 ? Math.min(bot.money - 800, diff) : 0;
            const humanCash = diff < 0 ? Math.min(human.money, Math.abs(diff)) : 0;

            const botVal = offeredCell.price + Math.max(0, botCash);
            const humanVal = wantedCell.price + Math.max(0, humanCash);
            const maxV = Math.max(botVal, humanVal);
            const minV = Math.min(botVal, humanVal);
            if (maxV <= 0 || ((maxV - minV) / maxV) > 0.45) return false;

            game.lastTradeRoundByBot[bot.id] = game.round;
            sfx.tradeOffer();
            openModal(`
                <div class="p-4 bg-indigo-600 text-white font-extrabold text-base flex items-center justify-between">
                    <span>🤝 Входящий договор от ${bot.name}</span>
                    <button id="declineIncomingTradeX" class="text-white/80 hover:text-white">✕</button>
                </div>
                <div class="p-4 space-y-3 text-xs">
                    <p class="text-slate-300">Игрок <strong style="color:${bot.theme.solid}">${bot.name}</strong> предлагает взаимовыгодный обмен активами:</p>
                    <div class="grid grid-cols-2 gap-2.5">
                        <div class="p-3 rounded-lg bg-[#26292e] border border-emerald-500/40">
                            <div class="text-[10px] uppercase font-bold text-emerald-400 mb-1">Вы получаете</div>
                            <div class="font-extrabold text-sm text-white">${offeredCell.name}</div>
                            ${botCash > 0 ? `<div class="text-emerald-300 font-bold mt-1">+ ${formatMoney(botCash)}</div>` : ''}
                        </div>
                        <div class="p-3 rounded-lg bg-[#26292e] border border-rose-500/40">
                            <div class="text-[10px] uppercase font-bold text-rose-400 mb-1">Вы отдаёте</div>
                            <div class="font-extrabold text-sm text-white">${wantedCell.name}</div>
                            ${humanCash > 0 ? `<div class="text-rose-300 font-bold mt-1">+ ${formatMoney(humanCash)}</div>` : ''}
                        </div>
                    </div>
                    <div class="flex gap-2 pt-1">
                        <button id="acceptIncomingTradeBtn" class="flex-1 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold">
                            ✓ Принять договор
                        </button>
                        <button id="declineIncomingTradeBtn" class="flex-1 py-2.5 rounded-lg bg-slate-600 hover:bg-slate-500 text-white font-bold">
                            ✕ Отклонить
                        </button>
                    </div>
                </div>
            `);

            const declineFn = () => {
                closeModal();
                logEvent(`отклоняет входящий договор от ${bot.name}.`, '#94a3b8', human);
                finishTurn();
            };
            document.getElementById('declineIncomingTradeX').onclick = declineFn;
            document.getElementById('declineIncomingTradeBtn').onclick = declineFn;
            document.getElementById('acceptIncomingTradeBtn').onclick = () => {
                closeModal();
                adjustMoney(human, botCash - humanCash);
                adjustMoney(bot, humanCash - botCash);
                game.props[offeredCell.id].owner = human.id;
                game.props[wantedCell.id].owner = bot.id;
                if (hasFullIndustry(human.id, offeredCell.industry)) unlockAchievement('first_monopoly');
                logEvent(`принимает договор от ${bot.name} (${offeredCell.name} ⇄ ${wantedCell.name})!`, '#34d399', human);
                renderBoard();
                updateAllHUD();
                finishTurn();
            };
            return true;
        }

        /**
         * ============================================================================
         * 16. РАСШИРЕННАЯ СИСТЕМА 10 НАСМЕШЕК, ЧАТ И CANVAS-ЭФФЕКТЫ
         * ============================================================================
         */
        function resolveTauntTarget(targetOverride) {
            if (targetOverride) return targetOverride;
            const sel = document.getElementById('tauntTargetSelect');
            if (sel && sel.value !== 'auto') {
                const id = parseInt(sel.value, 10);
                if (game.players[id] && !game.players[id].bankrupt) return game.players[id];
            }
            return getCurrentPlayer();
        }

        function triggerTaunt(kind, senderOverride = null, targetOverride = null) {
            const human = game.players.find(pl => !pl.isAI) || getCurrentPlayer();
            const sender = senderOverride || human;
            const target = resolveTauntTarget(targetOverride);

            sfx.taunt(kind);
            const overlay = document.getElementById('tauntOverlay');
            const boardWrap = document.getElementById('boardWrapper');
            overlay.classList.remove('hidden');

            if (kind === 'lucker') {
                // Вешаем временный штамп 🍀 на карточку жертвы подкрутки
                if (target) {
                    target.luckerBadgeTurns = 2;
                    updatePlayersStack();
                }
                spawnEmojiRain(['🍀', '🎰', '🎲', '7️⃣', '🧲'], 48);
                overlay.innerHTML = `
                    <div class="taunt-banner bg-gradient-to-b from-emerald-950 via-slate-950 to-amber-950 text-white border-4 border-amber-400 rounded-2xl p-4 sm:p-5 text-center shadow-2xl max-w-md">
                        <div class="inline-flex items-center gap-1.5 bg-black/75 border-2 border-amber-400 rounded-xl px-3 py-1 mb-2 shadow-inner">
                            <span class="px-2 py-0.5 rounded bg-amber-400 text-slate-950 font-black text-base">7</span>
                            <span class="px-2 py-0.5 rounded bg-amber-400 text-slate-950 font-black text-base">7</span>
                            <span class="px-2 py-0.5 rounded bg-amber-400 text-slate-950 font-black text-base">7</span>
                            <span class="ml-1 text-lg">🎲6:6</span>
                        </div>
                        <div class="text-[10px] font-black tracking-widest uppercase text-emerald-300 mb-1">
                            🍀 СЕРТИФИКАТ ПОДТВЕРЖДЁН • ИГРОК: ${target.name} 🍀
                        </div>
                        <div class="font-black text-xl sm:text-3xl text-transparent bg-clip-text bg-gradient-to-r from-emerald-300 via-amber-300 to-rose-400 uppercase tracking-tight leading-none">
                            СЕРТИФИЦИРОВАННЫЙ<br>ЛАКЕРНЫЙ ХУЕСОС!
                        </div>
                        <div class="text-[11px] text-amber-200/95 mt-2 font-bold">
                            Внимание! Зафиксирована критическая подкрутка кубиков и аномальное везение!
                        </div>
                    </div>`;
                logEvent(`вручает сертификат игроку ${target.name}: «🎰 СЕРТИФИЦИРОВАННЫЙ ЛАКЕРНЫЙ ХУЕСОС 🍀»!`, '#34d399', sender);
            } else if (kind === 'clown') {
                spawnEmojiRain(['🤡', '🎪', '🎈', '🔴'], 42);
                overlay.innerHTML = `
                    <div class="taunt-banner bg-gradient-to-br from-rose-900 to-amber-900 text-white border-4 border-rose-400 rounded-2xl p-5 text-center shadow-2xl max-w-md">
                        <div class="text-4xl sm:text-5xl mb-1">🎪🤡🎈</div>
                        <div class="font-black text-xl sm:text-2xl text-amber-300 uppercase">ЦИРК УЕХАЛ,</div>
                        <div class="font-black text-base sm:text-lg text-white uppercase mt-0.5">А ГЛАВНЫЙ АРТИСТ ОСТАЛСЯ НА ЭТОМ ПОЛЕ!</div>
                        <div class="text-[11px] text-rose-200 mt-1.5 font-semibold">Бенефис для ${target.name} от ${sender.name}</div>
                    </div>`;
                logEvent(`вызывает шапито для ${target.name}: «🤡 Цирк уехал, а главный артист остался!»`, '#fb7185', sender);
            } else if (kind === 'salt') {
                spawnEmojiRain(['🧂', '❄️', '💎', '🤍'], 55);
                overlay.innerHTML = `
                    <div class="taunt-banner bg-slate-900/95 text-white border-4 border-slate-300 rounded-2xl p-5 text-center shadow-2xl max-w-md">
                        <div class="text-4xl sm:text-5xl mb-1">🧂⛰️🧂</div>
                        <div class="font-black text-xl sm:text-2xl text-sky-200 uppercase">СОЛЕВОЙ ЗАВОД ОТКРЫТ!</div>
                        <div class="text-xs text-slate-200 mt-1.5 font-bold">
                            Добыча соли у игрока <span class="text-amber-300">${target.name}</span> превысила годовую норму на 400%!
                        </div>
                    </div>`;
                logEvent(`открывает солевой завод: «🧂 Добыча соли превысила норму на 400%!»`, '#e2e8f0', sender);
            } else if (kind === 'stonks') {
                spawnEmojiRain(['📉', '💸', '🪙', '😭'], 44);
                overlay.innerHTML = `
                    <div class="taunt-banner bg-gradient-to-t from-red-950 to-slate-950 text-white border-4 border-red-500 rounded-2xl p-5 text-center shadow-2xl max-w-md">
                        <div class="text-4xl sm:text-5xl mb-1">📉📉📉</div>
                        <div class="font-black text-xl sm:text-2xl text-red-400 uppercase">МАМКИН БИЗНЕСМЕН • NOT STONKS</div>
                        <div class="text-xs text-amber-200 mt-1.5 font-bold">
                            Инвестиционная стратегия ${target.name} успешно ушла в отрицательный рост!
                        </div>
                    </div>`;
                logEvent(`оценивает портфель ${target.name}: «📉 Мамкин бизнесмен (NOT STONKS)!»`, '#f87171', sender);
            } else if (kind === 'major') {
                overlay.innerHTML = `
                    <div class="taunt-banner obkhss-siren bg-[#1a1012]/95 border-4 border-red-500 rounded-2xl p-5 text-center max-w-md shadow-2xl">
                        <div class="text-3xl sm:text-4xl mb-1">🚨☎️🕵️‍♂️</div>
                        <div class="font-black text-lg sm:text-xl text-amber-300 uppercase">АЛЛО, ОБХСС?</div>
                        <div class="text-xs text-slate-200 mt-1.5 font-semibold">
                            «Товарищ майор уже выехал проверять доходы гражданина <span class="text-white underline">${target.name}</span>!»
                        </div>
                    </div>`;
                logEvent(`набирает 02: «🚨 Алло, ОБХСС? Товарищ майор уже выехал!»`, '#60a5fa', sender);
            } else if (kind === 'iq200') {
                spawnEmojiRain(['🧠', '0️⃣', '1️⃣', '⚡'], 46);
                overlay.innerHTML = `
                    <div class="taunt-banner bg-emerald-950/95 text-emerald-300 border-4 border-emerald-400 rounded-2xl p-5 text-center shadow-2xl max-w-md font-mono">
                        <div class="text-4xl sm:text-5xl mb-1">🧠✨🌌</div>
                        <div class="font-black text-xl sm:text-2xl text-white uppercase">ГЕНИЙ 200 IQ</div>
                        <div class="text-xs text-emerald-300 mt-1.5 font-bold">
                            «Шах и мат, атеисты — гениальный мув на 200 IQ от ${target.name}!»
                        </div>
                    </div>`;
                logEvent(`восхищается ходом ${target.name}: «🧠 Шах и мат — гениальный мув на 200 IQ!»`, '#34d399', sender);
            } else if (kind === 'pressf') {
                spawnEmojiRain(['🇫', '⚰️', '🕯️', '🥀'], 42);
                overlay.innerHTML = `
                    <div class="taunt-banner bg-black/95 text-purple-200 border-4 border-purple-500 rounded-2xl p-5 text-center shadow-2xl max-w-md">
                        <div class="text-4xl sm:text-5xl mb-1">⚰️🕯️🇫</div>
                        <div class="font-black text-2xl sm:text-3xl text-white uppercase tracking-widest">PRESS F TO PAY RESPECTS</div>
                        <div class="text-xs text-purple-300 mt-1.5 font-bold">
                            Помянем баланс игрока ${target.name}... Звучит музыка из мема!
                        </div>
                    </div>`;
                logEvent(`нажимает F за баланс ${target.name}: «⚰️ Press F (Помянем)!»`, '#c084fc', sender);
            } else if (kind === 'eralash') {
                overlay.innerHTML = `
                    <div class="taunt-banner bg-amber-400 text-slate-950 border-4 border-black rounded-2xl p-6 text-center shadow-2xl">
                        <div class="font-black text-4xl sm:text-5xl tracking-tight">ВСЁ!</div>
                        <div class="font-bold text-sm mt-1">Парам-парам-пам! Фьить-ха! 🎬</div>
                    </div>`;
                logEvent(`включает насмешку «🎬 ВСЁ! Парам-парам-пам! Фьить-ха!»`, '#f5b041', sender);
            } else if (kind === 'fatality') {
                boardWrap.classList.remove('shake-active');
                void boardWrap.offsetWidth;
                boardWrap.classList.add('shake-active');
                overlay.innerHTML = `
                    <div class="taunt-banner bg-rose-950/95 text-rose-500 border-2 border-rose-500 rounded-2xl p-6 text-center shadow-2xl">
                        <div class="font-black text-3xl sm:text-5xl tracking-widest uppercase">FATALITY</div>
                        <div class="text-xs text-rose-300 mt-1">Экономический нокаут для ${target.name} от ${sender.name}</div>
                    </div>`;
                logEvent(`включает насмешку «💀 FATALITY!»`, '#f43f5e', sender);
            } else if (kind === 'donate') {
                spawnEmojiRain(['💰', '💵', '🤑', '💎'], 40);
                overlay.innerHTML = `
                    <div class="taunt-banner bg-gradient-to-br from-emerald-900 to-slate-950 text-white border-4 border-emerald-400 rounded-2xl p-5 text-center shadow-2xl max-w-md">
                        <div class="text-4xl sm:text-5xl mb-1">🤑💰💵</div>
                        <div class="font-black text-xl sm:text-2xl text-emerald-300 uppercase">СПАСИБО ЗА ДОНАТ!</div>
                        <div class="text-xs text-slate-200 mt-1.5 font-bold">
                            Касса игрока <span class="text-amber-300">${sender.name}</span> успешно пополнена за счёт <span class="text-white underline">${target.name}</span>!
                        </div>
                    </div>`;
                logEvent(`благодарит ${target.name}: «🤑 Спасибо за щедрый донат в кассу!»`, '#34d399', sender);
            } else {
                overlay.innerHTML = `
                    <div class="taunt-banner bg-black/95 text-white border border-white/20 rounded-xl p-6 text-center shadow-2xl font-serif">
                        <div class="text-xs uppercase tracking-widest text-slate-400">Directed by</div>
                        <div class="text-xl sm:text-2xl font-bold mt-1">Robert B. Weide</div>
                        <div class="text-xs text-slate-300 mt-2">В главных ролях: ${sender.name} и ${target.name}</div>
                    </div>`;
                logEvent(`запускает титры Directed by Robert B. Weide!`, '#38bdf8', sender);
            }

            setTimeout(() => overlay.classList.add('hidden'), 4300);
        }

        document.getElementById('chatForm').onsubmit = (e) => {
            e.preventDefault();
            const inp = document.getElementById('chatInput');
            const text = inp.value.trim();
            if (!text) return;
            inp.value = '';
            const me = game.players.find(p => !p.isAI) || getCurrentPlayer();
            logEvent(`: ${text}`, '#ffffff', me);
        };

        const fxCanvas = document.getElementById('fxCanvas');
        const fxCtx = fxCanvas.getContext('2d');
        let particles = [];

        function resizeFxCanvas() {
            fxCanvas.width = fxCanvas.clientWidth || 400;
            fxCanvas.height = fxCanvas.clientHeight || 400;
        }

        function spawnEmojiRain(emojis, count = 36) {
            resizeFxCanvas();
            for (let i = 0; i < count; i++) {
                particles.push({
                    x: Math.random() * fxCanvas.width,
                    y: -20 - Math.random() * 120,
                    vx: (Math.random() - 0.5) * 3,
                    vy: 2.5 + Math.random() * 4.5,
                    size: 18 + Math.random() * 14,
                    emoji: emojis[i % emojis.length],
                    life: 110 + Math.random() * 35
                });
            }
            requestAnimationFrame(animateParticles);
        }

        function spawnConfetti() {
            spawnEmojiRain(['🎉', '🎊', '✨', '💰', '🏆'], 45);
        }

        function spawnTeleportBurst() {
            resizeFxCanvas();
            for (let i = 0; i < 35; i++) {
                const ang = (Math.PI * 2 * i) / 35;
                particles.push({
                    x: fxCanvas.width / 2,
                    y: fxCanvas.height / 2,
                    vx: Math.cos(ang) * (2 + Math.random() * 4),
                    vy: Math.sin(ang) * (2 + Math.random() * 4),
                    size: 3 + Math.random() * 3,
                    color: '#38bdf8',
                    life: 40
                });
            }
            requestAnimationFrame(animateParticles);
        }

        function animateParticles() {
            if (particles.length === 0) {
                fxCtx.clearRect(0, 0, fxCanvas.width, fxCanvas.height);
                return;
            }
            fxCtx.clearRect(0, 0, fxCanvas.width, fxCanvas.height);
            particles.forEach(pt => {
                pt.x += pt.vx;
                pt.y += pt.vy;
                if (!pt.emoji) pt.vy += 0.15;
                pt.life--;
                if (pt.emoji) {
                    fxCtx.font = `${Math.round(pt.size)}px sans-serif`;
                    fxCtx.fillText(pt.emoji, pt.x, pt.y);
                } else {
                    fxCtx.fillStyle = pt.color;
                    fxCtx.fillRect(pt.x, pt.y, pt.size, pt.size);
                }
            });
            particles = particles.filter(pt => pt.life > 0);
            requestAnimationFrame(animateParticles);
        }

        /**
         * ============================================================================
         * 17. ИНТЕЛЛЕКТ БОТОВ (ИИ) И ОБНОВЛЕНИЕ HUD (ЯРКИЙ ЦВЕТ ИГРОКА И РАНГ)
         * ============================================================================
         */
        function scheduleAI() {
            const p = getCurrentPlayer();
            if (!p || !p.isAI || p.bankrupt || game.phase === 'GAME_OVER') return;

            if (game.phase === 'ROLL') {
                setTimeout(() => {
                    if (getCurrentPlayer().id !== p.id || game.phase !== 'ROLL') return;
                    if (p.inJail && p.money >= 2500 && game.round > 10) {
                        payJailBail();
                    }
                    rollDice();
                }, 850);
            } else if (game.phase === 'END_TURN') {
                setTimeout(() => {
                    if (getCurrentPlayer().id !== p.id || game.phase !== 'END_TURN') return;
                    aiManageAssets(p);
                    if (tryBotProposeTrade(p)) return;
                    finishTurn();
                }, 750);
            }
        }

        function aiDecideBuyOrAuction(player, cell) {
            if (game.phase !== 'BUY_OR_AUCTION' || getCurrentPlayer().id !== player.id) return;
            const pers = BOT_PERSONALITIES[player.personality || 'banker'];
            const groupCells = game.cells.filter(c => c.industry === cell.industry);
            const myInGroup = groupCells.filter(c => game.props[c.id].owner === player.id).length;
            const completes = (myInGroup + 1) === groupCells.length;

            if (player.money >= cell.price && (player.money - cell.price >= pers.buyReserve || completes)) {
                handleBuyProperty();
            } else {
                handleDeclinePurchase();
            }
        }

        function aiManageAssets(player) {
            const pers = BOT_PERSONALITIES[player.personality || 'banker'];
            game.cells.forEach(c => {
                const prop = game.props[c.id];
                if (prop && prop.owner === player.id && prop.mortgageTurns > 0) {
                    const cost = Math.ceil((c.price / 2) * 1.1);
                    if (player.money - cost >= pers.buildReserve) toggleMortgage(c.id);
                }
            });

            let built = true;
            while (built) {
                built = false;
                for (const c of game.cells) {
                    if (canBuildBranch(player.id, c) && player.money - getBranchCost(c) >= pers.buildReserve) {
                        buildBranch(c.id);
                        built = true;
                    }
                }
            }
        }

        function getCurrentPlayer() {
            return game.players[game.currentIdx];
        }

        function formatShort(num) {
            const cur = GAME_MODES[game.mode].currency;
            return `${Number(num).toLocaleString('en-US')}${cur}`;
        }

        function formatMoney(num) {
            const cur = GAME_MODES[game.mode].currency;
            return `${Number(num).toLocaleString('en-US')}${cur}`;
        }

        function logEvent(htmlMsg, colorHex = '#cbd5e1', playerObj = null) {
            const feed = document.getElementById('eventFeed');
            const row = document.createElement('div');
            row.className = 'text-slate-300';
            if (playerObj) {
                row.innerHTML = `<strong style="color:${playerObj.theme.solid}">${playerObj.name}</strong> <span style="color:${colorHex}">${htmlMsg}</span>`;
            } else {
                row.innerHTML = `<span style="color:${colorHex}">${htmlMsg}</span>`;
            }
            feed.appendChild(row);
            feed.scrollTop = feed.scrollHeight;
        }

        function updateAllHUD() {
            document.getElementById('hudModeName').textContent = GAME_MODES[game.mode].name;
            document.getElementById('hudRoundBadge').textContent = `Раунд ${game.round}`;

            // Обновляем плашку «ВАШ ЦВЕТ» и текущего ранга игрока (поддержка Hotseat)
            const curP = getCurrentPlayer();
            const human = (curP && !curP.isAI ? curP : game.players.find(p => !p.isAI)) || game.players[0];
            const rInfo = getRankInfo(playerProfile);
            const idBar = document.getElementById('hudMyIdentityBar');
            if (human) {
                idBar.style.borderColor = human.theme.solid;
                idBar.innerHTML = `
                    <div class="flex items-center gap-2 min-w-0">
                        <span class="w-4 h-4 rounded-full border-2 border-white shrink-0 shadow" style="background:${human.theme.solid}"></span>
                        <span class="font-extrabold text-white truncate">Вы: ${human.name}</span>
                    </div>
                    <span class="px-2 py-0.5 rounded text-[10px] font-black shrink-0" style="background:${rInfo.color}28; color:${rInfo.color}">
                        ${rInfo.icon} ${rInfo.title}
                    </span>
                `;
            }

            updatePlayersStack();
            updateCenterControls();
        }

        function updatePlayersStack() {
            const stack = document.getElementById('playersStack');
            stack.innerHTML = '';

            game.players.forEach((p, idx) => {
                const isActive = idx === game.currentIdx && !p.bankrupt;
                const isHuman = !p.isAI;
                const card = document.createElement('div');
                card.dataset.playerCardId = p.id;
                card.className = `relative rounded-lg p-2.5 transition duration-300 flex flex-col items-center justify-center text-center shadow-md overflow-visible ${
                    p.bankrupt ? 'bg-[#363a40]/40 opacity-45' : isActive ? 'ring-2 ring-white scale-[1.01]' : 'bg-[#363a40]'
                }`;
                card.style.borderLeft = `6px solid ${p.theme.solid}`;
                if (isActive) card.style.background = p.theme.grad;

                const moneyLabel = game.mode === 'soviet'
                    ? formatMoney(p.money)
                    : `$${formatMoney(p.money)}`;

                const luckerStamp = p.luckerBadgeTurns > 0
                    ? `<div class="absolute bottom-1.5 right-1.5 px-1.5 py-0.5 rounded bg-emerald-500 text-slate-950 font-black text-[9px] shadow" title="Сертифицированный лакер!">🍀 ЛАКЕР</div>`
                    : '';

                card.innerHTML = `
                    ${isActive ? `<div id="activeTurnTimerBadge" class="absolute top-1.5 left-1.5 w-6 h-6 rounded-full bg-black/45 text-white font-extrabold text-[11px] flex items-center justify-center">${game.turnTimer}</div>` : ''}
                    ${isHuman ? `<div class="absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded text-[9px] font-black uppercase tracking-wider bg-black/55 text-white border border-white/25">ВАШ ЦВЕТ</div>` : ''}
                    ${p.credit && !isHuman ? `<div class="absolute top-1.5 right-1.5 bg-black/35 text-white text-[10px] font-bold px-1.5 py-0.5 rounded">💳 ${p.credit.roundsLeft}</div>` : ''}
                    ${luckerStamp}
                    <div class="w-10 h-10 rounded-full border-2 border-white flex items-center justify-center text-lg shadow-md mb-0.5" style="background:${p.theme.solid}">
                        ${p.theme.avatar}
                    </div>
                    <div class="font-bold text-xs sm:text-sm text-white truncate max-w-full flex items-center gap-1">
                        ${p.inJail ? '⛓️' : ''} <span>${p.name}</span>
                    </div>
                    <div class="text-[10px] font-bold opacity-85" style="color:${isActive ? '#ffffff' : p.theme.border}">${p.isAI ? `${BOT_PERSONALITIES[p.personality || 'banker'].icon} ${BOT_PERSONALITIES[p.personality || 'banker'].name}` : p.theme.name}</div>
                    <div class="font-extrabold text-base sm:text-lg mt-0.5 ${p.bankrupt ? 'text-slate-500' : 'text-white'}">
                        ${p.bankrupt ? 'БАНКРОТ' : moneyLabel}
                    </div>
                `;
                stack.appendChild(card);
            });
        }

        function updateCenterControls() {
            const box = document.getElementById('centerActionControls');
            const p = getCurrentPlayer();
            if (!p) return;

            if (game.phase === 'DEBT_RESOLUTION') {
                const debtor = game.players[game.debtPlayerId] || p;
                box.innerHTML = `
                    <button onclick="openDebtResolutionModal(game.players[${debtor.id}])" class="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-extrabold text-xs shadow-lg animate-pulse">
                        ⚠️ Погасить долг (${formatMoney(Math.max(0, -debtor.money))})
                    </button>`;
                return;
            }

            if (game.phase === 'GAME_OVER') {
                box.innerHTML = `<button onclick="sfx.stopAnthem(); document.getElementById('gameScreen').classList.add('hidden'); document.getElementById('lobbyScreen').classList.remove('hidden'); renderLobby();" class="px-5 py-2 rounded-lg bg-[#f5b041] text-slate-950 font-extrabold text-xs">В лобби</button>`;
                return;
            }

            if (game.phase === 'SELECT_TARGET') {
                box.innerHTML = `
                    <div class="w-full bg-amber-500/20 border border-amber-400/60 rounded-lg px-3 py-2 text-center text-xs font-bold text-amber-200">
                        Кликните по подсвеченной клетке поля! Осталось: <span id="selectTimerCountdown" class="text-white font-black">${game.selectTimer}</span> сек
                    </div>`;
                return;
            }

            if (game.phase === 'PORTAL') {
                if (p.isAI) {
                    box.innerHTML = `<div class="text-xs font-bold text-indigo-300">Бот выбирает направление...</div>`;
                    return;
                }
                const btns = game.portalOptions.map(cid => `
                    <button onclick="executePortalJump(${cid})" class="px-2.5 py-1.5 rounded bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow">
                        ${game.mode === 'soviet' ? '🚂' : '🌀'} ${game.cells[cid].name}
                    </button>
                `).join('');
                const extraBtn = game.portalOptions.length < 6
                    ? `<button onclick="buyExtraPortalOption()" ${p.money < 500 ? 'disabled' : ''} class="px-2.5 py-1.5 rounded bg-slate-700 hover:bg-slate-600 text-amber-300 font-bold text-xs">+ Станция (${formatMoney(500)})</button>`
                    : '';
                box.innerHTML = `<div class="flex flex-wrap justify-center gap-1.5">${btns}${extraBtn}</div>`;
                return;
            }

            if (p.isAI) {
                box.innerHTML = `<div class="px-3 py-1.5 rounded bg-black/25 text-xs font-semibold text-slate-300">Ходит ${p.name}...</div>`;
                return;
            }

            if (game.phase === 'ROLL') {
                let html = `<button onclick="rollDice()" class="px-5 py-2 rounded-lg bg-[#f5b041] hover:bg-amber-500 text-slate-950 font-black text-xs sm:text-sm shadow-lg transition transform active:scale-95">🎲 Бросить кубики</button>`;
                if (p.inJail) {
                    html += `<button onclick="payJailBail()" ${p.money < 500 ? 'disabled' : ''} class="px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white font-bold text-xs">Выйти за ${formatMoney(500)}</button>`;
                }
                box.innerHTML = html;
            } else if (game.phase === 'MOVING') {
                box.innerHTML = `<div class="text-xs text-slate-400 font-semibold">Перемещение...</div>`;
            } else if (game.phase === 'BUY_OR_AUCTION') {
                const cell = game.cells[game.pendingCellId];
                const canBuy = p.money >= cell.price;
                box.innerHTML = `
                    <button onclick="handleBuyProperty()" ${!canBuy ? 'disabled' : ''} class="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white font-extrabold text-xs shadow">
                        Купить ${cell.name} (${formatMoney(cell.price)})
                    </button>
                    <button onclick="handleDeclinePurchase()" class="px-4 py-2 rounded-lg bg-slate-600 hover:bg-slate-500 text-white font-bold text-xs">
                        ${game.mode === 'retro' ? 'Отказаться' : 'На аукцион'}
                    </button>
                `;
            } else if (game.phase === 'END_TURN') {
                box.innerHTML = `<button onclick="finishTurn()" class="px-5 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white font-extrabold text-xs sm:text-sm shadow-lg">Завершить ход</button>`;
            }
        }

        /**
         * ============================================================================
         * 18. МОДАЛЬНЫЕ ОКНА И СПРАВКА
         * ============================================================================
         */
        function openModal(html) {
            const backdrop = document.getElementById('modalBackdrop');
            const box = document.getElementById('modalBox');
            box.innerHTML = html;
            backdrop.classList.remove('hidden');
            backdrop.classList.add('flex');
        }

        function closeModal() {
            const backdrop = document.getElementById('modalBackdrop');
            backdrop.classList.add('hidden');
            backdrop.classList.remove('flex');
        }

        document.getElementById('soundBtn').onclick = (e) => {
            sfx.enabled = !sfx.enabled;
            if (!sfx.enabled) sfx.stopAnthem();
            e.target.textContent = sfx.enabled ? '🔊' : '🔇';
        };

        document.getElementById('menuBtn').onclick = () => {
            sfx.stopAnthem();
            clearInterval(game.turnInterval);
            clearInterval(game.clockInterval);
            clearInterval(game.selectInterval);
            if (game.phase !== 'GAME_OVER') saveActiveMatch();
            if (isBoardFullscreen) {
                isBoardFullscreen = false;
                document.getElementById('leftSidebar').classList.remove('hidden');
                document.getElementById('fsBtnText').textContent = 'Во весь экран';
                document.getElementById('fsBtnIcon').textContent = '⛶';
            }
            document.getElementById('gameScreen').classList.add('hidden');
            document.getElementById('lobbyScreen').classList.remove('hidden');
            renderLobby();
        };

        // Динамическое масштабирование поля на 100% доступного экрана без пустых отступов
        let isBoardFullscreen = false;
        function updateBoardScale() {
            const leftEl = document.getElementById('leftSidebar');
            const isDesktop = window.innerWidth >= 1024;

            let usedW = 0;
            if (!isBoardFullscreen && isDesktop && leftEl) {
                usedW = leftEl.offsetWidth;
            }

            const stageEl = document.getElementById('boardStage');
            const pad = window.innerWidth < 640 ? 44 : 54;
            const stageW = stageEl && stageEl.clientWidth > 0 ? stageEl.clientWidth : (window.innerWidth - usedW);
            const stageH = stageEl && stageEl.clientHeight > 0 ? stageEl.clientHeight : (isDesktop ? window.innerHeight : window.innerHeight * 0.72);
            const availW = Math.max(280, stageW - pad);
            const availH = Math.max(280, stageH - pad);
            const size = Math.floor(Math.min(availW, availH));

            document.documentElement.style.setProperty('--board-size', `${size}px`);
            resizeFxCanvas();
        }

        window.addEventListener('resize', updateBoardScale);
        if (window.ResizeObserver) {
            new ResizeObserver(() => updateBoardScale()).observe(document.body);
        }

        document.getElementById('toggleFullscreenBoardBtn').onclick = () => {
            isBoardFullscreen = !isBoardFullscreen;
            const leftEl = document.getElementById('leftSidebar');
            const textEl = document.getElementById('fsBtnText');
            const iconEl = document.getElementById('fsBtnIcon');

            if (isBoardFullscreen) {
                leftEl.classList.add('hidden');
                textEl.textContent = 'Вернуть панель';
                iconEl.textContent = '🗗';
            } else {
                leftEl.classList.remove('hidden');
                textEl.textContent = 'Во весь экран';
                iconEl.textContent = '⛶';
            }
            updateBoardScale();
        };

        document.getElementById('openRulesModalBtn').onclick = () => {
            openModal(`
                <div class="p-4 bg-[#26292e] font-extrabold text-base flex justify-between items-center">
                    <span>📖 Особенности режимов и инвентаря</span>
                    <button onclick="closeModal()" class="text-slate-400 hover:text-white">✕</button>
                </div>
                <div class="p-5 space-y-2.5 text-xs text-slate-300 max-h-[70vh] overflow-y-auto leading-relaxed">
                    <div><strong class="text-[#f5b041]">1. Обычная игра:</strong> старт 15,000k, круг +2,000k (до 46 мин), равномерная постройка филиалов, налог на аренду с 61 мин (50% → 99%).</div>
                    <div><strong class="text-[#f5b041]">2. Быстрая игра:</strong> старт 17,500k, залог 7 раундов, неравномерная постройка до большой звезды, после 7 раунда появляется 3-й «Быстрый кубик».</div>
                    <div><strong class="text-red-400">3. Советская Классика:</strong> советские бренды (Красная Москва, Жигули, Пломбир 48 коп., Аэрофлот, Зенит), оплата в рублях, Касса взаимопомощи, Спортлото-82 и сюжетные анимированные плакаты при аресте ОБХСС и крупных выплатах!</div>
                    <div><strong class="text-[#f5b041]">4. Расклад:</strong> матч на 3 игроков с бюджетом 25,000k, авто-раздача 27 фирм из 3 корзин, продажа филиалов за 75%, «Апокалипсис» в Шансе.</div>
                    <div><strong class="text-[#f5b041]">5. Перестановка 3:</strong> поля перемешаны, филиалы строятся сразу без монополии.</div>
                    <div><strong class="text-[#f5b041]">6. Ретро (2015):</strong> без разработчиков игр и аукционов, бессрочный залог, Парк отдыха и Круговой налог.</div>
                    <div class="pt-2 border-t border-white/10"><strong class="text-sky-400">🎒 Скины и ранги:</strong> после каждого матча обновляется рейтинг MMR и выпадает кейс со скином бренда (Обычный +5%, Необычный +10%, Редкий +15%, Мифический +22%, Легендарный +30% к ренте).</div>
                </div>
            `);
        };

        // Горячие клавиши для быстрого управления в матче (регистрируются один раз)
        document.addEventListener('keydown', (e) => {
            const tag = (e.target && e.target.tagName) ? e.target.tagName.toUpperCase() : '';
            if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
            const gameScreen = document.getElementById('gameScreen');
            if (!gameScreen || gameScreen.classList.contains('hidden')) return;

            const modalOpen = !document.getElementById('modalBackdrop').classList.contains('hidden');
            if (e.key === 'Escape' && modalOpen && game.phase !== 'DEBT_RESOLUTION') {
                closeModal();
                return;
            }
            if (modalOpen) return;

            const p = getCurrentPlayer();
            if (!p || p.isAI) return;

            if (e.code === 'Space' || e.key === 'Enter') {
                if (game.phase === 'ROLL') { e.preventDefault(); rollDice(); }
                else if (game.phase === 'END_TURN') { e.preventDefault(); finishTurn(); }
            } else if (e.code === 'KeyB' && game.phase === 'BUY_OR_AUCTION') {
                handleBuyProperty();
            } else if (e.code === 'KeyA' && game.phase === 'BUY_OR_AUCTION') {
                handleDeclinePurchase();
            } else if (e.code === 'KeyT') {
                document.getElementById('openTradeBtn').click();
            } else if (e.code === 'KeyC') {
                document.getElementById('openCreditBtn').click();
            } else if (e.code === 'KeyP') {
                openAnalyticsModal();
            }
        });

        renderLobby();
    }

    const source = monopolyOriginalRuntime.toString();
    const ORIGINAL_SCRIPT = source.slice(source.indexOf('{') + 1, source.lastIndexOf('}'));
    function makeDocument(config) {
        const options = { playerCount: Number(config.playerCount) || 4, timeScale: Number(config.timeScale) || 1 };
        const cdn = config.useOriginalCdn === true ? '<script async src="https://cdn.tailwindcss.com"><\/script>' : '';
        return DOCUMENT_START.replace('</head>', cdn + '</head>') + '<script>window.__monopolyConfig = ' + JSON.stringify(options) + ';\n' + ORIGINAL_SCRIPT + INTEGRATION + '<\/script>' + DOCUMENT_END;
    }

    class MonopolyGame {
        constructor(canvas, ctx, onExit, config) {
            this.canvas = canvas;
            this.ctx = ctx;
            this.onExit = onExit;
            this.config = config || {};
            this.destroyed = false;
            this.frame = document.createElement('iframe');
            this.frame.title = 'Монополия';
            this.frame.setAttribute('allow', 'autoplay');
            this.frame.setAttribute('data-monopoly-game', '');
            Object.assign(this.frame.style, { position: 'fixed', inset: '0', width: '100%', height: '100%', border: '0', margin: '0', display: 'block', background: '#26292e', zIndex: '2147483000' });
            this.exitHandler = () => this.exit();
            this.loadHandler = () => { if (!this.destroyed) this.frame.focus(); };
            this.frame.addEventListener('monopoly-host-exit', this.exitHandler);
            this.frame.addEventListener('load', this.loadHandler);
            this.frame.srcdoc = makeDocument(this.config);
            document.body.appendChild(this.frame);
        }
        // The original UI runs in the isolated document, not on the host's canvas.
        draw(theme, timestamp) {}
        handleLeftClick(mx, my) {}
        handleKeyDown(key) {}
        handleKeyUp(event) {}
        exit() {
            if (this.destroyed) return;
            const callback = this.onExit;
            this.destroy();
            if (typeof callback === 'function') callback();
        }
        destroy() {
            if (this.destroyed) return;
            this.destroyed = true;
            try { this.frame.contentWindow.__monopolyDispose?.(); } catch (_) {}
            this.frame.removeEventListener('monopoly-host-exit', this.exitHandler);
            this.frame.removeEventListener('load', this.loadHandler);
            this.frame.remove();
        }
    }

    const PROFILE_KEY = 'm1_player_profile_v5';
    function readProfile() {
        try { const p = JSON.parse(localStorage.getItem(PROFILE_KEY)); return p && Array.isArray(p.ownedSkins) ? p : null; } catch (_) { return null; }
    }
    registerGame({
        id: 'monopoly',
        title: '🎩 Монополия',
        config: { playerCount: 4, timeScale: 1 },
        getSummary: function (cfg) { return 'Игроков: ' + (Number(cfg?.playerCount) || 4) + ' | 6 режимов'; },
        getRecord: function () { const p = readProfile(); return 'MMR: ' + (p?.mmr ?? 1000) + ' | Побед: ' + (p?.wins ?? 0); },
        // MMR and wins are part of the original profile/progression; do not erase inventory or saves.
        resetRecord: function () { const p = readProfile(); if (!p) return; try { p.mmr = 1000; p.wins = 0; p.matchesPlayed = 0; localStorage.setItem(PROFILE_KEY, JSON.stringify(p)); } catch (_) {} },
        create: function (canvas, ctx, onExit, cfg) { return new MonopolyGame(canvas, ctx, onExit, cfg); }
    });
})();
