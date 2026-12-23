// Auto-generated from monoline-icons/index.js and monoline-icons/monoline-animations.css

export const GEMINI_ICONS_SPACE_TAG = "Gemini Style Icons" as const;

export const GEMINI_ICON_CATEGORIES = [
  "Navigation & Layout",
  "Actions & Controls",
  "AI & Communication",
  "Developer & System",
  "Media & Creative",
  "Workspace & Utility"
] as const;

export type GeminiIconCategory = (typeof GEMINI_ICON_CATEGORIES)[number];

export interface GeminiIconItem {
  id: string;
  name: string;
  category: GeminiIconCategory;
  space: typeof GEMINI_ICONS_SPACE_TAG;
  tags: string[];
  staticSvg: string;
  animatedSvg: string;
}

export const GEMINI_MONOLINE_CSS: string = "@keyframes ml-write{0%,100%{transform:translate(0,0) rotate(0)}25%{transform:translate(-1.2px,1.2px) rotate(-6deg)}50%{transform:translate(.5px,.2px) rotate(4deg)}75%{transform:translate(-1px,1px) rotate(-4deg)}}.anim-write{transform-box:fill-box;transform-origin:center;animation:ml-write 1.3s ease-in-out infinite}\n@keyframes ml-pop{0%,100%{transform:scale(1);opacity:1}50%{transform:scale(.76);opacity:.65}}.anim-pop-1,.anim-pop-2,.anim-pop-3,.anim-pop-4{transform-box:fill-box;transform-origin:center}.anim-pop-1{animation:ml-pop 1.2s ease-in-out infinite 0s}.anim-pop-2{animation:ml-pop 1.2s ease-in-out infinite .15s}.anim-pop-3{animation:ml-pop 1.2s ease-in-out infinite .3s}.anim-pop-4{animation:ml-pop 1.2s ease-in-out infinite .45s}\n@keyframes ml-wiggle{0%,100%{transform:rotate(0) translateY(0)}25%{transform:rotate(-9deg) translateY(-.8px)}75%{transform:rotate(9deg) translateY(-.8px)}}.anim-wiggle{transform-box:fill-box;transform-origin:center;animation:ml-wiggle 1.2s ease-in-out infinite}\n@keyframes ml-spin{from{transform:rotate(0)}to{transform:rotate(360deg)}}.anim-spin{transform-box:fill-box;transform-origin:center;animation:ml-spin 2.2s linear infinite}.anim-spin-slow{transform-box:fill-box;transform-origin:center;animation:ml-spin 4s linear infinite}.anim-clock-hand{transform-box:view-box;transform-origin:12px 12px;animation:ml-spin 2.4s linear infinite}\n@keyframes ml-plus{0%,100%{transform:rotate(0) scale(1)}50%{transform:rotate(90deg) scale(1.08)}}.anim-plus{transform-box:fill-box;transform-origin:center;animation:ml-plus 1.4s cubic-bezier(.34,1.56,.64,1) infinite}\n@keyframes ml-dot{0%,100%{transform:translateY(0)}40%{transform:translateY(-2.4px)}}.anim-dot-1,.anim-dot-2,.anim-dot-3{transform-box:fill-box;transform-origin:center}.anim-dot-1{animation:ml-dot 1s ease-in-out infinite 0s}.anim-dot-2{animation:ml-dot 1s ease-in-out infinite .16s}.anim-dot-3{animation:ml-dot 1s ease-in-out infinite .32s}\n@keyframes ml-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-1.8px)}}.anim-float{transform-box:fill-box;transform-origin:center;animation:ml-float 1.3s ease-in-out infinite}\n@keyframes ml-tassel{0%,100%{transform:rotate(0)}35%{transform:rotate(14deg)}70%{transform:rotate(-10deg)}}.anim-tassel{transform-box:fill-box;transform-origin:top center;animation:ml-tassel 1.3s ease-in-out infinite}\n@keyframes ml-down{0%,100%{transform:translateY(0)}50%{transform:translateY(2.2px)}}.anim-down{transform-box:fill-box;transform-origin:center;animation:ml-down 1s ease-in-out infinite}\n@keyframes ml-up{0%,100%{transform:translateY(0)}50%{transform:translateY(-2.2px)}}.anim-up{transform-box:fill-box;transform-origin:center;animation:ml-up 1s ease-in-out infinite}\n@keyframes ml-right{0%,100%{transform:translateX(0)}50%{transform:translateX(2.4px)}}.anim-right{transform-box:fill-box;transform-origin:center;animation:ml-right 1s ease-in-out infinite}\n@keyframes ml-left{0%,100%{transform:translateX(0)}50%{transform:translateX(-2.4px)}}.anim-left{transform-box:fill-box;transform-origin:center;animation:ml-left 1s ease-in-out infinite}\n@keyframes ml-fly{0%,100%{transform:translate(0,0)}50%{transform:translate(2px,-2px)}}.anim-fly{transform-box:fill-box;transform-origin:center;animation:ml-fly 1.1s ease-in-out infinite}\n@keyframes ml-ring{0%,100%{transform:rotate(0)}15%{transform:rotate(14deg)}30%{transform:rotate(-12deg)}45%{transform:rotate(9deg)}60%{transform:rotate(-7deg)}75%{transform:rotate(3deg)}}.anim-ring{transform-box:fill-box;transform-origin:top center;animation:ml-ring 1.4s ease-in-out infinite}\n@keyframes ml-pulse{0%,100%{transform:scale(1)}20%{transform:scale(1.18)}35%{transform:scale(.96)}50%{transform:scale(1.14)}70%{transform:scale(1)}}.anim-pulse{transform-box:fill-box;transform-origin:center;animation:ml-pulse 1.3s ease-in-out infinite}\n@keyframes ml-blink{0%,49%,100%{opacity:1}50%,90%{opacity:.15}}.anim-blink{animation:ml-blink 1.1s step-end infinite}\n@keyframes ml-lid{0%,100%{transform:rotate(0) translateY(0)}45%{transform:rotate(-14deg) translateY(-1.4px)}}.anim-lid{transform-box:fill-box;transform-origin:left bottom;animation:ml-lid 1.2s ease-in-out infinite}\n@keyframes ml-slide-xy{0%,100%{transform:translate(0,0)}50%{transform:translate(1.6px,-1.6px)}}.anim-slide-xy{transform-box:fill-box;transform-origin:center;animation:ml-slide-xy 1.2s ease-in-out infinite}\n@keyframes ml-draw{0%{stroke-dashoffset:24}55%,100%{stroke-dashoffset:0}}.anim-draw{stroke-dasharray:24;animation:ml-draw 1.4s ease-out infinite}\n@keyframes ml-scan{0%,100%{transform:translate(0,0) scale(1)}33%{transform:translate(-1.3px,-1px) scale(1.04)}66%{transform:translate(1.3px,.8px) scale(1.04)}}.anim-scan{transform-box:fill-box;transform-origin:center;animation:ml-scan 1.6s ease-in-out infinite}\n@keyframes ml-zap{0%,100%{transform:scale(1);opacity:1}25%{transform:scale(1.12);opacity:.7}50%{transform:scale(.95);opacity:1}75%{transform:scale(1.1);opacity:.8}}.anim-zap{transform-box:fill-box;transform-origin:center;animation:ml-zap 1s ease-in-out infinite}";

export const GEMINI_ICONS_LIST: GeminiIconItem[] = [
  {
    "id": "compose-edit",
    "name": "Compose Edit",
    "category": "Actions & Controls",
    "space": "Gemini Style Icons",
    "tags": [
      "Gemini Style Icons",
      "monoline",
      "gemini",
      "actions",
      "controls",
      "compose",
      "edit"
    ],
    "staticSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M11.5 3.52A8.5 8.5 0 1 0 20.48 12.5\"/><path d=\"M18.3 3.7a1.9 1.9 0 0 1 2.7 2.7l-7.5 7.5-3.4.8.8-3.4 7.4-7.6Z\"/></svg>",
    "animatedSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"overflow:visible\"><style>@keyframes ml-write{0%,100%{transform:translate(0,0) rotate(0)}25%{transform:translate(-1.2px,1.2px) rotate(-6deg)}50%{transform:translate(.5px,.2px) rotate(4deg)}75%{transform:translate(-1px,1px) rotate(-4deg)}}.anim-write{transform-box:fill-box;transform-origin:center;animation:ml-write 1.3s ease-in-out infinite}</style><path d=\"M11.5 3.52A8.5 8.5 0 1 0 20.48 12.5\"/><path class=\"anim-write\" d=\"M18.3 3.7a1.9 1.9 0 0 1 2.7 2.7l-7.5 7.5-3.4.8.8-3.4 7.4-7.6Z\"/></svg>"
  },
  {
    "id": "grid-apps",
    "name": "Grid Apps",
    "category": "Navigation & Layout",
    "space": "Gemini Style Icons",
    "tags": [
      "Gemini Style Icons",
      "monoline",
      "gemini",
      "navigation",
      "layout",
      "grid",
      "apps"
    ],
    "staticSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"4\" y=\"4\" width=\"6.5\" height=\"6.5\" rx=\"2.4\"/><rect x=\"13.5\" y=\"4\" width=\"6.5\" height=\"6.5\" rx=\"2.4\"/><rect x=\"4\" y=\"13.5\" width=\"6.5\" height=\"6.5\" rx=\"2.4\"/><rect x=\"13.5\" y=\"13.5\" width=\"6.5\" height=\"6.5\" rx=\"2.4\"/></svg>",
    "animatedSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"overflow:visible\"><style>@keyframes ml-pop{0%,100%{transform:scale(1);opacity:1}50%{transform:scale(.76);opacity:.65}}.anim-pop-1,.anim-pop-2,.anim-pop-3,.anim-pop-4{transform-box:fill-box;transform-origin:center}.anim-pop-1{animation:ml-pop 1.2s ease-in-out infinite 0s}.anim-pop-2{animation:ml-pop 1.2s ease-in-out infinite .15s}.anim-pop-3{animation:ml-pop 1.2s ease-in-out infinite .3s}.anim-pop-4{animation:ml-pop 1.2s ease-in-out infinite .45s}</style><rect class=\"anim-pop-1\" x=\"4\" y=\"4\" width=\"6.5\" height=\"6.5\" rx=\"2.4\"/><rect class=\"anim-pop-2\" x=\"13.5\" y=\"4\" width=\"6.5\" height=\"6.5\" rx=\"2.4\"/><rect class=\"anim-pop-3\" x=\"4\" y=\"13.5\" width=\"6.5\" height=\"6.5\" rx=\"2.4\"/><rect class=\"anim-pop-4\" x=\"13.5\" y=\"13.5\" width=\"6.5\" height=\"6.5\" rx=\"2.4\"/></svg>"
  },
  {
    "id": "image-banana",
    "name": "Image Banana",
    "category": "Media & Creative",
    "space": "Gemini Style Icons",
    "tags": [
      "Gemini Style Icons",
      "monoline",
      "gemini",
      "media",
      "creative",
      "image",
      "banana"
    ],
    "staticSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"3.5\" y=\"3.5\" width=\"17\" height=\"17\" rx=\"4.5\"/><path d=\"M3.8 14.2c1.2-.8 2.4-1 3.7-.6\"/><path d=\"M16.1 13.7c1.4-.4 2.8-.2 4.3.7\"/><path d=\"M15.4 7.1c.7 4.2-1.8 8.3-6.4 8.6-1.1.1-1.7-.7-1.1-1.4 2.4-1.1 4.4-3.2 5.2-6.5.2-.9 1.2-1.3 1.9-.9.2.1.3.1.4.2Z\"/></svg>",
    "animatedSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"overflow:visible\"><style>@keyframes ml-wiggle{0%,100%{transform:rotate(0) translateY(0)}25%{transform:rotate(-9deg) translateY(-.8px)}75%{transform:rotate(9deg) translateY(-.8px)}}.anim-wiggle{transform-box:fill-box;transform-origin:center;animation:ml-wiggle 1.2s ease-in-out infinite}</style><rect x=\"3.5\" y=\"3.5\" width=\"17\" height=\"17\" rx=\"4.5\"/><path d=\"M3.8 14.2c1.2-.8 2.4-1 3.7-.6\"/><path d=\"M16.1 13.7c1.4-.4 2.8-.2 4.3.7\"/><path class=\"anim-wiggle\" d=\"M15.4 7.1c.7 4.2-1.8 8.3-6.4 8.6-1.1.1-1.7-.7-1.1-1.4 2.4-1.1 4.4-3.2 5.2-6.5.2-.9 1.2-1.3 1.9-.9.2.1.3.1.4.2Z\"/></svg>"
  },
  {
    "id": "clock-history",
    "name": "Clock History",
    "category": "Workspace & Utility",
    "space": "Gemini Style Icons",
    "tags": [
      "Gemini Style Icons",
      "monoline",
      "gemini",
      "workspace",
      "utility",
      "clock",
      "history"
    ],
    "staticSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"12\" cy=\"12\" r=\"8.5\"/><path d=\"M12 7.2V12l3.2 2.4\"/></svg>",
    "animatedSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"overflow:visible\"><style>@keyframes ml-spin{from{transform:rotate(0)}to{transform:rotate(360deg)}}.anim-spin{transform-box:fill-box;transform-origin:center;animation:ml-spin 2.2s linear infinite}.anim-spin-slow{transform-box:fill-box;transform-origin:center;animation:ml-spin 4s linear infinite}.anim-clock-hand{transform-box:view-box;transform-origin:12px 12px;animation:ml-spin 2.4s linear infinite}</style><circle cx=\"12\" cy=\"12\" r=\"8.5\"/><path d=\"M12 12l3.2 2.4\"/><path class=\"anim-clock-hand\" d=\"M12 7.2V12\"/></svg>"
  },
  {
    "id": "graduation-learn",
    "name": "Graduation Learn",
    "category": "Workspace & Utility",
    "space": "Gemini Style Icons",
    "tags": [
      "Gemini Style Icons",
      "monoline",
      "gemini",
      "workspace",
      "utility",
      "graduation",
      "learn"
    ],
    "staticSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M2.5 9.5 12 5l9.5 4.5L12 14 2.5 9.5Z\"/><path d=\"M6.5 11.6v4.6c0 1.4 2.5 2.8 5.5 2.8s5.5-1.4 5.5-2.8v-4.6\"/><path d=\"M20 10.3v5.2\"/></svg>",
    "animatedSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"overflow:visible\"><style>@keyframes ml-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-1.8px)}}.anim-float{transform-box:fill-box;transform-origin:center;animation:ml-float 1.3s ease-in-out infinite}@keyframes ml-tassel{0%,100%{transform:rotate(0)}35%{transform:rotate(14deg)}70%{transform:rotate(-10deg)}}.anim-tassel{transform-box:fill-box;transform-origin:top center;animation:ml-tassel 1.3s ease-in-out infinite}</style><g class=\"anim-float\"><path d=\"M2.5 9.5 12 5l9.5 4.5L12 14 2.5 9.5Z\"/><path d=\"M6.5 11.6v4.6c0 1.4 2.5 2.8 5.5 2.8s5.5-1.4 5.5-2.8v-4.6\"/></g><path class=\"anim-tassel\" d=\"M20 10.3v5.2\"/></svg>"
  },
  {
    "id": "more-horizontal",
    "name": "More Horizontal",
    "category": "Actions & Controls",
    "space": "Gemini Style Icons",
    "tags": [
      "Gemini Style Icons",
      "monoline",
      "gemini",
      "actions",
      "controls",
      "more",
      "horizontal"
    ],
    "staticSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"6.5\" cy=\"12\" r=\"1.25\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"12\" cy=\"12\" r=\"1.25\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"17.5\" cy=\"12\" r=\"1.25\" fill=\"currentColor\" stroke=\"none\"/></svg>",
    "animatedSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"overflow:visible\"><style>@keyframes ml-dot{0%,100%{transform:translateY(0)}40%{transform:translateY(-2.4px)}}.anim-dot-1,.anim-dot-2,.anim-dot-3{transform-box:fill-box;transform-origin:center}.anim-dot-1{animation:ml-dot 1s ease-in-out infinite 0s}.anim-dot-2{animation:ml-dot 1s ease-in-out infinite .16s}.anim-dot-3{animation:ml-dot 1s ease-in-out infinite .32s}</style><circle class=\"anim-dot-1\" cx=\"6.5\" cy=\"12\" r=\"1.25\" fill=\"currentColor\" stroke=\"none\"/><circle class=\"anim-dot-2\" cx=\"12\" cy=\"12\" r=\"1.25\" fill=\"currentColor\" stroke=\"none\"/><circle class=\"anim-dot-3\" cx=\"17.5\" cy=\"12\" r=\"1.25\" fill=\"currentColor\" stroke=\"none\"/></svg>"
  },
  {
    "id": "plus-add",
    "name": "Plus Add",
    "category": "Actions & Controls",
    "space": "Gemini Style Icons",
    "tags": [
      "Gemini Style Icons",
      "monoline",
      "gemini",
      "actions",
      "controls",
      "plus",
      "add"
    ],
    "staticSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12 4.5v15\"/><path d=\"M4.5 12h15\"/></svg>",
    "animatedSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"overflow:visible\"><style>@keyframes ml-plus{0%,100%{transform:rotate(0) scale(1)}50%{transform:rotate(90deg) scale(1.08)}}.anim-plus{transform-box:fill-box;transform-origin:center;animation:ml-plus 1.4s cubic-bezier(.34,1.56,.64,1) infinite}</style><g class=\"anim-plus\"><path d=\"M12 4.5v15\"/><path d=\"M4.5 12h15\"/></g></svg>"
  },
  {
    "id": "notebook-page",
    "name": "Notebook Page",
    "category": "Workspace & Utility",
    "space": "Gemini Style Icons",
    "tags": [
      "Gemini Style Icons",
      "monoline",
      "gemini",
      "workspace",
      "utility",
      "notebook",
      "page"
    ],
    "staticSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M6.5 6.4a1.5 1.5 0 0 1 1.1-1.45l6.4-1.7A1.2 1.2 0 0 1 15.5 4.4v12.8a1.5 1.5 0 0 1-1.1 1.45l-6.4 1.7A1.2 1.2 0 0 1 6.5 19.2V6.4Z\"/><path d=\"M15.5 6.8h1.5a1.5 1.5 0 0 1 1.5 1.5v10.2a1.5 1.5 0 0 1-1.5 1.5H9.2\"/></svg>",
    "animatedSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"overflow:visible\"><style>@keyframes ml-wiggle{0%,100%{transform:rotate(0) translateY(0)}25%{transform:rotate(-9deg) translateY(-.8px)}75%{transform:rotate(9deg) translateY(-.8px)}}.anim-wiggle{transform-box:fill-box;transform-origin:center;animation:ml-wiggle 1.2s ease-in-out infinite}</style><path class=\"anim-wiggle\" d=\"M6.5 6.4a1.5 1.5 0 0 1 1.1-1.45l6.4-1.7A1.2 1.2 0 0 1 15.5 4.4v12.8a1.5 1.5 0 0 1-1.1 1.45l-6.4 1.7A1.2 1.2 0 0 1 6.5 19.2V6.4Z\"/><path d=\"M15.5 6.8h1.5a1.5 1.5 0 0 1 1.5 1.5v10.2a1.5 1.5 0 0 1-1.5 1.5H9.2\"/></svg>"
  },
  {
    "id": "home",
    "name": "Home",
    "category": "Navigation & Layout",
    "space": "Gemini Style Icons",
    "tags": [
      "Gemini Style Icons",
      "monoline",
      "gemini",
      "navigation",
      "layout",
      "home"
    ],
    "staticSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M3.5 10.5 12 3.5l8.5 7\"/><path d=\"M5.5 9.2V19a1.5 1.5 0 0 0 1.5 1.5h10a1.5 1.5 0 0 0 1.5-1.5V9.2\"/><path d=\"M9.5 20.5v-5.5a1.5 1.5 0 0 1 1.5-1.5h2a1.5 1.5 0 0 1 1.5 1.5v5.5\"/></svg>",
    "animatedSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"overflow:visible\"><style>@keyframes ml-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-1.8px)}}.anim-float{transform-box:fill-box;transform-origin:center;animation:ml-float 1.3s ease-in-out infinite}</style><path class=\"anim-float\" d=\"M3.5 10.5 12 3.5l8.5 7\"/><path d=\"M5.5 9.2V19a1.5 1.5 0 0 0 1.5 1.5h10a1.5 1.5 0 0 0 1.5-1.5V9.2\"/><path d=\"M9.5 20.5v-5.5a1.5 1.5 0 0 1 1.5-1.5h2a1.5 1.5 0 0 1 1.5 1.5v5.5\"/></svg>"
  },
  {
    "id": "search",
    "name": "Search",
    "category": "Navigation & Layout",
    "space": "Gemini Style Icons",
    "tags": [
      "Gemini Style Icons",
      "monoline",
      "gemini",
      "navigation",
      "layout",
      "search"
    ],
    "staticSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"11\" cy=\"11\" r=\"7\"/><path d=\"m20 20-3.8-3.8\"/></svg>",
    "animatedSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"overflow:visible\"><style>@keyframes ml-scan{0%,100%{transform:translate(0,0) scale(1)}33%{transform:translate(-1.3px,-1px) scale(1.04)}66%{transform:translate(1.3px,.8px) scale(1.04)}}.anim-scan{transform-box:fill-box;transform-origin:center;animation:ml-scan 1.6s ease-in-out infinite}</style><g class=\"anim-scan\"><circle cx=\"11\" cy=\"11\" r=\"7\"/><path d=\"m20 20-3.8-3.8\"/></g></svg>"
  },
  {
    "id": "menu-hamburger",
    "name": "Menu Hamburger",
    "category": "Navigation & Layout",
    "space": "Gemini Style Icons",
    "tags": [
      "Gemini Style Icons",
      "monoline",
      "gemini",
      "navigation",
      "layout",
      "menu",
      "hamburger"
    ],
    "staticSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M4 7h16\"/><path d=\"M4 12h16\"/><path d=\"M4 17h16\"/></svg>",
    "animatedSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"overflow:visible\"><style>@keyframes ml-right{0%,100%{transform:translateX(0)}50%{transform:translateX(2.4px)}}.anim-right{transform-box:fill-box;transform-origin:center;animation:ml-right 1s ease-in-out infinite}@keyframes ml-left{0%,100%{transform:translateX(0)}50%{transform:translateX(-2.4px)}}.anim-left{transform-box:fill-box;transform-origin:center;animation:ml-left 1s ease-in-out infinite}</style><path class=\"anim-right\" d=\"M4 7h16\"/><path d=\"M4 12h16\"/><path class=\"anim-left\" d=\"M4 17h16\"/></svg>"
  },
  {
    "id": "sidebar-panel",
    "name": "Sidebar Panel",
    "category": "Navigation & Layout",
    "space": "Gemini Style Icons",
    "tags": [
      "Gemini Style Icons",
      "monoline",
      "gemini",
      "navigation",
      "layout",
      "sidebar",
      "panel"
    ],
    "staticSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"3.5\" y=\"4\" width=\"17\" height=\"16\" rx=\"3\"/><path d=\"M9.5 4v16\"/></svg>",
    "animatedSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"overflow:visible\"><style>@keyframes ml-right{0%,100%{transform:translateX(0)}50%{transform:translateX(2.4px)}}.anim-right{transform-box:fill-box;transform-origin:center;animation:ml-right 1s ease-in-out infinite}</style><rect x=\"3.5\" y=\"4\" width=\"17\" height=\"16\" rx=\"3\"/><path class=\"anim-right\" d=\"M9.5 4v16\"/></svg>"
  },
  {
    "id": "chevron-right",
    "name": "Chevron Right",
    "category": "Navigation & Layout",
    "space": "Gemini Style Icons",
    "tags": [
      "Gemini Style Icons",
      "monoline",
      "gemini",
      "navigation",
      "layout",
      "chevron",
      "right"
    ],
    "staticSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"m9.5 6 6 6-6 6\"/></svg>",
    "animatedSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"overflow:visible\"><style>@keyframes ml-right{0%,100%{transform:translateX(0)}50%{transform:translateX(2.4px)}}.anim-right{transform-box:fill-box;transform-origin:center;animation:ml-right 1s ease-in-out infinite}</style><path class=\"anim-right\" d=\"m9.5 6 6 6-6 6\"/></svg>"
  },
  {
    "id": "chevron-left",
    "name": "Chevron Left",
    "category": "Navigation & Layout",
    "space": "Gemini Style Icons",
    "tags": [
      "Gemini Style Icons",
      "monoline",
      "gemini",
      "navigation",
      "layout",
      "chevron",
      "left"
    ],
    "staticSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"m14.5 6-6 6 6 6\"/></svg>",
    "animatedSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"overflow:visible\"><style>@keyframes ml-left{0%,100%{transform:translateX(0)}50%{transform:translateX(-2.4px)}}.anim-left{transform-box:fill-box;transform-origin:center;animation:ml-left 1s ease-in-out infinite}</style><path class=\"anim-left\" d=\"m14.5 6-6 6 6 6\"/></svg>"
  },
  {
    "id": "arrow-up-right",
    "name": "Arrow Up Right",
    "category": "Navigation & Layout",
    "space": "Gemini Style Icons",
    "tags": [
      "Gemini Style Icons",
      "monoline",
      "gemini",
      "navigation",
      "layout",
      "arrow",
      "up",
      "right"
    ],
    "staticSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M7 17 17 7\"/><path d=\"M8.5 7H17v8.5\"/></svg>",
    "animatedSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"overflow:visible\"><style>@keyframes ml-fly{0%,100%{transform:translate(0,0)}50%{transform:translate(2px,-2px)}}.anim-fly{transform-box:fill-box;transform-origin:center;animation:ml-fly 1.1s ease-in-out infinite}</style><g class=\"anim-fly\"><path d=\"M7 17 17 7\"/><path d=\"M8.5 7H17v8.5\"/></g></svg>"
  },
  {
    "id": "external-link",
    "name": "External Link",
    "category": "Navigation & Layout",
    "space": "Gemini Style Icons",
    "tags": [
      "Gemini Style Icons",
      "monoline",
      "gemini",
      "navigation",
      "layout",
      "external",
      "link"
    ],
    "staticSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M18 13.5v4a2.5 2.5 0 0 1-2.5 2.5h-9A2.5 2.5 0 0 1 4 17.5v-9A2.5 2.5 0 0 1 6.5 6h4\"/><path d=\"M15 4h5v5\"/><path d=\"M11 13 20 4\"/></svg>",
    "animatedSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"overflow:visible\"><style>@keyframes ml-fly{0%,100%{transform:translate(0,0)}50%{transform:translate(2px,-2px)}}.anim-fly{transform-box:fill-box;transform-origin:center;animation:ml-fly 1.1s ease-in-out infinite}</style><path d=\"M18 13.5v4a2.5 2.5 0 0 1-2.5 2.5h-9A2.5 2.5 0 0 1 4 17.5v-9A2.5 2.5 0 0 1 6.5 6h4\"/><g class=\"anim-fly\"><path d=\"M15 4h5v5\"/><path d=\"M11 13 20 4\"/></g></svg>"
  },
  {
    "id": "close-x",
    "name": "Close X",
    "category": "Actions & Controls",
    "space": "Gemini Style Icons",
    "tags": [
      "Gemini Style Icons",
      "monoline",
      "gemini",
      "actions",
      "controls",
      "close",
      "x"
    ],
    "staticSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M17.5 6.5 6.5 17.5\"/><path d=\"m6.5 6.5 11 11\"/></svg>",
    "animatedSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"overflow:visible\"><style>@keyframes ml-plus{0%,100%{transform:rotate(0) scale(1)}50%{transform:rotate(90deg) scale(1.08)}}.anim-plus{transform-box:fill-box;transform-origin:center;animation:ml-plus 1.4s cubic-bezier(.34,1.56,.64,1) infinite}</style><g class=\"anim-plus\"><path d=\"M17.5 6.5 6.5 17.5\"/><path d=\"m6.5 6.5 11 11\"/></g></svg>"
  },
  {
    "id": "check",
    "name": "Check",
    "category": "Actions & Controls",
    "space": "Gemini Style Icons",
    "tags": [
      "Gemini Style Icons",
      "monoline",
      "gemini",
      "actions",
      "controls",
      "check"
    ],
    "staticSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M5 12.5 9.8 17.2 19.2 7.5\"/></svg>",
    "animatedSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"overflow:visible\"><style>@keyframes ml-draw{0%{stroke-dashoffset:24}55%,100%{stroke-dashoffset:0}}.anim-draw{stroke-dasharray:24;animation:ml-draw 1.4s ease-out infinite}</style><path class=\"anim-draw\" d=\"M5 12.5 9.8 17.2 19.2 7.5\"/></svg>"
  },
  {
    "id": "sliders-filter",
    "name": "Sliders Filter",
    "category": "Actions & Controls",
    "space": "Gemini Style Icons",
    "tags": [
      "Gemini Style Icons",
      "monoline",
      "gemini",
      "actions",
      "controls",
      "sliders",
      "filter"
    ],
    "staticSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M4 7h16\"/><circle cx=\"9\" cy=\"7\" r=\"2\" fill=\"currentColor\"/><path d=\"M4 17h16\"/><circle cx=\"15\" cy=\"17\" r=\"2\" fill=\"currentColor\"/></svg>",
    "animatedSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"overflow:visible\"><style>@keyframes ml-right{0%,100%{transform:translateX(0)}50%{transform:translateX(2.4px)}}.anim-right{transform-box:fill-box;transform-origin:center;animation:ml-right 1s ease-in-out infinite}@keyframes ml-left{0%,100%{transform:translateX(0)}50%{transform:translateX(-2.4px)}}.anim-left{transform-box:fill-box;transform-origin:center;animation:ml-left 1s ease-in-out infinite}</style><path d=\"M4 7h16\"/><circle class=\"anim-right\" cx=\"9\" cy=\"7\" r=\"2\" fill=\"currentColor\"/><path d=\"M4 17h16\"/><circle class=\"anim-left\" cx=\"15\" cy=\"17\" r=\"2\" fill=\"currentColor\"/></svg>"
  },
  {
    "id": "compass",
    "name": "Compass",
    "category": "Navigation & Layout",
    "space": "Gemini Style Icons",
    "tags": [
      "Gemini Style Icons",
      "monoline",
      "gemini",
      "navigation",
      "layout",
      "compass"
    ],
    "staticSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"12\" cy=\"12\" r=\"8.5\"/><path d=\"m15.2 8.8-1.6 4.8-4.8 1.6 1.6-4.8 4.8-1.6Z\"/></svg>",
    "animatedSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"overflow:visible\"><style>@keyframes ml-wiggle{0%,100%{transform:rotate(0) translateY(0)}25%{transform:rotate(-9deg) translateY(-.8px)}75%{transform:rotate(9deg) translateY(-.8px)}}.anim-wiggle{transform-box:fill-box;transform-origin:center;animation:ml-wiggle 1.2s ease-in-out infinite}</style><circle cx=\"12\" cy=\"12\" r=\"8.5\"/><path class=\"anim-wiggle\" d=\"m15.2 8.8-1.6 4.8-4.8 1.6 1.6-4.8 4.8-1.6Z\"/></svg>"
  },
  {
    "id": "copy",
    "name": "Copy",
    "category": "Actions & Controls",
    "space": "Gemini Style Icons",
    "tags": [
      "Gemini Style Icons",
      "monoline",
      "gemini",
      "actions",
      "controls",
      "copy"
    ],
    "staticSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"9\" y=\"9\" width=\"11.5\" height=\"11.5\" rx=\"2.5\"/><path d=\"M6 15H5.5A2.5 2.5 0 0 1 3 12.5v-7A2.5 2.5 0 0 1 5.5 3h7A2.5 2.5 0 0 1 15 5.5V6\"/></svg>",
    "animatedSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"overflow:visible\"><style>@keyframes ml-slide-xy{0%,100%{transform:translate(0,0)}50%{transform:translate(1.6px,-1.6px)}}.anim-slide-xy{transform-box:fill-box;transform-origin:center;animation:ml-slide-xy 1.2s ease-in-out infinite}</style><rect class=\"anim-slide-xy\" x=\"9\" y=\"9\" width=\"11.5\" height=\"11.5\" rx=\"2.5\"/><path d=\"M6 15H5.5A2.5 2.5 0 0 1 3 12.5v-7A2.5 2.5 0 0 1 5.5 3h7A2.5 2.5 0 0 1 15 5.5V6\"/></svg>"
  },
  {
    "id": "trash",
    "name": "Trash",
    "category": "Actions & Controls",
    "space": "Gemini Style Icons",
    "tags": [
      "Gemini Style Icons",
      "monoline",
      "gemini",
      "actions",
      "controls",
      "trash"
    ],
    "staticSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M4.5 7h15\"/><path d=\"M9.5 4h5a1 1 0 0 1 1 1v2h-7V5a1 1 0 0 1 1-1Z\"/><path d=\"M6.5 7l1 12a2 2 0 0 0 2 1.8h5a2 2 0 0 0 2-1.8l1-12\"/><path d=\"M10 11.5v5\"/><path d=\"M14 11.5v5\"/></svg>",
    "animatedSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"overflow:visible\"><style>@keyframes ml-lid{0%,100%{transform:rotate(0) translateY(0)}45%{transform:rotate(-14deg) translateY(-1.4px)}}.anim-lid{transform-box:fill-box;transform-origin:left bottom;animation:ml-lid 1.2s ease-in-out infinite}</style><g class=\"anim-lid\"><path d=\"M4.5 7h15\"/><path d=\"M9.5 4h5a1 1 0 0 1 1 1v2h-7V5a1 1 0 0 1 1-1Z\"/></g><path d=\"M6.5 7l1 12a2 2 0 0 0 2 1.8h5a2 2 0 0 0 2-1.8l1-12\"/><path d=\"M10 11.5v5\"/><path d=\"M14 11.5v5\"/></svg>"
  },
  {
    "id": "download",
    "name": "Download",
    "category": "Actions & Controls",
    "space": "Gemini Style Icons",
    "tags": [
      "Gemini Style Icons",
      "monoline",
      "gemini",
      "actions",
      "controls",
      "download"
    ],
    "staticSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12 4.5v10.5\"/><path d=\"m8 11.5 4 4 4-4\"/><path d=\"M4.5 16.5v1.5a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-1.5\"/></svg>",
    "animatedSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"overflow:visible\"><style>@keyframes ml-down{0%,100%{transform:translateY(0)}50%{transform:translateY(2.2px)}}.anim-down{transform-box:fill-box;transform-origin:center;animation:ml-down 1s ease-in-out infinite}</style><g class=\"anim-down\"><path d=\"M12 4.5v10.5\"/><path d=\"m8 11.5 4 4 4-4\"/></g><path d=\"M4.5 16.5v1.5a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-1.5\"/></svg>"
  },
  {
    "id": "upload",
    "name": "Upload",
    "category": "Actions & Controls",
    "space": "Gemini Style Icons",
    "tags": [
      "Gemini Style Icons",
      "monoline",
      "gemini",
      "actions",
      "controls",
      "upload"
    ],
    "staticSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12 15.5V5\"/><path d=\"m8 8.5 4-4 4 4\"/><path d=\"M4.5 16.5v1.5a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-1.5\"/></svg>",
    "animatedSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"overflow:visible\"><style>@keyframes ml-up{0%,100%{transform:translateY(0)}50%{transform:translateY(-2.2px)}}.anim-up{transform-box:fill-box;transform-origin:center;animation:ml-up 1s ease-in-out infinite}</style><g class=\"anim-up\"><path d=\"M12 15.5V5\"/><path d=\"m8 8.5 4-4 4 4\"/></g><path d=\"M4.5 16.5v1.5a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-1.5\"/></svg>"
  },
  {
    "id": "refresh",
    "name": "Refresh",
    "category": "Actions & Controls",
    "space": "Gemini Style Icons",
    "tags": [
      "Gemini Style Icons",
      "monoline",
      "gemini",
      "actions",
      "controls",
      "refresh"
    ],
    "staticSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M20 12a8 8 0 1 1-2.3-5.6L20 8.5\"/><path d=\"M20 4.5v4h-4\"/></svg>",
    "animatedSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"overflow:visible\"><style>@keyframes ml-spin{from{transform:rotate(0)}to{transform:rotate(360deg)}}.anim-spin{transform-box:fill-box;transform-origin:center;animation:ml-spin 2.2s linear infinite}.anim-spin-slow{transform-box:fill-box;transform-origin:center;animation:ml-spin 4s linear infinite}.anim-clock-hand{transform-box:view-box;transform-origin:12px 12px;animation:ml-spin 2.4s linear infinite}</style><g class=\"anim-spin\"><path d=\"M20 12a8 8 0 1 1-2.3-5.6L20 8.5\"/><path d=\"M20 4.5v4h-4\"/></g></svg>"
  },
  {
    "id": "share",
    "name": "Share",
    "category": "Actions & Controls",
    "space": "Gemini Style Icons",
    "tags": [
      "Gemini Style Icons",
      "monoline",
      "gemini",
      "actions",
      "controls",
      "share"
    ],
    "staticSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"17.5\" cy=\"5.5\" r=\"2.5\"/><circle cx=\"6.5\" cy=\"12\" r=\"2.5\"/><circle cx=\"17.5\" cy=\"18.5\" r=\"2.5\"/><path d=\"m8.7 13.3 6.6 3.9\"/><path d=\"m15.3 6.8-6.6 3.9\"/></svg>",
    "animatedSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"overflow:visible\"><style>@keyframes ml-pop{0%,100%{transform:scale(1);opacity:1}50%{transform:scale(.76);opacity:.65}}.anim-pop-1,.anim-pop-2,.anim-pop-3,.anim-pop-4{transform-box:fill-box;transform-origin:center}.anim-pop-1{animation:ml-pop 1.2s ease-in-out infinite 0s}.anim-pop-2{animation:ml-pop 1.2s ease-in-out infinite .15s}.anim-pop-3{animation:ml-pop 1.2s ease-in-out infinite .3s}.anim-pop-4{animation:ml-pop 1.2s ease-in-out infinite .45s}</style><circle class=\"anim-pop-1\" cx=\"17.5\" cy=\"5.5\" r=\"2.5\"/><circle class=\"anim-pop-2\" cx=\"6.5\" cy=\"12\" r=\"2.5\"/><circle class=\"anim-pop-3\" cx=\"17.5\" cy=\"18.5\" r=\"2.5\"/><path d=\"m8.7 13.3 6.6 3.9\"/><path d=\"m15.3 6.8-6.6 3.9\"/></svg>"
  },
  {
    "id": "paperclip",
    "name": "Paperclip",
    "category": "Actions & Controls",
    "space": "Gemini Style Icons",
    "tags": [
      "Gemini Style Icons",
      "monoline",
      "gemini",
      "actions",
      "controls",
      "paperclip"
    ],
    "staticSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"m19.5 11.2-7.8 7.8a4.5 4.5 0 0 1-6.4-6.4l8.3-8.3a3 3 0 1 1 4.2 4.2l-8.3 8.3a1.5 1.5 0 0 1-2.1-2.1l7.3-7.3\"/></svg>",
    "animatedSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"overflow:visible\"><style>@keyframes ml-wiggle{0%,100%{transform:rotate(0) translateY(0)}25%{transform:rotate(-9deg) translateY(-.8px)}75%{transform:rotate(9deg) translateY(-.8px)}}.anim-wiggle{transform-box:fill-box;transform-origin:center;animation:ml-wiggle 1.2s ease-in-out infinite}</style><path class=\"anim-wiggle\" d=\"m19.5 11.2-7.8 7.8a4.5 4.5 0 0 1-6.4-6.4l8.3-8.3a3 3 0 1 1 4.2 4.2l-8.3 8.3a1.5 1.5 0 0 1-2.1-2.1l7.3-7.3\"/></svg>"
  },
  {
    "id": "link",
    "name": "Link",
    "category": "Actions & Controls",
    "space": "Gemini Style Icons",
    "tags": [
      "Gemini Style Icons",
      "monoline",
      "gemini",
      "actions",
      "controls",
      "link"
    ],
    "staticSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M10 13.5a4.2 4.2 0 0 0 6.2.4l2.4-2.4a4.2 4.2 0 0 0-6-6L11.2 7\"/><path d=\"M14 10.5a4.2 4.2 0 0 0-6.2-.4l-2.4 2.4a4.2 4.2 0 0 0 6 6l1.4-1.4\"/></svg>",
    "animatedSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"overflow:visible\"><style>@keyframes ml-slide-xy{0%,100%{transform:translate(0,0)}50%{transform:translate(1.6px,-1.6px)}}.anim-slide-xy{transform-box:fill-box;transform-origin:center;animation:ml-slide-xy 1.2s ease-in-out infinite}</style><path class=\"anim-slide-xy\" d=\"M10 13.5a4.2 4.2 0 0 0 6.2.4l2.4-2.4a4.2 4.2 0 0 0-6-6L11.2 7\"/><path d=\"M14 10.5a4.2 4.2 0 0 0-6.2-.4l-2.4 2.4a4.2 4.2 0 0 0 6 6l1.4-1.4\"/></svg>"
  },
  {
    "id": "bookmark",
    "name": "Bookmark",
    "category": "Actions & Controls",
    "space": "Gemini Style Icons",
    "tags": [
      "Gemini Style Icons",
      "monoline",
      "gemini",
      "actions",
      "controls",
      "bookmark"
    ],
    "staticSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M6.5 4.5A1.5 1.5 0 0 1 8 3h8a1.5 1.5 0 0 1 1.5 1.5v16l-5.5-3.8L6.5 20.5v-16Z\"/></svg>",
    "animatedSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"overflow:visible\"><style>@keyframes ml-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-1.8px)}}.anim-float{transform-box:fill-box;transform-origin:center;animation:ml-float 1.3s ease-in-out infinite}</style><path class=\"anim-float\" d=\"M6.5 4.5A1.5 1.5 0 0 1 8 3h8a1.5 1.5 0 0 1 1.5 1.5v16l-5.5-3.8L6.5 20.5v-16Z\"/></svg>"
  },
  {
    "id": "pin",
    "name": "Pin",
    "category": "Actions & Controls",
    "space": "Gemini Style Icons",
    "tags": [
      "Gemini Style Icons",
      "monoline",
      "gemini",
      "actions",
      "controls",
      "pin"
    ],
    "staticSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12 15v5.5\"/><path d=\"M8.5 4.5h7l-1 5.5 2.5 2.5v2H7v-2L9.5 10l-1-5.5Z\"/></svg>",
    "animatedSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"overflow:visible\"><style>@keyframes ml-down{0%,100%{transform:translateY(0)}50%{transform:translateY(2.2px)}}.anim-down{transform-box:fill-box;transform-origin:center;animation:ml-down 1s ease-in-out infinite}</style><g class=\"anim-down\"><path d=\"M12 15v5.5\"/><path d=\"M8.5 4.5h7l-1 5.5 2.5 2.5v2H7v-2L9.5 10l-1-5.5Z\"/></g></svg>"
  },
  {
    "id": "sparkles",
    "name": "Sparkles",
    "category": "AI & Communication",
    "space": "Gemini Style Icons",
    "tags": [
      "Gemini Style Icons",
      "monoline",
      "gemini",
      "ai",
      "communication",
      "sparkles"
    ],
    "staticSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M11 3.5 12.8 9l5.5 1.8-5.5 1.8L11 18l-1.8-5.4L3.7 10.8 9.2 9 11 3.5Z\"/><path d=\"M18.5 15l.7 2.1 2.1.7-2.1.7-.7 2.1-.7-2.1-2.1-.7 2.1-.7.7-2.1Z\"/></svg>",
    "animatedSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"overflow:visible\"><style>@keyframes ml-pulse{0%,100%{transform:scale(1)}20%{transform:scale(1.18)}35%{transform:scale(.96)}50%{transform:scale(1.14)}70%{transform:scale(1)}}.anim-pulse{transform-box:fill-box;transform-origin:center;animation:ml-pulse 1.3s ease-in-out infinite}@keyframes ml-pop{0%,100%{transform:scale(1);opacity:1}50%{transform:scale(.76);opacity:.65}}.anim-pop-1,.anim-pop-2,.anim-pop-3,.anim-pop-4{transform-box:fill-box;transform-origin:center}.anim-pop-1{animation:ml-pop 1.2s ease-in-out infinite 0s}.anim-pop-2{animation:ml-pop 1.2s ease-in-out infinite .15s}.anim-pop-3{animation:ml-pop 1.2s ease-in-out infinite .3s}.anim-pop-4{animation:ml-pop 1.2s ease-in-out infinite .45s}</style><path class=\"anim-pulse\" d=\"M11 3.5 12.8 9l5.5 1.8-5.5 1.8L11 18l-1.8-5.4L3.7 10.8 9.2 9 11 3.5Z\"/><path class=\"anim-pop-2\" d=\"M18.5 15l.7 2.1 2.1.7-2.1.7-.7 2.1-.7-2.1-2.1-.7 2.1-.7.7-2.1Z\"/></svg>"
  },
  {
    "id": "chat-bubble",
    "name": "Chat Bubble",
    "category": "AI & Communication",
    "space": "Gemini Style Icons",
    "tags": [
      "Gemini Style Icons",
      "monoline",
      "gemini",
      "ai",
      "communication",
      "chat",
      "bubble"
    ],
    "staticSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M20 11.5a7.8 7.8 0 0 1-8 7.7 8.4 8.4 0 0 1-3.6-.8L4 20l1.3-3.8A7.6 7.6 0 0 1 4 11.5a7.8 7.8 0 0 1 8-7.7 7.8 7.8 0 0 1 8 7.7Z\"/><circle cx=\"9\" cy=\"11.5\" r=\"0.9\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"12\" cy=\"11.5\" r=\"0.9\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"15\" cy=\"11.5\" r=\"0.9\" fill=\"currentColor\" stroke=\"none\"/></svg>",
    "animatedSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"overflow:visible\"><style>@keyframes ml-dot{0%,100%{transform:translateY(0)}40%{transform:translateY(-2.4px)}}.anim-dot-1,.anim-dot-2,.anim-dot-3{transform-box:fill-box;transform-origin:center}.anim-dot-1{animation:ml-dot 1s ease-in-out infinite 0s}.anim-dot-2{animation:ml-dot 1s ease-in-out infinite .16s}.anim-dot-3{animation:ml-dot 1s ease-in-out infinite .32s}</style><path d=\"M20 11.5a7.8 7.8 0 0 1-8 7.7 8.4 8.4 0 0 1-3.6-.8L4 20l1.3-3.8A7.6 7.6 0 0 1 4 11.5a7.8 7.8 0 0 1 8-7.7 7.8 7.8 0 0 1 8 7.7Z\"/><circle class=\"anim-dot-1\" cx=\"9\" cy=\"11.5\" r=\"0.9\" fill=\"currentColor\" stroke=\"none\"/><circle class=\"anim-dot-2\" cx=\"12\" cy=\"11.5\" r=\"0.9\" fill=\"currentColor\" stroke=\"none\"/><circle class=\"anim-dot-3\" cx=\"15\" cy=\"11.5\" r=\"0.9\" fill=\"currentColor\" stroke=\"none\"/></svg>"
  },
  {
    "id": "send-plane",
    "name": "Send Plane",
    "category": "AI & Communication",
    "space": "Gemini Style Icons",
    "tags": [
      "Gemini Style Icons",
      "monoline",
      "gemini",
      "ai",
      "communication",
      "send",
      "plane"
    ],
    "staticSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M20.5 3.5 10.5 13.5\"/><path d=\"m20.5 3.5-6.3 17-3.7-7-7-3.7 17-6.3Z\"/></svg>",
    "animatedSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"overflow:visible\"><style>@keyframes ml-fly{0%,100%{transform:translate(0,0)}50%{transform:translate(2px,-2px)}}.anim-fly{transform-box:fill-box;transform-origin:center;animation:ml-fly 1.1s ease-in-out infinite}</style><g class=\"anim-fly\"><path d=\"M20.5 3.5 10.5 13.5\"/><path d=\"m20.5 3.5-6.3 17-3.7-7-7-3.7 17-6.3Z\"/></g></svg>"
  },
  {
    "id": "bell",
    "name": "Bell",
    "category": "AI & Communication",
    "space": "Gemini Style Icons",
    "tags": [
      "Gemini Style Icons",
      "monoline",
      "gemini",
      "ai",
      "communication",
      "bell"
    ],
    "staticSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M6 10a6 6 0 1 1 12 0c0 4.2 1.8 5.8 1.8 5.8H4.2S6 14.2 6 10Z\"/><path d=\"M10 19.2a2.2 2.2 0 0 0 4 0\"/></svg>",
    "animatedSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"overflow:visible\"><style>@keyframes ml-ring{0%,100%{transform:rotate(0)}15%{transform:rotate(14deg)}30%{transform:rotate(-12deg)}45%{transform:rotate(9deg)}60%{transform:rotate(-7deg)}75%{transform:rotate(3deg)}}.anim-ring{transform-box:fill-box;transform-origin:top center;animation:ml-ring 1.4s ease-in-out infinite}</style><g class=\"anim-ring\"><path d=\"M6 10a6 6 0 1 1 12 0c0 4.2 1.8 5.8 1.8 5.8H4.2S6 14.2 6 10Z\"/><path d=\"M10 19.2a2.2 2.2 0 0 0 4 0\"/></g></svg>"
  },
  {
    "id": "mail",
    "name": "Mail",
    "category": "AI & Communication",
    "space": "Gemini Style Icons",
    "tags": [
      "Gemini Style Icons",
      "monoline",
      "gemini",
      "ai",
      "communication",
      "mail"
    ],
    "staticSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"3.5\" y=\"5.5\" width=\"17\" height=\"13\" rx=\"2.5\"/><path d=\"m4.5 7 7.5 5.5L19.5 7\"/></svg>",
    "animatedSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"overflow:visible\"><style>@keyframes ml-down{0%,100%{transform:translateY(0)}50%{transform:translateY(2.2px)}}.anim-down{transform-box:fill-box;transform-origin:center;animation:ml-down 1s ease-in-out infinite}</style><rect x=\"3.5\" y=\"5.5\" width=\"17\" height=\"13\" rx=\"2.5\"/><path class=\"anim-down\" d=\"m4.5 7 7.5 5.5L19.5 7\"/></svg>"
  },
  {
    "id": "mic",
    "name": "Mic",
    "category": "AI & Communication",
    "space": "Gemini Style Icons",
    "tags": [
      "Gemini Style Icons",
      "monoline",
      "gemini",
      "ai",
      "communication",
      "mic"
    ],
    "staticSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"9\" y=\"3.5\" width=\"6\" height=\"10\" rx=\"3\"/><path d=\"M5.5 11.5a6.5 6.5 0 0 0 13 0\"/><path d=\"M12 18v3\"/></svg>",
    "animatedSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"overflow:visible\"><style>@keyframes ml-pulse{0%,100%{transform:scale(1)}20%{transform:scale(1.18)}35%{transform:scale(.96)}50%{transform:scale(1.14)}70%{transform:scale(1)}}.anim-pulse{transform-box:fill-box;transform-origin:center;animation:ml-pulse 1.3s ease-in-out infinite}</style><rect class=\"anim-pulse\" x=\"9\" y=\"3.5\" width=\"6\" height=\"10\" rx=\"3\"/><path d=\"M5.5 11.5a6.5 6.5 0 0 0 13 0\"/><path d=\"M12 18v3\"/></svg>"
  },
  {
    "id": "heart",
    "name": "Heart",
    "category": "AI & Communication",
    "space": "Gemini Style Icons",
    "tags": [
      "Gemini Style Icons",
      "monoline",
      "gemini",
      "ai",
      "communication",
      "heart"
    ],
    "staticSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12 19.5s-7.5-4.7-7.5-10a4.3 4.3 0 0 1 7.5-2.8A4.3 4.3 0 0 1 19.5 9.5c0 5.3-7.5 10-7.5 10Z\"/></svg>",
    "animatedSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"overflow:visible\"><style>@keyframes ml-pulse{0%,100%{transform:scale(1)}20%{transform:scale(1.18)}35%{transform:scale(.96)}50%{transform:scale(1.14)}70%{transform:scale(1)}}.anim-pulse{transform-box:fill-box;transform-origin:center;animation:ml-pulse 1.3s ease-in-out infinite}</style><path class=\"anim-pulse\" d=\"M12 19.5s-7.5-4.7-7.5-10a4.3 4.3 0 0 1 7.5-2.8A4.3 4.3 0 0 1 19.5 9.5c0 5.3-7.5 10-7.5 10Z\"/></svg>"
  },
  {
    "id": "star",
    "name": "Star",
    "category": "AI & Communication",
    "space": "Gemini Style Icons",
    "tags": [
      "Gemini Style Icons",
      "monoline",
      "gemini",
      "ai",
      "communication",
      "star"
    ],
    "staticSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"m12 3.8 2.5 5.1 5.6.8-4.1 4 1 5.6-5-2.6-5 2.6 1-5.6-4.1-4 5.6-.8L12 3.8Z\"/></svg>",
    "animatedSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"overflow:visible\"><style>@keyframes ml-pulse{0%,100%{transform:scale(1)}20%{transform:scale(1.18)}35%{transform:scale(.96)}50%{transform:scale(1.14)}70%{transform:scale(1)}}.anim-pulse{transform-box:fill-box;transform-origin:center;animation:ml-pulse 1.3s ease-in-out infinite}</style><path class=\"anim-pulse\" d=\"m12 3.8 2.5 5.1 5.6.8-4.1 4 1 5.6-5-2.6-5 2.6 1-5.6-4.1-4 5.6-.8L12 3.8Z\"/></svg>"
  },
  {
    "id": "thumbs-up",
    "name": "Thumbs Up",
    "category": "AI & Communication",
    "space": "Gemini Style Icons",
    "tags": [
      "Gemini Style Icons",
      "monoline",
      "gemini",
      "ai",
      "communication",
      "thumbs",
      "up"
    ],
    "staticSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M7 11v9H4.5a1 1 0 0 1-1-1v-7a1 1 0 0 1 1-1H7Z\"/><path d=\"M7 11l3.2-6.4A1.7 1.7 0 0 1 13.3 5.5V9h4.6a2 2 0 0 1 2 2.4l-1.1 6.4a2.2 2.2 0 0 1-2.2 1.8H7\"/></svg>",
    "animatedSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"overflow:visible\"><style>@keyframes ml-wiggle{0%,100%{transform:rotate(0) translateY(0)}25%{transform:rotate(-9deg) translateY(-.8px)}75%{transform:rotate(9deg) translateY(-.8px)}}.anim-wiggle{transform-box:fill-box;transform-origin:center;animation:ml-wiggle 1.2s ease-in-out infinite}</style><g class=\"anim-wiggle\"><path d=\"M7 11v9H4.5a1 1 0 0 1-1-1v-7a1 1 0 0 1 1-1H7Z\"/><path d=\"M7 11l3.2-6.4A1.7 1.7 0 0 1 13.3 5.5V9h4.6a2 2 0 0 1 2 2.4l-1.1 6.4a2.2 2.2 0 0 1-2.2 1.8H7\"/></g></svg>"
  },
  {
    "id": "bot-ai",
    "name": "Bot AI",
    "category": "AI & Communication",
    "space": "Gemini Style Icons",
    "tags": [
      "Gemini Style Icons",
      "monoline",
      "gemini",
      "ai",
      "communication",
      "bot"
    ],
    "staticSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"4\" y=\"7.5\" width=\"16\" height=\"12\" rx=\"3.5\"/><path d=\"M12 7.5V4\"/><circle cx=\"12\" cy=\"3.5\" r=\"1\"/><circle cx=\"9.2\" cy=\"13.5\" r=\"1.1\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"14.8\" cy=\"13.5\" r=\"1.1\" fill=\"currentColor\" stroke=\"none\"/></svg>",
    "animatedSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"overflow:visible\"><style>@keyframes ml-blink{0%,49%,100%{opacity:1}50%,90%{opacity:.15}}.anim-blink{animation:ml-blink 1.1s step-end infinite}@keyframes ml-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-1.8px)}}.anim-float{transform-box:fill-box;transform-origin:center;animation:ml-float 1.3s ease-in-out infinite}</style><rect x=\"4\" y=\"7.5\" width=\"16\" height=\"12\" rx=\"3.5\"/><g class=\"anim-float\"><path d=\"M12 7.5V4\"/><circle cx=\"12\" cy=\"3.5\" r=\"1\"/></g><circle class=\"anim-blink\" cx=\"9.2\" cy=\"13.5\" r=\"1.1\" fill=\"currentColor\" stroke=\"none\"/><circle class=\"anim-blink\" cx=\"14.8\" cy=\"13.5\" r=\"1.1\" fill=\"currentColor\" stroke=\"none\"/></svg>"
  },
  {
    "id": "code-brackets",
    "name": "Code Brackets",
    "category": "Developer & System",
    "space": "Gemini Style Icons",
    "tags": [
      "Gemini Style Icons",
      "monoline",
      "gemini",
      "developer",
      "system",
      "code",
      "brackets"
    ],
    "staticSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"m8.5 7.5-4.5 4.5 4.5 4.5\"/><path d=\"m15.5 7.5 4.5 4.5-4.5 4.5\"/><path d=\"m13.5 5.5-3 13\"/></svg>",
    "animatedSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"overflow:visible\"><style>@keyframes ml-left{0%,100%{transform:translateX(0)}50%{transform:translateX(-2.4px)}}.anim-left{transform-box:fill-box;transform-origin:center;animation:ml-left 1s ease-in-out infinite}@keyframes ml-right{0%,100%{transform:translateX(0)}50%{transform:translateX(2.4px)}}.anim-right{transform-box:fill-box;transform-origin:center;animation:ml-right 1s ease-in-out infinite}</style><path class=\"anim-left\" d=\"m8.5 7.5-4.5 4.5 4.5 4.5\"/><path class=\"anim-right\" d=\"m15.5 7.5 4.5 4.5-4.5 4.5\"/><path d=\"m13.5 5.5-3 13\"/></svg>"
  },
  {
    "id": "terminal",
    "name": "Terminal",
    "category": "Developer & System",
    "space": "Gemini Style Icons",
    "tags": [
      "Gemini Style Icons",
      "monoline",
      "gemini",
      "developer",
      "system",
      "terminal"
    ],
    "staticSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"3.5\" y=\"4.5\" width=\"17\" height=\"15\" rx=\"3\"/><path d=\"m8 9.5 3 2.5-3 2.5\"/><path d=\"M13 14.5h3.5\"/></svg>",
    "animatedSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"overflow:visible\"><style>@keyframes ml-blink{0%,49%,100%{opacity:1}50%,90%{opacity:.15}}.anim-blink{animation:ml-blink 1.1s step-end infinite}</style><rect x=\"3.5\" y=\"4.5\" width=\"17\" height=\"15\" rx=\"3\"/><path d=\"m8 9.5 3 2.5-3 2.5\"/><path class=\"anim-blink\" d=\"M13 14.5h3.5\"/></svg>"
  },
  {
    "id": "git-branch",
    "name": "Git Branch",
    "category": "Developer & System",
    "space": "Gemini Style Icons",
    "tags": [
      "Gemini Style Icons",
      "monoline",
      "gemini",
      "developer",
      "system",
      "git",
      "branch"
    ],
    "staticSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"7\" cy=\"6\" r=\"2.2\"/><circle cx=\"7\" cy=\"18\" r=\"2.2\"/><circle cx=\"17\" cy=\"8.5\" r=\"2.2\"/><path d=\"M7 8.2v7.6\"/><path d=\"M17 10.7a5.5 5.5 0 0 1-5.5 5.5H9.2\"/></svg>",
    "animatedSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"overflow:visible\"><style>@keyframes ml-pop{0%,100%{transform:scale(1);opacity:1}50%{transform:scale(.76);opacity:.65}}.anim-pop-1,.anim-pop-2,.anim-pop-3,.anim-pop-4{transform-box:fill-box;transform-origin:center}.anim-pop-1{animation:ml-pop 1.2s ease-in-out infinite 0s}.anim-pop-2{animation:ml-pop 1.2s ease-in-out infinite .15s}.anim-pop-3{animation:ml-pop 1.2s ease-in-out infinite .3s}.anim-pop-4{animation:ml-pop 1.2s ease-in-out infinite .45s}</style><circle class=\"anim-pop-1\" cx=\"7\" cy=\"6\" r=\"2.2\"/><circle class=\"anim-pop-3\" cx=\"7\" cy=\"18\" r=\"2.2\"/><circle class=\"anim-pop-2\" cx=\"17\" cy=\"8.5\" r=\"2.2\"/><path d=\"M7 8.2v7.6\"/><path d=\"M17 10.7a5.5 5.5 0 0 1-5.5 5.5H9.2\"/></svg>"
  },
  {
    "id": "database",
    "name": "Database",
    "category": "Developer & System",
    "space": "Gemini Style Icons",
    "tags": [
      "Gemini Style Icons",
      "monoline",
      "gemini",
      "developer",
      "system",
      "database"
    ],
    "staticSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><ellipse cx=\"12\" cy=\"6.2\" rx=\"7.5\" ry=\"2.7\"/><path d=\"M4.5 6.2v11.6c0 1.5 3.4 2.7 7.5 2.7s7.5-1.2 7.5-2.7V6.2\"/><path d=\"M4.5 12c0 1.5 3.4 2.7 7.5 2.7s7.5-1.2 7.5-2.7\"/></svg>",
    "animatedSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"overflow:visible\"><style>@keyframes ml-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-1.8px)}}.anim-float{transform-box:fill-box;transform-origin:center;animation:ml-float 1.3s ease-in-out infinite}</style><ellipse class=\"anim-float\" cx=\"12\" cy=\"6.2\" rx=\"7.5\" ry=\"2.7\"/><path d=\"M4.5 6.2v11.6c0 1.5 3.4 2.7 7.5 2.7s7.5-1.2 7.5-2.7V6.2\"/><path d=\"M4.5 12c0 1.5 3.4 2.7 7.5 2.7s7.5-1.2 7.5-2.7\"/></svg>"
  },
  {
    "id": "cpu-chip",
    "name": "CPU Chip",
    "category": "Developer & System",
    "space": "Gemini Style Icons",
    "tags": [
      "Gemini Style Icons",
      "monoline",
      "gemini",
      "developer",
      "system",
      "cpu",
      "chip"
    ],
    "staticSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"6.5\" y=\"6.5\" width=\"11\" height=\"11\" rx=\"2\"/><rect x=\"10\" y=\"10\" width=\"4\" height=\"4\" rx=\"0.8\"/><path d=\"M9.5 3.5v3M14.5 3.5v3M9.5 17.5v3M14.5 17.5v3M3.5 9.5h3M3.5 14.5h3M17.5 9.5h3M17.5 14.5h3\"/></svg>",
    "animatedSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"overflow:visible\"><style>@keyframes ml-pulse{0%,100%{transform:scale(1)}20%{transform:scale(1.18)}35%{transform:scale(.96)}50%{transform:scale(1.14)}70%{transform:scale(1)}}.anim-pulse{transform-box:fill-box;transform-origin:center;animation:ml-pulse 1.3s ease-in-out infinite}</style><rect x=\"6.5\" y=\"6.5\" width=\"11\" height=\"11\" rx=\"2\"/><rect class=\"anim-pulse\" x=\"10\" y=\"10\" width=\"4\" height=\"4\" rx=\"0.8\"/><path d=\"M9.5 3.5v3M14.5 3.5v3M9.5 17.5v3M14.5 17.5v3M3.5 9.5h3M3.5 14.5h3M17.5 9.5h3M17.5 14.5h3\"/></svg>"
  },
  {
    "id": "globe",
    "name": "Globe",
    "category": "Developer & System",
    "space": "Gemini Style Icons",
    "tags": [
      "Gemini Style Icons",
      "monoline",
      "gemini",
      "developer",
      "system",
      "globe"
    ],
    "staticSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"12\" cy=\"12\" r=\"8.5\"/><ellipse cx=\"12\" cy=\"12\" rx=\"3.8\" ry=\"8.5\"/><path d=\"M3.8 12h16.4\"/></svg>",
    "animatedSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"overflow:visible\"><style>@keyframes ml-spin{from{transform:rotate(0)}to{transform:rotate(360deg)}}.anim-spin{transform-box:fill-box;transform-origin:center;animation:ml-spin 2.2s linear infinite}.anim-spin-slow{transform-box:fill-box;transform-origin:center;animation:ml-spin 4s linear infinite}.anim-clock-hand{transform-box:view-box;transform-origin:12px 12px;animation:ml-spin 2.4s linear infinite}</style><g class=\"anim-spin-slow\"><circle cx=\"12\" cy=\"12\" r=\"8.5\"/><ellipse cx=\"12\" cy=\"12\" rx=\"3.8\" ry=\"8.5\"/><path d=\"M3.8 12h16.4\"/></g></svg>"
  },
  {
    "id": "layers",
    "name": "Layers",
    "category": "Navigation & Layout",
    "space": "Gemini Style Icons",
    "tags": [
      "Gemini Style Icons",
      "monoline",
      "gemini",
      "navigation",
      "layout",
      "layers"
    ],
    "staticSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12 4 3.5 8.5 12 13l8.5-4.5L12 4Z\"/><path d=\"M3.5 12.5 12 17l8.5-4.5\"/><path d=\"M3.5 16.5 12 21l8.5-4.5\"/></svg>",
    "animatedSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"overflow:visible\"><style>@keyframes ml-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-1.8px)}}.anim-float{transform-box:fill-box;transform-origin:center;animation:ml-float 1.3s ease-in-out infinite}@keyframes ml-down{0%,100%{transform:translateY(0)}50%{transform:translateY(2.2px)}}.anim-down{transform-box:fill-box;transform-origin:center;animation:ml-down 1s ease-in-out infinite}</style><path class=\"anim-float\" d=\"M12 4 3.5 8.5 12 13l8.5-4.5L12 4Z\"/><path d=\"M3.5 12.5 12 17l8.5-4.5\"/><path class=\"anim-down\" d=\"M3.5 16.5 12 21l8.5-4.5\"/></svg>"
  },
  {
    "id": "command-key",
    "name": "Command Key",
    "category": "Developer & System",
    "space": "Gemini Style Icons",
    "tags": [
      "Gemini Style Icons",
      "monoline",
      "gemini",
      "developer",
      "system",
      "command",
      "key"
    ],
    "staticSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M15 6a3 3 0 1 1 3 3H6a3 3 0 1 1 3-3v12a3 3 0 1 1-3-3h12a3 3 0 1 1-3 3V6Z\"/></svg>",
    "animatedSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"overflow:visible\"><style>@keyframes ml-plus{0%,100%{transform:rotate(0) scale(1)}50%{transform:rotate(90deg) scale(1.08)}}.anim-plus{transform-box:fill-box;transform-origin:center;animation:ml-plus 1.4s cubic-bezier(.34,1.56,.64,1) infinite}</style><path class=\"anim-plus\" d=\"M15 6a3 3 0 1 1 3 3H6a3 3 0 1 1 3-3v12a3 3 0 1 1-3-3h12a3 3 0 1 1-3 3V6Z\"/></svg>"
  },
  {
    "id": "folder",
    "name": "Folder",
    "category": "Developer & System",
    "space": "Gemini Style Icons",
    "tags": [
      "Gemini Style Icons",
      "monoline",
      "gemini",
      "developer",
      "system",
      "folder"
    ],
    "staticSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M3.5 7A2.5 2.5 0 0 1 6 4.5h3.6l2 2.3H18A2.5 2.5 0 0 1 20.5 9.3v8.2A2.5 2.5 0 0 1 18 20H6a2.5 2.5 0 0 1-2.5-2.5V7Z\"/></svg>",
    "animatedSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"overflow:visible\"><style>@keyframes ml-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-1.8px)}}.anim-float{transform-box:fill-box;transform-origin:center;animation:ml-float 1.3s ease-in-out infinite}</style><path class=\"anim-float\" d=\"M3.5 7A2.5 2.5 0 0 1 6 4.5h3.6l2 2.3H18A2.5 2.5 0 0 1 20.5 9.3v8.2A2.5 2.5 0 0 1 18 20H6a2.5 2.5 0 0 1-2.5-2.5V7Z\"/></svg>"
  },
  {
    "id": "file-code",
    "name": "File Code",
    "category": "Developer & System",
    "space": "Gemini Style Icons",
    "tags": [
      "Gemini Style Icons",
      "monoline",
      "gemini",
      "developer",
      "system",
      "file",
      "code"
    ],
    "staticSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M6.5 3.5h7.2L18.5 8.3v10.2a2 2 0 0 1-2 2h-10a2 2 0 0 1-2-2v-13a2 2 0 0 1 2-2Z\"/><path d=\"M13.5 3.5v5h5\"/><path d=\"M8.5 13h7\"/><path d=\"M8.5 16.5h4.5\"/></svg>",
    "animatedSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"overflow:visible\"><style>@keyframes ml-right{0%,100%{transform:translateX(0)}50%{transform:translateX(2.4px)}}.anim-right{transform-box:fill-box;transform-origin:center;animation:ml-right 1s ease-in-out infinite}</style><path d=\"M6.5 3.5h7.2L18.5 8.3v10.2a2 2 0 0 1-2 2h-10a2 2 0 0 1-2-2v-13a2 2 0 0 1 2-2Z\"/><path d=\"M13.5 3.5v5h5\"/><path class=\"anim-right\" d=\"M8.5 13h7\"/><path d=\"M8.5 16.5h4.5\"/></svg>"
  },
  {
    "id": "bug",
    "name": "Bug",
    "category": "Developer & System",
    "space": "Gemini Style Icons",
    "tags": [
      "Gemini Style Icons",
      "monoline",
      "gemini",
      "developer",
      "system",
      "bug"
    ],
    "staticSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"8\" y=\"8\" width=\"8\" height=\"11\" rx=\"4\"/><path d=\"M9.5 8V6.8a2.5 2.5 0 0 1 5 0V8\"/><path d=\"M4 11h4M16 11h4M4.5 16h3.8M15.7 16h3.8M8 13.5h8\"/></svg>",
    "animatedSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"overflow:visible\"><style>@keyframes ml-wiggle{0%,100%{transform:rotate(0) translateY(0)}25%{transform:rotate(-9deg) translateY(-.8px)}75%{transform:rotate(9deg) translateY(-.8px)}}.anim-wiggle{transform-box:fill-box;transform-origin:center;animation:ml-wiggle 1.2s ease-in-out infinite}</style><g class=\"anim-wiggle\"><rect x=\"8\" y=\"8\" width=\"8\" height=\"11\" rx=\"4\"/><path d=\"M9.5 8V6.8a2.5 2.5 0 0 1 5 0V8\"/><path d=\"M4 11h4M16 11h4M4.5 16h3.8M15.7 16h3.8M8 13.5h8\"/></g></svg>"
  },
  {
    "id": "cloud",
    "name": "Cloud",
    "category": "Developer & System",
    "space": "Gemini Style Icons",
    "tags": [
      "Gemini Style Icons",
      "monoline",
      "gemini",
      "developer",
      "system",
      "cloud"
    ],
    "staticSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M7.5 18.5h9.8a4.2 4.2 0 0 0 .8-8.3A5.8 5.8 0 0 0 7 8.4a4.5 4.5 0 0 0 .5 10.1Z\"/></svg>",
    "animatedSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"overflow:visible\"><style>@keyframes ml-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-1.8px)}}.anim-float{transform-box:fill-box;transform-origin:center;animation:ml-float 1.3s ease-in-out infinite}</style><path class=\"anim-float\" d=\"M7.5 18.5h9.8a4.2 4.2 0 0 0 .8-8.3A5.8 5.8 0 0 0 7 8.4a4.5 4.5 0 0 0 .5 10.1Z\"/></svg>"
  },
  {
    "id": "image-photo",
    "name": "Image Photo",
    "category": "Media & Creative",
    "space": "Gemini Style Icons",
    "tags": [
      "Gemini Style Icons",
      "monoline",
      "gemini",
      "media",
      "creative",
      "image",
      "photo"
    ],
    "staticSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"3.5\" y=\"4\" width=\"17\" height=\"16\" rx=\"3.5\"/><circle cx=\"9\" cy=\"9.5\" r=\"1.6\"/><path d=\"m20 15.5-4.5-4.5-6.5 6.5\"/><path d=\"m11.5 15-2.5-2.5-4.8 4.8\"/></svg>",
    "animatedSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"overflow:visible\"><style>@keyframes ml-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-1.8px)}}.anim-float{transform-box:fill-box;transform-origin:center;animation:ml-float 1.3s ease-in-out infinite}</style><rect x=\"3.5\" y=\"4\" width=\"17\" height=\"16\" rx=\"3.5\"/><circle class=\"anim-float\" cx=\"9\" cy=\"9.5\" r=\"1.6\"/><path d=\"m20 15.5-4.5-4.5-6.5 6.5\"/><path d=\"m11.5 15-2.5-2.5-4.8 4.8\"/></svg>"
  },
  {
    "id": "video-camera",
    "name": "Video Camera",
    "category": "Media & Creative",
    "space": "Gemini Style Icons",
    "tags": [
      "Gemini Style Icons",
      "monoline",
      "gemini",
      "media",
      "creative",
      "video",
      "camera"
    ],
    "staticSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"3.5\" y=\"6.5\" width=\"12.5\" height=\"11\" rx=\"2.5\"/><path d=\"m16 10.5 4.5-2.5v8L16 13.5\"/></svg>",
    "animatedSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"overflow:visible\"><style>@keyframes ml-right{0%,100%{transform:translateX(0)}50%{transform:translateX(2.4px)}}.anim-right{transform-box:fill-box;transform-origin:center;animation:ml-right 1s ease-in-out infinite}</style><rect x=\"3.5\" y=\"6.5\" width=\"12.5\" height=\"11\" rx=\"2.5\"/><path class=\"anim-right\" d=\"m16 10.5 4.5-2.5v8L16 13.5\"/></svg>"
  },
  {
    "id": "play-circle",
    "name": "Play Circle",
    "category": "Media & Creative",
    "space": "Gemini Style Icons",
    "tags": [
      "Gemini Style Icons",
      "monoline",
      "gemini",
      "media",
      "creative",
      "play",
      "circle"
    ],
    "staticSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"12\" cy=\"12\" r=\"8.5\"/><path d=\"M10.2 8.8 15.5 12l-5.3 3.2V8.8Z\"/></svg>",
    "animatedSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"overflow:visible\"><style>@keyframes ml-right{0%,100%{transform:translateX(0)}50%{transform:translateX(2.4px)}}.anim-right{transform-box:fill-box;transform-origin:center;animation:ml-right 1s ease-in-out infinite}</style><circle cx=\"12\" cy=\"12\" r=\"8.5\"/><path class=\"anim-right\" d=\"M10.2 8.8 15.5 12l-5.3 3.2V8.8Z\"/></svg>"
  },
  {
    "id": "volume-sound",
    "name": "Volume Sound",
    "category": "Media & Creative",
    "space": "Gemini Style Icons",
    "tags": [
      "Gemini Style Icons",
      "monoline",
      "gemini",
      "media",
      "creative",
      "volume",
      "sound"
    ],
    "staticSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M11 6.5 6.8 9.8H4a1 1 0 0 0-1 1v2.4a1 1 0 0 0 1 1h2.8L11 17.5V6.5Z\"/><path d=\"M15 9.2a4 4 0 0 1 0 5.6\"/><path d=\"M17.8 6.8a7.5 7.5 0 0 1 0 10.4\"/></svg>",
    "animatedSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"overflow:visible\"><style>@keyframes ml-pop{0%,100%{transform:scale(1);opacity:1}50%{transform:scale(.76);opacity:.65}}.anim-pop-1,.anim-pop-2,.anim-pop-3,.anim-pop-4{transform-box:fill-box;transform-origin:center}.anim-pop-1{animation:ml-pop 1.2s ease-in-out infinite 0s}.anim-pop-2{animation:ml-pop 1.2s ease-in-out infinite .15s}.anim-pop-3{animation:ml-pop 1.2s ease-in-out infinite .3s}.anim-pop-4{animation:ml-pop 1.2s ease-in-out infinite .45s}</style><path d=\"M11 6.5 6.8 9.8H4a1 1 0 0 0-1 1v2.4a1 1 0 0 0 1 1h2.8L11 17.5V6.5Z\"/><path class=\"anim-pop-1\" d=\"M15 9.2a4 4 0 0 1 0 5.6\"/><path class=\"anim-pop-2\" d=\"M17.8 6.8a7.5 7.5 0 0 1 0 10.4\"/></svg>"
  },
  {
    "id": "palette-design",
    "name": "Palette Design",
    "category": "Media & Creative",
    "space": "Gemini Style Icons",
    "tags": [
      "Gemini Style Icons",
      "monoline",
      "gemini",
      "media",
      "creative",
      "palette",
      "design"
    ],
    "staticSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12 3.5a8.5 8.5 0 0 0 0 17h1.4a2 2 0 0 0 1.5-3.3 1.7 1.7 0 0 1 1.3-2.7h1.8A2.5 2.5 0 0 0 20.5 12 8.5 8.5 0 0 0 12 3.5Z\"/><circle cx=\"8\" cy=\"11\" r=\"1\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"11\" cy=\"7.5\" r=\"1\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"15.5\" cy=\"8.5\" r=\"1\" fill=\"currentColor\" stroke=\"none\"/></svg>",
    "animatedSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"overflow:visible\"><style>@keyframes ml-wiggle{0%,100%{transform:rotate(0) translateY(0)}25%{transform:rotate(-9deg) translateY(-.8px)}75%{transform:rotate(9deg) translateY(-.8px)}}.anim-wiggle{transform-box:fill-box;transform-origin:center;animation:ml-wiggle 1.2s ease-in-out infinite}</style><g class=\"anim-wiggle\"><path d=\"M12 3.5a8.5 8.5 0 0 0 0 17h1.4a2 2 0 0 0 1.5-3.3 1.7 1.7 0 0 1 1.3-2.7h1.8A2.5 2.5 0 0 0 20.5 12 8.5 8.5 0 0 0 12 3.5Z\"/><circle cx=\"8\" cy=\"11\" r=\"1\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"11\" cy=\"7.5\" r=\"1\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"15.5\" cy=\"8.5\" r=\"1\" fill=\"currentColor\" stroke=\"none\"/></g></svg>"
  },
  {
    "id": "camera",
    "name": "Camera",
    "category": "Media & Creative",
    "space": "Gemini Style Icons",
    "tags": [
      "Gemini Style Icons",
      "monoline",
      "gemini",
      "media",
      "creative",
      "camera"
    ],
    "staticSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M4 9a2.5 2.5 0 0 1 2.5-2.5h1.8l1.2-2h5l1.2 2h1.8A2.5 2.5 0 0 1 20 9v8.5A2.5 2.5 0 0 1 17.5 20h-11A2.5 2.5 0 0 1 4 17.5V9Z\"/><circle cx=\"12\" cy=\"13\" r=\"3.2\"/></svg>",
    "animatedSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"overflow:visible\"><style>@keyframes ml-pop{0%,100%{transform:scale(1);opacity:1}50%{transform:scale(.76);opacity:.65}}.anim-pop-1,.anim-pop-2,.anim-pop-3,.anim-pop-4{transform-box:fill-box;transform-origin:center}.anim-pop-1{animation:ml-pop 1.2s ease-in-out infinite 0s}.anim-pop-2{animation:ml-pop 1.2s ease-in-out infinite .15s}.anim-pop-3{animation:ml-pop 1.2s ease-in-out infinite .3s}.anim-pop-4{animation:ml-pop 1.2s ease-in-out infinite .45s}</style><path d=\"M4 9a2.5 2.5 0 0 1 2.5-2.5h1.8l1.2-2h5l1.2 2h1.8A2.5 2.5 0 0 1 20 9v8.5A2.5 2.5 0 0 1 17.5 20h-11A2.5 2.5 0 0 1 4 17.5V9Z\"/><circle class=\"anim-pop-1\" cx=\"12\" cy=\"13\" r=\"3.2\"/></svg>"
  },
  {
    "id": "settings-gear",
    "name": "Settings Gear",
    "category": "Developer & System",
    "space": "Gemini Style Icons",
    "tags": [
      "Gemini Style Icons",
      "monoline",
      "gemini",
      "developer",
      "system",
      "settings",
      "gear"
    ],
    "staticSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"12\" cy=\"12\" r=\"3\"/><path d=\"M19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-1.8-.3 1.6 1.6 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.6 1.6 0 0 0-1-1.5 1.6 1.6 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.6 1.6 0 0 0 .3-1.8 1.6 1.6 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.6 1.6 0 0 0 1.5-1 1.6 1.6 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.6 1.6 0 0 0 1.8.3h.1a1.6 1.6 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.6 1.6 0 0 0 1 1.5 1.6 1.6 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0-.3 1.8v.1a1.6 1.6 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.6 1.6 0 0 0-1.5 1Z\"/></svg>",
    "animatedSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"overflow:visible\"><style>@keyframes ml-spin{from{transform:rotate(0)}to{transform:rotate(360deg)}}.anim-spin{transform-box:fill-box;transform-origin:center;animation:ml-spin 2.2s linear infinite}.anim-spin-slow{transform-box:fill-box;transform-origin:center;animation:ml-spin 4s linear infinite}.anim-clock-hand{transform-box:view-box;transform-origin:12px 12px;animation:ml-spin 2.4s linear infinite}</style><g class=\"anim-spin-slow\"><circle cx=\"12\" cy=\"12\" r=\"3\"/><path d=\"M19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-1.8-.3 1.6 1.6 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.6 1.6 0 0 0-1-1.5 1.6 1.6 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.6 1.6 0 0 0 .3-1.8 1.6 1.6 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.6 1.6 0 0 0 1.5-1 1.6 1.6 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.6 1.6 0 0 0 1.8.3h.1a1.6 1.6 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.6 1.6 0 0 0 1 1.5 1.6 1.6 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0-.3 1.8v.1a1.6 1.6 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.6 1.6 0 0 0-1.5 1Z\"/></g></svg>"
  },
  {
    "id": "user-profile",
    "name": "User Profile",
    "category": "Workspace & Utility",
    "space": "Gemini Style Icons",
    "tags": [
      "Gemini Style Icons",
      "monoline",
      "gemini",
      "workspace",
      "utility",
      "user",
      "profile"
    ],
    "staticSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"12\" cy=\"8\" r=\"3.8\"/><path d=\"M5 19.5a7 7 0 0 1 14 0\"/></svg>",
    "animatedSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"overflow:visible\"><style>@keyframes ml-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-1.8px)}}.anim-float{transform-box:fill-box;transform-origin:center;animation:ml-float 1.3s ease-in-out infinite}</style><circle class=\"anim-float\" cx=\"12\" cy=\"8\" r=\"3.8\"/><path d=\"M5 19.5a7 7 0 0 1 14 0\"/></svg>"
  },
  {
    "id": "lock-security",
    "name": "Lock Security",
    "category": "Developer & System",
    "space": "Gemini Style Icons",
    "tags": [
      "Gemini Style Icons",
      "monoline",
      "gemini",
      "developer",
      "system",
      "lock",
      "security"
    ],
    "staticSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"5\" y=\"10.5\" width=\"14\" height=\"10\" rx=\"2.5\"/><path d=\"M8.5 10.5V7.5a3.5 3.5 0 0 1 7 0v3\"/><circle cx=\"12\" cy=\"15.5\" r=\"1\" fill=\"currentColor\" stroke=\"none\"/></svg>",
    "animatedSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"overflow:visible\"><style>@keyframes ml-up{0%,100%{transform:translateY(0)}50%{transform:translateY(-2.2px)}}.anim-up{transform-box:fill-box;transform-origin:center;animation:ml-up 1s ease-in-out infinite}</style><rect x=\"5\" y=\"10.5\" width=\"14\" height=\"10\" rx=\"2.5\"/><path class=\"anim-up\" d=\"M8.5 10.5V7.5a3.5 3.5 0 0 1 7 0v3\"/><circle cx=\"12\" cy=\"15.5\" r=\"1\" fill=\"currentColor\" stroke=\"none\"/></svg>"
  },
  {
    "id": "shield-check",
    "name": "Shield Check",
    "category": "Developer & System",
    "space": "Gemini Style Icons",
    "tags": [
      "Gemini Style Icons",
      "monoline",
      "gemini",
      "developer",
      "system",
      "shield",
      "check"
    ],
    "staticSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12 3.5 5 6.5v5.2c0 4.6 3 7.8 7 8.8 4-1 7-4.2 7-8.8V6.5l-7-3Z\"/><path d=\"m9.2 12.2 2 2 3.8-4\"/></svg>",
    "animatedSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"overflow:visible\"><style>@keyframes ml-draw{0%{stroke-dashoffset:24}55%,100%{stroke-dashoffset:0}}.anim-draw{stroke-dasharray:24;animation:ml-draw 1.4s ease-out infinite}</style><path d=\"M12 3.5 5 6.5v5.2c0 4.6 3 7.8 7 8.8 4-1 7-4.2 7-8.8V6.5l-7-3Z\"/><path class=\"anim-draw\" d=\"m9.2 12.2 2 2 3.8-4\"/></svg>"
  },
  {
    "id": "eye-view",
    "name": "Eye View",
    "category": "Workspace & Utility",
    "space": "Gemini Style Icons",
    "tags": [
      "Gemini Style Icons",
      "monoline",
      "gemini",
      "workspace",
      "utility",
      "eye",
      "view"
    ],
    "staticSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M2.8 12s3.4-6.5 9.2-6.5S21.2 12 21.2 12s-3.4 6.5-9.2 6.5S2.8 12 2.8 12Z\"/><circle cx=\"12\" cy=\"12\" r=\"2.6\"/></svg>",
    "animatedSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"overflow:visible\"><style>@keyframes ml-blink{0%,49%,100%{opacity:1}50%,90%{opacity:.15}}.anim-blink{animation:ml-blink 1.1s step-end infinite}</style><path d=\"M2.8 12s3.4-6.5 9.2-6.5S21.2 12 21.2 12s-3.4 6.5-9.2 6.5S2.8 12 2.8 12Z\"/><circle class=\"anim-blink\" cx=\"12\" cy=\"12\" r=\"2.6\"/></svg>"
  },
  {
    "id": "sun-light",
    "name": "Sun Light",
    "category": "Workspace & Utility",
    "space": "Gemini Style Icons",
    "tags": [
      "Gemini Style Icons",
      "monoline",
      "gemini",
      "workspace",
      "utility",
      "sun",
      "light"
    ],
    "staticSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"12\" cy=\"12\" r=\"4\"/><path d=\"M12 3v2M12 19v2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M3 12h2M19 12h2M5.6 18.4 7 17M17 7l1.4-1.4\"/></svg>",
    "animatedSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"overflow:visible\"><style>@keyframes ml-spin{from{transform:rotate(0)}to{transform:rotate(360deg)}}.anim-spin{transform-box:fill-box;transform-origin:center;animation:ml-spin 2.2s linear infinite}.anim-spin-slow{transform-box:fill-box;transform-origin:center;animation:ml-spin 4s linear infinite}.anim-clock-hand{transform-box:view-box;transform-origin:12px 12px;animation:ml-spin 2.4s linear infinite}</style><circle cx=\"12\" cy=\"12\" r=\"4\"/><g class=\"anim-spin-slow\"><path d=\"M12 3v2M12 19v2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M3 12h2M19 12h2M5.6 18.4 7 17M17 7l1.4-1.4\"/></g></svg>"
  },
  {
    "id": "moon-dark",
    "name": "Moon Dark",
    "category": "Workspace & Utility",
    "space": "Gemini Style Icons",
    "tags": [
      "Gemini Style Icons",
      "monoline",
      "gemini",
      "workspace",
      "utility",
      "moon",
      "dark"
    ],
    "staticSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M19.5 14.2A7.8 7.8 0 1 1 9.8 4.5a6.2 6.2 0 0 0 9.7 9.7Z\"/></svg>",
    "animatedSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"overflow:visible\"><style>@keyframes ml-wiggle{0%,100%{transform:rotate(0) translateY(0)}25%{transform:rotate(-9deg) translateY(-.8px)}75%{transform:rotate(9deg) translateY(-.8px)}}.anim-wiggle{transform-box:fill-box;transform-origin:center;animation:ml-wiggle 1.2s ease-in-out infinite}</style><path class=\"anim-wiggle\" d=\"M19.5 14.2A7.8 7.8 0 1 1 9.8 4.5a6.2 6.2 0 0 0 9.7 9.7Z\"/></svg>"
  },
  {
    "id": "zap-bolt",
    "name": "Zap Bolt",
    "category": "Developer & System",
    "space": "Gemini Style Icons",
    "tags": [
      "Gemini Style Icons",
      "monoline",
      "gemini",
      "developer",
      "system",
      "zap",
      "bolt"
    ],
    "staticSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M13.2 3.5 5.5 13h6l-1 7.5L18.5 11h-6l.7-7.5Z\"/></svg>",
    "animatedSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"overflow:visible\"><style>@keyframes ml-zap{0%,100%{transform:scale(1);opacity:1}25%{transform:scale(1.12);opacity:.7}50%{transform:scale(.95);opacity:1}75%{transform:scale(1.1);opacity:.8}}.anim-zap{transform-box:fill-box;transform-origin:center;animation:ml-zap 1s ease-in-out infinite}</style><path class=\"anim-zap\" d=\"M13.2 3.5 5.5 13h6l-1 7.5L18.5 11h-6l.7-7.5Z\"/></svg>"
  },
  {
    "id": "calendar",
    "name": "Calendar",
    "category": "Workspace & Utility",
    "space": "Gemini Style Icons",
    "tags": [
      "Gemini Style Icons",
      "monoline",
      "gemini",
      "workspace",
      "utility",
      "calendar"
    ],
    "staticSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"4\" y=\"5.5\" width=\"16\" height=\"14.5\" rx=\"3\"/><path d=\"M8.5 3.5v4M15.5 3.5v4M4 10h16\"/><circle cx=\"9\" cy=\"14\" r=\"1\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"12\" cy=\"14\" r=\"1\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"15\" cy=\"14\" r=\"1\" fill=\"currentColor\" stroke=\"none\"/></svg>",
    "animatedSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"overflow:visible\"><style>@keyframes ml-pop{0%,100%{transform:scale(1);opacity:1}50%{transform:scale(.76);opacity:.65}}.anim-pop-1,.anim-pop-2,.anim-pop-3,.anim-pop-4{transform-box:fill-box;transform-origin:center}.anim-pop-1{animation:ml-pop 1.2s ease-in-out infinite 0s}.anim-pop-2{animation:ml-pop 1.2s ease-in-out infinite .15s}.anim-pop-3{animation:ml-pop 1.2s ease-in-out infinite .3s}.anim-pop-4{animation:ml-pop 1.2s ease-in-out infinite .45s}</style><rect x=\"4\" y=\"5.5\" width=\"16\" height=\"14.5\" rx=\"3\"/><path d=\"M8.5 3.5v4M15.5 3.5v4M4 10h16\"/><circle class=\"anim-pop-1\" cx=\"9\" cy=\"14\" r=\"1\" fill=\"currentColor\" stroke=\"none\"/><circle class=\"anim-pop-2\" cx=\"12\" cy=\"14\" r=\"1\" fill=\"currentColor\" stroke=\"none\"/><circle class=\"anim-pop-3\" cx=\"15\" cy=\"14\" r=\"1\" fill=\"currentColor\" stroke=\"none\"/></svg>"
  },
  {
    "id": "chart-bar",
    "name": "Chart Bar",
    "category": "Workspace & Utility",
    "space": "Gemini Style Icons",
    "tags": [
      "Gemini Style Icons",
      "monoline",
      "gemini",
      "workspace",
      "utility",
      "chart",
      "bar"
    ],
    "staticSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M4.5 19.5h15\"/><path d=\"M7.5 19.5v-5.5\"/><path d=\"M12 19.5v-11\"/><path d=\"M16.5 19.5v-8\"/></svg>",
    "animatedSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"overflow:visible\"><style>@keyframes ml-up{0%,100%{transform:translateY(0)}50%{transform:translateY(-2.2px)}}.anim-up{transform-box:fill-box;transform-origin:center;animation:ml-up 1s ease-in-out infinite}@keyframes ml-pop{0%,100%{transform:scale(1);opacity:1}50%{transform:scale(.76);opacity:.65}}.anim-pop-1,.anim-pop-2,.anim-pop-3,.anim-pop-4{transform-box:fill-box;transform-origin:center}.anim-pop-1{animation:ml-pop 1.2s ease-in-out infinite 0s}.anim-pop-2{animation:ml-pop 1.2s ease-in-out infinite .15s}.anim-pop-3{animation:ml-pop 1.2s ease-in-out infinite .3s}.anim-pop-4{animation:ml-pop 1.2s ease-in-out infinite .45s}</style><path d=\"M4.5 19.5h15\"/><path class=\"anim-pop-1\" d=\"M7.5 19.5v-5.5\"/><path class=\"anim-pop-2\" d=\"M12 19.5v-11\"/><path class=\"anim-pop-3\" d=\"M16.5 19.5v-8\"/></svg>"
  },
  {
    "id": "credit-card",
    "name": "Credit Card",
    "category": "Workspace & Utility",
    "space": "Gemini Style Icons",
    "tags": [
      "Gemini Style Icons",
      "monoline",
      "gemini",
      "workspace",
      "utility",
      "credit",
      "card"
    ],
    "staticSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"3.5\" y=\"5.5\" width=\"17\" height=\"13\" rx=\"2.8\"/><path d=\"M3.5 10h17\"/><path d=\"M7.5 14.8h4\"/></svg>",
    "animatedSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"overflow:visible\"><style>@keyframes ml-right{0%,100%{transform:translateX(0)}50%{transform:translateX(2.4px)}}.anim-right{transform-box:fill-box;transform-origin:center;animation:ml-right 1s ease-in-out infinite}</style><rect x=\"3.5\" y=\"5.5\" width=\"17\" height=\"13\" rx=\"2.8\"/><path d=\"M3.5 10h17\"/><path class=\"anim-right\" d=\"M7.5 14.8h4\"/></svg>"
  },
  {
    "id": "shopping-bag",
    "name": "Shopping Bag",
    "category": "Workspace & Utility",
    "space": "Gemini Style Icons",
    "tags": [
      "Gemini Style Icons",
      "monoline",
      "gemini",
      "workspace",
      "utility",
      "shopping",
      "bag"
    ],
    "staticSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M5.5 8.5h13l1 10a2 2 0 0 1-2 2h-11a2 2 0 0 1-2-2l1-10Z\"/><path d=\"M9 8.5V7a3 3 0 0 1 6 0v1.5\"/></svg>",
    "animatedSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"overflow:visible\"><style>@keyframes ml-wiggle{0%,100%{transform:rotate(0) translateY(0)}25%{transform:rotate(-9deg) translateY(-.8px)}75%{transform:rotate(9deg) translateY(-.8px)}}.anim-wiggle{transform-box:fill-box;transform-origin:center;animation:ml-wiggle 1.2s ease-in-out infinite}</style><g class=\"anim-wiggle\"><path d=\"M5.5 8.5h13l1 10a2 2 0 0 1-2 2h-11a2 2 0 0 1-2-2l1-10Z\"/><path d=\"M9 8.5V7a3 3 0 0 1 6 0v1.5\"/></g></svg>"
  },
  {
    "id": "logout",
    "name": "Log Out",
    "category": "Actions & Controls",
    "space": "Gemini Style Icons",
    "tags": [
      "Gemini Style Icons",
      "monoline",
      "gemini",
      "actions",
      "controls",
      "logout"
    ],
    "staticSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M10.5 4.5H6.5A2.5 2.5 0 0 0 4 7v10a2.5 2.5 0 0 0 2.5 2.5h4\"/><path d=\"M15.5 8.5 19.5 12l-4 3.5\"/><path d=\"M19.5 12H9.5\"/></svg>",
    "animatedSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"overflow:visible\"><style>@keyframes ml-right{0%,100%{transform:translateX(0)}50%{transform:translateX(2.4px)}}.anim-right{transform-box:fill-box;transform-origin:center;animation:ml-right 1s ease-in-out infinite}</style><path d=\"M10.5 4.5H6.5A2.5 2.5 0 0 0 4 7v10a2.5 2.5 0 0 0 2.5 2.5h4\"/><g class=\"anim-right\"><path d=\"M15.5 8.5 19.5 12l-4 3.5\"/><path d=\"M19.5 12H9.5\"/></g></svg>"
  },
  {
    "id": "wifi",
    "name": "Wi-Fi",
    "category": "Developer & System",
    "space": "Gemini Style Icons",
    "tags": [
      "Gemini Style Icons",
      "monoline",
      "gemini",
      "developer",
      "system",
      "wifi"
    ],
    "staticSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M4.2 9.5a11.5 11.5 0 0 1 15.6 0\"/><path d=\"M7.2 12.8a7.2 7.2 0 0 1 9.6 0\"/><path d=\"M10 16a3 3 0 0 1 4 0\"/><circle cx=\"12\" cy=\"18.8\" r=\"1\" fill=\"currentColor\" stroke=\"none\"/></svg>",
    "animatedSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"overflow:visible\"><style>@keyframes ml-pop{0%,100%{transform:scale(1);opacity:1}50%{transform:scale(.76);opacity:.65}}.anim-pop-1,.anim-pop-2,.anim-pop-3,.anim-pop-4{transform-box:fill-box;transform-origin:center}.anim-pop-1{animation:ml-pop 1.2s ease-in-out infinite 0s}.anim-pop-2{animation:ml-pop 1.2s ease-in-out infinite .15s}.anim-pop-3{animation:ml-pop 1.2s ease-in-out infinite .3s}.anim-pop-4{animation:ml-pop 1.2s ease-in-out infinite .45s}</style><path class=\"anim-pop-3\" d=\"M4.2 9.5a11.5 11.5 0 0 1 15.6 0\"/><path class=\"anim-pop-2\" d=\"M7.2 12.8a7.2 7.2 0 0 1 9.6 0\"/><path class=\"anim-pop-1\" d=\"M10 16a3 3 0 0 1 4 0\"/><circle cx=\"12\" cy=\"18.8\" r=\"1\" fill=\"currentColor\" stroke=\"none\"/></svg>"
  },
  {
    "id": "map-pin",
    "name": "Map Pin",
    "category": "Navigation & Layout",
    "space": "Gemini Style Icons",
    "tags": [
      "Gemini Style Icons",
      "monoline",
      "gemini",
      "navigation",
      "layout",
      "map",
      "pin"
    ],
    "staticSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12 20.5s6.5-5.3 6.5-10a6.5 6.5 0 1 0-13 0c0 4.7 6.5 10 6.5 10Z\"/><circle cx=\"12\" cy=\"10.5\" r=\"2.2\"/></svg>",
    "animatedSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"overflow:visible\"><style>@keyframes ml-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-1.8px)}}.anim-float{transform-box:fill-box;transform-origin:center;animation:ml-float 1.3s ease-in-out infinite}</style><g class=\"anim-float\"><path d=\"M12 20.5s6.5-5.3 6.5-10a6.5 6.5 0 1 0-13 0c0 4.7 6.5 10 6.5 10Z\"/><circle cx=\"12\" cy=\"10.5\" r=\"2.2\"/></g></svg>"
  },
  {
    "id": "help-circle",
    "name": "Help Circle",
    "category": "AI & Communication",
    "space": "Gemini Style Icons",
    "tags": [
      "Gemini Style Icons",
      "monoline",
      "gemini",
      "ai",
      "communication",
      "help",
      "circle"
    ],
    "staticSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"12\" cy=\"12\" r=\"8.5\"/><path d=\"M9.5 9.5a2.6 2.6 0 0 1 5 .9c0 1.7-2.5 2.1-2.5 3.6\"/><circle cx=\"12\" cy=\"17\" r=\"0.9\" fill=\"currentColor\" stroke=\"none\"/></svg>",
    "animatedSvg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"overflow:visible\"><style>@keyframes ml-wiggle{0%,100%{transform:rotate(0) translateY(0)}25%{transform:rotate(-9deg) translateY(-.8px)}75%{transform:rotate(9deg) translateY(-.8px)}}.anim-wiggle{transform-box:fill-box;transform-origin:center;animation:ml-wiggle 1.2s ease-in-out infinite}</style><circle cx=\"12\" cy=\"12\" r=\"8.5\"/><g class=\"anim-wiggle\"><path d=\"M9.5 9.5a2.6 2.6 0 0 1 5 .9c0 1.7-2.5 2.1-2.5 3.6\"/><circle cx=\"12\" cy=\"17\" r=\"0.9\" fill=\"currentColor\" stroke=\"none\"/></g></svg>"
  }
];
