export interface PropDefinition {
  name: string;
  type: string;
  defaultValue?: string;
  description: string;
  required?: boolean;
}

export interface RegistryFileMeta {
  name: string;
  type: "components:ui" | "components:lib";
  content?: string;
}

export interface RegistryItemMeta {
  name: string;
  type?: "components:ui" | "components:lib";
  category:
    | "Heroes"
    | "Actions"
    | "Forms & Inputs"
    | "Overlays"
    | "Data Display"
    | "Navigation"
    | "Media & Layout"
    | "Backgrounds & Shaders"
    | "Cursors"
    | "Typing Cursor"
    | "Labs"
    | "Mobile App";
  title: string;
  description: string;
  tags?: string[];
  variants?: string[];
  dependencies?: string[];
  registryDependencies?: string[];
  aiPrompt?: string;
  usage?: string;
  props?: PropDefinition[];
  files: RegistryFileMeta[];
}

export const REGISTRY_META: Record<string, RegistryItemMeta> = {
  "button": {
    "name": "button",
    "category": "Actions",
    "title": "Button",
    "description": "Interactive button control supporting 7 semantic variants, 4 sizes, loading spinner, and icon slots.",
    "variants": [
      "default",
      "secondary",
      "outline",
      "ghost",
      "accent",
      "destructive",
      "link"
    ],
    "dependencies": [
      "clsx",
      "tailwind-merge"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { Button } from \"@/components/ui/button\";\n\nexport function ButtonDemo() {\n  return (\n    <div className=\"flex items-center gap-3\">\n      <Button variant=\"default\">Deploy</Button>\n      <Button variant=\"secondary\">Cancel</Button>\n      <Button variant=\"accent\" isLoading>Syncing</Button>\n    </div>\n  );\n}",
    "props": [
      {
        "name": "variant",
        "type": "'default' | 'secondary' | 'outline' | 'ghost' | 'accent' | 'destructive' | 'link'",
        "defaultValue": "'default'",
        "description": "Visual hierarchy and semantic color styling."
      },
      {
        "name": "size",
        "type": "'sm' | 'default' | 'lg' | 'icon'",
        "defaultValue": "'default'",
        "description": "Controls button dimensions and padding."
      },
      {
        "name": "isLoading",
        "type": "boolean",
        "defaultValue": "false",
        "description": "Replaces text with an animated SVG spinner and disables interaction."
      },
      {
        "name": "leftIcon",
        "type": "React.ReactNode",
        "defaultValue": "undefined",
        "description": "Icon rendered before the button label."
      },
      {
        "name": "rightIcon",
        "type": "React.ReactNode",
        "defaultValue": "undefined",
        "description": "Icon rendered after the button label."
      },
      {
        "name": "disabled",
        "type": "boolean",
        "defaultValue": "false",
        "description": "Disables interaction and reduces opacity."
      },
      {
        "name": "children",
        "type": "React.ReactNode",
        "required": true,
        "description": "Content rendered inside the button element."
      }
    ],
    "files": [
      {
        "name": "button.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "interactive",
      "minimal",
      "loader",
      "button"
    ]
  },
  "input": {
    "name": "input",
    "category": "Forms & Inputs",
    "title": "Input",
    "description": "Text field with start and end icon slots, labels, helper text, and error validation states.",
    "dependencies": [
      "clsx",
      "tailwind-merge"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { Input } from \"@/components/ui/input\";\nimport { Search } from \"lucide-react\";\n\nexport function InputDemo() {\n  return (\n    <Input\n      label=\"Project File\"\n      placeholder=\"e.g. package.json\"\n      startIcon={<Search className=\"h-4 w-4\" />}\n      helperText=\"Specify relative path to file\"\n    />\n  );\n}",
    "props": [
      {
        "name": "label",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Field label rendered above the input."
      },
      {
        "name": "error",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Validation error message that triggers error state styling."
      },
      {
        "name": "helperText",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Supplementary context or instructions below the input."
      },
      {
        "name": "startIcon",
        "type": "React.ReactNode",
        "defaultValue": "undefined",
        "description": "Icon slot positioned inside the left edge."
      },
      {
        "name": "endIcon",
        "type": "React.ReactNode",
        "defaultValue": "undefined",
        "description": "Icon slot positioned inside the right edge."
      },
      {
        "name": "disabled",
        "type": "boolean",
        "defaultValue": "false",
        "description": "Disables interaction and dims the field."
      },
      {
        "name": "placeholder",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Placeholder text rendered when empty."
      }
    ],
    "files": [
      {
        "name": "input.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "form",
      "minimal",
      "input"
    ]
  },
  "switch": {
    "name": "switch",
    "category": "Forms & Inputs",
    "title": "Switch",
    "description": "Accessible toggle switch with green accent active state, labels, and description.",
    "dependencies": [
      "clsx",
      "tailwind-merge"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { Switch } from \"@/components/ui/switch\";\nimport * as React from \"react\";\n\nexport function SwitchDemo() {\n  const [enabled, setEnabled] = React.useState(true);\n\n  return (\n    <Switch\n      label=\"Turbo Cache\"\n      description=\"Store compiled assets in local disk\"\n      checked={enabled}\n      onCheckedChange={setEnabled}\n    />\n  );\n}",
    "props": [
      {
        "name": "checked",
        "type": "boolean",
        "required": true,
        "description": "Controlled toggle switch state."
      },
      {
        "name": "onCheckedChange",
        "type": "(checked: boolean) => void",
        "required": true,
        "description": "Callback invoked when toggle state changes."
      },
      {
        "name": "label",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Primary title rendered next to the switch."
      },
      {
        "name": "description",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Optional description caption beneath the label."
      },
      {
        "name": "disabled",
        "type": "boolean",
        "defaultValue": "false",
        "description": "Disables toggle interaction."
      }
    ],
    "files": [
      {
        "name": "switch.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "form",
      "minimal",
      "button"
    ]
  },
  "checkbox": {
    "name": "checkbox",
    "category": "Forms & Inputs",
    "title": "Checkbox",
    "description": "Multi-style accessible checkbox featuring physics-driven motion bounce, blueprint CAD lineart path drawing, strikethrough tasks, selectable card tiles, and interactive chips.",
    "variants": [
      "default",
      "motion",
      "lineart",
      "strike",
      "card",
      "chip"
    ],
    "dependencies": [
      "clsx",
      "tailwind-merge"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { Checkbox } from \"@/components/ui/checkbox\";\nimport * as React from \"react\";\n\nexport function CheckboxDemo() {\n  const [checked, setChecked] = React.useState(true);\n\n  return (\n    <div className=\"flex flex-col gap-4\">\n      {/* Physics bounce motion */}\n      <Checkbox\n        variant=\"motion\"\n        checked={checked}\n        onCheckedChange={setChecked}\n        label=\"Spring Motion Checkbox\"\n        description=\"Dynamic bounce with micro-spring easing\"\n        badge=\"Motion\"\n      />\n\n      {/* Blueprint CAD lineart tick animation */}\n      <Checkbox\n        variant=\"lineart\"\n        defaultChecked\n        label=\"CAD Lineart Checkbox\"\n        description=\"Calculated SVG path tracing animation\"\n        badge=\"Lineart\"\n      />\n    </div>\n  );\n}",
    "props": [
      {
        "name": "checked",
        "type": "boolean",
        "defaultValue": "false",
        "description": "Controlled checked state."
      },
      {
        "name": "defaultChecked",
        "type": "boolean",
        "defaultValue": "false",
        "description": "Default initial checked state."
      },
      {
        "name": "onCheckedChange",
        "type": "(checked: boolean) => void",
        "description": "Callback fired when checked state changes."
      },
      {
        "name": "indeterminate",
        "type": "boolean",
        "defaultValue": "false",
        "description": "Displays an indeterminate dash state."
      },
      {
        "name": "variant",
        "type": "'default' | 'motion' | 'lineart' | 'strike' | 'card' | 'chip'",
        "defaultValue": "'default'",
        "description": "Visual and interaction animation aesthetic."
      },
      {
        "name": "size",
        "type": "'sm' | 'default' | 'lg'",
        "defaultValue": "'default'",
        "description": "Dimensions of checkbox element."
      },
      {
        "name": "label",
        "type": "React.ReactNode",
        "description": "Primary text label next to the checkbox."
      },
      {
        "name": "description",
        "type": "React.ReactNode",
        "description": "Secondary helper context below the label."
      },
      {
        "name": "badge",
        "type": "string",
        "description": "Optional metadata badge tag."
      },
      {
        "name": "disabled",
        "type": "boolean",
        "defaultValue": "false",
        "description": "Disables interaction and reduces opacity."
      },
      {
        "name": "error",
        "type": "string",
        "description": "Validation error message that tints border red."
      }
    ],
    "files": [
      {
        "name": "checkbox.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "form",
      "minimal",
      "brutalist",
      "physics",
      "motion",
      "card",
      "button"
    ]
  },
  "search-bar": {
    "name": "search-bar",
    "category": "Forms & Inputs",
    "title": "Search Bars",
    "description": "Refractive optical liquid-glass search bar and clean minimal SaaS search components. Features 4 variants: downward-expand (liquid glass pill expanding downwards into a command palette), circle-popout (liquid glass orb extending into a pill), minimal-pill (Linear-style minimal SaaS pill), and minimal-expand (compact minimal SaaS expand trigger).",
    "variants": [
      "downward-expand",
      "circle-popout",
      "minimal-pill",
      "minimal-expand"
    ],
    "dependencies": [
      "clsx",
      "tailwind-merge",
      "lucide-react"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { SearchBar } from \"@/registry/ui/search-bar\";\nimport * as React from \"react\";\n\nexport function SearchBarDemo() {\n  const [query, setQuery] = React.useState(\"\");\n\n  return (\n    <div className=\"flex items-center justify-center p-8\">\n      <SearchBar\n        placeholder=\"Search components...\"\n        variant=\"downward-expand\"\n        value={query}\n        onChange={setQuery}\n        onSelectResult={(item) => console.log(\"Selected:\", item)}\n      />\n    </div>\n  );\n}",
    "props": [
      {
        "name": "placeholder",
        "type": "string",
        "defaultValue": "'Search components...'",
        "description": "Placeholder text rendered inside the search input."
      },
      {
        "name": "value",
        "type": "string",
        "description": "Controlled search query string."
      },
      {
        "name": "defaultValue",
        "type": "string",
        "defaultValue": "''",
        "description": "Initial search query in uncontrolled mode."
      },
      {
        "name": "onChange",
        "type": "(value: string) => void",
        "description": "Callback triggered when search query text changes."
      },
      {
        "name": "onSearch",
        "type": "(query: string) => void",
        "description": "Callback fired when user submits search or chooses a result."
      },
      {
        "name": "items",
        "type": "SearchBarItem[]",
        "description": "Array of searchable items with id, title, description, and category."
      },
      {
        "name": "onSelectResult",
        "type": "(item: SearchBarItem) => void",
        "description": "Callback invoked when a result item is selected."
      },
      {
        "name": "expanded",
        "type": "boolean",
        "description": "Controlled boolean flag for expanded state."
      },
      {
        "name": "defaultExpanded",
        "type": "boolean",
        "defaultValue": "false",
        "description": "Whether the search panel begins in the expanded state."
      },
      {
        "name": "onExpandedChange",
        "type": "(expanded: boolean) => void",
        "description": "Callback fired when expanding or collapsing."
      },
      {
        "name": "variant",
        "type": "'downward-expand' | 'circle-popout'",
        "defaultValue": "'downward-expand'",
        "description": "Visual presentation variant: 'downward-expand' (anchored pill with downward results expansion) or 'circle-popout' (circular search orb with pop-out pill extension)."
      },
      {
        "name": "disabled",
        "type": "boolean",
        "defaultValue": "false",
        "description": "Disables interaction and reduces opacity."
      },
      {
        "name": "showShortcut",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Whether to display the keyboard shortcut hint (Cmd+K)."
      }
    ],
    "files": [
      {
        "name": "search-bar.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "form",
      "minimal",
      "glass",
      "devtools",
      "feedback",
      "input",
      "button"
    ]
  },
  "minimalist-login": {
    "name": "minimalist-login",
    "category": "Forms & Inputs",
    "title": "Minimalist Login",
    "description": "Spatial minimalist login form featuring a high-performance interactive 3D particle wireframe sphere with real-time motion and cursor hover radar reaction, minimal underline inputs, and customizable sharp or rounded corner geometry.",
    "variants": [
      "sharp-edges",
      "rounded-corners"
    ],
    "dependencies": [
      "clsx",
      "tailwind-merge",
      "lucide-react"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { MinimalistLogin } from \"@/registry/ui/minimalist-login\";\n\nexport function MinimalistLoginDemo() {\n  return (\n    <MinimalistLogin\n      variant=\"sharp-edges\"\n      onSubmit={(data) => console.log(\"Login submitted:\", data)}\n    />\n  );\n}",
    "props": [
      {
        "name": "variant",
        "type": "'sharp-edges' | 'rounded-corners'",
        "defaultValue": "'sharp-edges'",
        "description": "Visual geometry variant: 'sharp-edges' for 0px corners or 'rounded-corners' for curved frames."
      },
      {
        "name": "borderRadius",
        "type": "number",
        "defaultValue": "20",
        "description": "Radius in pixels applied to container cards and elements when in rounded-corners variant."
      },
      {
        "name": "sphereMotion",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Enables continuous 3D rotation and orbital physics on the particle sphere."
      },
      {
        "name": "rotationSpeed",
        "type": "number",
        "defaultValue": "1",
        "description": "Rotation velocity multiplier for the 3D particle sphere."
      },
      {
        "name": "interactiveDots",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Enables interactive cursor tracking with dot bulge and radar rings."
      },
      {
        "name": "portalTitle",
        "type": "string",
        "defaultValue": "'// ACCESS PORTAL'",
        "description": "Technical tag displayed in the top bar of the spatial portal card."
      },
      {
        "name": "portalSubtitle",
        "type": "string",
        "defaultValue": "'SPATIAL LOGIN'",
        "description": "Sub-branding text adjacent to the animated audio equalizer."
      },
      {
        "name": "welcomeTitle",
        "type": "string",
        "defaultValue": "'WELCOME BACK'",
        "description": "Uppercase subtitle on the sign-in form card."
      },
      {
        "name": "title",
        "type": "string",
        "defaultValue": "'Sign in'",
        "description": "Primary heading on the sign-in form card."
      },
      {
        "name": "emailLabel",
        "type": "string",
        "defaultValue": "'EMAIL'",
        "description": "Field label for the email address input."
      },
      {
        "name": "passwordLabel",
        "type": "string",
        "defaultValue": "'PASSWORD'",
        "description": "Field label for the password input."
      },
      {
        "name": "submitLabel",
        "type": "string",
        "defaultValue": "'Sign in'",
        "description": "Text content for the high-contrast sign-in button."
      },
      {
        "name": "forgotPasswordLabel",
        "type": "string",
        "defaultValue": "'Forgot password?'",
        "description": "Text for the password recovery link."
      },
      {
        "name": "createAccountLabel",
        "type": "string",
        "defaultValue": "'Create account'",
        "description": "Text for the registration action link."
      },
      {
        "name": "onSubmit",
        "type": "(data: { email: string; password: string }) => void",
        "description": "Callback invoked upon login form submission."
      },
      {
        "name": "onSignUp",
        "type": "(data: { name: string; email: string; password: string }) => void",
        "description": "Callback invoked upon sign-up form submission."
      }
    ],
    "files": [
      {
        "name": "minimalist-login.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "form",
      "minimal",
      "sand",
      "auth",
      "3d",
      "motion",
      "interactive"
    ]
  },
  "horizon-login": {
    "name": "horizon-login",
    "category": "Forms & Inputs",
    "title": "Horizon Login",
    "description": "Production-quality minimal dark authentication card featuring an abstract animated purple horizon with multi-layered light bands, razor luminous filaments, tactile film grain, and accessible login/signup flows.",
    "dependencies": [
      "clsx",
      "tailwind-merge",
      "lucide-react"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { HorizonLogin } from \"@/registry/ui/horizon-login\";\n\nexport function HorizonLoginDemo() {\n  return (\n    <HorizonLogin\n      defaultTab=\"login\"\n      horizonSpeed={1}\n      glowIntensity={1}\n      grain={true}\n      onLogin={(data) => console.log(\"Login submitted:\", data)}\n      onSignUp={(data) => console.log(\"Sign-up submitted:\", data)}\n    />\n  );\n}",
    "props": [
      {
        "name": "defaultTab",
        "type": "'login' | 'signup'",
        "defaultValue": "'login'",
        "description": "Active initial tab mode."
      },
      {
        "name": "horizonSpeed",
        "type": "number",
        "defaultValue": "1",
        "description": "Animation time speed multiplier for the atmospheric purple horizon."
      },
      {
        "name": "glowIntensity",
        "type": "number",
        "defaultValue": "1",
        "description": "Brightness and volumetric intensity scale of the horizon bands."
      },
      {
        "name": "grain",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Enables subtle monochromatic film grain overlay to eliminate gradient banding."
      },
      {
        "name": "onLogin",
        "type": "(data: { email: string; password: string }) => Promise<void> | void",
        "description": "Callback invoked on login form submission."
      },
      {
        "name": "onSignUp",
        "type": "(data: { name: string; email: string; password: string }) => Promise<void> | void",
        "description": "Callback invoked on registration form submission."
      },
      {
        "name": "onForgotPassword",
        "type": "(email: string) => Promise<void> | void",
        "description": "Callback invoked on password recovery link submission."
      }
    ],
    "files": [
      {
        "name": "horizon-login.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "form",
      "minimal",
      "tactile",
      "sand",
      "monochrome",
      "auth",
      "webgl"
    ]
  },
  "blueprint-login": {
    "name": "blueprint-login",
    "category": "Forms & Inputs",
    "title": "Blueprint Login",
    "description": "Architectural blueprint authentication card featuring a static isometric mechanical drawing with interactive cylinder expansion and shrinking on cursor hover, technical HUD callouts, and clean editorial typography.",
    "dependencies": [
      "clsx",
      "tailwind-merge",
      "lucide-react",
      "three",
      "@types/three"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { BlueprintLogin } from \"@/registry/ui/blueprint-login\";\n\nexport function BlueprintLoginDemo() {\n  return (\n    <BlueprintLogin\n      defaultTab=\"login\"\n      expandRatio={1.42}\n      neighborWave={true}\n      onLogin={(data) => console.log(\"Login submitted:\", data)}\n      onSignUp={(data) => console.log(\"Sign-up submitted:\", data)}\n    />\n  );\n}",
    "props": [
      {
        "name": "defaultTab",
        "type": "'login' | 'signup'",
        "defaultValue": "'login'",
        "description": "Active initial tab state."
      },
      {
        "name": "expandRatio",
        "type": "number",
        "defaultValue": "1.42",
        "description": "Expansion scale multiplier when a cylinder is hovered."
      },
      {
        "name": "neighborWave",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Whether adjacent cylinders expand in a gentle mechanical wave."
      },
      {
        "name": "rotationY",
        "type": "number",
        "defaultValue": "-26",
        "description": "Y-axis rotation angle of the mechanical model in degrees."
      },
      {
        "name": "rotationX",
        "type": "number",
        "defaultValue": "3",
        "description": "X-axis pitch rotation angle of the mechanical model in degrees."
      },
      {
        "name": "onLogin",
        "type": "(data: { email: string; password: string }) => Promise<void> | void",
        "description": "Callback invoked upon login form submission."
      },
      {
        "name": "onSignUp",
        "type": "(data: { name: string; email: string; password: string }) => Promise<void> | void",
        "description": "Callback invoked upon registration form submission."
      },
      {
        "name": "onForgotPassword",
        "type": "(email: string) => Promise<void> | void",
        "description": "Callback invoked upon password reset link submission."
      }
    ],
    "files": [
      {
        "name": "blueprint-login.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "form",
      "minimal",
      "editorial",
      "brutalist",
      "auth",
      "3d",
      "threejs"
    ]
  },
  "dialog": {
    "name": "dialog",
    "category": "Overlays",
    "title": "Dialog",
    "description": "Modal dialog primitive with accessible focus management, portal rendering, backdrop blur, and escape key handling.",
    "dependencies": [
      "clsx",
      "tailwind-merge"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import {\n  Dialog,\n  DialogTrigger,\n  DialogContent,\n  DialogHeader,\n  DialogTitle,\n  DialogDescription,\n  DialogFooter,\n} from \"@/components/ui/dialog\";\nimport { Button } from \"@/components/ui/button\";\n\nexport function DialogDemo() {\n  return (\n    <Dialog>\n      <DialogTrigger asChild>\n        <Button variant=\"accent\">Open Dialog</Button>\n      </DialogTrigger>\n      <DialogContent>\n        <DialogHeader>\n          <DialogTitle>Deploy Revision #104</DialogTitle>\n          <DialogDescription>\n            Are you sure you want to promote this build to production?\n          </DialogDescription>\n        </DialogHeader>\n        <div className=\"py-2 text-xs text-muted\">\n          Active connections will receive the updated worker bundle.\n        </div>\n        <DialogFooter>\n          <Button variant=\"secondary\">Cancel</Button>\n          <Button variant=\"accent\">Confirm Deploy</Button>\n        </DialogFooter>\n      </DialogContent>\n    </Dialog>\n  );\n}",
    "props": [
      {
        "name": "open",
        "type": "boolean",
        "defaultValue": "undefined",
        "description": "Controlled open state of the modal dialog."
      },
      {
        "name": "onOpenChange",
        "type": "(open: boolean) => void",
        "defaultValue": "undefined",
        "description": "Callback invoked when modal opens or closes."
      },
      {
        "name": "children",
        "type": "React.ReactNode",
        "required": true,
        "description": "DialogTrigger, DialogContent, and sub-elements."
      }
    ],
    "files": [
      {
        "name": "dialog.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "dashboard",
      "modal",
      "glass"
    ]
  },
  "badge": {
    "name": "badge",
    "category": "Data Display",
    "title": "Badge",
    "description": "Compact status indicator with pulsating dot option, pill variants, and semantic color treatments.",
    "variants": [
      "default",
      "secondary",
      "outline",
      "accent",
      "destructive",
      "pill"
    ],
    "dependencies": [
      "clsx",
      "tailwind-merge"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { Badge } from \"@/components/ui/badge\";\n\nexport function BadgeDemo() {\n  return (\n    <div className=\"flex items-center gap-2\">\n      <Badge variant=\"accent\" dot>Operational</Badge>\n      <Badge variant=\"secondary\">v0.1.0</Badge>\n      <Badge variant=\"destructive\">Failed</Badge>\n    </div>\n  );\n}",
    "props": [
      {
        "name": "variant",
        "type": "'default' | 'secondary' | 'outline' | 'accent' | 'destructive' | 'pill'",
        "defaultValue": "'default'",
        "description": "Semantic color treatment and shape."
      },
      {
        "name": "dot",
        "type": "boolean",
        "defaultValue": "false",
        "description": "Displays a pulsating real-time status indicator."
      },
      {
        "name": "children",
        "type": "React.ReactNode",
        "required": true,
        "description": "Text or badge content."
      }
    ],
    "files": [
      {
        "name": "badge.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "dashboard",
      "minimal",
      "feedback"
    ]
  },
  "card": {
    "name": "card",
    "category": "Data Display",
    "title": "Card",
    "description": "Container primitive with structured header, content, and footer slots, plus hover elevation physics.",
    "dependencies": [
      "clsx",
      "tailwind-merge"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import {\n  Card,\n  CardHeader,\n  CardTitle,\n  CardDescription,\n  CardContent,\n  CardFooter,\n} from \"@/components/ui/card\";\nimport { Button } from \"@/components/ui/button\";\n\nexport function CardDemo() {\n  return (\n    <Card hoverEffect className=\"w-80\">\n      <CardHeader>\n        <CardTitle>Edge Worker</CardTitle>\n        <CardDescription>Serverless runtime node</CardDescription>\n      </CardHeader>\n      <CardContent>\n        <p className=\"text-xs text-[var(--text-secondary)]\">\n          99.99% uptime recorded across 24 regions.\n        </p>\n      </CardContent>\n      <CardFooter>\n        <Button variant=\"outline\" size=\"sm\">Inspect Logs</Button>\n      </CardFooter>\n    </Card>\n  );\n}",
    "props": [
      {
        "name": "hoverEffect",
        "type": "boolean",
        "defaultValue": "false",
        "description": "Enables subtle vertical elevation and border hover highlight."
      },
      {
        "name": "className",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Additional Tailwind CSS classes."
      },
      {
        "name": "children",
        "type": "React.ReactNode",
        "required": true,
        "description": "CardHeader, CardTitle, CardContent, CardFooter."
      }
    ],
    "files": [
      {
        "name": "card.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "dashboard",
      "minimal",
      "physics",
      "card",
      "interactive"
    ]
  },
  "tabs": {
    "name": "tabs",
    "category": "Navigation",
    "title": "Tabs",
    "description": "Segmented tab controls supporting default, slide, liquid-pill, island, and minimal styles with subpixel indicator physics.",
    "variants": [
      "default",
      "slide",
      "liquid-pill",
      "island",
      "minimal"
    ],
    "dependencies": [
      "clsx",
      "tailwind-merge"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { Tabs, TabsList, TabsTrigger, TabsContent } from \"@/components/ui/tabs\";\n\nexport function TabsDemo() {\n  return (\n    <Tabs defaultValue=\"overview\" variant=\"liquid-pill\" pillStyle=\"liquid-glow\">\n      <TabsList>\n        <TabsTrigger value=\"overview\">Overview</TabsTrigger>\n        <TabsTrigger value=\"metrics\">Metrics</TabsTrigger>\n        <TabsTrigger value=\"logs\" badge=\"Live\">Logs</TabsTrigger>\n        <TabsTrigger value=\"settings\">Settings</TabsTrigger>\n      </TabsList>\n      <TabsContent value=\"overview\">\n        <p className=\"text-xs p-4 text-[var(--text-secondary)]\">Cluster healthy and operational across 8 zones.</p>\n      </TabsContent>\n      <TabsContent value=\"metrics\">\n        <p className=\"text-xs p-4 text-[var(--text-secondary)]\">CPU: 12% • Memory: 1.4GB / 4GB</p>\n      </TabsContent>\n      <TabsContent value=\"logs\">\n        <p className=\"text-xs p-4 font-mono text-[var(--text-muted)]\">[14:22:04] Ready on 0.0.0.0:3000</p>\n      </TabsContent>\n      <TabsContent value=\"settings\">\n        <p className=\"text-xs p-4 text-[var(--text-secondary)]\">Workspace environment settings.</p>\n      </TabsContent>\n    </Tabs>\n  );\n}",
    "props": [
      {
        "name": "variant",
        "type": "'default' | 'slide' | 'liquid-pill' | 'island' | 'minimal'",
        "defaultValue": "'default'",
        "description": "Visual navigation architecture and indicator animation style."
      },
      {
        "name": "pillStyle",
        "type": "'liquid-glow' | 'solid' | 'glass' | 'accent'",
        "defaultValue": "'liquid-glow'",
        "description": "Color and glass treatment for liquid-pill and island variants."
      },
      {
        "name": "defaultValue",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Default active tab for uncontrolled usage."
      },
      {
        "name": "value",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Controlled active tab key."
      },
      {
        "name": "onValueChange",
        "type": "(value: string) => void",
        "defaultValue": "undefined",
        "description": "Event fired on tab selection change."
      },
      {
        "name": "children",
        "type": "React.ReactNode",
        "required": true,
        "description": "TabsList, TabsTrigger, and TabsContent components."
      }
    ],
    "files": [
      {
        "name": "tabs.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "navigation",
      "minimal",
      "feedback",
      "physics",
      "tabs"
    ]
  },
  "notched-navbar": {
    "name": "notched-navbar",
    "category": "Navigation",
    "title": "Notched Navbar",
    "description": "Signature parametric S-curve notched navigation frame with contrast backdrop, continuous bezier fillets, and top, down, left, and right notch positions.",
    "variants": [
      "default",
      "down",
      "left",
      "right"
    ],
    "dependencies": [
      "clsx",
      "tailwind-merge"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { NotchedNavbar } from \"@/components/ui/notched-navbar\";\nimport * as React from \"react\";\n\nexport function NotchedNavbarDemo() {\n  const [activeTab, setActiveTab] = React.useState(\"home\");\n\n  return (\n    <NotchedNavbar\n      activeLink={activeTab}\n      onLinkClick={(id) => setActiveTab(id)}\n      variant=\"default\"\n    >\n      <div className=\"p-6 space-y-4\">\n        <div className=\"flex items-center justify-between border-b border-white/10 pb-3\">\n          <h3 className=\"text-base font-semibold text-white\">Infrastructure Telemetry</h3>\n          <span className=\"text-[11px] font-mono text-emerald-400\">Operational</span>\n        </div>\n        <div className=\"grid grid-cols-3 gap-3\">\n          <div className=\"p-3 rounded-lg bg-white/5 border border-white/10\">\n            <span className=\"text-[10px] text-neutral-400 uppercase\">Requests</span>\n            <div className=\"text-lg font-bold text-white\">1.4M</div>\n          </div>\n          <div className=\"p-3 rounded-lg bg-white/5 border border-white/10\">\n            <span className=\"text-[10px] text-neutral-400 uppercase\">Latency</span>\n            <div className=\"text-lg font-bold text-white\">24ms</div>\n          </div>\n          <div className=\"p-3 rounded-lg bg-white/5 border border-white/10\">\n            <span className=\"text-[10px] text-neutral-400 uppercase\">Uptime</span>\n            <div className=\"text-lg font-bold text-white\">99.9%</div>\n          </div>\n        </div>\n      </div>\n    </NotchedNavbar>\n  );\n}",
    "props": [
      {
        "name": "variant",
        "type": "'default' | 'down' | 'bottom' | 'left' | 'right' | 'compact' | 'deep-notch' | 'dark-slate'",
        "defaultValue": "'default'",
        "description": "Visual variant and notch position preset (default/top, down, left, right)."
      },
      {
        "name": "position",
        "type": "'top' | 'down' | 'bottom' | 'left' | 'right'",
        "defaultValue": "'top'",
        "description": "Explicit placement of the notch cutout along the frame edge."
      },
      {
        "name": "notchWidth",
        "type": "number",
        "defaultValue": "540",
        "description": "Width or span in pixels of the recessed notch opening (540 horizontal, 280 vertical)."
      },
      {
        "name": "notchHeight",
        "type": "number",
        "defaultValue": "42",
        "description": "Vertical depth or inset in pixels of the notch cutout (42 horizontal, 54 vertical)."
      },
      {
        "name": "filletWidth",
        "type": "number",
        "defaultValue": "24",
        "description": "Span of the continuous cubic bezier S-curve fillet."
      },
      {
        "name": "borderRadius",
        "type": "number",
        "defaultValue": "14",
        "description": "Corner radius of the framed canvas."
      },
      {
        "name": "whiteBoxPadding",
        "type": "number",
        "defaultValue": "8",
        "description": "Inset padding around the dark frame exposing the backdrop."
      },
      {
        "name": "frameBg",
        "type": "string",
        "defaultValue": "'#222326'",
        "description": "Background color of the dark framed canvas."
      },
      {
        "name": "backdropBg",
        "type": "string",
        "defaultValue": "'#ffffff'",
        "description": "Background color of the container backdrop visible in the notch."
      },
      {
        "name": "links",
        "type": "NotchedNavbarLink[]",
        "description": "Navigation links rendered in the notch cutout area."
      },
      {
        "name": "activeLink",
        "type": "string",
        "description": "Controlled active tab identifier."
      },
      {
        "name": "onLinkClick",
        "type": "(id: string, link: NotchedNavbarLink) => void",
        "description": "Callback triggered when a tab is selected."
      },
      {
        "name": "children",
        "type": "React.ReactNode",
        "description": "Content rendered inside the dark canvas below/beside the notch."
      }
    ],
    "files": [
      {
        "name": "notched-navbar.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "navigation",
      "minimal",
      "interactive"
    ]
  },
  "accordion": {
    "name": "accordion",
    "category": "Navigation",
    "title": "Accordion",
    "description": "Collapsible disclosure items with animated height expansion and single or multiple mode support.",
    "dependencies": [
      "clsx",
      "tailwind-merge"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import {\n  Accordion,\n  AccordionItem,\n  AccordionTrigger,\n  AccordionContent,\n} from \"@/components/ui/accordion\";\n\nexport function AccordionDemo() {\n  return (\n    <Accordion type=\"single\" collapsible defaultValue=\"item-1\">\n      <AccordionItem value=\"item-1\">\n        <AccordionTrigger>How does component distribution work?</AccordionTrigger>\n        <AccordionContent>\n          kiloUI provides standard shadcn-compatible JSON metadata endpoints.\n        </AccordionContent>\n      </AccordionItem>\n      <AccordionItem value=\"item-2\">\n        <AccordionTrigger>Can I customize colors?</AccordionTrigger>\n        <AccordionContent>\n          Yes, all styles rely on CSS design variables like --accent-green and --bg-main.\n        </AccordionContent>\n      </AccordionItem>\n    </Accordion>\n  );\n}",
    "props": [
      {
        "name": "type",
        "type": "'single' | 'multiple'",
        "defaultValue": "'single'",
        "description": "Determines whether one or multiple sections can be open simultaneously."
      },
      {
        "name": "collapsible",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Allows closing an active section by clicking it again."
      },
      {
        "name": "defaultValue",
        "type": "string | string[]",
        "defaultValue": "undefined",
        "description": "Initially expanded item value(s)."
      },
      {
        "name": "children",
        "type": "React.ReactNode",
        "required": true,
        "description": "AccordionItem, AccordionTrigger, AccordionContent."
      }
    ],
    "files": [
      {
        "name": "accordion.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "navigation",
      "minimal",
      "interactive"
    ]
  },
  "stat-card": {
    "name": "stat-card",
    "category": "Data Display",
    "title": "Stat Card",
    "description": "Metric card displaying quantitative value, percentage delta, trend indicator, and live SVG sparkline.",
    "dependencies": [
      "clsx",
      "tailwind-merge",
      "lucide-react"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { StatCard } from \"@/components/ui/stat-card\";\n\nexport function StatCardDemo() {\n  return (\n    <StatCard\n      title=\"Active Registry Installs\"\n      value=\"128,400\"\n      change=\"+14.2%\"\n      trend=\"up\"\n      caption=\"vs last 30 days\"\n      chartData={[20, 35, 45, 40, 60, 75, 85, 95]}\n    />\n  );\n}",
    "props": [
      {
        "name": "title",
        "type": "string",
        "defaultValue": "'Metric'",
        "description": "Label describing the statistical metric."
      },
      {
        "name": "value",
        "type": "string | number",
        "required": true,
        "description": "Primary numerical metric value."
      },
      {
        "name": "change",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Percentage or delta text (e.g. '+14.2%')."
      },
      {
        "name": "trend",
        "type": "'up' | 'down' | 'neutral'",
        "defaultValue": "'up'",
        "description": "Trend direction controlling status accent colors."
      },
      {
        "name": "caption",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Supplementary caption (e.g. 'vs last month')."
      },
      {
        "name": "chartData",
        "type": "number[]",
        "defaultValue": "undefined",
        "description": "Array of numeric values rendered as an SVG sparkline."
      }
    ],
    "files": [
      {
        "name": "stat-card.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "dashboard",
      "minimal",
      "card"
    ]
  },
  "sidebar": {
    "name": "sidebar",
    "category": "Navigation",
    "title": "Sidebar",
    "description": "Production-grade navigation sidebar with collapse physics (⌘B), white-by-default icons, scrollable categories variant, and mobile drawer.",
    "variants": [
      "scrollable-categories",
      "default"
    ],
    "dependencies": [
      "clsx",
      "tailwind-merge",
      "lucide-react"
    ],
    "registryDependencies": [
      "utils",
      "vector-icons"
    ],
    "usage": "import { Sidebar } from \"@/components/ui/sidebar\";\nimport * as React from \"react\";\n\nexport function SidebarDemo() {\n  const [collapsed, setCollapsed] = React.useState(false);\n\n  return (\n    <div className=\"flex h-96 border border-[var(--border)] rounded-lg overflow-hidden\">\n      <Sidebar\n        collapsed={collapsed}\n        onCollapsedChange={setCollapsed}\n        activeComponent=\"button\"\n      />\n      <div className=\"flex-1 p-6 bg-[var(--bg-main)]\">\n        <p className=\"text-sm text-white\">Press ⌘B or click toggle icon to collapse.</p>\n      </div>\n    </div>\n  );\n}",
    "props": [
      {
        "name": "variant",
        "type": "'scrollable-categories' | 'default'",
        "defaultValue": "'scrollable-categories'",
        "description": "Controls whether categories scroll independently while top nav stays fixed ('scrollable-categories') or entire sidebar scrolls together ('default')."
      },
      {
        "name": "collapsed",
        "type": "boolean",
        "defaultValue": "false",
        "description": "Controls whether the sidebar is collapsed (64px) or expanded (256px)."
      },
      {
        "name": "onCollapsedChange",
        "type": "(collapsed: boolean) => void",
        "defaultValue": "undefined",
        "description": "Callback fired when the user toggles the sidebar (also supports ⌘B)."
      },
      {
        "name": "mobileOpen",
        "type": "boolean",
        "defaultValue": "false",
        "description": "Controls visibility of the mobile overlay navigation drawer."
      },
      {
        "name": "onMobileOpenChange",
        "type": "(open: boolean) => void",
        "defaultValue": "undefined",
        "description": "Callback invoked to dismiss the mobile drawer."
      },
      {
        "name": "activeComponent",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Name of the component currently active in documentation."
      },
      {
        "name": "activeCategory",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Category currently active or filtered."
      },
      {
        "name": "theme",
        "type": "'dark' | 'light' | 'system'",
        "defaultValue": "'dark'",
        "description": "Controls logo and icon theme rendering."
      }
    ],
    "files": [
      {
        "name": "sidebar.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "navigation",
      "minimal",
      "monochrome",
      "dashboard",
      "physics"
    ]
  },
  "expanding-card": {
    "name": "expanding-card",
    "category": "Media & Layout",
    "title": "Expanding Card",
    "description": "Interactive 4-image showcase card where hovering smoothly expands the primary image to acquire the entire 4-card space with an animated bottom-right action arrow.",
    "dependencies": [
      "clsx",
      "tailwind-merge",
      "lucide-react"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { ExpandingCard } from \"@/components/ui/expanding-card\";\n\nexport function ExpandingCardDemo() {\n  return (\n    <ExpandingCard\n      title=\"Components\"\n      subtitle=\"Hover to reveal full showcase view\"\n      badge=\"Featured\"\n    />\n  );\n}",
    "props": [
      {
        "name": "title",
        "type": "string",
        "defaultValue": "'Components'",
        "description": "Header title displayed at the bottom of the card."
      },
      {
        "name": "subtitle",
        "type": "string",
        "defaultValue": "'Hover to reveal full showcase view'",
        "description": "Secondary description text."
      },
      {
        "name": "badge",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Optional pill badge in the card title."
      },
      {
        "name": "forcedHover",
        "type": "boolean",
        "defaultValue": "false",
        "description": "Forces the expanded full 4-card state without requiring user cursor hover."
      },
      {
        "name": "images",
        "type": "ExpandingCardImage[]",
        "defaultValue": "DEFAULT_IMAGES",
        "description": "Array of 4 image objects with src, alt, title, and tags."
      }
    ],
    "files": [
      {
        "name": "expanding-card.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "editorial",
      "gallery",
      "media",
      "card",
      "interactive"
    ]
  },
  "blurred-carousel": {
    "name": "blurred-carousel",
    "category": "Media & Layout",
    "title": "Blurred Edge Carousel",
    "description": "Hardware-accelerated horizontal template carousel with frosted glass blurred edge masks, minimal navigation controls, and 0.6s cubic-bezier sliding physics.",
    "dependencies": [
      "clsx",
      "tailwind-merge",
      "lucide-react"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { BlurredCarousel } from \"@/components/ui/blurred-carousel\";\n\nexport function BlurredCarouselDemo() {\n  return (\n    <BlurredCarousel\n      title=\"Featured Templates\"\n      subtitle=\"Explore curated templates with smooth edge blur\"\n    />\n  );\n}",
    "props": [
      {
        "name": "title",
        "type": "string",
        "defaultValue": "'Featured Templates'",
        "description": "Section title displayed above the carousel."
      },
      {
        "name": "subtitle",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Optional subtitle description."
      },
      {
        "name": "autoPlay",
        "type": "boolean",
        "defaultValue": "false",
        "description": "Enables automated periodic sliding between cards."
      },
      {
        "name": "intervalMs",
        "type": "number",
        "defaultValue": "4500",
        "description": "Interval in milliseconds between automated slides."
      },
      {
        "name": "items",
        "type": "CarouselItem[]",
        "defaultValue": "DEFAULT_CAROUSEL_ITEMS",
        "description": "List of slide cards containing cover image, title, and stats."
      }
    ],
    "files": [
      {
        "name": "blurred-carousel.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "editorial",
      "gallery",
      "media",
      "minimal",
      "glass",
      "physics",
      "carousel"
    ]
  },
  "concave-carousel": {
    "name": "concave-carousel",
    "category": "Media & Layout",
    "title": "Concave Carousel",
    "description": "Hardware-accelerated 3D cylindrical carousel featuring smooth scroll-wheel and drag inertia, floor mirror reflections, dynamic active captions, and rotunda geometry with positive (concave) and negative (forward-bending convex) curvature.",
    "variants": [
      "Rotunda",
      "Tunnel",
      "Flat",
      "Panoramic",
      "Convex"
    ],
    "dependencies": [
      "clsx",
      "tailwind-merge",
      "lucide-react"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { ConcaveCarousel } from \"@/components/ui/concave-carousel\";\n\nexport function ConcaveCarouselDemo() {\n  return (\n    <ConcaveCarousel\n      preset=\"Rotunda\"\n      curvature={0.72}\n      aspect={1.25}\n      wheel={true}\n      draggable={true}\n      captions={true}\n    />\n  );\n}",
    "props": [
      {
        "name": "preset",
        "type": "'Rotunda' | 'Tunnel' | 'Flat' | 'Panoramic' | 'Convex'",
        "defaultValue": "'Rotunda'",
        "description": "Geometry preset shaping the 3D curve (including forward-bending Convex)."
      },
      {
        "name": "autoplay",
        "type": "'Drift' | 'None' | 'Step'",
        "defaultValue": "'Drift'",
        "description": "Autonomous motion behavior: continuous fluid drift or timed discrete stepping."
      },
      {
        "name": "background",
        "type": "string",
        "defaultValue": "'#0A0A0A'",
        "description": "Background canvas CSS color."
      },
      {
        "name": "aspect",
        "type": "number",
        "defaultValue": "1.25",
        "description": "Aspect ratio width/height of the carousel cards."
      },
      {
        "name": "size",
        "type": "number",
        "defaultValue": "0.46",
        "description": "Scale multiplier factor governing card dimensions."
      },
      {
        "name": "curvature",
        "type": "number",
        "defaultValue": "0.72",
        "description": "Depth of the cylindrical curve arc (positive for concave, negative for forward-bending convex)."
      },
      {
        "name": "distance",
        "type": "number",
        "defaultValue": "4.0",
        "description": "3D camera perspective distance factor."
      },
      {
        "name": "tilt",
        "type": "number",
        "defaultValue": "0.0",
        "description": "X-axis angular pitch tilt in degrees."
      },
      {
        "name": "gap",
        "type": "number",
        "defaultValue": "16",
        "description": "Spacing in pixels between adjacent cards."
      },
      {
        "name": "radius",
        "type": "number",
        "defaultValue": "14",
        "description": "Border radius in pixels applied to cards."
      },
      {
        "name": "reflection",
        "type": "number",
        "defaultValue": "0.06",
        "description": "Opacity factor of the floor mirror reflection."
      },
      {
        "name": "dim",
        "type": "number",
        "defaultValue": "0.35",
        "description": "Distance falloff opacity factor for peripheral cards."
      },
      {
        "name": "speed",
        "type": "number",
        "defaultValue": "0.16",
        "description": "Continuous drift speed multiplier."
      },
      {
        "name": "interval",
        "type": "number",
        "defaultValue": "4.0",
        "description": "Step interval in seconds when autoplay is set to Step."
      },
      {
        "name": "inertia",
        "type": "number",
        "defaultValue": "0.50",
        "description": "Physics momentum and friction dampening."
      },
      {
        "name": "snap",
        "type": "boolean",
        "defaultValue": "false",
        "description": "Enables magnetic snapping to nearest card."
      },
      {
        "name": "wheel",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Enables trackpad and mouse wheel scrolling along the 3D arc."
      },
      {
        "name": "draggable",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Enables direct touch and pointer dragging."
      },
      {
        "name": "pauseOnHover",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Pauses autoplay drift while pointer is over carousel."
      },
      {
        "name": "captions",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Displays title and subtitle captions under active center card."
      },
      {
        "name": "controls",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Displays minimal pagination controls."
      },
      {
        "name": "items",
        "type": "ConcaveCarouselItem[]",
        "defaultValue": "DEFAULT_CONCAVE_ITEMS",
        "description": "Array of items with title, subtitle, and gradient or image."
      }
    ],
    "files": [
      {
        "name": "concave-carousel.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "editorial",
      "gallery",
      "media",
      "3d",
      "physics",
      "scroll",
      "carousel",
      "interactive"
    ]
  },
  "content-slider": {
    "name": "content-slider",
    "category": "Navigation",
    "title": "TOC Content Slider",
    "description": "Table of contents content slider with active section indicator rail, cursor-following hover slider with rubber band physics, and text translation on hover.",
    "dependencies": [
      "clsx",
      "tailwind-merge",
      "lucide-react"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { ContentSlider } from \"@/components/ui/content-slider\";\n\nexport function ContentSliderDemo() {\n  return (\n    <ContentSlider\n      title=\"On this page\"\n    />\n  );\n}",
    "props": [
      {
        "name": "title",
        "type": "string",
        "defaultValue": "'On this page'",
        "description": "Table of contents header label."
      },
      {
        "name": "activeId",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Controlled active section identifier."
      },
      {
        "name": "rubberBandEffect",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Enables cubic-bezier rubber band overshoot animation on sliders and text."
      },
      {
        "name": "items",
        "type": "TOCItem[]",
        "defaultValue": "DEFAULT_TOC_ITEMS",
        "description": "Hierarchical array of sections and sub-sections."
      },
      {
        "name": "onSelect",
        "type": "(id: string) => void",
        "defaultValue": "undefined",
        "description": "Callback triggered when a section is clicked."
      }
    ],
    "files": [
      {
        "name": "content-slider.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "navigation",
      "minimal",
      "dashboard",
      "physics",
      "carousel",
      "button",
      "interactive"
    ]
  },
  "footer": {
    "name": "footer",
    "category": "Media & Layout",
    "title": "Overflown Blended Footer",
    "description": "Production-ready footer component with huge overflown brand typography and feathered frosted-glass bottom blur blend that can be toggled or removed.",
    "dependencies": [
      "clsx",
      "tailwind-merge",
      "lucide-react"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { Footer } from \"@/components/ui/footer\";\n\nexport function FooterDemo() {\n  return (\n    <Footer\n      brandText=\"kilo/ui\"\n      blurBlend={true}\n    />\n  );\n}",
    "props": [
      {
        "name": "brandText",
        "type": "string",
        "defaultValue": "'kilo/ui'",
        "description": "Large brand signature typography overflowing at the bottom."
      },
      {
        "name": "tagline",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Sub-headline description positioned under the brand badge."
      },
      {
        "name": "blurBlend",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Controls whether the soft frosted-glass gradient blur blend is active at the bottom."
      },
      {
        "name": "blurHeight",
        "type": "'sm' | 'md' | 'lg'",
        "defaultValue": "'md'",
        "description": "Height extent of the feathered bottom blur gradient."
      },
      {
        "name": "showNewsletter",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Renders the interactive email subscription form."
      },
      {
        "name": "columns",
        "type": "FooterColumn[]",
        "defaultValue": "DEFAULT_COLUMNS",
        "description": "Hierarchical columns of navigation links."
      }
    ],
    "files": [
      {
        "name": "footer.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "editorial",
      "gallery",
      "media",
      "glass"
    ]
  },
  "scroll-marquee": {
    "name": "scroll-marquee",
    "category": "Media & Layout",
    "title": "Scroll Marquee",
    "description": "High-performance scroll-driven marquee component that translates text horizontally based on scroll speed, with left, right, dual, and velocity skew variants.",
    "variants": [
      "scroll-left",
      "scroll-right",
      "dual-scroll",
      "velocity-skew"
    ],
    "dependencies": [
      "clsx",
      "tailwind-merge"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { ScrollMarquee } from \"@/components/ui/scroll-marquee\";\n\nexport function ScrollMarqueeDemo() {\n  return (\n    <ScrollMarquee\n      text=\"HIGH PERFORMANCE • ZERO DEPENDENCY • MINIMAL\"\n      variant=\"scroll-left\"\n    />\n  );\n}",
    "props": [
      {
        "name": "text",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Primary continuous headline text."
      },
      {
        "name": "textSecondary",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Secondary text used for dual-scroll variant."
      },
      {
        "name": "variant",
        "type": "'scroll-left' | 'scroll-right' | 'dual-scroll' | 'velocity-skew'",
        "defaultValue": "'scroll-left'",
        "description": "Directional and kinetic deformation style on scroll."
      },
      {
        "name": "textColor",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Custom CSS text color or hex code for the marquee typography."
      },
      {
        "name": "blurColor",
        "type": "string",
        "defaultValue": "'mask'",
        "description": "Color of the edge gradient fade, or 'mask' for background-matching transparent fade."
      },
      {
        "name": "speed",
        "type": "number",
        "defaultValue": "1.2",
        "description": "Scroll multiplier factor governing translation speed."
      },
      {
        "name": "baseVelocity",
        "type": "number",
        "defaultValue": "0.4",
        "description": "Idle continuous cruise speed when not scrolling."
      },
      {
        "name": "skewIntensity",
        "type": "number",
        "defaultValue": "6",
        "description": "Maximum angular skew deformation during fast scroll."
      },
      {
        "name": "outlineText",
        "type": "boolean",
        "defaultValue": "false",
        "description": "Renders outlined stroke typography instead of solid fill."
      },
      {
        "name": "interactiveWheel",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Enables direct scroll wheel interaction over the marquee container."
      }
    ],
    "files": [
      {
        "name": "scroll-marquee.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "editorial",
      "gallery",
      "media",
      "kinetic",
      "scroll",
      "marquee"
    ]
  },
  "directional-marquee": {
    "name": "directional-marquee",
    "category": "Media & Layout",
    "title": "Directional Marquee",
    "description": "Continuous dual-track revolving marquee that dynamically reverses slider directions when scrolling up versus scrolling down, with inertial velocity physics.",
    "dependencies": [
      "clsx",
      "tailwind-merge",
      "lucide-react"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { DirectionalMarquee } from \"@/components/ui/directional-marquee\";\n\nexport function DirectionalMarqueeDemo() {\n  return (\n    <DirectionalMarquee\n      manualDirection=\"auto\"\n      showHud={true}\n    />\n  );\n}",
    "props": [
      {
        "name": "track1Text",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Text content for top continuous track."
      },
      {
        "name": "track2Text",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Text content for bottom continuous track."
      },
      {
        "name": "manualDirection",
        "type": "'up' | 'down' | 'auto'",
        "defaultValue": "'auto'",
        "description": "Direction override: down (T1 ➔ / T2 ⬅) or up (T1 ⬅ / T2 ➔), or auto scroll detection."
      },
      {
        "name": "textColor",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Custom CSS text color or hex code for the marquee typography."
      },
      {
        "name": "blurColor",
        "type": "string",
        "defaultValue": "'mask'",
        "description": "Color of the edge gradient fade, or 'mask' for background-matching transparent fade."
      },
      {
        "name": "baseSpeed",
        "type": "number",
        "defaultValue": "1.2",
        "description": "Base continuous revolving velocity."
      },
      {
        "name": "scrollMultiplier",
        "type": "number",
        "defaultValue": "2.4",
        "description": "Velocity acceleration factor during page scroll."
      },
      {
        "name": "showHud",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Displays directional compass HUD with live scroll indicator."
      },
      {
        "name": "interactiveWheel",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Enables direct scroll wheel interaction over the marquee container."
      }
    ],
    "files": [
      {
        "name": "directional-marquee.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "editorial",
      "gallery",
      "media",
      "kinetic",
      "physics",
      "marquee",
      "carousel",
      "button"
    ]
  },
  "kinetic-text": {
    "name": "kinetic-text",
    "category": "Media & Layout",
    "title": "Kinetic Motion Text",
    "description": "Interactive text and motion UI component featuring character spring mechanics, rubber band bounce, wave ripple, magnetic tilt, and cyberpunk scramble decoding.",
    "variants": [
      "rubber-band",
      "wave-ripple",
      "scramble-decode",
      "magnetic-tilt"
    ],
    "dependencies": [
      "clsx",
      "tailwind-merge"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { KineticText } from \"@/components/ui/kinetic-text\";\n\nexport function KineticTextDemo() {\n  return (\n    <KineticText\n      text=\"KILO / MOTION UI\"\n      variant=\"rubber-band\"\n    />\n  );\n}",
    "props": [
      {
        "name": "text",
        "type": "string",
        "defaultValue": "'KILO / MOTION UI'",
        "description": "The string content rendered with kinetic physics."
      },
      {
        "name": "variant",
        "type": "'rubber-band' | 'wave-ripple' | 'scramble-decode' | 'magnetic-tilt'",
        "defaultValue": "'rubber-band'",
        "description": "Character motion physics style."
      },
      {
        "name": "as",
        "type": "'h1' | 'h2' | 'h3' | 'p' | 'span' | 'div'",
        "defaultValue": "'div'",
        "description": "Semantic HTML tag used for text wrapper."
      }
    ],
    "files": [
      {
        "name": "kinetic-text.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "editorial",
      "gallery",
      "media",
      "tactile",
      "kinetic",
      "physics",
      "motion",
      "interactive"
    ]
  },
  "prismatic-slats-bg": {
    "name": "prismatic-slats-bg",
    "category": "Backgrounds & Shaders",
    "title": "Reactive Slates",
    "description": "Cursor-reactive prismatic diagonal slats background rendered on a high-performance Canvas. Features smooth colour-shifting iridescent slat bands that respond to cursor proximity with glow, specular highlights, ambient drift, and a cinematic radial vignette.",
    "dependencies": [
      "clsx",
      "tailwind-merge"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { PrismaticSlatsBg } from \"@/registry/ui/prismatic-slats-bg\";\n\nexport function PrismaticSlatsBgDemo() {\n  return (\n    <div style={{ width: \"100%\", height: 420, borderRadius: 8, overflow: \"hidden\" }}>\n      <PrismaticSlatsBg\n        slatCount={14}\n        slatAngle={35}\n        prismIntensity={0.7}\n        interactive={true}\n      >\n        <div style={{ display: \"flex\", alignItems: \"center\", justifyContent: \"center\", height: \"100%\" }}>\n          <p style={{ color: \"white\", fontFamily: \"monospace\", fontSize: 13, opacity: 0.6 }}>Move cursor to interact</p>\n        </div>\n      </PrismaticSlatsBg>\n    </div>\n  );\n}",
    "props": [
      {
        "name": "preset",
        "type": "'Violet' | 'Cyan' | 'Sunset' | 'Emerald'",
        "defaultValue": "'Violet'",
        "description": "Color and lighting preset treatment."
      },
      {
        "name": "background",
        "type": "string",
        "defaultValue": "'#050505'",
        "description": "Base dark background CSS color."
      },
      {
        "name": "primary",
        "type": "string",
        "defaultValue": "'#5227FF'",
        "description": "Primary violet beam color hex."
      },
      {
        "name": "secondary",
        "type": "string",
        "defaultValue": "'#FF9FFC'",
        "description": "Secondary magenta chromatic fringe hex."
      },
      {
        "name": "angle",
        "type": "number",
        "defaultValue": "28",
        "description": "Angle in degrees of the diagonal fluted slats."
      },
      {
        "name": "flutes",
        "type": "number",
        "defaultValue": "8",
        "description": "Number of parallel fluted slats."
      },
      {
        "name": "refraction",
        "type": "number",
        "defaultValue": "4.0",
        "description": "Refraction dispersion strength across flutes."
      },
      {
        "name": "aberration",
        "type": "number",
        "defaultValue": "0.61",
        "description": "Chromatic aberration spatial separation."
      },
      {
        "name": "softness",
        "type": "number",
        "defaultValue": "0.50",
        "description": "Falloff softness of the refracted light beam."
      },
      {
        "name": "wave",
        "type": "number",
        "defaultValue": "0.06",
        "description": "Wave undulation amplitude."
      },
      {
        "name": "waveFrequency",
        "type": "number",
        "defaultValue": "1.5",
        "description": "Frequency of wave undulation."
      },
      {
        "name": "drift",
        "type": "number",
        "defaultValue": "0.00",
        "description": "Autonomous light sweep drift speed."
      },
      {
        "name": "highlight",
        "type": "number",
        "defaultValue": "0.12",
        "description": "Specular bevel edge highlight intensity."
      },
      {
        "name": "highlightSoftness",
        "type": "number",
        "defaultValue": "0.30",
        "description": "Softness of specular rim highlights."
      },
      {
        "name": "lightAngle",
        "type": "number",
        "defaultValue": "-90",
        "description": "Angular direction of the light beam in degrees."
      },
      {
        "name": "radius",
        "type": "number",
        "defaultValue": "6.5",
        "description": "Radius scale multiplier of the light field."
      },
      {
        "name": "momentum",
        "type": "number",
        "defaultValue": "13",
        "description": "Physics inertia of cursor light tracking."
      },
      {
        "name": "swirl",
        "type": "number",
        "defaultValue": "0",
        "description": "Swirl distortion factor."
      },
      {
        "name": "intensity",
        "type": "number",
        "defaultValue": "1.00",
        "description": "Overall illumination intensity."
      },
      {
        "name": "trail",
        "type": "number",
        "defaultValue": "1.00",
        "description": "Trailing persistence of the light beam."
      },
      {
        "name": "texture",
        "type": "number",
        "defaultValue": "0.60",
        "description": "Surface texture roughness."
      },
      {
        "name": "grain",
        "type": "number",
        "defaultValue": "0.050",
        "description": "Film grain opacity overlay."
      },
      {
        "name": "speed",
        "type": "number",
        "defaultValue": "1.00",
        "description": "Animation time progression speed."
      },
      {
        "name": "interactive",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Whether slats react to pointer movement."
      },
      {
        "name": "paused",
        "type": "boolean",
        "defaultValue": "false",
        "description": "Pauses all time-based animations."
      },
      {
        "name": "autoplay",
        "type": "boolean",
        "defaultValue": "false",
        "description": "Enables continuous automatic light sweep across slats."
      }
    ],
    "files": [
      {
        "name": "prismatic-slats-bg.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "background",
      "landing-page",
      "shader",
      "glass"
    ]
  },
  "grainy-grid-shader": {
    "name": "grainy-grid-shader",
    "category": "Backgrounds & Shaders",
    "title": "Grainy Grid Shader",
    "description": "Cursor-reactive tactile coordinate grid shader featuring responsive illumination, intersection crosshairs, and shockwave pulses. Textured with procedural turbulent noise and analog film grain for a rough, tactile matte finish.",
    "variants": [
      "rough-matte",
      "tactile-kraft",
      "cyber-mesh"
    ],
    "dependencies": [
      "clsx",
      "tailwind-merge"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { GrainyGridShader } from \"@/registry/ui/grainy-grid-shader\";\n\nexport function GrainyGridShaderDemo() {\n  return (\n    <div style={{ width: \"100%\", height: 420, borderRadius: 12, overflow: \"hidden\" }}>\n      <GrainyGridShader\n        variant=\"rough-matte\"\n        grain={0.25}\n        roughness={1.0}\n        columns={6}\n        rows={4}\n        interactive={true}\n      >\n        <div style={{ textAlign: \"center\", color: \"white\" }}>\n          <h2 style={{ fontSize: 28, fontWeight: 500, letterSpacing: \"-0.02em\" }}>Tactile Grid Shader</h2>\n          <p style={{ fontSize: 13, opacity: 0.6, marginTop: 4 }}>Tactile noise • Dynamic coordinate grid illumination</p>\n        </div>\n      </GrainyGridShader>\n    </div>\n  );\n}",
    "props": [
      {
        "name": "variant",
        "type": "'rough-matte' | 'tactile-kraft' | 'cyber-mesh'",
        "defaultValue": "'rough-matte'",
        "description": "Visual material style and color palette."
      },
      {
        "name": "grain",
        "type": "number",
        "defaultValue": "0.22",
        "description": "Procedural film grain and noise intensity (0.0 to 0.6)."
      },
      {
        "name": "roughness",
        "type": "number",
        "defaultValue": "1.0",
        "description": "Tactile noise grit scale and frequency."
      },
      {
        "name": "columns",
        "type": "number",
        "defaultValue": "6",
        "description": "Number of 2x2 grid modules along horizontal axis."
      },
      {
        "name": "rows",
        "type": "number",
        "defaultValue": "4",
        "description": "Number of 2x2 grid modules along vertical axis."
      },
      {
        "name": "cellSize",
        "type": "number",
        "defaultValue": "52",
        "description": "Dimensions in pixels of each 2x2 morphing unit."
      },
      {
        "name": "speed",
        "type": "number",
        "defaultValue": "1.0",
        "description": "Wave pulse and ripple animation velocity multiplier."
      },
      {
        "name": "influenceRadius",
        "type": "number",
        "defaultValue": "140",
        "description": "Cursor interaction reach in pixels."
      },
      {
        "name": "autoWave",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Enables continuous ambient traveling wave illumination."
      },
      {
        "name": "interactive",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Enables cursor tracking and click shockwave ripples."
      },
      {
        "name": "children",
        "type": "React.ReactNode",
        "description": "Optional content rendered directly on the shader canvas."
      }
    ],
    "files": [
      {
        "name": "grainy-grid-shader.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "background",
      "landing-page",
      "shader",
      "tactile",
      "sand",
      "webgl"
    ]
  },
  "grainy-horizon-shader": {
    "name": "grainy-horizon-shader",
    "category": "Backgrounds & Shaders",
    "title": "Grainy Horizon Shader",
    "description": "Cinematic curved dark eclipse horizon shader featuring a softly blurred atmospheric boundary illuminated by deep radiant chromatic glow, dynamic color tinting, and embedded fluid aura physics.",
    "variants": [
      "ultraviolet",
      "aurora-green",
      "solar-amber",
      "cyber-cyan",
      "monochrome"
    ],
    "dependencies": [
      "clsx",
      "tailwind-merge"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { GrainyHorizonShader } from \"@/registry/ui/grainy-horizon-shader\";\n\nexport function GrainyHorizonShaderDemo() {\n  return (\n    <div style={{ width: \"100%\", height: 440, borderRadius: 16, overflow: \"hidden\" }}>\n      <GrainyHorizonShader\n        variant=\"ultraviolet\"\n        grain={0}\n        glowIntensity={1.0}\n        glowSpread={1.25}\n        liquidCursor={true}\n        cursorIntensity={0.6}\n        cursorTrailWidth={3}\n      >\n        <div style={{ display: \"flex\", flexDirection: \"column\", alignItems: \"center\", justifyContent: \"center\", height: \"100%\", gap: 12 }}>\n          <h2 style={{ color: \"white\", fontSize: 26, fontWeight: 600, letterSpacing: \"-0.02em\" }}>Radiant Horizon Shader</h2>\n          <p style={{ color: \"rgba(255,255,255,0.6)\", fontSize: 13, fontFamily: \"monospace\" }}>Smooth gradient radiance • [radial-gradient(125%_125%_at_50%_10%,#000_40%,#63e_100%)]</p>\n        </div>\n      </GrainyHorizonShader>\n    </div>\n  );\n}",
    "props": [
      {
        "name": "variant",
        "type": "'ultraviolet' | 'aurora-green' | 'solar-amber' | 'cyber-cyan' | 'monochrome'",
        "defaultValue": "'ultraviolet'",
        "description": "Curated ambient color palette and radiant chromatic glow."
      },
      {
        "name": "color",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Custom primary color hex overriding the preset variant."
      },
      {
        "name": "secondaryColor",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Custom secondary / cooling aura tint color hex."
      },
      {
        "name": "grain",
        "type": "number",
        "defaultValue": "0",
        "description": "Procedural noise & analog film grain density (0 for smooth shader)."
      },
      {
        "name": "glowIntensity",
        "type": "number",
        "defaultValue": "1.0",
        "description": "Brightness multiplier of the radiant horizon backlighting."
      },
      {
        "name": "glowSpread",
        "type": "number",
        "defaultValue": "1.25",
        "description": "Vertical reach and spread of the radiant backlight."
      },
      {
        "name": "liquidCursor",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Enables interactive WebGL2 Navier-Stokes fluid physics cursor matching the aura color."
      },
      {
        "name": "cursorIntensity",
        "type": "number",
        "defaultValue": "0.6",
        "description": "Luminance intensity of the embedded liquid cursor."
      },
      {
        "name": "cursorTrailWidth",
        "type": "number",
        "defaultValue": "3",
        "description": "Stroke width in pixels of the fluid cursor trail."
      },
      {
        "name": "children",
        "type": "React.ReactNode",
        "description": "Optional content rendered directly on the shader canvas."
      }
    ],
    "files": [
      {
        "name": "grainy-horizon-shader.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "background",
      "landing-page",
      "shader",
      "monochrome",
      "webgl",
      "physics"
    ]
  },
  "firefly-cursor": {
    "name": "firefly-cursor",
    "category": "Cursors",
    "title": "Firefly Cursor",
    "description": "GPU-accelerated Navier-Stokes fluid dynamics cursor simulation featuring MacCormack advection, 5-stage bloom, pressure projection, and organic particle physics.",
    "variants": [
      "comet",
      "firefly",
      "nebula",
      "plasma",
      "aurora"
    ],
    "dependencies": [
      "clsx",
      "tailwind-merge"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { FireflyCursor } from \"@/registry/ui/firefly-cursor\";\n\nexport function FireflyCursorDemo() {\n  return (\n    <div style={{ width: \"100%\", height: 440, borderRadius: 16, overflow: \"hidden\", position: \"relative\" }}>\n      <FireflyCursor\n        preset=\"comet\"\n        color=\"#5f8bff\"\n        intensity={0.6}\n        trailWidth={3}\n        linger={1.4}\n        glow={1.2}\n        hotspot={0.8}\n        followSpeed={0.6}\n        quality=\"high\"\n        clickBurst={true}\n        enabled={true}\n      >\n        <div style={{ display: \"flex\", flexDirection: \"column\", alignItems: \"center\", justifyContent: \"center\", height: \"100%\", gap: 12 }}>\n          <h2 style={{ color: \"white\", fontSize: 26, fontWeight: 600, letterSpacing: \"-0.02em\" }}>Firefly Cursor</h2>\n          <p style={{ color: \"rgba(255,255,255,0.6)\", fontSize: 13, fontFamily: \"monospace\" }}>Move cursor & click • WebGL2 Navier-Stokes liquid physics</p>\n        </div>\n      </FireflyCursor>\n    </div>\n  );\n}",
    "props": [
      {
        "name": "preset",
        "type": "'comet' | 'firefly' | 'nebula' | 'plasma' | 'aurora'",
        "defaultValue": "'comet'",
        "description": "Curated fluid physics and color preset."
      },
      {
        "name": "color",
        "type": "string",
        "defaultValue": "'#5f8bff'",
        "description": "Primary fluid dye color hex."
      },
      {
        "name": "secondaryColor",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Secondary cooling/halo dye color hex."
      },
      {
        "name": "intensity",
        "type": "number",
        "defaultValue": "0.6",
        "description": "Shading luminance intensity multiplier."
      },
      {
        "name": "trailWidth",
        "type": "number",
        "defaultValue": "3",
        "description": "Fluid emitter trail thickness in pixels."
      },
      {
        "name": "linger",
        "type": "number",
        "defaultValue": "1.4",
        "description": "Dissipation duration factor in seconds."
      },
      {
        "name": "glow",
        "type": "number",
        "defaultValue": "1.2",
        "description": "Multi-stage bloom glow radiance multiplier."
      },
      {
        "name": "hotspot",
        "type": "number",
        "defaultValue": "0.8",
        "description": "Core specular heat concentration."
      },
      {
        "name": "followSpeed",
        "type": "number",
        "defaultValue": "0.6",
        "description": "Physics spring-mass cursor tracking responsiveness (0 to 1)."
      },
      {
        "name": "grain",
        "type": "number",
        "defaultValue": "0",
        "description": "Analog film grain noise overlay amount."
      },
      {
        "name": "quality",
        "type": "'low' | 'medium' | 'high'",
        "defaultValue": "'high'",
        "description": "Simulation and dye grid resolution preset."
      },
      {
        "name": "clickBurst",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Whether clicking triggers outward radial fluid pressure bursts."
      },
      {
        "name": "enabled",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Whether the fluid simulation actively spawns dye."
      },
      {
        "name": "children",
        "type": "React.ReactNode",
        "description": "Optional content wrapped inside the fluid canvas viewport."
      }
    ],
    "files": [
      {
        "name": "firefly-cursor.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "cursor",
      "interactive",
      "motion",
      "sand",
      "physics"
    ]
  },
  "ethereal-smoke-shader": {
    "name": "ethereal-smoke-shader",
    "category": "Backgrounds & Shaders",
    "title": "Ethereal Smoke Shader",
    "description": "Cinematic volumetric organic smoke shader inspired by Chai AI. Features incandescent source emission, domain-warped fractal curl noise, deep atmospheric scattering, and fluid mouse dispersion.",
    "variants": [
      "chai-blue",
      "ethereal-violet",
      "solar-flare",
      "emerald-mist",
      "spectral-white"
    ],
    "dependencies": [
      "clsx",
      "tailwind-merge"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { EtherealSmokeShader } from \"@/registry/ui/ethereal-smoke-shader\";\n\nexport function EtherealSmokeShaderDemo() {\n  return (\n    <div style={{ width: \"100%\", height: 440, borderRadius: 16, overflow: \"hidden\", position: \"relative\" }}>\n      <EtherealSmokeShader\n        preset=\"chai-blue\"\n        origin=\"right\"\n        intensity={1.15}\n        spread={1.4}\n        turbulence={1.0}\n        speed={0.8}\n        mouseSpread={0.95}\n        trailWidth={24}\n        trailLinger={1.6}\n        interactive={true}\n      />\n    </div>\n  );\n}",
    "props": [
      {
        "name": "preset",
        "type": "'chai-blue' | 'ethereal-violet' | 'solar-flare' | 'emerald-mist' | 'spectral-white'",
        "defaultValue": "'chai-blue'",
        "description": "Color and atmospheric scattering preset theme."
      },
      {
        "name": "origin",
        "type": "'right' | 'left' | 'center' | 'bottom'",
        "defaultValue": "'right'",
        "description": "Location where the incandescent smoke plume originates."
      },
      {
        "name": "originX",
        "type": "number",
        "defaultValue": "0.98",
        "description": "Precise horizontal source position (supports off-screen values e.g. -0.5 to 1.5)."
      },
      {
        "name": "originY",
        "type": "number",
        "defaultValue": "0.50",
        "description": "Precise vertical source position (supports off-screen values e.g. -0.5 to 1.5)."
      },
      {
        "name": "coreColor",
        "type": "string",
        "defaultValue": "'#ffffff'",
        "description": "Incandescent center source burst color hex."
      },
      {
        "name": "smokeColor",
        "type": "string",
        "defaultValue": "'#5a88e5'",
        "description": "Primary billowing volumetric smoke color hex."
      },
      {
        "name": "atmoColor",
        "type": "string",
        "defaultValue": "'#171a3d'",
        "description": "Ambient deep nebula wash / scatter color hex."
      },
      {
        "name": "bgColor",
        "type": "string",
        "defaultValue": "'#05060a'",
        "description": "Base dark background void color hex."
      },
      {
        "name": "intensity",
        "type": "number",
        "defaultValue": "1.15",
        "description": "Luminance and emission brightness multiplier."
      },
      {
        "name": "spread",
        "type": "number",
        "defaultValue": "1.4",
        "description": "Volumetric plume expansion across the screen."
      },
      {
        "name": "turbulence",
        "type": "number",
        "defaultValue": "1.0",
        "description": "Domain-warped curl noise and swirl complexity."
      },
      {
        "name": "speed",
        "type": "number",
        "defaultValue": "0.8",
        "description": "Flow and billowing progression velocity."
      },
      {
        "name": "mouseStrength",
        "type": "number",
        "defaultValue": "0.85",
        "description": "Mouse dispersion force that spreads the smoke."
      },
      {
        "name": "mouseSpread",
        "type": "number",
        "defaultValue": "0.95",
        "description": "Interactive mouse dispersion and smoke parting factor."
      },
      {
        "name": "trailWidth",
        "type": "number",
        "defaultValue": "24",
        "description": "Slim liquid trailing wake diameter in pixels (6 to 120)."
      },
      {
        "name": "trailLinger",
        "type": "number",
        "defaultValue": "1.6",
        "description": "Duration in seconds that the trailing wake advects and ripples."
      },
      {
        "name": "mouseRadius",
        "type": "number",
        "defaultValue": "24",
        "description": "Legacy alias for trailWidth in pixels."
      },
      {
        "name": "grain",
        "type": "number",
        "defaultValue": "0.04",
        "description": "Procedural film grain noise overlay amount."
      },
      {
        "name": "vignette",
        "type": "number",
        "defaultValue": "0.45",
        "description": "Vignette edge darkening falloff intensity."
      },
      {
        "name": "interactive",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Whether mouse proximity actively spreads the smoke."
      },
      {
        "name": "children",
        "type": "React.ReactNode",
        "description": "Optional content rendered on top of the smoke canvas."
      }
    ],
    "files": [
      {
        "name": "ethereal-smoke-shader.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "background",
      "landing-page",
      "shader",
      "ai",
      "webgl",
      "physics"
    ]
  },
  "liquid-metal-background": {
    "name": "liquid-metal-background",
    "category": "Backgrounds & Shaders",
    "title": "Liquid Metal Background",
    "description": "High-end, interactive liquid-chrome hero background featuring raymarched SDF ribbons, orbiting mercury beads with smin fluid surface tension, studio HDRI reflections, cobalt-blue caustics, and dedicated light/dark mode treatments.",
    "variants": [
      "cobalt-chrome",
      "pure-silver",
      "liquid-gold",
      "titanium"
    ],
    "dependencies": [
      "clsx",
      "tailwind-merge"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { LiquidMetalBackground } from \"@/registry/ui/liquid-metal-background\";\n\nexport function LiquidMetalBackgroundDemo() {\n  return (\n    <div style={{ width: \"100%\", height: 480, borderRadius: 16, overflow: \"hidden\", position: \"relative\" }}>\n      <LiquidMetalBackground\n        intensity=\"balanced\"\n        colorTone=\"cobalt-chrome\"\n        speed={1.0}\n        interactive={true}\n      >\n        <div style={{ display: \"flex\", flexDirection: \"column\", alignItems: \"center\", justifyContent: \"center\", height: \"100%\", gap: 14 }}>\n          <span style={{ fontSize: 11, fontFamily: \"monospace\", letterSpacing: \"0.15em\", textTransform: \"uppercase\", opacity: 0.7 }}>\n            Next-Gen Raymarched SDFs\n          </span>\n          <h1 style={{ fontSize: 32, fontWeight: 700, letterSpacing: \"-0.03em\" }}>\n            Liquid Chrome Sculptures\n          </h1>\n          <p style={{ fontSize: 14, opacity: 0.7, maxWidth: 440, textAlign: \"center\" }}>\n            Continuously animated fluid metallic ribbons and merging mercury droplets with studio HDRI reflections.\n          </p>\n        </div>\n      </LiquidMetalBackground>\n    </div>\n  );\n}",
    "props": [
      {
        "name": "theme",
        "type": "'dark' | 'light' | 'system'",
        "defaultValue": "'system'",
        "description": "Color and reflection treatment: 'dark' (obsidian & cobalt rim), 'light' (silver chrome & dark graphite), or 'system' (inherits active theme with smooth lerping)."
      },
      {
        "name": "intensity",
        "type": "'subtle' | 'balanced' | 'dramatic'",
        "defaultValue": "'balanced'",
        "description": "Luminance, specular gleam, and environment reflection intensity."
      },
      {
        "name": "speed",
        "type": "number",
        "defaultValue": "1.0",
        "description": "Animation time progression and harmonic swirl velocity multiplier."
      },
      {
        "name": "interactive",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Enables spring-damped cursor parallax and highlight displacement."
      },
      {
        "name": "colorTone",
        "type": "'cobalt-chrome' | 'pure-silver' | 'liquid-gold' | 'titanium'",
        "defaultValue": "'cobalt-chrome'",
        "description": "Metallic color reflection tone and chromatic accent caustics."
      },
      {
        "name": "children",
        "type": "React.ReactNode",
        "description": "Optional foreground UI overlay (hero typography, CTA buttons, badges)."
      }
    ],
    "files": [
      {
        "name": "liquid-metal-background.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "background",
      "landing-page",
      "shader",
      "monochrome",
      "webgl",
      "physics",
      "interactive"
    ]
  },
  "morph-node-ring": {
    "name": "morph-node-ring",
    "category": "Media & Layout",
    "title": "Morph Node Ring",
    "description": "Dynamic radial leaf ring inspired by morphing geometric loaders. Supports continuous Bezier morphing or static shape selection, image photo clipping, color palettes, dynamic node counts, orbital rotation, and interactive node inspection.",
    "variants": [
      "morph-sequence",
      "static-petal",
      "static-diamond",
      "static-semicircle",
      "static-squircle",
      "static-blade",
      "static-star",
      "static-circle",
      "color-palette",
      "orbital-rotation"
    ],
    "dependencies": [
      "clsx",
      "tailwind-merge"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { MorphNodeRing } from \"@/registry/ui/morph-node-ring\";\n\nexport function MorphNodeRingDemo() {\n  return (\n    <div className=\"flex items-center justify-center p-8\">\n      <MorphNodeRing\n        nodeCount={8}\n        mode=\"image\"\n        nodeSize={68}\n        radius={130}\n        loop={true}\n        speed={1.0}\n        design=\"all\"\n      />\n    </div>\n  );\n}",
    "props": [
      {
        "name": "nodeCount",
        "type": "number",
        "defaultValue": "8",
        "description": "Total number of nodes or leaves dynamically arranged around the radial ring (3 to 16)."
      },
      {
        "name": "mode",
        "type": "'image' | 'color'",
        "defaultValue": "'image'",
        "description": "Render mode: portrait photography clipped into leaf shapes, or vibrant curated gradient palettes."
      },
      {
        "name": "nodeSize",
        "type": "number",
        "defaultValue": "68",
        "description": "Diameter / scale of each individual leaf node in pixels."
      },
      {
        "name": "radius",
        "type": "number",
        "defaultValue": "130",
        "description": "Distance (padding) from ring center to node centers in pixels."
      },
      {
        "name": "loop",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Whether the morph animation continuously cycles through shapes or pauses at the current design."
      },
      {
        "name": "speed",
        "type": "number",
        "defaultValue": "1.0",
        "description": "Animation speed multiplier for shape morph transitions."
      },
      {
        "name": "design",
        "type": "'all' | 'petal' | 'diamond' | 'semicircle' | 'squircle' | 'blade' | 'star' | 'circle'",
        "defaultValue": "'all'",
        "description": "Select 'all' for continuous morph sequence, or pick a single static leaf design without morphing."
      },
      {
        "name": "enableRotation",
        "type": "boolean",
        "defaultValue": "false",
        "description": "If a static design is selected (no morph), enables continuous orbital rotation around center."
      },
      {
        "name": "rotationSpeed",
        "type": "number",
        "defaultValue": "1.0",
        "description": "Orbital rotation speed multiplier (positive for clockwise, negative for counter-clockwise)."
      },
      {
        "name": "keepImagesUpright",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Counter-rotates images so faces remain right-side up regardless of radial angle."
      },
      {
        "name": "items",
        "type": "MorphNodeItem[]",
        "description": "Optional custom array of items with photos, colors, labels, and click handlers."
      },
      {
        "name": "centerContent",
        "type": "React.ReactNode",
        "description": "Optional custom element to render inside the center hub."
      }
    ],
    "files": [
      {
        "name": "morph-node-ring.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "editorial",
      "gallery",
      "media",
      "kinetic",
      "motion",
      "interactive"
    ]
  },
  "glass-reveal": {
    "name": "glass-reveal",
    "category": "Backgrounds & Shaders",
    "title": "Glass Reveal",
    "description": "Interactive WebGL optical glass portal lens revealing one image through another with real-time refraction, chromatic aberration dispersion, organic perimeter wobble, ripple wave displacement, film grain, and inertia pointer tracking.",
    "variants": [
      "sunflower-circle",
      "liquid-squircle",
      "spectral-diamond",
      "star-portal",
      "wave-ripple",
      "vintage-grain",
      "cinematic-follow"
    ],
    "dependencies": [
      "clsx",
      "tailwind-merge"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { GlassReveal } from \"@/registry/ui/glass-reveal\";\n\nexport function GlassRevealDemo() {\n  return (\n    <div className=\"w-full flex items-center justify-center p-8\">\n      <GlassReveal\n        image=\"/images/sunflowers.jpg\"\n        shape=\"circle\"\n        size={0.70}\n        softness={0.00}\n        distortion={0.45}\n        aberration={0.000}\n        wobble={0.00}\n        wobbleSpeed={1.5}\n        waveFrequency={1}\n        waveStrength={0.000}\n        waveSpeed={0.1}\n        grain={0.020}\n        grainSpeed={22}\n        grayscale={0.85}\n        dim={0.00}\n        follow={0.00}\n        returnToCenter={false}\n        fallback=\"#171717\"\n        paused={false}\n      />\n    </div>\n  );\n}",
    "props": [
      {
        "name": "image",
        "type": "string",
        "defaultValue": "'/images/sunflowers.jpg'",
        "description": "Photo shown in full colour inside the lens."
      },
      {
        "name": "shape",
        "type": "'circle' | 'square' | 'squircle' | 'diamond' | 'star'",
        "defaultValue": "'circle'",
        "description": "Shape geometry of the glass lens portal."
      },
      {
        "name": "size",
        "type": "number",
        "defaultValue": "0.70",
        "description": "Diameter / scale of the lens portal relative to container (0.1 to 1.5)."
      },
      {
        "name": "softness",
        "type": "number",
        "defaultValue": "0.00",
        "description": "Edge feathering / blur along the lens perimeter."
      },
      {
        "name": "distortion",
        "type": "number",
        "defaultValue": "0.45",
        "description": "Optical glass curvature and refraction displacement strength."
      },
      {
        "name": "aberration",
        "type": "number",
        "defaultValue": "0.000",
        "description": "Chromatic aberration RGB spectral split along the refraction gradient."
      },
      {
        "name": "wobble",
        "type": "number",
        "defaultValue": "0.00",
        "description": "Organic liquid perimeter wobble amplitude."
      },
      {
        "name": "wobbleSpeed",
        "type": "number",
        "defaultValue": "1.5",
        "description": "Speed of organic perimeter wobbling."
      },
      {
        "name": "waveFrequency",
        "type": "number",
        "defaultValue": "1",
        "description": "Concentric surface ripple wave frequency."
      },
      {
        "name": "waveStrength",
        "type": "number",
        "defaultValue": "0.000",
        "description": "Concentric surface ripple displacement amplitude."
      },
      {
        "name": "waveSpeed",
        "type": "number",
        "defaultValue": "0.1",
        "description": "Surface wave ripple propagation speed."
      },
      {
        "name": "grain",
        "type": "number",
        "defaultValue": "0.020",
        "description": "Film grain noise density across the outer scene."
      },
      {
        "name": "grainSpeed",
        "type": "number",
        "defaultValue": "22",
        "description": "Framerate / refresh rate of animated film grain."
      },
      {
        "name": "grayscale",
        "type": "number",
        "defaultValue": "0.85",
        "description": "Desaturation amount of the outer area (1.0 = monochrome, 0.0 = color)."
      },
      {
        "name": "dim",
        "type": "number",
        "defaultValue": "0.00",
        "description": "Darkening / vignetting factor for outer area."
      },
      {
        "name": "follow",
        "type": "number",
        "defaultValue": "0.00",
        "description": "Pointer follower smoothing inertia (0 = instant, 0.99 = heavy ease)."
      },
      {
        "name": "returnToCenter",
        "type": "boolean",
        "defaultValue": "false",
        "description": "Whether the lens smoothly glides back to center when cursor leaves."
      },
      {
        "name": "fallback",
        "type": "string",
        "defaultValue": "'#171717'",
        "description": "Fallback solid background color if image is loading or fails."
      },
      {
        "name": "paused",
        "type": "boolean",
        "defaultValue": "false",
        "description": "Pauses time-based animations (waves, wobbles, and grain)."
      }
    ],
    "files": [
      {
        "name": "glass-reveal.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "background",
      "landing-page",
      "shader",
      "glass",
      "sand",
      "webgl",
      "physics",
      "motion"
    ]
  },
  "magnetic-cursor": {
    "name": "magnetic-cursor",
    "category": "Cursors",
    "title": "Magnetic Ring Cursor",
    "description": "Minimal spring-interpolated hairline ring and center dot cursor that smoothly morphs around interactive targets.",
    "variants": [
      "minimal-ring",
      "ink-halo",
      "amber-focus",
      "emerald-dot"
    ],
    "dependencies": [
      "clsx",
      "tailwind-merge"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { MagneticCursor } from \"@/components/ui/magnetic-cursor\";\n\nexport function Example() {\n  return (\n    <MagneticCursor variant=\"minimal-ring\">\n      <button className=\"cursor-target\">Hover target</button>\n    </MagneticCursor>\n  );\n}",
    "props": [
      {
        "name": "targetSelector",
        "type": "string",
        "defaultValue": "'.cursor-target'",
        "description": "CSS selector for the elements the brackets lock onto."
      },
      {
        "name": "cursorColor",
        "type": "string",
        "defaultValue": "'#ffffff'",
        "description": "Color of the brackets and dot."
      },
      {
        "name": "cursorColorOnTarget",
        "type": "string",
        "defaultValue": "-",
        "description": "Color the cursor blends to while locked onto a target."
      },
      {
        "name": "spinDuration",
        "type": "number",
        "defaultValue": "2",
        "description": "Seconds per turn while the cursor roams. 0 stops the spin."
      },
      {
        "name": "hoverDuration",
        "type": "number",
        "defaultValue": "0.2",
        "description": "How long the brackets take to snap onto a target, in seconds."
      },
      {
        "name": "parallaxOn",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Lets the locked brackets lean slightly toward the cursor."
      },
      {
        "name": "hideDefaultCursor",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Hides the system cursor while this cursor is shown."
      },
      {
        "name": "size",
        "type": "number",
        "defaultValue": "36",
        "description": "Size of the reticle while roaming, in px."
      },
      {
        "name": "cornerSize",
        "type": "number",
        "defaultValue": "12",
        "description": "Length of each bracket arm, in px."
      },
      {
        "name": "thickness",
        "type": "number",
        "defaultValue": "3",
        "description": "Stroke width of the brackets, in px."
      },
      {
        "name": "padding",
        "type": "number",
        "defaultValue": "6",
        "description": "Gap between a locked target and the brackets, in px."
      },
      {
        "name": "matchRadius",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Rounds the brackets to follow the target's corner radius."
      },
      {
        "name": "dotSize",
        "type": "number",
        "defaultValue": "4",
        "description": "Size of the center dot, in px. 0 hides it."
      },
      {
        "name": "blendMode",
        "type": "'difference' | 'normal' | 'screen'",
        "defaultValue": "'difference'",
        "description": "CSS blend mode of the cursor. Difference keeps it visible on any background."
      },
      {
        "name": "showLabel",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Shows the data-cursor-label text of a locked target above the brackets."
      },
      {
        "name": "clickEffect",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Squeezes the brackets and dot while the mouse button is held."
      },
      {
        "name": "container",
        "type": "RefObject<HTMLElement | null>",
        "defaultValue": "-",
        "description": "Limits the cursor to one element. By default it works across the whole page."
      }
    ],
    "files": [
      {
        "name": "magnetic-cursor.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "cursor",
      "interactive",
      "motion",
      "minimal",
      "tactile",
      "physics"
    ]
  },
  "neon-ribbon-cursor": {
    "name": "neon-ribbon-cursor",
    "category": "Cursors",
    "title": "Ink Ribbon Cursor",
    "description": "Velocity-tapered calligraphic ink & silk ribbon cursor with smooth spline interpolation.",
    "variants": [
      "obsidian-ink",
      "cobalt-silk",
      "amber-chalk",
      "emerald-wash"
    ],
    "dependencies": [
      "clsx",
      "tailwind-merge"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { NeonRibbonCursor } from \"@/components/ui/neon-ribbon-cursor\";\n\nexport function Example() {\n  return <NeonRibbonCursor variant=\"obsidian-ink\" className=\"h-[400px]\" />;\n}",
    "props": [
      {
        "name": "variant",
        "type": "'cyber-neon' | 'prismatic-rainbow' | 'solar-flare' | 'emerald-matrix' | 'spectral-silk'",
        "defaultValue": "'cyber-neon'",
        "description": "Curated color palette and trail aesthetic."
      },
      {
        "name": "primaryColor",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Custom neon glow color at ribbon head (overrides preset)."
      },
      {
        "name": "secondaryColor",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Custom neon color at trailing ribbon tail (overrides preset)."
      },
      {
        "name": "ribbonWidth",
        "type": "number",
        "defaultValue": "18",
        "description": "Maximum base width of the ribbon in pixels."
      },
      {
        "name": "trailLength",
        "type": "number",
        "defaultValue": "45",
        "description": "Number of history spline vertices in the ribbon."
      },
      {
        "name": "tension",
        "type": "number",
        "defaultValue": "0.22",
        "description": "Elastic lag / tension of the ribbon follow curve."
      },
      {
        "name": "glow",
        "type": "number",
        "defaultValue": "16",
        "description": "Bloom radius of the neon additive glow."
      },
      {
        "name": "waveSpeed",
        "type": "number",
        "defaultValue": "2.5",
        "description": "Speed of organic sinusoidal wave oscillation."
      },
      {
        "name": "blendMode",
        "type": "'lighter' | 'screen' | 'normal'",
        "defaultValue": "'lighter'",
        "description": "Canvas blend mode for neon luminescence."
      },
      {
        "name": "clickBurst",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Emits sparkling particle embers on pointer click."
      }
    ],
    "files": [
      {
        "name": "neon-ribbon-cursor.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "cursor",
      "interactive",
      "motion",
      "kinetic",
      "monochrome",
      "marquee"
    ]
  },
  "spotlight-cursor": {
    "name": "spotlight-cursor",
    "category": "Cursors",
    "title": "Optical Loupe Cursor",
    "description": "Soft feathered optical aperture cursor that illuminates a subtle dot-matrix surface beneath the pointer.",
    "variants": [
      "warm-aperture",
      "cool-quartz",
      "amber-loupe",
      "emerald-lens"
    ],
    "dependencies": [
      "clsx",
      "tailwind-merge"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { SpotlightCursor } from \"@/components/ui/spotlight-cursor\";\n\nexport function Example() {\n  return <SpotlightCursor variant=\"warm-aperture\" className=\"h-[400px]\" />;\n}",
    "props": [
      {
        "name": "variant",
        "type": "'studio-spotlight' | 'thermal-scanner' | 'cyber-radar' | 'ultraviolet-lens' | 'golden-sunbeam'",
        "defaultValue": "'studio-spotlight'",
        "description": "Atmospheric illumination palette and theme."
      },
      {
        "name": "color",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Spotlight beam tint color hex."
      },
      {
        "name": "radius",
        "type": "number",
        "defaultValue": "220",
        "description": "Radius of the illumination cone in pixels."
      },
      {
        "name": "falloff",
        "type": "number",
        "defaultValue": "0.75",
        "description": "Softness of radial light feathering."
      },
      {
        "name": "ambientDarkness",
        "type": "number",
        "defaultValue": "0.88",
        "description": "Darkness opacity veil of unlit surroundings (0.0 to 1.0)."
      },
      {
        "name": "springTension",
        "type": "number",
        "defaultValue": "0.2",
        "description": "Smoothness lag factor of spotlight follow."
      },
      {
        "name": "revealGrid",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Projects futuristic radar grid lines visible only inside the beam."
      },
      {
        "name": "specular",
        "type": "number",
        "defaultValue": "0.6",
        "description": "Intensity of central specular highlight glint."
      },
      {
        "name": "pulseOnClick",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Triggers brightness pulse flare on pointer click."
      }
    ],
    "files": [
      {
        "name": "spotlight-cursor.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "cursor",
      "interactive",
      "motion",
      "minimal",
      "brutalist"
    ]
  },
  "elastic-blob-cursor": {
    "name": "elastic-blob-cursor",
    "category": "Cursors",
    "title": "Elastic Blob Cursor",
    "description": "Organic liquid metasphere cursor using SVG gooey filters, velocity squash-and-stretch deformation, shiny 3D specular highlight, and detaching satellite droplets.",
    "variants": [
      "mercury-silver",
      "neon-slime",
      "liquid-lava",
      "deep-ink",
      "aurora-metasphere"
    ],
    "dependencies": [
      "clsx",
      "tailwind-merge"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { ElasticBlobCursor } from \"@/registry/ui/elastic-blob-cursor\";\n\nexport function ElasticBlobCursorDemo() {\n  return (\n    <div style={{ width: \"100%\", height: 420, borderRadius: 16, overflow: \"hidden\", position: \"relative\" }}>\n      <ElasticBlobCursor\n        variant=\"mercury-silver\"\n        blobSize={46}\n        viscosity={0.35}\n        springTension={0.18}\n        droplets={true}\n        dropletCount={4}\n        gooeyStrength={12}\n        wobbleSpeed={2.0}\n        specular={true}\n        hideNativeCursor={true}\n      >\n        <div style={{ display: \"flex\", flexDirection: \"column\", alignItems: \"center\", justifyContent: \"center\", height: \"100%\", gap: 12 }}>\n          <h3 style={{ color: \"white\", fontSize: 24, fontWeight: 700 }}>Elastic Gooey Metasphere</h3>\n          <p style={{ color: \"rgba(255,255,255,0.6)\", fontSize: 13, fontFamily: \"monospace\" }}>Move fast to shed satellite droplets • Click to squish liquid blob</p>\n        </div>\n      </ElasticBlobCursor>\n    </div>\n  );\n}",
    "props": [
      {
        "name": "variant",
        "type": "'mercury-silver' | 'neon-slime' | 'liquid-lava' | 'deep-ink' | 'aurora-metasphere'",
        "defaultValue": "'mercury-silver'",
        "description": "Liquid material preset and color gradient."
      },
      {
        "name": "color",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Primary fluid droplet color hex."
      },
      {
        "name": "secondaryColor",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Secondary fluid shading color hex."
      },
      {
        "name": "blobSize",
        "type": "number",
        "defaultValue": "46",
        "description": "Resting diameter of the mother droplet in pixels."
      },
      {
        "name": "viscosity",
        "type": "number",
        "defaultValue": "0.35",
        "description": "Squash-and-stretch elasticity along velocity vector."
      },
      {
        "name": "springTension",
        "type": "number",
        "defaultValue": "0.18",
        "description": "Spring lag factor of liquid movement."
      },
      {
        "name": "droplets",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Enables satellite droplets shedding at high speeds."
      },
      {
        "name": "dropletCount",
        "type": "number",
        "defaultValue": "4",
        "description": "Number of trailing satellite droplets."
      },
      {
        "name": "gooeyStrength",
        "type": "number",
        "defaultValue": "12",
        "description": "SVG gooey filter blur radius."
      },
      {
        "name": "wobbleSpeed",
        "type": "number",
        "defaultValue": "2.0",
        "description": "Natural jelly wobble oscillation frequency."
      },
      {
        "name": "specular",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Renders 3D specular reflection highlight on the blob."
      },
      {
        "name": "hideNativeCursor",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Hides system OS cursor within the container."
      }
    ],
    "files": [
      {
        "name": "elastic-blob-cursor.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "cursor",
      "interactive",
      "motion",
      "glass",
      "kinetic",
      "3d",
      "physics",
      "dock"
    ]
  },
  "contour-tide": {
    "name": "contour-tide",
    "category": "Backgrounds & Shaders",
    "title": "Contour Tide",
    "description": "An ocean of particles rolling in waves",
    "variants": [
      "silver",
      "ocean",
      "gold",
      "cyberpunk",
      "emerald"
    ],
    "dependencies": [
      "clsx",
      "tailwind-merge"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { ContourTide } from \"@/components/contour-tide\";\n\nexport default function HeroSection() {\n  return (\n    <div className=\"relative w-full h-[520px] rounded-2xl overflow-hidden border border-white/10\">\n      <ContourTide\n        preset=\"silver\"\n        density={1.0}\n        waveHeight={1.0}\n        choppiness={0.8}\n        interactive={true}\n        clickRipples={true}\n      >\n        <div className=\"relative z-10 flex flex-col items-center justify-center h-full text-center px-4\">\n          <span className=\"text-xs font-mono uppercase tracking-widest text-white/60 mb-2\">\n            Dynamic Fluid Field\n          </span>\n          <h1 className=\"text-4xl sm:text-5xl font-bold text-white tracking-tight\">\n            Contour Tide\n          </h1>\n          <p className=\"text-sm sm:text-base text-white/70 max-w-md mt-2\">\n            An ocean of particles rolling in waves with interactive swells and click ripples.\n          </p>\n        </div>\n      </ContourTide>\n    </div>\n  );\n}",
    "props": [
      {
        "name": "preset",
        "type": "'silver' | 'ocean' | 'gold' | 'cyberpunk' | 'emerald'",
        "defaultValue": "'silver'",
        "description": "Visual theme preset with tuned palette combinations."
      },
      {
        "name": "backgroundColor",
        "type": "string",
        "defaultValue": "'#0a0a0a'",
        "description": "Base canvas background color (hex)."
      },
      {
        "name": "waterColor",
        "type": "string",
        "defaultValue": "'#6E6E80'",
        "description": "Deep water particle color in troughs (hex)."
      },
      {
        "name": "crestColor",
        "type": "string",
        "defaultValue": "'#FFFFFF'",
        "description": "Wave crest and foam particle highlight color (hex)."
      },
      {
        "name": "density",
        "type": "number",
        "defaultValue": "1.00",
        "description": "Particle mesh density multiplier (0.2 to 2.0)."
      },
      {
        "name": "particleSize",
        "type": "number",
        "defaultValue": "1.00",
        "description": "Base particle point size (0.2 to 3.0)."
      },
      {
        "name": "waveHeight",
        "type": "number",
        "defaultValue": "1.00",
        "description": "Vertical wave displacement amplitude (0.1 to 3.0)."
      },
      {
        "name": "choppiness",
        "type": "number",
        "defaultValue": "0.80",
        "description": "Gerstner wave horizontal steepness (0.0 to 2.0)."
      },
      {
        "name": "wavelength",
        "type": "number",
        "defaultValue": "1.00",
        "description": "Base wave frequency multiplier (0.2 to 3.0)."
      },
      {
        "name": "windAngle",
        "type": "number",
        "defaultValue": "0",
        "description": "Wind wave propagation angle in degrees (0 to 360)."
      },
      {
        "name": "horizon",
        "type": "number",
        "defaultValue": "0.10",
        "description": "Camera horizon height factor (0.0 to 0.5)."
      },
      {
        "name": "fog",
        "type": "number",
        "defaultValue": "1.00",
        "description": "Atmospheric horizon fog depth decay (0.0 to 2.0)."
      },
      {
        "name": "glow",
        "type": "number",
        "defaultValue": "0.35",
        "description": "Particle point glow and bloom factor (0.0 to 1.0)."
      },
      {
        "name": "foam",
        "type": "number",
        "defaultValue": "1.00",
        "description": "Wave crest foam brightness multiplier (0.0 to 2.0)."
      },
      {
        "name": "speed",
        "type": "number",
        "defaultValue": "1.00",
        "description": "Wave propagation speed multiplier (0.1 to 3.0)."
      },
      {
        "name": "parallax",
        "type": "number",
        "defaultValue": "1.00",
        "description": "Camera parallax tilt on mouse movement (0.0 to 2.0)."
      },
      {
        "name": "swell",
        "type": "number",
        "defaultValue": "1.00",
        "description": "Interactive water swell lift amplitude under pointer (0.0 to 2.0)."
      },
      {
        "name": "swellRadius",
        "type": "number",
        "defaultValue": "0.90",
        "description": "Cursor swell influence radius (0.1 to 2.0)."
      },
      {
        "name": "seed",
        "type": "number",
        "defaultValue": "0",
        "description": "Noise seed offset for harmonic wave variation (0 to 100)."
      },
      {
        "name": "interactive",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Enables mouse hover swell and parallax interaction."
      },
      {
        "name": "clickRipples",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Enables circular propagating ripple waves on click."
      },
      {
        "name": "paused",
        "type": "boolean",
        "defaultValue": "false",
        "description": "Freezes simulation animation time."
      }
    ],
    "files": [
      {
        "name": "contour-tide.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "background",
      "landing-page",
      "shader",
      "minimal"
    ]
  },
  "target-cursor": {
    "name": "target-cursor",
    "category": "Cursors",
    "title": "Target Cursor",
    "description": "Tactile reticle crosshair cursor that locks onto targets with spring dynamics, 5 visual presets, and audio feedback.",
    "dependencies": [
      "clsx",
      "tailwind-merge"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { TargetCursor } from \"@/components/ui/target-cursor\";\n\nexport function CursorDemo() {\n  return (\n    <TargetCursor variant=\"brackets-reticle\">\n      <button className=\"cursor-target\">Hover me</button>\n    </TargetCursor>\n  );\n}",
    "files": [
      {
        "name": "target-cursor.tsx",
        "type": "components:ui"
      },
      {
        "name": "target-cursor.css",
        "type": "components:ui"
      }
    ],
    "tags": [
      "cursor",
      "interactive",
      "motion",
      "tactile",
      "audio",
      "feedback",
      "physics"
    ]
  },
  "magnetic-button": {
    "name": "magnetic-button",
    "category": "Actions",
    "title": "Magnetic Button",
    "description": "Minimal tactile magnetic pill button with spring pointer pull and subtle directional arrow.",
    "variants": [
      "ink",
      "stone",
      "ghost",
      "outline"
    ],
    "dependencies": [
      "clsx",
      "tailwind-merge"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { MagneticButton } from \"@/components/ui/magnetic-button\";\n\nexport function Example() {\n  return <MagneticButton variant=\"ink\">Explore Work</MagneticButton>;\n}",
    "props": [
      {
        "name": "variant",
        "type": "'neon-glow' | 'ghost-specular' | 'accent-lime' | 'violet-aurora' | 'minimal-monochrome'",
        "defaultValue": "'neon-glow'",
        "description": "Visual aesthetic style and glowing color palette."
      },
      {
        "name": "size",
        "type": "'sm' | 'default' | 'lg' | 'icon'",
        "defaultValue": "'default'",
        "description": "Controls dimensions and touch target padding."
      },
      {
        "name": "strength",
        "type": "number",
        "defaultValue": "0.35",
        "description": "Strength of magnetic displacement pull towards cursor (0.1 to 0.8)."
      },
      {
        "name": "magneticRadius",
        "type": "number",
        "defaultValue": "40",
        "description": "Radius in pixels around button that triggers attraction."
      },
      {
        "name": "showSpotlight",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Renders dynamic specular spotlight following the cursor coordinates."
      },
      {
        "name": "isLoading",
        "type": "boolean",
        "defaultValue": "false",
        "description": "Shows spinner and disables interactions."
      },
      {
        "name": "disabled",
        "type": "boolean",
        "defaultValue": "false",
        "description": "Disables button and dims opacity."
      },
      {
        "name": "children",
        "type": "React.ReactNode",
        "required": true,
        "description": "Button label or child elements."
      }
    ],
    "files": [
      {
        "name": "magnetic-button.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "interactive",
      "minimal",
      "tactile",
      "feedback",
      "physics",
      "button"
    ]
  },
  "border-beam-button": {
    "name": "border-beam-button",
    "category": "Actions",
    "title": "Border Beam Button",
    "description": "Minimal architectural button with a razor-thin 1px hairline perimeter trace.",
    "variants": [
      "graphite",
      "alabaster",
      "hairline",
      "slate"
    ],
    "dependencies": [
      "clsx",
      "tailwind-merge"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { BorderBeamButton } from \"@/components/ui/border-beam-button\";\n\nexport function Example() {\n  return <BorderBeamButton variant=\"graphite\">View Index</BorderBeamButton>;\n}",
    "props": [
      {
        "name": "variant",
        "type": "'cyan-cyber' | 'emerald-matrix' | 'violet-plasma' | 'amber-solar' | 'rainbow-spectrum'",
        "defaultValue": "'cyan-cyber'",
        "description": "Laser beam color and aura palette."
      },
      {
        "name": "size",
        "type": "'sm' | 'default' | 'lg' | 'icon'",
        "defaultValue": "'default'",
        "description": "Button height and padding."
      },
      {
        "name": "beamDuration",
        "type": "number",
        "defaultValue": "4",
        "description": "Circulating orbit rotation period in seconds."
      },
      {
        "name": "beamSize",
        "type": "number",
        "defaultValue": "28",
        "description": "Length of the laser beam pulse (10 to 60 percentage of perimeter)."
      },
      {
        "name": "hoverSpeedup",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Accelerates orbit into hyperdrive speed upon cursor hover."
      },
      {
        "name": "isLoading",
        "type": "boolean",
        "defaultValue": "false",
        "description": "Shows orbit spinner state."
      },
      {
        "name": "disabled",
        "type": "boolean",
        "defaultValue": "false",
        "description": "Disables interaction."
      },
      {
        "name": "children",
        "type": "React.ReactNode",
        "required": true,
        "description": "Button content."
      }
    ],
    "files": [
      {
        "name": "border-beam-button.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "interactive",
      "minimal",
      "agent",
      "button"
    ]
  },
  "cyber-glitch-button": {
    "name": "cyber-glitch-button",
    "category": "Actions",
    "title": "Cyber Glitch Button",
    "description": "Minimal Swiss monospace index button with subtle character scramble on hover and hairline corner ticks.",
    "variants": [
      "monochrome",
      "paper",
      "carbon",
      "muted"
    ],
    "dependencies": [
      "clsx",
      "tailwind-merge"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { CyberGlitchButton } from \"@/components/ui/cyber-glitch-button\";\n\nexport function Example() {\n  return <CyberGlitchButton variant=\"monochrome\" hudCode=\"01\">Open Archive</CyberGlitchButton>;\n}",
    "props": [
      {
        "name": "variant",
        "type": "'matrix-neon' | 'tokyo-cyan' | 'crimson-danger' | 'stealth-obsidian' | 'synth-sunset'",
        "defaultValue": "'tokyo-cyan'",
        "description": "Cyberpunk aesthetic and chromatic RGB channel palette."
      },
      {
        "name": "size",
        "type": "'sm' | 'default' | 'lg' | 'icon'",
        "defaultValue": "'default'",
        "description": "Button dimensions."
      },
      {
        "name": "glitchOnHover",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Triggers chromatic slice jitter when mouse hovers over button."
      },
      {
        "name": "hudCode",
        "type": "string",
        "defaultValue": "'SYS_ID // 0x8F'",
        "description": "Tactical HUD tech serial badge. Pass empty string to hide."
      },
      {
        "name": "showBrackets",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Renders animated corner target brackets [ ┌ ┐ └ ┘ ]."
      },
      {
        "name": "showScanlines",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Renders authentic CRT horizontal scanlines overlay."
      },
      {
        "name": "isLoading",
        "type": "boolean",
        "defaultValue": "false",
        "description": "Shows decrypting animation state."
      },
      {
        "name": "children",
        "type": "React.ReactNode",
        "required": true,
        "description": "Button label."
      }
    ],
    "files": [
      {
        "name": "cyber-glitch-button.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "interactive",
      "minimal",
      "button"
    ]
  },
  "liquid-wave-button": {
    "name": "liquid-wave-button",
    "category": "Actions",
    "title": "Liquid Wave Button",
    "description": "Minimal editorial curtain-fill button where an ink wash rises smoothly from the bottom on hover.",
    "variants": [
      "obsidian",
      "linen",
      "sage",
      "sand"
    ],
    "dependencies": [
      "clsx",
      "tailwind-merge"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { LiquidWaveButton } from \"@/components/ui/liquid-wave-button\";\n\nexport function Example() {\n  return <LiquidWaveButton variant=\"obsidian\">Read Case Study</LiquidWaveButton>;\n}",
    "props": [
      {
        "name": "variant",
        "type": "'ocean-deep' | 'toxic-acid' | 'magma-flame' | 'mercury-chrome' | 'violet-nebula'",
        "defaultValue": "'ocean-deep'",
        "description": "Liquid fluid color gradient and glowing aura."
      },
      {
        "name": "size",
        "type": "'sm' | 'default' | 'lg' | 'icon'",
        "defaultValue": "'default'",
        "description": "Pill height and padding."
      },
      {
        "name": "waveSpeed",
        "type": "number",
        "defaultValue": "1",
        "description": "Speed multiplier for sine wave undulating ripples."
      },
      {
        "name": "showBubbles",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Renders buoyant micro-bubbles rising through the fluid on hover."
      },
      {
        "name": "isLoading",
        "type": "boolean",
        "defaultValue": "false",
        "description": "Submerging loading indicator."
      },
      {
        "name": "children",
        "type": "React.ReactNode",
        "required": true,
        "description": "Button text."
      }
    ],
    "files": [
      {
        "name": "liquid-wave-button.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "interactive",
      "minimal",
      "editorial",
      "monochrome",
      "motion",
      "button"
    ]
  },
  "particle-burst-button": {
    "name": "particle-burst-button",
    "category": "Actions",
    "title": "Particle Burst Button",
    "description": "Minimal tactile detent button with a tight micro-dot pulse and crisp check confirmation on click.",
    "variants": [
      "solid",
      "subtle",
      "outline",
      "ivory"
    ],
    "dependencies": [
      "clsx",
      "tailwind-merge"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { ParticleBurstButton } from \"@/components/ui/particle-burst-button\";\n\nexport function Example() {\n  return <ParticleBurstButton variant=\"solid\">Save Draft</ParticleBurstButton>;\n}",
    "props": [
      {
        "name": "variant",
        "type": "'supernova-gold' | 'cosmic-starfield' | 'electric-emerald' | 'fuchsia-confetti' | 'monochrome-firefly'",
        "defaultValue": "'supernova-gold'",
        "description": "Spark particle color palette and aura glow."
      },
      {
        "name": "size",
        "type": "'sm' | 'default' | 'lg' | 'icon'",
        "defaultValue": "'default'",
        "description": "Button dimensions."
      },
      {
        "name": "particleCount",
        "type": "number",
        "defaultValue": "32",
        "description": "Number of physics particles detonated per click."
      },
      {
        "name": "enableAmbient",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Renders ambient stardust twinkling motes at rest."
      },
      {
        "name": "isLoading",
        "type": "boolean",
        "defaultValue": "false",
        "description": "Loading state."
      },
      {
        "name": "children",
        "type": "React.ReactNode",
        "required": true,
        "description": "Button label."
      }
    ],
    "files": [
      {
        "name": "particle-burst-button.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "interactive",
      "minimal",
      "tactile",
      "sand",
      "button"
    ]
  },
  "elastic-slot-button": {
    "name": "elastic-slot-button",
    "category": "Actions",
    "title": "Elastic Slot Button",
    "description": "Split-flap mechanical slot-machine button featuring vertical rolling typography, spring overshoot damping, and an elastic sliding arrow drawer.",
    "variants": [
      "editorial-mono",
      "accent-pill",
      "glass-tactile",
      "dark-carbon",
      "destructive-alert"
    ],
    "dependencies": [
      "clsx",
      "tailwind-merge",
      "lucide-react"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { ElasticSlotButton } from \"@/components/ui/elastic-slot-button\";\n\nexport function ElasticSlotDemo() {\n  return (\n    <div className=\"flex items-center gap-3\">\n      <ElasticSlotButton variant=\"accent-pill\" hoverLabel=\"Let's Ship ↗\">Deploy App</ElasticSlotButton>\n      <ElasticSlotButton variant=\"editorial-mono\" hoverLabel=\"Read Spec ↗\">Documentation</ElasticSlotButton>\n      <ElasticSlotButton variant=\"glass-tactile\" hoverLabel=\"Explore UI ↗\">Components</ElasticSlotButton>\n    </div>\n  );\n}",
    "props": [
      {
        "name": "variant",
        "type": "'editorial-mono' | 'accent-pill' | 'glass-tactile' | 'dark-carbon' | 'destructive-alert'",
        "defaultValue": "'accent-pill'",
        "description": "Visual styling and drawer palette."
      },
      {
        "name": "size",
        "type": "'sm' | 'default' | 'lg' | 'icon'",
        "defaultValue": "'default'",
        "description": "Button height and dimensions."
      },
      {
        "name": "hoverLabel",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Alternate text rolled into view on hover. Defaults to child label with arrow."
      },
      {
        "name": "showDrawer",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Renders elastic sliding arrow drawer on the right edge."
      },
      {
        "name": "isLoading",
        "type": "boolean",
        "defaultValue": "false",
        "description": "Rolling spinner state."
      },
      {
        "name": "children",
        "type": "React.ReactNode",
        "required": true,
        "description": "Primary resting button label."
      }
    ],
    "files": [
      {
        "name": "elastic-slot-button.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "interactive",
      "minimal",
      "editorial",
      "tactile",
      "brutalist",
      "physics",
      "button"
    ]
  },
  "glass-prism-button": {
    "name": "glass-prism-button",
    "category": "Actions",
    "title": "Glass Prism Button",
    "description": "Spatial VisionOS frosted glass button with 3D gyroscopic cursor perspective tilt, dynamic specular glare tracking, and prismatic chromatic bevel dispersion.",
    "variants": [
      "spatial-glass",
      "obsidian-crystal",
      "aurora-prism",
      "champagne-gold",
      "cyber-frost"
    ],
    "dependencies": [
      "clsx",
      "tailwind-merge"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { GlassPrismButton } from \"@/components/ui/glass-prism-button\";\n\nexport function GlassPrismDemo() {\n  return (\n    <div className=\"flex items-center gap-3\">\n      <GlassPrismButton variant=\"spatial-glass\">Spatial Compute</GlassPrismButton>\n      <GlassPrismButton variant=\"aurora-prism\">Prism Refract</GlassPrismButton>\n      <GlassPrismButton variant=\"champagne-gold\">Luxury Tier</GlassPrismButton>\n    </div>\n  );\n}",
    "props": [
      {
        "name": "variant",
        "type": "'spatial-glass' | 'obsidian-crystal' | 'aurora-prism' | 'champagne-gold' | 'cyber-frost'",
        "defaultValue": "'spatial-glass'",
        "description": "Glass refraction tint and chromatic dispersion gradient."
      },
      {
        "name": "size",
        "type": "'sm' | 'default' | 'lg' | 'icon'",
        "defaultValue": "'default'",
        "description": "Dimensions and border radius."
      },
      {
        "name": "maxTilt",
        "type": "number",
        "defaultValue": "12",
        "description": "Maximum 3D gyroscopic perspective tilt angle in degrees."
      },
      {
        "name": "glareOpacity",
        "type": "number",
        "defaultValue": "0.35",
        "description": "Opacity of the specular light glare following pointer."
      },
      {
        "name": "showPrismBorder",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Renders chromatic rainbow dispersion rim along the frosted bevel."
      },
      {
        "name": "isLoading",
        "type": "boolean",
        "defaultValue": "false",
        "description": "Refracting loading indicator."
      },
      {
        "name": "children",
        "type": "React.ReactNode",
        "required": true,
        "description": "Button text."
      }
    ],
    "files": [
      {
        "name": "glass-prism-button.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "interactive",
      "minimal",
      "glass",
      "3d",
      "webgl",
      "shader",
      "button"
    ]
  },
  "popover-dialog": {
    "name": "popover-dialog",
    "category": "Overlays",
    "title": "Popover Dialog",
    "description": "Anchored contextual popover with intelligent boundary collision flipping, viewport clamping, and portal rendering.",
    "variants": [
      "contextual-actions",
      "user-card",
      "confirm-prompt",
      "color-picker",
      "media-preview"
    ],
    "dependencies": [
      "lucide-react",
      "clsx",
      "tailwind-merge"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { PopoverDialog } from \"@/components/ui/popover-dialog\";\n\nexport function PopoverDemo() {\n  return (\n    <PopoverDialog\n      variant=\"contextual-actions\"\n      title=\"Node Configuration\"\n      description=\"Adjust routing priorities and edge bandwidth limits.\"\n    />\n  );\n}",
    "files": [
      {
        "name": "popover-dialog.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "dashboard",
      "modal",
      "minimal"
    ]
  },
  "drawer-dialog": {
    "name": "drawer-dialog",
    "category": "Overlays",
    "title": "Drawer Dialog",
    "description": "Versatile modal drawer supporting mobile bottom sheet, right-hand inspector, and left navigation modes with backdrop blur.",
    "variants": [
      "bottom-sheet",
      "right-inspector",
      "left-drawer",
      "floating-card"
    ],
    "dependencies": [
      "lucide-react",
      "clsx",
      "tailwind-merge"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { DrawerDialog } from \"@/components/ui/drawer-dialog\";\n\nexport function DrawerDemo() {\n  return (\n    <DrawerDialog\n      variant=\"bottom-sheet\"\n      title=\"Component Configuration\"\n      description=\"Fine-tune runtime shader turbulence and framerate caps.\"\n    />\n  );\n}",
    "files": [
      {
        "name": "drawer-dialog.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "dashboard",
      "modal",
      "glass"
    ]
  },
  "command-palette": {
    "name": "command-palette",
    "category": "Overlays",
    "title": "Command Palette",
    "description": "Keyboard-first spotlight search and command palette with instant fuzzy search filtering and quick navigation shortcuts (Cmd+K).",
    "variants": [
      "spotlight-dark",
      "cyber-matrix",
      "minimal-monochrome",
      "compact-dock"
    ],
    "dependencies": [
      "lucide-react",
      "clsx",
      "tailwind-merge"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { CommandPalette } from \"@/components/ui/command-palette\";\n\nexport function CommandDemo() {\n  const [open, setOpen] = React.useState(false);\n  return <CommandPalette open={open} onOpenChange={setOpen} />;\n}",
    "files": [
      {
        "name": "command-palette.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "dashboard",
      "modal",
      "devtools",
      "input"
    ]
  },
  "spotlight-modal": {
    "name": "spotlight-modal",
    "category": "Overlays",
    "title": "Spotlight Modal",
    "description": "Interactive modal dialog with real-time pointer-tracking specular spotlight illumination and clean engineering surfaces.",
    "variants": [
      "theatrical-glow",
      "cyber-scan",
      "golden-hour",
      "laser-reticle"
    ],
    "dependencies": [
      "lucide-react",
      "clsx",
      "tailwind-merge"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { SpotlightModal } from \"@/components/ui/spotlight-modal\";\n\nexport function SpotlightDemo() {\n  return <SpotlightModal variant=\"theatrical-glow\" />;\n}",
    "files": [
      {
        "name": "spotlight-modal.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "dashboard",
      "modal",
      "minimal",
      "glass",
      "interactive"
    ]
  },
  "dynamic-island-banner": {
    "name": "dynamic-island-banner",
    "category": "Overlays",
    "title": "Dynamic Island",
    "description": "Fluid morphing status capsule that smoothly transitions from a compact indicator into an interactive HUD with waveform telemetry.",
    "variants": [
      "compact-pill",
      "expanded-hud",
      "media-wave",
      "telemetry-alert"
    ],
    "dependencies": [
      "lucide-react",
      "clsx",
      "tailwind-merge"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { DynamicIslandBanner } from \"@/components/ui/dynamic-island-banner\";\n\nexport function IslandDemo() {\n  return <DynamicIslandBanner variant=\"compact-pill\" />;\n}",
    "files": [
      {
        "name": "dynamic-island-banner.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "dashboard",
      "modal",
      "audio",
      "feedback",
      "physics",
      "interactive"
    ]
  },
  "announcement-bar": {
    "name": "announcement-bar",
    "category": "Overlays",
    "title": "Announcement Bar",
    "description": "Top announcement banner with integrated live countdown timer, interactive action CTA, and dismiss handling.",
    "variants": [
      "cyber-gradient",
      "minimal-monochrome",
      "pulse-accent",
      "floating-pill"
    ],
    "dependencies": [
      "lucide-react",
      "clsx",
      "tailwind-merge"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { AnnouncementBar } from \"@/components/ui/announcement-bar\";\n\nexport function AnnouncementDemo() {\n  return <AnnouncementBar variant=\"floating-pill\" badge=\"v0.2.0\" message=\"New button primitives available\" />;\n}",
    "files": [
      {
        "name": "announcement-bar.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "dashboard",
      "modal",
      "feedback",
      "button",
      "interactive"
    ]
  },
  "toast-stack": {
    "name": "toast-stack",
    "category": "Overlays",
    "title": "Toast Stack",
    "description": "Stacked toast notification deck with depth perspective and smooth fan-out expansion on hover.",
    "variants": [
      "stacked-bottom-right",
      "stacked-top-center",
      "cyber-telemetry",
      "minimal-list"
    ],
    "dependencies": [
      "lucide-react",
      "clsx",
      "tailwind-merge"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { ToastStack } from \"@/components/ui/toast-stack\";\n\nexport function ToastDemo() {\n  return <ToastStack variant=\"stacked-bottom-right\" />;\n}",
    "files": [
      {
        "name": "toast-stack.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "dashboard",
      "modal",
      "feedback",
      "3d",
      "carousel",
      "interactive"
    ]
  },
  "ticker-notification": {
    "name": "ticker-notification",
    "category": "Overlays",
    "title": "Ticker Notification",
    "description": "Seamless marquee ticker bar for high-velocity releases, changelog items, and telemetry updates.",
    "variants": [
      "cyber-terminal",
      "status-beacon",
      "news-wire",
      "monochrome-minimal"
    ],
    "dependencies": [
      "lucide-react",
      "clsx",
      "tailwind-merge"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { TickerNotification } from \"@/components/ui/ticker-notification\";\n\nexport function TickerDemo() {\n  return <TickerNotification speed=\"normal\" />;\n}",
    "files": [
      {
        "name": "ticker-notification.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "dashboard",
      "modal",
      "kinetic",
      "feedback",
      "marquee"
    ]
  },
  "stack-cards": {
    "name": "stack-cards",
    "category": "Media & Layout",
    "title": "Stack Cards",
    "description": "3D perspective card deck with interactive swipe dragging, pagination dots, and layout transitions.",
    "variants": [
      "perspective-stack",
      "fan-out",
      "cyber-deck",
      "minimal-swipe"
    ],
    "dependencies": [
      "lucide-react",
      "clsx",
      "tailwind-merge"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { StackCards } from \"@/components/ui/stack-cards\";\n\nexport function StackDemo() {\n  return <StackCards variant=\"perspective-stack\" />;\n}",
    "files": [
      {
        "name": "stack-cards.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "editorial",
      "gallery",
      "media",
      "3d",
      "carousel",
      "card",
      "interactive"
    ]
  },
  "skeleton": {
    "name": "skeleton",
    "category": "Data Display",
    "title": "Skeleton",
    "description": "Hardware-accelerated loading placeholders with shimmer, pulse, and geometric layout shapes.",
    "variants": [
      "shimmer",
      "pulse",
      "wave",
      "card",
      "avatar",
      "text",
      "canvas"
    ],
    "dependencies": [
      "lucide-react",
      "clsx",
      "tailwind-merge"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { Skeleton } from \"@/components/ui/skeleton\";\n\nexport function SkeletonDemo() {\n  return <Skeleton shape=\"rounded\" className=\"h-10 w-48\" />;\n}",
    "files": [
      {
        "name": "skeleton.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "dashboard",
      "minimal",
      "loader"
    ]
  },
  "mobile-bottom-sheet": {
    "name": "mobile-bottom-sheet",
    "category": "Mobile App",
    "title": "Mobile Bottom Sheet",
    "description": "Ergonomic mobile bottom sheet with gesture velocity fling detection, multi-snap points, tactile monochrome drag handle, and subtle backdrop blur.",
    "variants": [
      "default",
      "compact",
      "full-expand"
    ],
    "dependencies": [
      "lucide-react",
      "clsx",
      "tailwind-merge"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { MobileBottomSheet } from \"@/components/ui/mobile-bottom-sheet\";\n\nexport function BottomSheetDemo() {\n  const [open, setOpen] = React.useState(false);\n  return (\n    <MobileBottomSheet\n      open={open}\n      onOpenChange={setOpen}\n      title=\"Sheet Details\"\n      description=\"Adjust parameters or swipe down to dismiss.\"\n      snapPoints={[0.38, 0.86]}\n    >\n      <p className=\"text-sm text-neutral-300\">Sheet body content</p>\n    </MobileBottomSheet>\n  );\n}",
    "props": [
      {
        "name": "open",
        "type": "boolean",
        "description": "Whether the sheet is currently open"
      },
      {
        "name": "defaultOpen",
        "type": "boolean",
        "defaultValue": "false",
        "description": "Initial open state when uncontrolled"
      },
      {
        "name": "onOpenChange",
        "type": "(open: boolean) => void",
        "description": "Callback invoked when open state changes"
      },
      {
        "name": "snapPoints",
        "type": "number[]",
        "defaultValue": "[0.38, 0.86]",
        "description": "Breakpoint snap heights as fractions of container height"
      },
      {
        "name": "defaultSnapIndex",
        "type": "number",
        "defaultValue": "0",
        "description": "Default active snap point index"
      },
      {
        "name": "currentSnapIndex",
        "type": "number",
        "description": "Controlled active snap point index"
      },
      {
        "name": "onSnapChange",
        "type": "(index: number) => void",
        "description": "Callback invoked when snap point changes"
      },
      {
        "name": "title",
        "type": "string",
        "description": "Sheet header title"
      },
      {
        "name": "description",
        "type": "string",
        "description": "Sheet header description"
      },
      {
        "name": "showHandle",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Whether to render tactile monochrome drag handle"
      },
      {
        "name": "backdropBlur",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Whether to render subtle backdrop blur overlay"
      },
      {
        "name": "dismissable",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Whether dragging down past threshold or clicking backdrop dismisses sheet"
      },
      {
        "name": "trigger",
        "type": "React.ReactNode",
        "description": "Optional trigger element"
      },
      {
        "name": "children",
        "type": "React.ReactNode",
        "description": "Sheet body content"
      },
      {
        "name": "footer",
        "type": "React.ReactNode",
        "description": "Sheet sticky or anchored footer"
      },
      {
        "name": "inline",
        "type": "boolean",
        "defaultValue": "false",
        "description": "When true, renders inline inside container (for device simulators)"
      }
    ],
    "files": [
      {
        "name": "mobile-bottom-sheet.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "mobile",
      "ios",
      "minimal",
      "tactile",
      "glass",
      "kinetic",
      "monochrome",
      "physics"
    ]
  },
  "swipe-action-card": {
    "name": "swipe-action-card",
    "category": "Mobile App",
    "title": "Swipe Action Card",
    "description": "Interactive card with bidirectional swipe-to-reveal action drawers, damped spring physics, snap & full-swipe triggers, and vertical scroll lock.",
    "variants": [
      "default",
      "destructive-right",
      "dual-drawer"
    ],
    "dependencies": [
      "clsx",
      "tailwind-merge"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { SwipeActionCard } from \"@/components/ui/swipe-action-card\";\nimport { Archive, Trash2, Pin } from \"lucide-react\";\n\nexport function SwipeDemo() {\n  return (\n    <SwipeActionCard\n      leftActions={[{ id: \"pin\", label: \"Pin\", icon: <Pin className=\"h-4 w-4\" /> }]}\n      rightActions={[\n        { id: \"archive\", label: \"Archive\", icon: <Archive className=\"h-4 w-4\" /> },\n        { id: \"delete\", label: \"Delete\", icon: <Trash2 className=\"h-4 w-4\" />, variant: \"destructive\" }\n      ]}\n    >\n      <p>Swipe left or right to reveal contextual actions</p>\n    </SwipeActionCard>\n  );\n}",
    "props": [
      {
        "name": "children",
        "type": "React.ReactNode",
        "required": true,
        "description": "The foreground card content"
      },
      {
        "name": "leftActions",
        "type": "SwipeAction[]",
        "description": "Actions revealed when swiped to the right"
      },
      {
        "name": "rightActions",
        "type": "SwipeAction[]",
        "description": "Actions revealed when swiped to the left"
      },
      {
        "name": "threshold",
        "type": "number",
        "defaultValue": "72",
        "description": "Threshold in pixels to snap open an action drawer"
      },
      {
        "name": "fullSwipeThreshold",
        "type": "number",
        "defaultValue": "180",
        "description": "Distance in pixels to automatically trigger primary action"
      },
      {
        "name": "onActionTrigger",
        "type": "(actionId: string, direction: \"left\" | \"right\") => void",
        "description": "Callback fired when an action is selected or triggered via full-swipe"
      },
      {
        "name": "disabled",
        "type": "boolean",
        "defaultValue": "false",
        "description": "Whether swiping interaction is disabled"
      }
    ],
    "files": [
      {
        "name": "swipe-action-card.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "mobile",
      "ios",
      "minimal",
      "tactile",
      "physics",
      "motion",
      "scroll",
      "card"
    ]
  },
  "thumb-segment-controller": {
    "name": "thumb-segment-controller",
    "category": "Mobile App",
    "title": "Thumb Segment Controller",
    "description": "Ergonomic segmented control calibrated to 46px thumb target reach with animated sliding pill indicator and haptic press scaling.",
    "variants": [
      "default",
      "sm",
      "lg"
    ],
    "dependencies": [
      "clsx",
      "tailwind-merge"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { ThumbSegmentController } from \"@/components/ui/thumb-segment-controller\";\n\nexport function SegmentDemo() {\n  const [val, setVal] = React.useState(\"day\");\n  return (\n    <ThumbSegmentController\n      items={[{ id: \"day\", label: \"Day\" }, { id: \"week\", label: \"Week\" }, { id: \"month\", label: \"Month\" }]}\n      value={val}\n      onChange={setVal}\n    />\n  );\n}",
    "props": [
      {
        "name": "items",
        "type": "SegmentItem[]",
        "required": true,
        "description": "Array of segment items to display"
      },
      {
        "name": "value",
        "type": "string",
        "description": "Controlled active segment id"
      },
      {
        "name": "defaultValue",
        "type": "string",
        "description": "Initial active segment id when uncontrolled"
      },
      {
        "name": "onChange",
        "type": "(value: string) => void",
        "description": "Callback fired when selected segment changes"
      },
      {
        "name": "size",
        "type": "\"sm\" | \"default\" | \"lg\"",
        "defaultValue": "\"default\"",
        "description": "Size variant: default is calibrated to 46px for thumb reach"
      },
      {
        "name": "fullWidth",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Whether controller expands to full container width"
      }
    ],
    "files": [
      {
        "name": "thumb-segment-controller.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "mobile",
      "ios",
      "minimal",
      "tactile",
      "feedback",
      "tabs"
    ]
  },
  "pull-to-refresh": {
    "name": "pull-to-refresh",
    "category": "Mobile App",
    "title": "Pull to Refresh",
    "description": "Clean monochrome overscroll refresh container with logarithmic tension physics and rotating indicator glyph.",
    "variants": [
      "default",
      "smooth-dampened"
    ],
    "dependencies": [
      "lucide-react",
      "clsx",
      "tailwind-merge"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { PullToRefresh } from \"@/components/ui/pull-to-refresh\";\n\nexport function RefreshDemo() {\n  const handleRefresh = async () => {\n    await new Promise((r) => setTimeout(r, 1500));\n  };\n  return (\n    <PullToRefresh onRefresh={handleRefresh}>\n      <div className=\"p-4\">Pull downward to refresh content</div>\n    </PullToRefresh>\n  );\n}",
    "props": [
      {
        "name": "onRefresh",
        "type": "() => Promise<void>",
        "required": true,
        "description": "Async callback function triggered when pull threshold is reached"
      },
      {
        "name": "pullThreshold",
        "type": "number",
        "defaultValue": "72",
        "description": "Pull threshold distance in pixels required to trigger refresh"
      },
      {
        "name": "maxPull",
        "type": "number",
        "defaultValue": "120",
        "description": "Maximum pull distance limit in pixels"
      },
      {
        "name": "children",
        "type": "React.ReactNode",
        "required": true,
        "description": "Scrollable children content"
      },
      {
        "name": "disabled",
        "type": "boolean",
        "defaultValue": "false",
        "description": "Whether pull-to-refresh gesture is disabled"
      }
    ],
    "files": [
      {
        "name": "pull-to-refresh.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "mobile",
      "ios",
      "minimal",
      "monochrome",
      "physics"
    ]
  },
  "floating-action-dock": {
    "name": "floating-action-dock",
    "category": "Mobile App",
    "title": "Floating Action Dock",
    "description": "Ergonomic bottom-anchored floating dock with safe-area inset compensation, inverted monochrome FAB, and subtle M3 Level 3 elevation.",
    "variants": [
      "default",
      "center",
      "right"
    ],
    "dependencies": [
      "clsx",
      "tailwind-merge"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { FloatingActionDock } from \"@/components/ui/floating-action-dock\";\nimport { Home, Compass, Bell, Plus } from \"lucide-react\";\n\nexport function DockDemo() {\n  return (\n    <FloatingActionDock\n      primaryAction={{ label: \"New\", icon: <Plus className=\"h-4 w-4\" />, onClick: () => {} }}\n      items={[\n        { id: \"home\", label: \"Home\", icon: <Home className=\"h-4 w-4\" />, onClick: () => {}, active: true },\n        { id: \"explore\", label: \"Explore\", icon: <Compass className=\"h-4 w-4\" />, onClick: () => {} },\n        { id: \"alerts\", label: \"Alerts\", icon: <Bell className=\"h-4 w-4\" />, onClick: () => {}, badge: 2 },\n      ]}\n    />\n  );\n}",
    "props": [
      {
        "name": "primaryAction",
        "type": "{ label: string; icon: React.ReactNode; onClick: () => void }",
        "description": "Optional primary inverted monochrome FAB button"
      },
      {
        "name": "items",
        "type": "DockActionItem[]",
        "required": true,
        "description": "Secondary dock action items"
      },
      {
        "name": "scrollHide",
        "type": "boolean",
        "defaultValue": "false",
        "description": "Whether dock auto-hides when scrolling downward"
      },
      {
        "name": "position",
        "type": "\"center\" | \"right\" | \"left\"",
        "defaultValue": "\"center\"",
        "description": "Alignment of floating dock"
      }
    ],
    "files": [
      {
        "name": "floating-action-dock.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "mobile",
      "ios",
      "minimal",
      "monochrome",
      "m3",
      "dock"
    ]
  },
  "m3-button": {
    "name": "m3-button",
    "category": "Mobile App",
    "title": "M3 Button",
    "description": "Google Material 3 buttons with filled, elevated, tonal, outlined, text, and minimal SaaS design variants.",
    "variants": [
      "filled",
      "elevated",
      "tonal",
      "outlined",
      "text",
      "minimal-solid",
      "minimal-outline"
    ],
    "dependencies": [
      "clsx",
      "tailwind-merge",
      "lucide-react"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { M3Button } from \"@/components/ui/m3-button\";\n\nexport function ButtonDemo() {\n  return (\n    <div className=\"flex flex-wrap gap-2\">\n      <M3Button variant=\"filled\">Filled</M3Button>\n      <M3Button variant=\"tonal\">Tonal</M3Button>\n      <M3Button variant=\"outlined\">Outlined</M3Button>\n      <M3Button variant=\"minimal-solid\">Minimal SaaS</M3Button>\n    </div>\n  );\n}",
    "props": [
      {
        "name": "variant",
        "type": "\"filled\" | \"elevated\" | \"tonal\" | \"outlined\" | \"text\" | \"minimal-solid\" | \"minimal-outline\" | \"minimal-ghost\"",
        "defaultValue": "\"filled\"",
        "description": "Visual style variant"
      },
      {
        "name": "design",
        "type": "\"m3\" | \"minimal\"",
        "defaultValue": "\"m3\"",
        "description": "Design token mode (Material 3 or Minimal SaaS)"
      },
      {
        "name": "size",
        "type": "\"sm\" | \"default\" | \"lg\" | \"icon\"",
        "defaultValue": "\"default\"",
        "description": "Button dimensions"
      },
      {
        "name": "isLoading",
        "type": "boolean",
        "defaultValue": "false",
        "description": "Whether button displays progress spinner"
      },
      {
        "name": "leftIcon",
        "type": "React.ReactNode",
        "description": "Icon placed before button label"
      },
      {
        "name": "rightIcon",
        "type": "React.ReactNode",
        "description": "Icon placed after button label"
      }
    ],
    "files": [
      {
        "name": "m3-button.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "mobile",
      "ios",
      "minimal",
      "m3",
      "button"
    ]
  },
  "m3-fab": {
    "name": "m3-fab",
    "category": "Mobile App",
    "title": "M3 FAB (Floating Action Button)",
    "description": "Floating action button with standard, small, large, and extended variants with M3 and minimal SaaS styling.",
    "variants": [
      "standard",
      "small",
      "large",
      "extended",
      "minimal"
    ],
    "dependencies": [
      "clsx",
      "tailwind-merge",
      "lucide-react"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { M3Fab } from \"@/components/ui/m3-fab\";\nimport { Plus } from \"lucide-react\";\n\nexport function FabDemo() {\n  return (\n    <M3Fab size=\"extended\" icon={<Plus className=\"h-5 w-5\" />} label=\"New Project\" />\n  );\n}",
    "props": [
      {
        "name": "size",
        "type": "\"sm\" | \"default\" | \"lg\" | \"extended\"",
        "defaultValue": "\"default\"",
        "description": "FAB container size"
      },
      {
        "name": "variant",
        "type": "\"primary\" | \"surface\" | \"secondary\" | \"minimal\"",
        "defaultValue": "\"primary\"",
        "description": "Container color role"
      },
      {
        "name": "icon",
        "type": "React.ReactNode",
        "description": "Primary icon symbol"
      },
      {
        "name": "label",
        "type": "string",
        "description": "Label text for extended FAB"
      },
      {
        "name": "lowered",
        "type": "boolean",
        "defaultValue": "false",
        "description": "Whether elevation is lowered to level 1"
      }
    ],
    "files": [
      {
        "name": "m3-fab.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "mobile",
      "ios",
      "minimal",
      "m3",
      "button"
    ]
  },
  "m3-segmented-button": {
    "name": "m3-segmented-button",
    "category": "Mobile App",
    "title": "M3 Segmented Button",
    "description": "Single-select and multi-select segmented button with animated checkmark indicator and minimal SaaS toggle.",
    "variants": [
      "single-select",
      "multi-select",
      "minimal"
    ],
    "dependencies": [
      "clsx",
      "tailwind-merge",
      "lucide-react"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { M3SegmentedButton } from \"@/components/ui/m3-segmented-button\";\n\nexport function SegmentDemo() {\n  const [val, setVal] = React.useState(\"day\");\n  return (\n    <M3SegmentedButton\n      value={val}\n      onChange={setVal}\n      options={[{ id: \"day\", label: \"Day\" }, { id: \"week\", label: \"Week\" }, { id: \"month\", label: \"Month\" }]}\n    />\n  );\n}",
    "props": [
      {
        "name": "options",
        "type": "M3SegmentOption[]",
        "required": true,
        "description": "Segment options list"
      },
      {
        "name": "value",
        "type": "string | string[]",
        "required": true,
        "description": "Selected segment id(s)"
      },
      {
        "name": "onChange",
        "type": "(val: any) => void",
        "required": true,
        "description": "Callback when selection changes"
      },
      {
        "name": "multiSelect",
        "type": "boolean",
        "defaultValue": "false",
        "description": "Allow multiple active segments"
      },
      {
        "name": "design",
        "type": "\"m3\" | \"minimal\"",
        "defaultValue": "\"m3\"",
        "description": "Design variant mode"
      }
    ],
    "files": [
      {
        "name": "m3-segmented-button.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "mobile",
      "ios",
      "minimal",
      "m3",
      "tabs",
      "button"
    ]
  },
  "m3-icon-button": {
    "name": "m3-icon-button",
    "category": "Mobile App",
    "title": "M3 Icon Button",
    "description": "Compact touch-target icon button with standard, filled, tonal, outlined, and minimal SaaS toggle states.",
    "variants": [
      "standard",
      "filled",
      "tonal",
      "outlined",
      "minimal"
    ],
    "dependencies": [
      "clsx",
      "tailwind-merge",
      "lucide-react"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { M3IconButton } from \"@/components/ui/m3-icon-button\";\nimport { Heart } from \"lucide-react\";\n\nexport function IconButtonDemo() {\n  const [liked, setLiked] = React.useState(false);\n  return <M3IconButton variant=\"tonal\" selected={liked} onSelectedChange={setLiked} icon={<Heart className=\"h-4 w-4\" />} />;\n}",
    "props": [
      {
        "name": "variant",
        "type": "\"standard\" | \"filled\" | \"tonal\" | \"outlined\" | \"minimal\"",
        "defaultValue": "\"standard\"",
        "description": "Container style"
      },
      {
        "name": "selected",
        "type": "boolean",
        "defaultValue": "false",
        "description": "Toggle selection state"
      },
      {
        "name": "onSelectedChange",
        "type": "(selected: boolean) => void",
        "description": "Toggle state change callback"
      },
      {
        "name": "size",
        "type": "\"sm\" | \"default\" | \"lg\"",
        "defaultValue": "\"default\"",
        "description": "Touch target size"
      }
    ],
    "files": [
      {
        "name": "m3-icon-button.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "mobile",
      "ios",
      "minimal",
      "m3",
      "button"
    ]
  },
  "m3-switch": {
    "name": "m3-switch",
    "category": "Mobile App",
    "title": "M3 Switch",
    "description": "Material Design 3 switch with icon-in-thumb checkmark animation and minimal SaaS toggle.",
    "variants": [
      "standard-m3",
      "with-icons",
      "minimal"
    ],
    "dependencies": [
      "clsx",
      "tailwind-merge",
      "lucide-react"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { M3Switch } from \"@/components/ui/m3-switch\";\n\nexport function SwitchDemo() {\n  const [on, setOn] = React.useState(true);\n  return <M3Switch checked={on} onChange={setOn} label=\"Push Notifications\" description=\"Receive alert dispatches\" />;\n}",
    "props": [
      {
        "name": "checked",
        "type": "boolean",
        "description": "Controlled switch state"
      },
      {
        "name": "onChange",
        "type": "(checked: boolean) => void",
        "description": "State change callback"
      },
      {
        "name": "showIcon",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Whether thumb renders check/cross iconography"
      },
      {
        "name": "design",
        "type": "\"m3\" | \"minimal\"",
        "defaultValue": "\"m3\"",
        "description": "Design token mode"
      },
      {
        "name": "label",
        "type": "string",
        "description": "Label text"
      },
      {
        "name": "description",
        "type": "string",
        "description": "Supporting description text"
      }
    ],
    "files": [
      {
        "name": "m3-switch.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "mobile",
      "ios",
      "minimal",
      "m3",
      "motion",
      "button"
    ]
  },
  "m3-checkbox": {
    "name": "m3-checkbox",
    "category": "Mobile App",
    "title": "M3 Checkbox",
    "description": "Material Design 3 checkbox with rounded-xs container, checkmark, indeterminate mark, and minimal SaaS style.",
    "variants": [
      "standard-m3",
      "indeterminate",
      "minimal"
    ],
    "dependencies": [
      "clsx",
      "tailwind-merge",
      "lucide-react"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { M3Checkbox } from \"@/components/ui/m3-checkbox\";\n\nexport function CheckboxDemo() {\n  const [checked, setChecked] = React.useState(true);\n  return <M3Checkbox checked={checked} onChange={setChecked} label=\"Enable Edge Analytics\" />;\n}",
    "props": [
      {
        "name": "checked",
        "type": "boolean",
        "description": "Checked state"
      },
      {
        "name": "indeterminate",
        "type": "boolean",
        "defaultValue": "false",
        "description": "Indeterminate state"
      },
      {
        "name": "onChange",
        "type": "(checked: boolean) => void",
        "description": "Callback when checked"
      },
      {
        "name": "design",
        "type": "\"m3\" | \"minimal\"",
        "defaultValue": "\"m3\"",
        "description": "Design variant"
      },
      {
        "name": "label",
        "type": "string",
        "description": "Checkbox label"
      }
    ],
    "files": [
      {
        "name": "m3-checkbox.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "mobile",
      "ios",
      "minimal",
      "m3",
      "button"
    ]
  },
  "m3-radio": {
    "name": "m3-radio",
    "category": "Mobile App",
    "title": "M3 Radio Button",
    "description": "Concentric circle radio button group with smooth scale animations and minimal SaaS layout.",
    "variants": [
      "standard-m3",
      "minimal"
    ],
    "dependencies": [
      "clsx",
      "tailwind-merge",
      "lucide-react"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { M3RadioGroup } from \"@/components/ui/m3-radio\";\n\nexport function RadioDemo() {\n  const [sel, setSel] = React.useState(\"standard\");\n  return (\n    <M3RadioGroup\n      value={sel}\n      onChange={setSel}\n      options={[{ id: \"standard\", label: \"Standard 2-Day Air\" }, { id: \"express\", label: \"Express Overnight\" }]}\n    />\n  );\n}",
    "props": [
      {
        "name": "options",
        "type": "M3RadioOption[]",
        "required": true,
        "description": "Radio options list"
      },
      {
        "name": "value",
        "type": "string",
        "required": true,
        "description": "Selected option id"
      },
      {
        "name": "onChange",
        "type": "(val: string) => void",
        "required": true,
        "description": "Selection callback"
      },
      {
        "name": "design",
        "type": "\"m3\" | \"minimal\"",
        "defaultValue": "\"m3\"",
        "description": "Design mode"
      }
    ],
    "files": [
      {
        "name": "m3-radio.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "mobile",
      "ios",
      "minimal",
      "m3",
      "button"
    ]
  },
  "m3-slider": {
    "name": "m3-slider",
    "category": "Mobile App",
    "title": "M3 Slider",
    "description": "Continuous and discrete slider with thick active track, tick marks, and floating value balloon indicator.",
    "variants": [
      "continuous",
      "discrete",
      "minimal"
    ],
    "dependencies": [
      "clsx",
      "tailwind-merge",
      "lucide-react"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { M3Slider } from \"@/components/ui/m3-slider\";\n\nexport function SliderDemo() {\n  const [val, setVal] = React.useState(65);\n  return <M3Slider value={val} onChange={setVal} label=\"Volume Output\" />;\n}",
    "props": [
      {
        "name": "value",
        "type": "number",
        "required": true,
        "description": "Current numerical value"
      },
      {
        "name": "onChange",
        "type": "(val: number) => void",
        "required": true,
        "description": "Value change callback"
      },
      {
        "name": "min",
        "type": "number",
        "defaultValue": "0",
        "description": "Minimum limit"
      },
      {
        "name": "max",
        "type": "number",
        "defaultValue": "100",
        "description": "Maximum limit"
      },
      {
        "name": "step",
        "type": "number",
        "defaultValue": "1",
        "description": "Stepping increment"
      },
      {
        "name": "showValueBubble",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Show balloon pin on drag"
      }
    ],
    "files": [
      {
        "name": "m3-slider.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "mobile",
      "ios",
      "minimal",
      "m3",
      "carousel",
      "button"
    ]
  },
  "m3-chip": {
    "name": "m3-chip",
    "category": "Mobile App",
    "title": "M3 Chip",
    "description": "Assist, filter, input, and suggestion chips with selection checkmarks, avatars, and trailing close buttons.",
    "variants": [
      "assist",
      "filter",
      "input",
      "suggestion",
      "minimal"
    ],
    "dependencies": [
      "clsx",
      "tailwind-merge",
      "lucide-react"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { M3Chip } from \"@/components/ui/m3-chip\";\n\nexport function ChipDemo() {\n  const [active, setActive] = React.useState(true);\n  return <M3Chip chipType=\"filter\" selected={active} onSelectedChange={setActive}>Material Design</M3Chip>;\n}",
    "props": [
      {
        "name": "chipType",
        "type": "\"assist\" | \"filter\" | \"input\" | \"suggestion\"",
        "defaultValue": "\"assist\"",
        "description": "M3 chip type"
      },
      {
        "name": "selected",
        "type": "boolean",
        "defaultValue": "false",
        "description": "Selected state for filter chips"
      },
      {
        "name": "onSelectedChange",
        "type": "(sel: boolean) => void",
        "description": "Selection change callback"
      },
      {
        "name": "onRemove",
        "type": "() => void",
        "description": "Remove action for input chips"
      }
    ],
    "files": [
      {
        "name": "m3-chip.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "mobile",
      "ios",
      "minimal",
      "m3",
      "input"
    ]
  },
  "m3-text-field": {
    "name": "m3-text-field",
    "category": "Mobile App",
    "title": "M3 Text Field",
    "description": "Filled and outlined text field with floating label animation, helper text, error state, and leading/trailing icons.",
    "variants": [
      "outlined",
      "filled",
      "minimal"
    ],
    "dependencies": [
      "clsx",
      "tailwind-merge",
      "lucide-react"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { M3TextField } from \"@/components/ui/m3-text-field\";\n\nexport function InputDemo() {\n  return <M3TextField variant=\"outlined\" label=\"Account Email\" helperText=\"Your registered workspace handle\" />;\n}",
    "props": [
      {
        "name": "variant",
        "type": "\"filled\" | \"outlined\" | \"minimal\"",
        "defaultValue": "\"outlined\"",
        "description": "Field container variant"
      },
      {
        "name": "label",
        "type": "string",
        "required": true,
        "description": "Floating label text"
      },
      {
        "name": "helperText",
        "type": "string",
        "description": "Supporting helper text"
      },
      {
        "name": "error",
        "type": "string",
        "description": "Validation error message"
      },
      {
        "name": "clearable",
        "type": "boolean",
        "defaultValue": "false",
        "description": "Show clear button when filled"
      }
    ],
    "files": [
      {
        "name": "m3-text-field.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "mobile",
      "ios",
      "minimal",
      "m3",
      "motion",
      "input"
    ]
  },
  "m3-search-bar": {
    "name": "m3-search-bar",
    "category": "Mobile App",
    "title": "M3 Search Bar",
    "description": "Docked mobile search bar expanding into full-height search view with voice search and recent query history.",
    "variants": [
      "standard-m3",
      "minimal"
    ],
    "dependencies": [
      "clsx",
      "tailwind-merge",
      "lucide-react"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { M3SearchBar } from \"@/components/ui/m3-search-bar\";\n\nexport function SearchDemo() {\n  return <M3SearchBar placeholder=\"Search documents & code...\" />;\n}",
    "props": [
      {
        "name": "placeholder",
        "type": "string",
        "defaultValue": "\"Search...\"",
        "description": "Search placeholder"
      },
      {
        "name": "value",
        "type": "string",
        "description": "Controlled query value"
      },
      {
        "name": "onChange",
        "type": "(val: string) => void",
        "description": "Input change callback"
      },
      {
        "name": "onSearch",
        "type": "(val: string) => void",
        "description": "Search submit callback"
      }
    ],
    "files": [
      {
        "name": "m3-search-bar.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "mobile",
      "ios",
      "minimal",
      "audio",
      "m3",
      "input"
    ]
  },
  "m3-navigation-bar": {
    "name": "m3-navigation-bar",
    "category": "Mobile App",
    "title": "M3 Navigation Bar",
    "description": "Bottom navigation bar with active pill indicators, destination labels, notification badges, and minimal dock.",
    "variants": [
      "standard-m3",
      "minimal-dock"
    ],
    "dependencies": [
      "clsx",
      "tailwind-merge",
      "lucide-react"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { M3NavigationBar } from \"@/components/ui/m3-navigation-bar\";\nimport { Home, Compass, Bell } from \"lucide-react\";\n\nexport function NavDemo() {\n  const [tab, setTab] = React.useState(\"home\");\n  return (\n    <M3NavigationBar\n      value={tab}\n      onChange={setTab}\n      destinations={[\n        { id: \"home\", label: \"Home\", icon: <Home className=\"h-5 w-5\" /> },\n        { id: \"explore\", label: \"Explore\", icon: <Compass className=\"h-5 w-5\" /> },\n        { id: \"alerts\", label: \"Alerts\", icon: <Bell className=\"h-5 w-5\" />, badge: 3 }\n      ]}\n    />\n  );\n}",
    "props": [
      {
        "name": "destinations",
        "type": "M3NavigationDestination[]",
        "required": true,
        "description": "Destinations list"
      },
      {
        "name": "value",
        "type": "string",
        "required": true,
        "description": "Selected destination id"
      },
      {
        "name": "onChange",
        "type": "(id: string) => void",
        "required": true,
        "description": "Route change callback"
      }
    ],
    "files": [
      {
        "name": "m3-navigation-bar.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "mobile",
      "ios",
      "minimal",
      "dashboard",
      "m3",
      "feedback",
      "dock"
    ]
  },
  "m3-top-app-bar": {
    "name": "m3-top-app-bar",
    "category": "Mobile App",
    "title": "M3 Top App Bar",
    "description": "Center-aligned, small, medium, and large top app bars with scroll elevation, title scaling, and actions.",
    "variants": [
      "center-aligned",
      "small",
      "medium",
      "large",
      "minimal"
    ],
    "dependencies": [
      "clsx",
      "tailwind-merge",
      "lucide-react"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { M3TopAppBar } from \"@/components/ui/m3-top-app-bar\";\n\nexport function AppBarDemo() {\n  return <M3TopAppBar variant=\"center-aligned\" title=\"Essential Archive\" subtitle=\"Kilo Studio\" />;\n}",
    "props": [
      {
        "name": "variant",
        "type": "\"center-aligned\" | \"small\" | \"medium\" | \"large\" | \"minimal\"",
        "defaultValue": "\"center-aligned\"",
        "description": "Bar layout style"
      },
      {
        "name": "title",
        "type": "string",
        "required": true,
        "description": "Header title"
      },
      {
        "name": "subtitle",
        "type": "string",
        "description": "Header subtitle"
      },
      {
        "name": "navigationIcon",
        "type": "React.ReactNode",
        "description": "Leading icon (e.g. back or menu)"
      }
    ],
    "files": [
      {
        "name": "m3-top-app-bar.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "mobile",
      "ios",
      "minimal",
      "m3",
      "scroll"
    ]
  },
  "m3-navigation-drawer": {
    "name": "m3-navigation-drawer",
    "category": "Mobile App",
    "title": "M3 Navigation Drawer",
    "description": "Modal navigation drawer with scrim overlay, rounded-e-3xl container, active pill items, and header.",
    "variants": [
      "modal-drawer",
      "minimal"
    ],
    "dependencies": [
      "clsx",
      "tailwind-merge",
      "lucide-react"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { M3NavigationDrawer } from \"@/components/ui/m3-navigation-drawer\";\nimport { Home, Compass } from \"lucide-react\";\n\nexport function DrawerDemo() {\n  const [open, setOpen] = React.useState(true);\n  const [val, setVal] = React.useState(\"home\");\n  return (\n    <M3NavigationDrawer\n      open={open}\n      onOpenChange={setOpen}\n      value={val}\n      onChange={setVal}\n      destinations={[{ id: \"home\", label: \"Home\", icon: <Home className=\"h-5 w-5\" /> }]}\n    />\n  );\n}",
    "props": [
      {
        "name": "open",
        "type": "boolean",
        "required": true,
        "description": "Whether drawer is open"
      },
      {
        "name": "onOpenChange",
        "type": "(open: boolean) => void",
        "required": true,
        "description": "Open state callback"
      },
      {
        "name": "destinations",
        "type": "M3DrawerDestination[]",
        "required": true,
        "description": "Destination items"
      },
      {
        "name": "value",
        "type": "string",
        "required": true,
        "description": "Selected destination id"
      }
    ],
    "files": [
      {
        "name": "m3-navigation-drawer.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "mobile",
      "ios",
      "minimal",
      "m3",
      "feedback"
    ]
  },
  "m3-tabs": {
    "name": "m3-tabs",
    "category": "Mobile App",
    "title": "M3 Tabs",
    "description": "Primary tabs with active underline indicator, secondary tabs, and minimal SaaS sliding pills.",
    "variants": [
      "primary",
      "secondary",
      "minimal"
    ],
    "dependencies": [
      "clsx",
      "tailwind-merge",
      "lucide-react"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { M3Tabs } from \"@/components/ui/m3-tabs\";\n\nexport function TabsDemo() {\n  const [tab, setTab] = React.useState(\"overview\");\n  return (\n    <M3Tabs\n      value={tab}\n      onChange={setTab}\n      tabs={[{ id: \"overview\", label: \"Overview\" }, { id: \"specs\", label: \"Specs\" }, { id: \"reviews\", label: \"Reviews\" }]}\n    />\n  );\n}",
    "props": [
      {
        "name": "tabs",
        "type": "M3TabItem[]",
        "required": true,
        "description": "Tab items array"
      },
      {
        "name": "value",
        "type": "string",
        "required": true,
        "description": "Active tab id"
      },
      {
        "name": "onChange",
        "type": "(id: string) => void",
        "required": true,
        "description": "Tab selection callback"
      },
      {
        "name": "type",
        "type": "\"primary\" | \"secondary\" | \"minimal\"",
        "defaultValue": "\"primary\"",
        "description": "Indicator style"
      }
    ],
    "files": [
      {
        "name": "m3-tabs.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "mobile",
      "ios",
      "minimal",
      "m3",
      "tabs"
    ]
  },
  "m3-card": {
    "name": "m3-card",
    "category": "Mobile App",
    "title": "M3 Card",
    "description": "Elevated, filled, outlined, and minimal cards with media hero slot, headlines, body, and action buttons.",
    "variants": [
      "outlined",
      "elevated",
      "filled",
      "minimal"
    ],
    "dependencies": [
      "clsx",
      "tailwind-merge",
      "lucide-react"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { M3Card } from \"@/components/ui/m3-card\";\nimport { M3Button } from \"@/components/ui/m3-button\";\n\nexport function CardDemo() {\n  return (\n    <M3Card headline=\"Technical Shell 3L\" subhead=\"Oversized fit\" actions={<M3Button size=\"sm\">Quick Buy</M3Button>}>\n      <p>Triple dye waterproof ripstop monochrome</p>\n    </M3Card>\n  );\n}",
    "props": [
      {
        "name": "variant",
        "type": "\"elevated\" | \"filled\" | \"outlined\" | \"minimal\"",
        "defaultValue": "\"outlined\"",
        "description": "Card elevation style"
      },
      {
        "name": "headline",
        "type": "string",
        "description": "Card headline title"
      },
      {
        "name": "subhead",
        "type": "string",
        "description": "Card subhead text"
      },
      {
        "name": "media",
        "type": "React.ReactNode",
        "description": "Media banner slot"
      },
      {
        "name": "actions",
        "type": "React.ReactNode",
        "description": "Action buttons footer slot"
      }
    ],
    "files": [
      {
        "name": "m3-card.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "mobile",
      "ios",
      "minimal",
      "m3",
      "card"
    ]
  },
  "m3-dialog": {
    "name": "m3-dialog",
    "category": "Mobile App",
    "title": "M3 Dialog",
    "description": "Material Design 3 alert and confirmation dialog with 28px corners, icon header, and action buttons.",
    "variants": [
      "alert-dialog",
      "confirmation",
      "minimal"
    ],
    "dependencies": [
      "clsx",
      "tailwind-merge",
      "lucide-react"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { M3Dialog } from \"@/components/ui/m3-dialog\";\n\nexport function DialogDemo() {\n  const [open, setOpen] = React.useState(true);\n  return <M3Dialog open={open} onOpenChange={setOpen} headline=\"Confirm Dispatch\" supportingText=\"Telemetry packets will stream in real time.\" />;\n}",
    "props": [
      {
        "name": "open",
        "type": "boolean",
        "required": true,
        "description": "Whether dialog is open"
      },
      {
        "name": "onOpenChange",
        "type": "(open: boolean) => void",
        "required": true,
        "description": "Open change callback"
      },
      {
        "name": "headline",
        "type": "string",
        "required": true,
        "description": "Dialog title"
      },
      {
        "name": "supportingText",
        "type": "string",
        "description": "Dialog body text"
      },
      {
        "name": "confirmText",
        "type": "string",
        "defaultValue": "\"Confirm\"",
        "description": "Confirm button text"
      }
    ],
    "files": [
      {
        "name": "m3-dialog.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "mobile",
      "ios",
      "minimal",
      "m3",
      "feedback"
    ]
  },
  "m3-snackbar": {
    "name": "m3-snackbar",
    "category": "Mobile App",
    "title": "M3 Snackbar",
    "description": "Floating mobile bottom notification banner with action button and dismiss control.",
    "variants": [
      "single-line",
      "with-action",
      "minimal"
    ],
    "dependencies": [
      "clsx",
      "tailwind-merge",
      "lucide-react"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { M3Snackbar } from \"@/components/ui/m3-snackbar\";\n\nexport function SnackbarDemo() {\n  return <M3Snackbar message=\"Item archived to telemetry vault\" actionLabel=\"Undo\" onAction={() => {}} />;\n}",
    "props": [
      {
        "name": "message",
        "type": "string",
        "required": true,
        "description": "Snackbar text message"
      },
      {
        "name": "actionLabel",
        "type": "string",
        "description": "Action button label"
      },
      {
        "name": "onAction",
        "type": "() => void",
        "description": "Action button callback"
      },
      {
        "name": "onClose",
        "type": "() => void",
        "description": "Dismiss callback"
      }
    ],
    "files": [
      {
        "name": "m3-snackbar.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "mobile",
      "ios",
      "minimal",
      "dashboard",
      "m3",
      "feedback",
      "button"
    ]
  },
  "m3-progress-indicator": {
    "name": "m3-progress-indicator",
    "category": "Mobile App",
    "title": "M3 Progress Indicator & Physics Loaders",
    "description": "Linear and circular progress indicators, Google Android 14+ squiggly sinusoidal wave loaders, official Material 3 Expressive shape-morph loading indicators (m3.material.io), and elastic membrane punch-through physics loaders.",
    "variants": [
      "linear",
      "circular",
      "squiggly-horizontal",
      "squiggly-circular",
      "shape-morph",
      "elastic-line",
      "minimal"
    ],
    "dependencies": [
      "clsx",
      "tailwind-merge",
      "lucide-react"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { M3ProgressIndicator } from \"@/components/ui/m3-progress-indicator\";\n\nexport function ProgressDemo() {\n  return <M3ProgressIndicator type=\"circular\" value={74} />;\n}",
    "props": [
      {
        "name": "type",
        "type": "\"linear\" | \"circular\"",
        "defaultValue": "\"linear\"",
        "description": "Indicator shape"
      },
      {
        "name": "value",
        "type": "number",
        "description": "Determinate progress (0-100)"
      },
      {
        "name": "bufferValue",
        "type": "number",
        "description": "Linear buffer value (0-100)"
      },
      {
        "name": "size",
        "type": "\"sm\" | \"default\" | \"lg\"",
        "defaultValue": "\"default\"",
        "description": "Circular dimension"
      }
    ],
    "files": [
      {
        "name": "m3-progress-indicator.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "mobile",
      "ios",
      "minimal",
      "kinetic",
      "m3",
      "loader",
      "physics",
      "motion"
    ]
  },
  "m3-badge": {
    "name": "m3-badge",
    "category": "Mobile App",
    "title": "M3 Badge",
    "description": "Small dot and large count badges anchored to icons, buttons, or navigation destinations.",
    "variants": [
      "dot",
      "count",
      "minimal"
    ],
    "dependencies": [
      "clsx",
      "tailwind-merge",
      "lucide-react"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { M3Badge } from \"@/components/ui/m3-badge\";\nimport { Bell } from \"lucide-react\";\n\nexport function BadgeDemo() {\n  return <M3Badge content={5}><Bell className=\"h-6 w-6\" /></M3Badge>;\n}",
    "props": [
      {
        "name": "content",
        "type": "string | number",
        "description": "Badge count"
      },
      {
        "name": "max",
        "type": "number",
        "defaultValue": "99",
        "description": "Maximum count before suffixing +"
      },
      {
        "name": "dot",
        "type": "boolean",
        "defaultValue": "false",
        "description": "Render small 6px dot badge"
      },
      {
        "name": "color",
        "type": "\"error\" | \"primary\" | \"secondary\" | \"minimal\"",
        "defaultValue": "\"error\"",
        "description": "Color container role"
      }
    ],
    "files": [
      {
        "name": "m3-badge.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "mobile",
      "ios",
      "minimal",
      "m3",
      "feedback"
    ]
  },
  "m3-list": {
    "name": "m3-list",
    "category": "Mobile App",
    "title": "M3 List",
    "description": "1-line, 2-line, and 3-line list items with leading avatars/icons, headlines, supporting text, and trailing metadata.",
    "variants": [
      "one-line",
      "two-line",
      "three-line",
      "minimal"
    ],
    "dependencies": [
      "clsx",
      "tailwind-merge",
      "lucide-react"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { M3List, M3ListItem } from \"@/components/ui/m3-list\";\nimport { ShoppingBag } from \"lucide-react\";\n\nexport function ListDemo() {\n  return (\n    <M3List header=\"Transactions\">\n      <M3ListItem headline=\"Kilo Studio\" supportingText=\"Payment completed\" trailingText=\"10:24 AM\" leading={<ShoppingBag className=\"h-5 w-5 text-emerald-500\" />} />\n    </M3List>\n  );\n}",
    "props": [
      {
        "name": "headline",
        "type": "string",
        "required": true,
        "description": "Primary text line"
      },
      {
        "name": "supportingText",
        "type": "string",
        "description": "Secondary supporting text line"
      },
      {
        "name": "overline",
        "type": "string",
        "description": "Top category overline tag"
      },
      {
        "name": "leading",
        "type": "React.ReactNode",
        "description": "Leading avatar, icon, or checkbox"
      },
      {
        "name": "trailingText",
        "type": "string",
        "description": "Trailing timestamp or meta"
      }
    ],
    "files": [
      {
        "name": "m3-list.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "mobile",
      "ios",
      "minimal",
      "m3"
    ]
  },
  "m3-otp-input": {
    "name": "m3-otp-input",
    "category": "Mobile App",
    "title": "M3 OTP PIN Input",
    "description": "Tactile, accessible 6-digit one-time passcode verification input with auto-advance, backspace traversal, and paste handling.",
    "variants": [
      "default",
      "sm",
      "lg",
      "masked"
    ],
    "dependencies": [
      "clsx",
      "tailwind-merge"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { M3OtpInput } from \"@/components/ui/m3-otp-input\";\n\nexport function OtpDemo() {\n  const [code, setCode] = React.useState(\"\");\n  return (\n    <M3OtpInput\n      length={6}\n      value={code}\n      onChange={setCode}\n      onComplete={(finalCode) => console.log(\"Verified\", finalCode)}\n    />\n  );\n}",
    "props": [
      {
        "name": "length",
        "type": "number",
        "defaultValue": "6",
        "description": "Number of OTP digit input cells"
      },
      {
        "name": "value",
        "type": "string",
        "description": "Controlled OTP numeric string"
      },
      {
        "name": "onChange",
        "type": "(value: string) => void",
        "description": "Change callback with current sanitized digits"
      },
      {
        "name": "onComplete",
        "type": "(value: string) => void",
        "description": "Triggered when all cells are completed"
      },
      {
        "name": "size",
        "type": "\"sm\" | \"md\" | \"lg\"",
        "defaultValue": "\"md\"",
        "description": "Dimensions of digit cells"
      }
    ],
    "files": [
      {
        "name": "m3-otp-input.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "mobile",
      "ios",
      "minimal",
      "tactile",
      "auth",
      "m3",
      "input"
    ]
  },
  "mobile-haptic-stepper": {
    "name": "mobile-haptic-stepper",
    "category": "Mobile App",
    "title": "Mobile Haptic Stepper",
    "description": "Ergonomic quantity stepper with tactile haptic impulse vibration, spring scale animations, and directional digit rolling.",
    "variants": [
      "pill",
      "compact",
      "segmented",
      "minimal"
    ],
    "dependencies": [
      "clsx",
      "tailwind-merge",
      "motion",
      "lucide-react"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { MobileHapticStepper } from \"@/components/ui/mobile-haptic-stepper\";\n\nexport function StepperDemo() {\n  const [qty, setQty] = React.useState(2);\n  return <MobileHapticStepper value={qty} onChange={setQty} min={1} max={10} unit=\"pcs\" />;\n}",
    "props": [
      {
        "name": "value",
        "type": "number",
        "description": "Controlled numeric value"
      },
      {
        "name": "onChange",
        "type": "(val: number) => void",
        "description": "Quantity change callback"
      },
      {
        "name": "min",
        "type": "number",
        "defaultValue": "0",
        "description": "Lower quantity limit"
      },
      {
        "name": "max",
        "type": "number",
        "defaultValue": "99",
        "description": "Upper quantity limit"
      },
      {
        "name": "size",
        "type": "\"sm\" | \"md\" | \"lg\"",
        "defaultValue": "\"md\"",
        "description": "Button and typography scale"
      }
    ],
    "files": [
      {
        "name": "mobile-haptic-stepper.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "mobile",
      "ios",
      "minimal",
      "tactile",
      "physics",
      "motion",
      "button"
    ]
  },
  "biometric-scanner": {
    "name": "biometric-scanner",
    "category": "Mobile App",
    "title": "Biometric Scanner",
    "description": "Hardware enclave biometric fingerprint and passkey authentication sensor with haptic vibration and progressive scan animation.",
    "variants": [
      "tile",
      "pill",
      "minimal"
    ],
    "dependencies": [
      "clsx",
      "tailwind-merge",
      "motion",
      "lucide-react"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { BiometricScanner } from \"@/components/ui/biometric-scanner\";\n\nexport function BiometricDemo() {\n  return (\n    <BiometricScanner\n      onSuccess={() => console.log(\"Authenticated!\")}\n      label=\"Security Enclave\"\n      sublabel=\"Touch sensor with registered finger\"\n    />\n  );\n}",
    "props": [
      {
        "name": "status",
        "type": "\"idle\" | \"scanning\" | \"authenticated\" | \"failed\"",
        "description": "Controlled scan state"
      },
      {
        "name": "onSuccess",
        "type": "() => void",
        "description": "Fired upon successful authentication"
      },
      {
        "name": "variant",
        "type": "\"tile\" | \"pill\" | \"minimal\"",
        "defaultValue": "\"tile\"",
        "description": "Visual presentation shape"
      },
      {
        "name": "size",
        "type": "\"sm\" | \"md\" | \"lg\"",
        "defaultValue": "\"md\"",
        "description": "Dimensions of the target sensor"
      }
    ],
    "files": [
      {
        "name": "biometric-scanner.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "mobile",
      "ios",
      "minimal",
      "tactile",
      "motion"
    ]
  },
  "otp-input": {
    "name": "otp-input",
    "category": "Mobile App",
    "title": "OTP Input",
    "description": "Segmented 4-to-8 digit PIN code input with keyboard navigation, auto-advance, backspace handling, and smooth scale-focus animations.",
    "variants": [
      "standard",
      "masked",
      "compact",
      "spaced"
    ],
    "dependencies": [
      "clsx",
      "tailwind-merge"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { M3OtpInput } from \"@/components/ui/m3-otp-input\";\n\nexport function OtpDemo() {\n  const [code, setCode] = React.useState(\"\");\n  return (\n    <M3OtpInput\n      length={6}\n      value={code}\n      onChange={setCode}\n      onComplete={(finalCode) => console.log(\"Verified\", finalCode)}\n    />\n  );\n}",
    "props": [
      {
        "name": "length",
        "type": "number",
        "defaultValue": "6",
        "description": "Number of input slots"
      },
      {
        "name": "value",
        "type": "string",
        "description": "Controlled value string"
      },
      {
        "name": "onChange",
        "type": "(value: string) => void",
        "description": "Fires on any digit change"
      },
      {
        "name": "mask",
        "type": "boolean",
        "defaultValue": "false",
        "description": "Obscure entered digits with disc bullets"
      }
    ],
    "files": [
      {
        "name": "m3-otp-input.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "mobile",
      "ios",
      "minimal",
      "auth",
      "devtools",
      "tabs",
      "input"
    ]
  },
  "haptic-stepper": {
    "name": "haptic-stepper",
    "category": "Mobile App",
    "title": "Haptic Stepper",
    "description": "Tactile increment and decrement quantity control with micro-vibration feedback, directional digit glide, and bounded limits.",
    "variants": [
      "pill",
      "compact",
      "segmented",
      "minimal"
    ],
    "dependencies": [
      "clsx",
      "tailwind-merge",
      "motion",
      "lucide-react"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { MobileHapticStepper } from \"@/components/ui/mobile-haptic-stepper\";\n\nexport function StepperDemo() {\n  const [qty, setQty] = React.useState(2);\n  return <MobileHapticStepper value={qty} onChange={setQty} min={1} max={10} unit=\"pcs\" />;\n}",
    "props": [
      {
        "name": "value",
        "type": "number",
        "description": "Current numeric value"
      },
      {
        "name": "onChange",
        "type": "(val: number) => void",
        "description": "Callback with next numeric quantity"
      },
      {
        "name": "min",
        "type": "number",
        "defaultValue": "0",
        "description": "Lower quantity limit"
      },
      {
        "name": "max",
        "type": "number",
        "defaultValue": "99",
        "description": "Upper quantity limit"
      }
    ],
    "files": [
      {
        "name": "mobile-haptic-stepper.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "mobile",
      "ios",
      "minimal",
      "tactile",
      "feedback",
      "motion",
      "button"
    ]
  },
  "dynamic-island": {
    "name": "dynamic-island",
    "category": "Mobile App",
    "title": "Dynamic Island",
    "description": "Fluid morphing status capsule that smoothly transitions from a compact indicator into an interactive HUD with waveform telemetry.",
    "variants": [
      "compact-pill",
      "expanded-hud",
      "media-wave",
      "telemetry-alert"
    ],
    "dependencies": [
      "lucide-react",
      "clsx",
      "tailwind-merge"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { DynamicIslandBanner } from \"@/components/ui/dynamic-island-banner\";\n\nexport function IslandDemo() {\n  return <DynamicIslandBanner variant=\"compact-pill\" />;\n}",
    "props": [
      {
        "name": "variant",
        "type": "\"compact-pill\" | \"expanded-hud\" | \"media-wave\" | \"telemetry-alert\"",
        "defaultValue": "\"compact-pill\"",
        "description": "Visual morph state"
      },
      {
        "name": "title",
        "type": "string",
        "defaultValue": "\"Telemetry Stream Active\"",
        "description": "Primary status message"
      }
    ],
    "files": [
      {
        "name": "dynamic-island-banner.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "mobile",
      "ios",
      "minimal",
      "dashboard",
      "audio",
      "feedback",
      "physics",
      "interactive"
    ]
  },
  "mobile-action-sheet": {
    "name": "mobile-action-sheet",
    "category": "Mobile App",
    "title": "Mobile Action Sheet",
    "description": "Touch-calibrated modal action sheet with drag handle, destructive action support, isolated cancel pill, and spring slide physics.",
    "variants": [
      "default",
      "compact",
      "alert"
    ],
    "dependencies": [
      "clsx",
      "tailwind-merge",
      "motion",
      "lucide-react"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { MobileActionSheet } from \"@/components/ui/mobile-action-sheet\";\n\nexport function ActionSheetDemo() {\n  const [open, setOpen] = React.useState(false);\n  return (\n    <MobileActionSheet\n      open={open}\n      onOpenChange={setOpen}\n      title=\"File Operations\"\n      actions={[\n        { id: \"share\", label: \"Share\", onClick: () => {} },\n        { id: \"delete\", label: \"Delete\", variant: \"destructive\", onClick: () => {} }\n      ]}\n    />\n  );\n}",
    "props": [
      {
        "name": "open",
        "type": "boolean",
        "defaultValue": "false",
        "description": "Controlled open state"
      },
      {
        "name": "actions",
        "type": "MobileActionSheetItem[]",
        "defaultValue": "[]",
        "description": "List of actions with labels, icons, variants and handlers"
      },
      {
        "name": "cancelLabel",
        "type": "string",
        "defaultValue": "\"Cancel\"",
        "description": "Label for the separate cancel button"
      }
    ],
    "files": [
      {
        "name": "mobile-action-sheet.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "mobile",
      "ios",
      "minimal",
      "tactile",
      "feedback",
      "physics",
      "motion",
      "interactive"
    ]
  },
  "mobile-numeric-keypad": {
    "name": "mobile-numeric-keypad",
    "category": "Mobile App",
    "title": "Mobile Numeric Keypad",
    "description": "Tactile on-screen 0-9 numeric pinpad with subtext lettering, backspace, and biometric sensor trigger for PINs and checkout.",
    "variants": [
      "default",
      "compact",
      "letters"
    ],
    "dependencies": [
      "clsx",
      "tailwind-merge",
      "motion",
      "lucide-react"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { MobileNumericKeypad } from \"@/components/ui/mobile-numeric-keypad\";\n\nexport function KeypadDemo() {\n  const [pin, setPin] = React.useState(\"\");\n  return (\n    <MobileNumericKeypad\n      value={pin}\n      onChange={setPin}\n      maxLength={6}\n      onComplete={(code) => console.log(code)}\n    />\n  );\n}",
    "props": [
      {
        "name": "value",
        "type": "string",
        "defaultValue": "\"\"",
        "description": "Current numeric value"
      },
      {
        "name": "maxLength",
        "type": "number",
        "defaultValue": "6",
        "description": "Maximum number of digits accepted"
      },
      {
        "name": "showLetters",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Whether to render alphanumeric subtext (ABC, DEF, etc.)"
      }
    ],
    "files": [
      {
        "name": "mobile-numeric-keypad.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "mobile",
      "ios",
      "minimal",
      "tactile",
      "commerce",
      "motion",
      "input",
      "button"
    ]
  },
  "shaped-image-card": {
    "name": "shaped-image-card",
    "category": "Data Display",
    "title": "Shaped Image Card",
    "description": "Multi-silhouette responsive image cards supporting 16+ architectural, organic, and geometric shapes with smooth hover zoom, tactile haptics, and live customization.",
    "variants": [
      "overlay",
      "stacked",
      "compact"
    ],
    "dependencies": [
      "clsx",
      "tailwind-merge",
      "motion",
      "lucide-react"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { ShapedImageCard } from \"@/components/ui/shaped-image-card\";\n\nexport function ShapedCardDemo() {\n  return (\n    <ShapedImageCard\n      shape=\"arch\"\n      layout=\"overlay\"\n      imageSrc=\"https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=800&auto=format&fit=crop\"\n      title=\"Villa Bellinzona\"\n      subtitle=\"Architectural Haven\"\n      badge=\"Featured\"\n      aspectRatio=\"4/5\"\n      glow\n      primaryAction={{\n        label: \"Explore Space\",\n        onClick: () => {}\n      }}\n    />\n  );\n}",
    "props": [
      {
        "name": "shape",
        "type": "'arch' | 'ticket' | 'circle' | 'hexagon' | 'octagon' | 'diamond' | 'star' | 'shield' | 'blob' | 'cut-corner' | 'pill' | 'heart' | 'scallop' | 'triangle' | 'parallelogram' | 'rounded'",
        "defaultValue": "'arch'",
        "description": "The geometric, organic, or architectural silhouette for the card"
      },
      {
        "name": "layout",
        "type": "'overlay' | 'stacked' | 'compact'",
        "defaultValue": "'overlay'",
        "description": "Layout archetype: immersive overlay hero vs stacked gallery media header"
      },
      {
        "name": "aspectRatio",
        "type": "'1/1' | '4/3' | '16/9' | '3/4' | '4/5' | '2/3'",
        "defaultValue": "'4/5'",
        "description": "Aspect ratio for the shaped image container"
      },
      {
        "name": "showBorder",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Whether to render the subtle contour silhouette border"
      },
      {
        "name": "glow",
        "type": "boolean",
        "defaultValue": "false",
        "description": "Whether to render an ambient obsidian accent glow"
      }
    ],
    "files": [
      {
        "name": "shaped-image-card.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "dashboard",
      "minimal",
      "tactile",
      "motion",
      "card",
      "interactive"
    ]
  },
  "3d-depth-carousel": {
    "name": "3d-depth-carousel",
    "category": "Mobile App",
    "title": "3D Depth Cards Carousel",
    "description": "Mobile 3D perspective card carousel with peeking depth blur, specular glass overlays, touch swipe physics, and animated indicator capsules.",
    "variants": [
      "default",
      "compact"
    ],
    "dependencies": [
      "clsx",
      "tailwind-merge",
      "motion",
      "lucide-react"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { Depth3dCarousel } from \"@/components/ui/3d-depth-carousel\";\n\nexport function CarouselDemo() {\n  return (\n    <Depth3dCarousel\n      onReserve={(item) => console.log('Reserve', item.title)}\n      onBookmark={(item, saved) => console.log(saved ? 'Saved' : 'Removed', item.title)}\n    />\n  );\n}",
    "props": [
      {
        "name": "items",
        "type": "SanctuaryCardData[]",
        "defaultValue": "NOCTURNE_SANCTUARIES",
        "description": "Array of destination/retreat card items to display in the 3D perspective stage"
      },
      {
        "name": "activeIndex",
        "type": "number",
        "defaultValue": "0",
        "description": "Controlled slide index of the center active card"
      },
      {
        "name": "onChange",
        "type": "(index: number) => void",
        "defaultValue": "undefined",
        "description": "Callback triggered when user swipes or clicks a slide"
      },
      {
        "name": "onReserve",
        "type": "(item: SanctuaryCardData) => void",
        "defaultValue": "undefined",
        "description": "Callback invoked when tapping the Reserve button"
      }
    ],
    "files": [
      {
        "name": "3d-depth-carousel.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "mobile",
      "ios",
      "minimal",
      "glass",
      "3d",
      "physics",
      "motion",
      "carousel"
    ]
  },
  "specs-grid-card": {
    "name": "specs-grid-card",
    "category": "Mobile App",
    "title": "Property Specs Grid Card",
    "description": "Architectural property specification card with 3-column metric tiles and horizontal amenity chips matching Stitch mobile design standards.",
    "variants": [
      "default",
      "compact"
    ],
    "dependencies": [
      "clsx",
      "tailwind-merge",
      "lucide-react"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { SpecsGridCard } from \"@/components/ui/specs-grid-card\";\n\nexport function SpecsCardDemo() {\n  return (\n    <SpecsGridCard\n      title=\"Villa Specs\"\n      badge=\"Instant Confirmation\"\n      metrics={[\n        { label: \"Max Guests\", value: 4 },\n        { label: \"King Suites\", value: 2 },\n        { label: \"Hot Spring\", value: 1 },\n      ]}\n      amenities={[\"High-Speed Starlink\", \"Matcha Ritual Bar\", \"Zen Garden Yoga\"]}\n    />\n  );\n}",
    "props": [
      {
        "name": "title",
        "type": "string",
        "defaultValue": "\"Villa Specs\"",
        "description": "Header title of the specification card"
      },
      {
        "name": "badge",
        "type": "ReactNode",
        "defaultValue": "\"Instant Confirmation\"",
        "description": "Optional status badge or confirmation tag displayed on the top right"
      },
      {
        "name": "metrics",
        "type": "SpecMetric[]",
        "defaultValue": "DEFAULT_METRICS",
        "description": "3-column grid items specifying numerical properties (Guests, Suites, Baths)"
      },
      {
        "name": "amenities",
        "type": "Array<{ label: string; icon?: ReactNode } | string>",
        "defaultValue": "DEFAULT_AMENITIES",
        "description": "Horizontal tags/chips displaying highlight amenities"
      }
    ],
    "files": [
      {
        "name": "specs-grid-card.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "mobile",
      "ios",
      "minimal",
      "editorial",
      "dashboard",
      "commerce",
      "card"
    ]
  },
  "host-trust-card": {
    "name": "host-trust-card",
    "category": "Mobile App",
    "title": "Host Trust Card",
    "description": "Verified creator and host identity card with role credentialing, sub-minute response metrics, and an instant message action button.",
    "variants": [
      "default",
      "compact"
    ],
    "dependencies": [
      "clsx",
      "tailwind-merge",
      "lucide-react"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { HostTrustCard } from \"@/components/ui/host-trust-card\";\n\nexport function HostCardDemo() {\n  return (\n    <HostTrustCard\n      name=\"Kenji Sato\"\n      role=\"Master timber architect\"\n      responseTime=\"Responds in 10m\"\n      verified={true}\n      onChat={() => console.log('Opening chat...')}\n    />\n  );\n}",
    "props": [
      {
        "name": "name",
        "type": "string",
        "defaultValue": "\"Kenji Sato\"",
        "description": "Display name of the verified host or creator"
      },
      {
        "name": "role",
        "type": "string",
        "defaultValue": "\"Master timber architect\"",
        "description": "Professional designation or role subtitle"
      },
      {
        "name": "responseTime",
        "type": "string",
        "defaultValue": "\"Responds in 10m\"",
        "description": "Typical communication response latency"
      },
      {
        "name": "verified",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Whether to render the verified identity badge and shield check"
      },
      {
        "name": "onChat",
        "type": "() => void",
        "defaultValue": "undefined",
        "description": "Click handler for the chat action button"
      }
    ],
    "files": [
      {
        "name": "host-trust-card.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "mobile",
      "ios",
      "minimal",
      "commerce",
      "card",
      "button"
    ]
  },
  "booking-action-bar": {
    "name": "booking-action-bar",
    "category": "Mobile App",
    "title": "Booking Action Bar",
    "description": "Tactile mobile action bar featuring a high-contrast primary conversion button and circular secondary action button.",
    "variants": [
      "default",
      "sticky"
    ],
    "dependencies": [
      "clsx",
      "tailwind-merge",
      "lucide-react"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { BookingActionBar } from \"@/components/ui/booking-action-bar\";\n\nexport function BookingBarDemo() {\n  return (\n    <BookingActionBar\n      primaryLabel=\"Check Availability\"\n      price={{ amount: \"$420\", period: \"/ night\" }}\n      onPrimaryClick={() => console.log('Check availability')}\n      onSecondaryClick={() => console.log('Share')}\n    />\n  );\n}",
    "props": [
      {
        "name": "primaryLabel",
        "type": "string",
        "defaultValue": "\"Check Availability\"",
        "description": "Label text for the prominent primary button"
      },
      {
        "name": "onPrimaryClick",
        "type": "() => void",
        "defaultValue": "undefined",
        "description": "Event handler triggered when primary button is clicked"
      },
      {
        "name": "onSecondaryClick",
        "type": "() => void",
        "defaultValue": "undefined",
        "description": "Event handler triggered when circular secondary button is clicked"
      },
      {
        "name": "price",
        "type": "{ amount: string | number; period?: string }",
        "defaultValue": "undefined",
        "description": "Optional price summary shown on the left side of the action bar"
      },
      {
        "name": "sticky",
        "type": "boolean",
        "defaultValue": "false",
        "description": "Whether the bar adheres to the bottom viewport with backdrop blur"
      }
    ],
    "files": [
      {
        "name": "booking-action-bar.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "mobile",
      "ios",
      "minimal",
      "tactile",
      "commerce",
      "button"
    ]
  },
  "curated-filter-bar": {
    "name": "curated-filter-bar",
    "category": "Mobile App",
    "title": "Curated Filter Bar",
    "description": "Mobile collection header and horizontal pill filter bar with active indicators and secondary filter modal trigger.",
    "variants": [
      "default",
      "compact"
    ],
    "dependencies": [
      "clsx",
      "tailwind-merge",
      "lucide-react"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { CuratedFilterBar } from \"@/components/ui/curated-filter-bar\";\n\nexport function FilterBarDemo() {\n  return (\n    <CuratedFilterBar\n      collectionTitle=\"Nocturne Sanctuaries\"\n      collectionTag=\"CURATED COLLECTION\"\n      availableCount=\"14 available\"\n      filterCount={3}\n      onSelectFilter={(id) => console.log('Selected', id)}\n    />\n  );\n}",
    "props": [
      {
        "name": "collectionTitle",
        "type": "string",
        "defaultValue": "\"Nocturne Sanctuaries\"",
        "description": "Title of the curated collection"
      },
      {
        "name": "collectionTag",
        "type": "string",
        "defaultValue": "\"CURATED COLLECTION\"",
        "description": "Eyebrow tag text above the collection title"
      },
      {
        "name": "availableCount",
        "type": "string | number",
        "defaultValue": "\"14 available\"",
        "description": "Counter text displaying the number of active items"
      },
      {
        "name": "filterCount",
        "type": "number",
        "defaultValue": "3",
        "description": "Number badge inside the filter button"
      },
      {
        "name": "activeFilter",
        "type": "string",
        "defaultValue": "\"all\"",
        "description": "ID of currently active filter pill"
      },
      {
        "name": "onSelectFilter",
        "type": "(id: string) => void",
        "defaultValue": "undefined",
        "description": "Callback triggered when a filter pill is tapped"
      }
    ],
    "files": [
      {
        "name": "curated-filter-bar.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "mobile",
      "ios",
      "minimal",
      "feedback",
      "button"
    ]
  },
  "phone-mockup": {
    "name": "phone-mockup",
    "category": "Mobile App",
    "title": "Phone Mockup",
    "description": "Realistic smartphone device frame with dynamic island states, status bar (clock, 5G, wifi, battery), titanium finishes, and hardware buttons.",
    "variants": [
      "iphone",
      "android",
      "minimal"
    ],
    "dependencies": [
      "clsx",
      "tailwind-merge",
      "motion",
      "lucide-react"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { PhoneMockup } from \"@/components/ui/phone-mockup\";\n\nexport function PhoneMockupDemo() {\n  return (\n    <PhoneMockup model=\"iphone\" finish=\"titanium-black\" islandState=\"compact\">\n      <div className=\"p-6 text-white text-center\">\n        <h2 className=\"text-lg font-bold\">App Screen Content</h2>\n      </div>\n    </PhoneMockup>\n  );\n}",
    "props": [
      {
        "name": "model",
        "type": "\"iphone\" | \"android\" | \"minimal\"",
        "defaultValue": "\"iphone\"",
        "description": "Chassis style and camera cutout mode"
      },
      {
        "name": "finish",
        "type": "\"titanium-natural\" | \"titanium-black\" | \"midnight\" | \"silver\"",
        "defaultValue": "\"titanium-black\"",
        "description": "Material chassis metal finish and specular edge reflection"
      },
      {
        "name": "islandState",
        "type": "\"idle\" | \"compact\" | \"call\" | \"music\" | \"alert\"",
        "defaultValue": "\"idle\"",
        "description": "Active Dynamic Island behavior and expanded status"
      },
      {
        "name": "showStatusBar",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Whether to render top status bar (clock, wifi, cellular, battery)"
      },
      {
        "name": "showHomeIndicator",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Whether to render bottom iOS/Android swipe home pill"
      }
    ],
    "files": [
      {
        "name": "phone-mockup.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "mobile",
      "ios",
      "minimal",
      "dashboard",
      "feedback",
      "motion"
    ]
  },
  "mobile-rating-sheet": {
    "name": "mobile-rating-sheet",
    "category": "Mobile App",
    "title": "Mobile Rating Sheet",
    "description": "App Store and in-app review feedback sheet with interactive spring-bounce 5-star rating, sentiment labels, feature chips, and feedback input.",
    "variants": [
      "default",
      "compact",
      "promotional"
    ],
    "dependencies": [
      "clsx",
      "tailwind-merge",
      "motion",
      "lucide-react"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { MobileRatingSheet } from \"@/components/ui/mobile-rating-sheet\";\n\nexport function RatingDemo() {\n  return (\n    <MobileRatingSheet\n      title=\"Enjoying Kilo Studio?\"\n      onSubmit={(data) => console.log(\"Rating:\", data)}\n      onDismiss={() => {}}\n    />\n  );\n}",
    "props": [
      {
        "name": "initialRating",
        "type": "number",
        "defaultValue": "5",
        "description": "Initial number of active stars (1 to 5)"
      },
      {
        "name": "title",
        "type": "string",
        "defaultValue": "\"Enjoying Kilo Studio?\"",
        "description": "Prompt heading"
      },
      {
        "name": "subtitle",
        "type": "string",
        "defaultValue": "\"Your feedback shapes future releases and micro-interactions.\"",
        "description": "Subheading description"
      },
      {
        "name": "onSubmit",
        "type": "(data: { rating: number; selectedCategories: string[]; feedback: string }) => void",
        "defaultValue": "undefined",
        "description": "Callback invoked when user submits their review"
      }
    ],
    "files": [
      {
        "name": "mobile-rating-sheet.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "mobile",
      "ios",
      "minimal",
      "tactile",
      "feedback",
      "physics",
      "motion",
      "input"
    ]
  },
  "grainient": {
    "name": "grainient",
    "category": "Backgrounds & Shaders",
    "title": "Grainient Shader",
    "description": "WebGL2 OKLab multi-stop liquid gradient shader with interactive pointer stir wake, click swirl vortex, and organic film grain.",
    "variants": [
      "sunset-ember",
      "cobalt-mist",
      "emerald-jade",
      "violet-dusk"
    ],
    "dependencies": [
      "clsx",
      "tailwind-merge"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { Grainient } from \"@/components/ui/grainient\";\n\nexport function GrainientDemo() {\n  return <Grainient preset=\"sunset-ember\" className=\"h-[320px] rounded-2xl\" />;\n}",
    "props": [
      {
        "name": "preset",
        "type": "'sunset-ember' | 'cobalt-mist' | 'emerald-jade' | 'violet-dusk'",
        "defaultValue": "'sunset-ember'",
        "description": "Color ramp preset."
      },
      {
        "name": "type",
        "type": "'linear' | 'radial'",
        "defaultValue": "'linear'",
        "description": "Field geometry projection."
      },
      {
        "name": "speed",
        "type": "number",
        "defaultValue": "1",
        "description": "Animation drift speed."
      },
      {
        "name": "grainAmount",
        "type": "number",
        "defaultValue": "0.08",
        "description": "Film grain intensity."
      },
      {
        "name": "interactive",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Enable pointer stir wakes."
      }
    ],
    "files": [
      {
        "name": "grainient.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "background",
      "landing-page",
      "shader",
      "sand",
      "webgl",
      "interactive"
    ]
  },
  "gradient-ascii": {
    "name": "gradient-ascii",
    "category": "Backgrounds & Shaders",
    "title": "Gradient ASCII Shader",
    "description": "WebGL2 ASCII halftone & glyph-atlas shader featuring horizon, pinch, rise, and eclipse fields with pointer scramble trails.",
    "variants": [
      "horizon",
      "pinch",
      "rise",
      "eclipse"
    ],
    "dependencies": [
      "clsx",
      "tailwind-merge"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { GradientASCII } from \"@/components/ui/gradient-ascii\";\n\nexport function GradientASCIIDemo() {\n  return <GradientASCII shape=\"horizon\" className=\"h-[320px] rounded-2xl\" />;\n}",
    "props": [
      {
        "name": "shape",
        "type": "'horizon' | 'pinch' | 'rise' | 'eclipse'",
        "defaultValue": "'horizon'",
        "description": "Mathematical luminance silhouette shape."
      },
      {
        "name": "characters",
        "type": "string",
        "defaultValue": "' =+xX0S8#@'",
        "description": "Character ramp used in glyph atlas."
      },
      {
        "name": "cellSize",
        "type": "number",
        "defaultValue": "18",
        "description": "Pixel size of ASCII cells."
      },
      {
        "name": "clickEffect",
        "type": "'wave' | 'burst' | 'none'",
        "defaultValue": "'wave'",
        "description": "Click scramble shockwave."
      }
    ],
    "files": [
      {
        "name": "gradient-ascii.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "background",
      "landing-page",
      "shader",
      "brutalist",
      "webgl",
      "interactive"
    ]
  },
  "noisy-duotone-bg": {
    "name": "noisy-duotone-bg",
    "category": "Backgrounds & Shaders",
    "title": "Noisy Duotone Bg",
    "description": "Zero-dependency SVG fractal turbulence duotone mesh gradient background with adaptive light/dark palettes.",
    "variants": [
      "violet-cyan",
      "terracotta-amber",
      "emerald-teal",
      "indigo-sky"
    ],
    "dependencies": [
      "clsx",
      "tailwind-merge"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { NoisyDuoToneBg } from \"@/components/ui/noisy-duotone-bg\";\n\nexport function DuotoneDemo() {\n  return <NoisyDuoToneBg variant=\"terracotta-amber\" className=\"h-64 rounded-2xl p-6\" />;\n}",
    "props": [
      {
        "name": "variant",
        "type": "'violet-cyan' | 'terracotta-amber' | 'emerald-teal' | 'indigo-sky'",
        "defaultValue": "'violet-cyan'",
        "description": "Duotone color pair."
      }
    ],
    "files": [
      {
        "name": "noisy-duotone-bg.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "background",
      "landing-page",
      "shader",
      "monochrome"
    ]
  },
  "craft-buttons": {
    "name": "craft-buttons",
    "category": "Actions",
    "title": "Craft Buttons Suite",
    "description": "Tactile signature action buttons: Lotus Bloom, Zari Silk Sheen, Kolam Corner Draw, CLI Copy Button, Chakra Weave, and Mandala Node.",
    "variants": [
      "all",
      "lotus",
      "zari",
      "kolam",
      "kolam-cli",
      "chakra",
      "mandala",
      "bindu-morph"
    ],
    "dependencies": [
      "clsx",
      "tailwind-merge",
      "lucide-react",
      "motion"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { LotusButton, ZariButton, KolamCliButton } from \"@/components/ui/craft-buttons\";\n\nexport function CraftButtonsDemo() {\n  return <LotusButton>Get Started</LotusButton>;\n}",
    "props": [
      {
        "name": "children",
        "type": "React.ReactNode",
        "description": "Button label content."
      },
      {
        "name": "href",
        "type": "string",
        "description": "Optional link target."
      },
      {
        "name": "onClick",
        "type": "(e: React.MouseEvent) => void",
        "description": "Click callback."
      }
    ],
    "files": [
      {
        "name": "craft-buttons.tsx",
        "type": "components:ui"
      },
      {
        "name": "craft-buttons.css",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "interactive",
      "minimal",
      "tactile",
      "devtools",
      "motion",
      "button"
    ]
  },
  "zari-silk-pill": {
    "name": "zari-silk-pill",
    "category": "Actions",
    "title": "Zari Silk Pill",
    "description": "Compact user or quick-action pill featuring avatar fallback badge and rotating 4-point star sparkle.",
    "variants": [
      "default",
      "compact"
    ],
    "dependencies": [],
    "registryDependencies": [],
    "usage": "import { ZariGrainySilkPill } from \"@/components/ui/zari-silk-pill\";\n\nexport function PillDemo() {\n  return <ZariGrainySilkPill label=\"Workspace\" />;\n}",
    "props": [
      {
        "name": "label",
        "type": "string",
        "defaultValue": "'Dashboard'",
        "description": "Displayed label."
      },
      {
        "name": "avatarUrl",
        "type": "string",
        "description": "Optional avatar image URL."
      }
    ],
    "files": [
      {
        "name": "zari-silk-pill.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "interactive",
      "minimal",
      "feedback"
    ]
  },
  "theme-toggle": {
    "name": "theme-toggle",
    "category": "Actions",
    "title": "Theme Toggle",
    "description": "Minimalist circular light/dark theme toggle synced with HTML root classes and localStorage.",
    "variants": [
      "default",
      "compact"
    ],
    "dependencies": [
      "clsx",
      "tailwind-merge",
      "lucide-react"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { ThemeToggle } from \"@/components/ui/theme-toggle\";\n\nexport function ThemeToggleDemo() {\n  return <ThemeToggle />;\n}",
    "props": [
      {
        "name": "compact",
        "type": "boolean",
        "defaultValue": "false",
        "description": "Render compact 32px button."
      },
      {
        "name": "storageKey",
        "type": "string",
        "defaultValue": "'theme-mode'",
        "description": "LocalStorage preference key."
      }
    ],
    "files": [
      {
        "name": "theme-toggle.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "interactive",
      "minimal",
      "monochrome",
      "button"
    ]
  },
  "themed-select": {
    "name": "themed-select",
    "category": "Forms & Inputs",
    "title": "Themed Select",
    "description": "Accessible custom listbox dropdown select with keyboard Escape dismissal, active check indicators, and backdrop popover.",
    "variants": [
      "default",
      "disabled"
    ],
    "dependencies": [
      "clsx",
      "tailwind-merge",
      "lucide-react"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { ThemedSelect } from \"@/components/ui/themed-select\";",
    "props": [
      {
        "name": "value",
        "type": "string",
        "required": true,
        "description": "Selected value."
      },
      {
        "name": "options",
        "type": "SelectOption[]",
        "required": true,
        "description": "Array of value/label pairs."
      },
      {
        "name": "onChange",
        "type": "(val: string) => void",
        "required": true,
        "description": "Change handler."
      }
    ],
    "files": [
      {
        "name": "themed-select.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "form",
      "minimal",
      "devtools"
    ]
  },
  "font-preset-switcher": {
    "name": "font-preset-switcher",
    "category": "Forms & Inputs",
    "title": "Font Preset Switcher",
    "description": "Live typography system selector popover switching font stacks via data-font attributes.",
    "variants": [
      "default",
      "compact"
    ],
    "dependencies": [
      "clsx",
      "tailwind-merge",
      "lucide-react"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { FontPresetSwitcher } from \"@/components/ui/font-preset-switcher\";",
    "props": [
      {
        "name": "value",
        "type": "FontPresetId",
        "description": "Controlled active preset."
      },
      {
        "name": "onChange",
        "type": "(id: FontPresetId) => void",
        "description": "Preset change callback."
      }
    ],
    "files": [
      {
        "name": "font-preset-switcher.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "form",
      "minimal",
      "editorial",
      "tabs"
    ]
  },
  "region-language-switcher": {
    "name": "region-language-switcher",
    "category": "Forms & Inputs",
    "title": "Region Language Switcher",
    "description": "Floating popover selector for international locales and regional language persistence.",
    "variants": [
      "bottom",
      "top"
    ],
    "dependencies": [
      "clsx",
      "tailwind-merge",
      "lucide-react"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { RegionLanguageSwitcher } from \"@/components/ui/region-language-switcher\";",
    "props": [
      {
        "name": "value",
        "type": "string",
        "description": "Controlled ISO language code."
      },
      {
        "name": "placement",
        "type": "'top' | 'bottom'",
        "defaultValue": "'bottom'",
        "description": "Popover anchor side."
      }
    ],
    "files": [
      {
        "name": "region-language-switcher.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "form",
      "minimal",
      "tabs"
    ]
  },
  "floating-navbar": {
    "name": "floating-navbar",
    "category": "Navigation",
    "title": "Floating Compact Navbar",
    "description": "Scroll-aware fixed header bar that smoothly compacts vertical padding and intensifies border contrast.",
    "variants": [
      "default",
      "scrolled"
    ],
    "dependencies": [
      "clsx",
      "tailwind-merge",
      "lucide-react",
      "motion"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { FloatingNavbar } from \"@/components/ui/floating-navbar\";",
    "props": [
      {
        "name": "scrolled",
        "type": "boolean",
        "description": "Force compact scrolled state."
      },
      {
        "name": "contained",
        "type": "boolean",
        "defaultValue": "false",
        "description": "Render inline instead of fixed viewport."
      }
    ],
    "files": [
      {
        "name": "floating-navbar.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "navigation",
      "minimal",
      "motion",
      "scroll"
    ]
  },
  "dashboard-shell": {
    "name": "dashboard-shell",
    "category": "Navigation",
    "title": "Workspace Dashboard Shell",
    "description": "Collapsible categorized sidebar + sticky top bar workspace layout with mobile drawer support.",
    "variants": [
      "expanded",
      "collapsed"
    ],
    "dependencies": [
      "clsx",
      "tailwind-merge",
      "lucide-react"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { DashboardShell } from \"@/components/ui/dashboard-shell\";",
    "props": [
      {
        "name": "brandName",
        "type": "string",
        "defaultValue": "'Workspace'",
        "description": "Brand title."
      },
      {
        "name": "sections",
        "type": "DashboardNavSection[]",
        "description": "Navigation sections."
      },
      {
        "name": "defaultCollapsed",
        "type": "boolean",
        "defaultValue": "false",
        "description": "Whether the desktop sidebar starts collapsed."
      }
    ],
    "files": [
      {
        "name": "dashboard-shell.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "navigation",
      "minimal",
      "dashboard",
      "scroll"
    ]
  },
  "marketplace-tabs": {
    "name": "marketplace-tabs",
    "category": "Navigation",
    "title": "Marketplace Tabs & Filter",
    "description": "Spring-animated layoutId tab bar paired with scrollable pill category filters.",
    "variants": [
      "tabs",
      "category-pills"
    ],
    "dependencies": [
      "clsx",
      "tailwind-merge",
      "lucide-react",
      "motion"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { MarketplaceTabs, MarketplaceCategoryFilter } from \"@/components/ui/marketplace-tabs\";",
    "props": [
      {
        "name": "activeTab",
        "type": "string",
        "required": true,
        "description": "Active tab ID."
      },
      {
        "name": "onChange",
        "type": "(id: string) => void",
        "required": true,
        "description": "Tab selection handler."
      }
    ],
    "files": [
      {
        "name": "marketplace-tabs.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "navigation",
      "minimal",
      "tactile",
      "feedback",
      "physics",
      "motion",
      "tabs"
    ]
  },
  "jali-splash-screen": {
    "name": "jali-splash-screen",
    "category": "Overlays",
    "title": "Jali Splash Screen",
    "description": "Orchestrated SVG stroke-draw splash intro screen and replayable modal overlay with click-to-skip fade.",
    "variants": [
      "splash",
      "replayable"
    ],
    "dependencies": [
      "clsx",
      "tailwind-merge",
      "lucide-react"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { JaliSplashScreen } from \"@/components/ui/jali-splash-screen\";",
    "props": [
      {
        "name": "brandName",
        "type": "string",
        "defaultValue": "'kilo/ui'",
        "description": "Wordmark label."
      },
      {
        "name": "contained",
        "type": "boolean",
        "defaultValue": "false",
        "description": "Render inline for preview stages."
      }
    ],
    "files": [
      {
        "name": "jali-splash-screen.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "dashboard",
      "modal",
      "interactive"
    ]
  },
  "cookie-consent": {
    "name": "cookie-consent",
    "category": "Overlays",
    "title": "Cookie Consent Banner",
    "description": "Minimalist frosted bottom-right privacy preference toast with essential/all persistence.",
    "variants": [
      "default"
    ],
    "dependencies": [
      "clsx",
      "tailwind-merge",
      "lucide-react"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { CookieConsent } from \"@/components/ui/cookie-consent\";",
    "props": [
      {
        "name": "contained",
        "type": "boolean",
        "defaultValue": "false",
        "description": "Render inline inside containers."
      },
      {
        "name": "storageKey",
        "type": "string",
        "defaultValue": "'kilo_cookie_consent'",
        "description": "Storage key."
      }
    ],
    "files": [
      {
        "name": "cookie-consent.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "dashboard",
      "modal",
      "minimal",
      "glass",
      "feedback"
    ]
  },
  "animated-env-guide": {
    "name": "animated-env-guide",
    "category": "Overlays",
    "title": "Animated Env Guide",
    "description": "Interactive 4-phase looping code snippet guide visually demonstrating secret/env formatting best practices.",
    "variants": [
      "auto-cycle"
    ],
    "dependencies": [
      "clsx",
      "tailwind-merge",
      "lucide-react"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { AnimatedEnvGuide } from \"@/components/ui/animated-env-guide\";",
    "props": [
      {
        "name": "slug",
        "type": "string",
        "defaultValue": "'github'",
        "description": "Server config key name."
      },
      {
        "name": "envName",
        "type": "string",
        "defaultValue": "'GITHUB_TOKEN'",
        "description": "Environment variable key."
      },
      {
        "name": "contained",
        "type": "boolean",
        "defaultValue": "false",
        "description": "Render inline."
      }
    ],
    "files": [
      {
        "name": "animated-env-guide.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "dashboard",
      "modal",
      "devtools",
      "interactive"
    ]
  },
  "wizard-onboarding-modal": {
    "name": "wizard-onboarding-modal",
    "category": "Overlays",
    "title": "Wizard Onboarding Modal",
    "description": "4-step interactive onboarding flow modal with progress bar, role cards, and multi-select option grids.",
    "variants": [
      "default"
    ],
    "dependencies": [
      "clsx",
      "tailwind-merge",
      "lucide-react"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { WizardOnboardingModal } from \"@/components/ui/wizard-onboarding-modal\";",
    "props": [
      {
        "name": "isOpen",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Modal open state."
      },
      {
        "name": "contained",
        "type": "boolean",
        "defaultValue": "false",
        "description": "Render inline without fixed backdrop."
      },
      {
        "name": "initialStep",
        "type": "1 | 2 | 3 | 4",
        "defaultValue": "1",
        "description": "Wizard step shown when the modal mounts."
      }
    ],
    "files": [
      {
        "name": "wizard-onboarding-modal.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "dashboard",
      "modal",
      "loader",
      "interactive"
    ]
  },
  "searchable-picker-modal": {
    "name": "searchable-picker-modal",
    "category": "Overlays",
    "title": "Searchable Picker Modal",
    "description": "Backdrop-blur integration picker modal with live search filtering and toggle selection chips.",
    "variants": [
      "default"
    ],
    "dependencies": [
      "clsx",
      "tailwind-merge",
      "lucide-react",
      "motion"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { SearchablePickerModal } from \"@/components/ui/searchable-picker-modal\";",
    "props": [
      {
        "name": "items",
        "type": "PickerCatalogItem[]",
        "description": "Selectable catalog items."
      },
      {
        "name": "contained",
        "type": "boolean",
        "defaultValue": "false",
        "description": "Render inline."
      }
    ],
    "files": [
      {
        "name": "searchable-picker-modal.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "dashboard",
      "modal",
      "glass",
      "motion",
      "input",
      "button"
    ]
  },
  "inspector-detail-drawer": {
    "name": "inspector-detail-drawer",
    "category": "Overlays",
    "title": "Inspector Detail Drawer",
    "description": "Tabbed IDE snippet inspector modal with multi-client JSON formatter and one-click CLI copy.",
    "variants": [
      "config",
      "notes"
    ],
    "dependencies": [
      "clsx",
      "tailwind-merge",
      "lucide-react",
      "motion"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { InspectorDetailDrawer } from \"@/components/ui/inspector-detail-drawer\";",
    "props": [
      {
        "name": "title",
        "type": "string",
        "defaultValue": "'Stripe Payments Runtime'",
        "description": "Header title."
      },
      {
        "name": "contained",
        "type": "boolean",
        "defaultValue": "false",
        "description": "Render inline."
      },
      {
        "name": "defaultTab",
        "type": "'config' | 'notes'",
        "defaultValue": "'config'",
        "description": "Inspector tab shown when the drawer mounts."
      }
    ],
    "files": [
      {
        "name": "inspector-detail-drawer.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "dashboard",
      "modal",
      "devtools",
      "motion",
      "interactive"
    ]
  },
  "jali-loader": {
    "name": "jali-loader",
    "category": "Data Display",
    "title": "Jali Braided Loader",
    "description": "Counter-rotating braided weave SVG loader with stepping diamond center and optional label.",
    "variants": [
      "default",
      "with-label"
    ],
    "dependencies": [
      "clsx",
      "tailwind-merge"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { JaliLoader } from \"@/components/ui/jali-loader\";",
    "props": [
      {
        "name": "size",
        "type": "number",
        "description": "Optional explicit pixel width/height."
      },
      {
        "name": "label",
        "type": "string",
        "description": "Status caption below spinner."
      }
    ],
    "files": [
      {
        "name": "jali-loader.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "dashboard",
      "minimal",
      "loader"
    ]
  },
  "mandapa-plinth-card": {
    "name": "mandapa-plinth-card",
    "category": "Data Display",
    "title": "Mandapa Plinth Card",
    "description": "Adaptive architectural catalog card with featured, wide, tall, and compact Bento layouts and copyable CLI bar.",
    "variants": [
      "compact",
      "featured",
      "wide",
      "tall"
    ],
    "dependencies": [
      "clsx",
      "tailwind-merge",
      "lucide-react"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { MandapaPlinthCard } from \"@/components/ui/mandapa-plinth-card\";",
    "props": [
      {
        "name": "variant",
        "type": "'compact' | 'featured' | 'wide' | 'tall'",
        "defaultValue": "'compact'",
        "description": "Bento card geometry."
      },
      {
        "name": "cli",
        "type": "string",
        "description": "Copyable command string."
      }
    ],
    "files": [
      {
        "name": "mandapa-plinth-card.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "dashboard",
      "minimal",
      "devtools",
      "card"
    ]
  },
  "orchid-dusk-arch-card": {
    "name": "orchid-dusk-arch-card",
    "category": "Data Display",
    "title": "Orchid Dusk Arch Card",
    "description": "Cusped Jharokha arch showcase artwork card with floating star sparkles, organic noise texture, and hover elevation.",
    "variants": [
      "with-crest",
      "minimal"
    ],
    "dependencies": [
      "clsx",
      "tailwind-merge",
      "motion"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { OrchidDuskArchCard } from \"@/components/ui/orchid-dusk-arch-card\";",
    "props": [
      {
        "name": "showMandala",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Toggle orbiting crest center."
      }
    ],
    "files": [
      {
        "name": "orchid-dusk-arch-card.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "dashboard",
      "minimal",
      "motion",
      "card",
      "interactive"
    ]
  },
  "toran-pavilion-card": {
    "name": "toran-pavilion-card",
    "category": "Data Display",
    "title": "Toran Pavilion Card",
    "description": "Ceremonial rose Toran dome SVG illustration card with soft-light noise filter and 8-petal medallion.",
    "variants": [
      "default"
    ],
    "dependencies": [
      "clsx",
      "tailwind-merge"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { ToranPavilionCard } from \"@/components/ui/toran-pavilion-card\";",
    "props": [
      {
        "name": "className",
        "type": "string",
        "description": "Custom size classes."
      },
      {
        "name": "cornerRadius",
        "type": "number",
        "defaultValue": "20",
        "description": "Outer and clipped artwork corner radius in pixels."
      }
    ],
    "files": [
      {
        "name": "toran-pavilion-card.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "dashboard",
      "minimal",
      "card"
    ]
  },
  "protocol-runtime-cards": {
    "name": "protocol-runtime-cards",
    "category": "Data Display",
    "title": "Protocol Runtime Cards",
    "description": "Trio of atmospheric grainy gradient cards with behind-card radial glow spreads and hover zoom artwork.",
    "variants": [
      "all",
      "indigo",
      "marigold",
      "saffron"
    ],
    "dependencies": [
      "motion"
    ],
    "registryDependencies": [],
    "usage": "import { ProtocolRuntimeCards } from \"@/components/ui/protocol-runtime-cards\";",
    "props": [
      {
        "name": "variant",
        "type": "'all' | 'indigo' | 'marigold' | 'saffron'",
        "defaultValue": "'all'",
        "description": "Card display filter."
      }
    ],
    "files": [
      {
        "name": "protocol-runtime-cards.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "dashboard",
      "minimal",
      "motion",
      "card",
      "interactive"
    ]
  },
  "token-comparison-card": {
    "name": "token-comparison-card",
    "category": "Data Display",
    "title": "Token Comparison Card",
    "description": "Interactive benchmark comparison chart with proportional progress bars and SVG scaling curve toggle.",
    "variants": [
      "bars",
      "scaling"
    ],
    "dependencies": [
      "clsx",
      "tailwind-merge",
      "motion"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { TokenComparisonCard } from \"@/components/ui/token-comparison-card\";",
    "props": [
      {
        "name": "defaultView",
        "type": "'bars' | 'scaling'",
        "defaultValue": "'bars'",
        "description": "Default chart view."
      }
    ],
    "files": [
      {
        "name": "token-comparison-card.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "dashboard",
      "minimal",
      "ai",
      "loader",
      "motion",
      "card",
      "button"
    ]
  },
  "artisanal-emblems": {
    "name": "artisanal-emblems",
    "category": "Data Display",
    "title": "Artisanal Emblems & Noise",
    "description": "Geometric vector emblem set and SVG fractal grain overlay helper for editorial highlights.",
    "variants": [
      "grid",
      "lotus",
      "globe",
      "shield"
    ],
    "dependencies": [
      "clsx",
      "tailwind-merge"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { ArtisanalEmblemsShowcase, GrainNoiseOverlay } from \"@/components/ui/artisanal-emblems\";",
    "props": [
      {
        "name": "variant",
        "type": "'grid' | 'lotus' | 'globe' | 'shield'",
        "defaultValue": "'grid'",
        "description": "Display subset."
      }
    ],
    "files": [
      {
        "name": "artisanal-emblems.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "dashboard",
      "minimal",
      "editorial",
      "sand"
    ]
  },
  "architecture-diagrams": {
    "name": "architecture-diagrams",
    "category": "Data Display",
    "title": "Architecture Diagrams",
    "description": "Animated SVG technical architecture diagrams: Multi-stream Convergence Loom, Token Teardown, Protocol Mandala, and Sandbox Fortress.",
    "variants": [
      "cowork-loom",
      "token-teardown",
      "protocol-mandala",
      "sandbox-fortress"
    ],
    "dependencies": [
      "clsx",
      "tailwind-merge"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { ArchitectureDiagram } from \"@/components/ui/architecture-diagrams\";",
    "props": [
      {
        "name": "variant",
        "type": "'cowork-loom' | 'token-teardown' | 'protocol-mandala' | 'sandbox-fortress'",
        "defaultValue": "'cowork-loom'",
        "description": "Selected diagram."
      }
    ],
    "files": [
      {
        "name": "architecture-diagrams.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "dashboard",
      "minimal",
      "ai"
    ]
  },
  "item-reviews-section": {
    "name": "item-reviews-section",
    "category": "Data Display",
    "title": "Item Reviews Section",
    "description": "Community rating summary header paired with interactive 1-5 score composer and optimistic review feed.",
    "variants": [
      "default"
    ],
    "dependencies": [
      "clsx",
      "tailwind-merge",
      "lucide-react"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { ItemReviewsSection } from \"@/components/ui/item-reviews-section\";",
    "props": [
      {
        "name": "initialReviews",
        "type": "CommunityReviewItem[]",
        "description": "Seed reviews."
      }
    ],
    "files": [
      {
        "name": "item-reviews-section.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "dashboard",
      "minimal",
      "interactive"
    ]
  },
  "dynamic-bento-grid": {
    "name": "dynamic-bento-grid",
    "category": "Media & Layout",
    "title": "Dynamic Bento Grid",
    "description": "Signal-driven 6-column Bento layout engine that composes varied row spans without pattern repetition and auto-fills holes.",
    "variants": [
      "6-items",
      "4-items"
    ],
    "dependencies": [
      "clsx",
      "tailwind-merge",
      "motion"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { DynamicBentoGrid } from \"@/components/ui/dynamic-bento-grid\";",
    "props": [
      {
        "name": "items",
        "type": "T[]",
        "required": true,
        "description": "Data array."
      },
      {
        "name": "getSignal",
        "type": "(item: T, i: number) => BentoSignal",
        "required": true,
        "description": "Richness signal callback."
      },
      {
        "name": "renderItem",
        "type": "(p: BentoPlacement<T>, i: number) => ReactNode",
        "required": true,
        "description": "Item renderer."
      }
    ],
    "files": [
      {
        "name": "dynamic-bento-grid.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "editorial",
      "gallery",
      "media",
      "motion",
      "card"
    ]
  },
  "architectural-dividers": {
    "name": "architectural-dividers",
    "category": "Media & Layout",
    "title": "Architectural Dividers",
    "description": "Three animated full-width SVG section dividers: Jali Lattice, Jharokha Meridian Arch, and Kolam Infinity Knot.",
    "variants": [
      "jali-lattice",
      "jharokha-meridian",
      "kolam-knot"
    ],
    "dependencies": [
      "clsx",
      "tailwind-merge"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { ArchitecturalDivider } from \"@/components/ui/architectural-dividers\";",
    "props": [
      {
        "name": "variant",
        "type": "'jali-lattice' | 'jharokha-meridian' | 'kolam-knot'",
        "defaultValue": "'jali-lattice'",
        "description": "Divider geometry."
      }
    ],
    "files": [
      {
        "name": "architectural-dividers.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "editorial",
      "gallery",
      "media",
      "3d",
      "threejs"
    ]
  },
  "hero-lotus-dome": {
    "name": "hero-lotus-dome",
    "category": "Media & Layout",
    "title": "Hero Lotus Dome",
    "description": "14-arc animated spirograph dome with gradient fade mask paired with rotating 8-point geometric star emblem.",
    "variants": [
      "dome",
      "star",
      "combined"
    ],
    "dependencies": [
      "clsx",
      "tailwind-merge"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { HeroLotusDome, HeroLotusStar } from \"@/components/ui/hero-lotus-dome\";",
    "props": [
      {
        "name": "className",
        "type": "string",
        "description": "Wrapper styling."
      }
    ],
    "files": [
      {
        "name": "hero-lotus-dome.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "editorial",
      "gallery",
      "media",
      "carousel"
    ]
  },
  "smooth-scroll-provider": {
    "name": "smooth-scroll-provider",
    "category": "Media & Layout",
    "title": "Smooth Scroll & Motion Provider",
    "description": "Global reduced-motion MotionConfig provider, page transition wrapper, and smooth anchor scroll handler.",
    "variants": [
      "default"
    ],
    "dependencies": [
      "motion"
    ],
    "registryDependencies": [],
    "usage": "import { SmoothScrollProvider } from \"@/components/ui/smooth-scroll-provider\";",
    "props": [
      {
        "name": "children",
        "type": "React.ReactNode",
        "required": true,
        "description": "Application tree."
      },
      {
        "name": "reducedMotion",
        "type": "'user' | 'always' | 'never'",
        "defaultValue": "'user'",
        "description": "Reduced-motion policy forwarded to MotionConfig."
      }
    ],
    "files": [
      {
        "name": "smooth-scroll-provider.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "editorial",
      "gallery",
      "media",
      "motion",
      "scroll"
    ]
  },
  "ghost-accordion": {
    "name": "ghost-accordion",
    "category": "Data Display",
    "title": "Ghost Accordion",
    "description": "Borderless editorial text accordion with inline continuation reveal, soft bottom mask fade, and optional auto-cycling or hover triggers.",
    "variants": [
      "inline-editorial",
      "stacked-minimal",
      "auto-cycle",
      "left-rail"
    ],
    "dependencies": [
      "motion",
      "lucide-react",
      "clsx",
      "tailwind-merge"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { GhostAccordion } from \"@/components/ui/ghost-accordion\";",
    "props": [
      {
        "name": "items",
        "type": "GhostAccordionItem[]",
        "description": "List of { id, title, description, tag?, actionLabel?, href? } entries."
      },
      {
        "name": "variant",
        "type": "\"inline-editorial\" | \"stacked-minimal\" | \"auto-cycle\" | \"left-rail\"",
        "defaultValue": "\"inline-editorial\"",
        "description": "Visual layout and trigger preset."
      },
      {
        "name": "triggerMode",
        "type": "\"click\" | \"hover\" | \"auto\"",
        "defaultValue": "\"click\"",
        "description": "How items expand: on click, hover, or auto-cycling."
      },
      {
        "name": "maskFade",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Applies a subtle vertical gradient mask fade over active text."
      },
      {
        "name": "autoIntervalMs",
        "type": "number",
        "defaultValue": "3800",
        "description": "Interval in milliseconds when triggerMode is auto."
      }
    ],
    "files": [
      {
        "name": "ghost-accordion.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "dashboard",
      "minimal",
      "editorial",
      "motion",
      "interactive"
    ]
  },
  "collapsible-cards": {
    "name": "collapsible-cards",
    "category": "Media & Layout",
    "title": "Collapsible Cards",
    "description": "Minimal horizontal expandable card strip with smooth flex transitions, collapsed icon rails, and clean monochrome elevation.",
    "variants": [
      "monochrome",
      "hairline",
      "tinted",
      "elevated"
    ],
    "dependencies": [
      "motion",
      "lucide-react",
      "clsx",
      "tailwind-merge"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { CollapsibleCards } from \"@/components/ui/collapsible-cards\";",
    "props": [
      {
        "name": "items",
        "type": "CollapsibleCardItem[]",
        "description": "Showcase items with brand, subtitle, quote, author, role, and icon."
      },
      {
        "name": "variant",
        "type": "\"monochrome\" | \"hairline\" | \"tinted\" | \"elevated\"",
        "defaultValue": "\"monochrome\"",
        "description": "Minimal surface styling preset."
      },
      {
        "name": "triggerMode",
        "type": "\"click\" | \"hover\"",
        "defaultValue": "\"click\"",
        "description": "Expand cards on click or hover."
      },
      {
        "name": "showIndex",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Display subtle numeric index (01, 02...) in card corners."
      }
    ],
    "files": [
      {
        "name": "collapsible-cards.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "editorial",
      "gallery",
      "media",
      "minimal",
      "monochrome",
      "motion",
      "card"
    ]
  },
  "reading-morph-card": {
    "name": "reading-morph-card",
    "category": "Data Display",
    "title": "Reading Morph Card",
    "description": "Dual-face book card that morphs between a dark full-bleed cover and a light inset scene carousel using spring-measured ghost layouts and clipped dual-ink typography.",
    "variants": [
      "interactive",
      "light-open",
      "dark-rest"
    ],
    "dependencies": [],
    "registryDependencies": [],
    "usage": "import ReadingMorphCard from \"@/components/ui/reading-morph-card\";",
    "props": [
      {
        "name": "title",
        "type": "string",
        "defaultValue": "\"Cinderwake\"",
        "description": "Book title."
      },
      {
        "name": "author",
        "type": "string",
        "defaultValue": "\"by Tamsin Ardell\"",
        "description": "Author attribution."
      },
      {
        "name": "synopsis",
        "type": "string",
        "description": "Three-line clamped synopsis revealed on the light face."
      },
      {
        "name": "resumeLabel",
        "type": "string",
        "defaultValue": "\"Resume Reading\"",
        "description": "Primary pill button label."
      },
      {
        "name": "open",
        "type": "boolean",
        "description": "Force light (true) or dark (false) face; omit for hover/focus/tap."
      },
      {
        "name": "width",
        "type": "string",
        "defaultValue": "\"460px\"",
        "description": "Card width."
      },
      {
        "name": "height",
        "type": "string",
        "defaultValue": "\"544px\"",
        "description": "Card height."
      }
    ],
    "files": [
      {
        "name": "reading-morph-card.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "dashboard",
      "minimal",
      "editorial",
      "tactile",
      "kinetic",
      "monochrome",
      "physics"
    ]
  },
  "notched-corner-card": {
    "name": "notched-corner-card",
    "category": "Data Display",
    "title": "Notched Corner Card",
    "description": "Minimal card with a toggleable circular tick badge at any corner and a dynamically curved SVG corner cutout that adapts to the circle position and distance.",
    "variants": [
      "top-right",
      "top-left",
      "bottom-right",
      "bottom-left"
    ],
    "dependencies": [
      "lucide-react",
      "clsx",
      "tailwind-merge"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { NotchedCornerCard } from \"@/components/ui/notched-corner-card\";",
    "props": [
      {
        "name": "corner",
        "type": "\"top-right\" | \"top-left\" | \"bottom-right\" | \"bottom-left\"",
        "defaultValue": "\"top-right\"",
        "description": "Which corner holds the circular tick and curved cutout."
      },
      {
        "name": "circleDistance",
        "type": "number",
        "defaultValue": "6",
        "description": "Distance in pixels from the card corner edges."
      },
      {
        "name": "circleSize",
        "type": "number",
        "defaultValue": "40",
        "description": "Diameter of the circular tick button in pixels."
      },
      {
        "name": "notchGap",
        "type": "number",
        "defaultValue": "8",
        "description": "Clearance gap between the circle and the curved card cutout."
      },
      {
        "name": "cornerRadius",
        "type": "number",
        "defaultValue": "22",
        "description": "Outer card corner radius in pixels."
      },
      {
        "name": "variant",
        "type": "\"minimal\" | \"elevated\" | \"accent\"",
        "defaultValue": "\"minimal\"",
        "description": "Card surface and border style."
      }
    ],
    "files": [
      {
        "name": "notched-corner-card.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "dashboard",
      "minimal",
      "feedback",
      "card"
    ]
  },
  "pendulum-wipe-hero": {
    "name": "pendulum-wipe-hero",
    "category": "Heroes",
    "title": "Pendulum Wipe Hero",
    "description": "240Hz double-pendulum cord wipe hero that hard-inverts dual black/bone editorial faces on every swing and swaps headlines while hidden.",
    "variants": [
      "ink-bone",
      "obsidian-silver",
      "midnight-saffron",
      "forest-ivory"
    ],
    "dependencies": [],
    "registryDependencies": [],
    "usage": "import PendulumWipeHero from \"@/components/ui/pendulum-wipe-hero\";",
    "props": [
      {
        "name": "palette",
        "type": "\"ink-bone\" | \"obsidian-silver\" | \"midnight-saffron\" | \"forest-ivory\"",
        "defaultValue": "\"ink-bone\"",
        "description": "Dual-face theme palette."
      },
      {
        "name": "brand",
        "type": "string",
        "defaultValue": "\"Kedhareswer\"",
        "description": "Top-left brand wordmark."
      },
      {
        "name": "tagline",
        "type": "string",
        "description": "Supporting caption above CTA."
      },
      {
        "name": "ctaLabel",
        "type": "string",
        "defaultValue": "\"Shop the edit\"",
        "description": "Call-to-action pill text."
      },
      {
        "name": "bagCount",
        "type": "number",
        "defaultValue": "0",
        "description": "Live bag badge count."
      },
      {
        "name": "autoplay",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Keep pendulum swinging past headline zone while idle."
      },
      {
        "name": "gravity",
        "type": "number",
        "defaultValue": "4.6",
        "description": "Pendulum gravity constant."
      },
      {
        "name": "damping",
        "type": "number",
        "defaultValue": "0.2",
        "description": "Air drag damping on the cord."
      },
      {
        "name": "showNav",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Render top storefront navigation header."
      }
    ],
    "files": [
      {
        "name": "pendulum-wipe-hero.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "landing-page",
      "hero",
      "editorial",
      "tactile",
      "monochrome",
      "physics",
      "motion"
    ]
  },
  "grow-reveal-hero": {
    "name": "grow-reveal-hero",
    "category": "Heroes",
    "title": "Grow Reveal Hero",
    "description": "Spatial portal hero whose centered rounded frame, circle iris, arch vault, or pill capsule expands with critically-damped spring physics to full-bleed invert the stage.",
    "variants": [
      "rounded-card",
      "circle-iris",
      "arch-vault",
      "pill-capsule"
    ],
    "dependencies": [
      "lucide-react",
      "clsx",
      "tailwind-merge"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { GrowRevealHero } from \"@/components/ui/grow-reveal-hero\";",
    "props": [
      {
        "name": "portalShape",
        "type": "\"rounded-card\" | \"circle-iris\" | \"arch-vault\" | \"pill-capsule\"",
        "defaultValue": "\"rounded-card\"",
        "description": "Expanding portal geometry."
      },
      {
        "name": "palette",
        "type": "\"obsidian-ivory\" | \"ivory-emerald\" | \"carbon-saffron\" | \"slate-cobalt\"",
        "defaultValue": "\"obsidian-ivory\"",
        "description": "Outer/inner polarity palette."
      },
      {
        "name": "triggerMode",
        "type": "\"interactive\" | \"auto-breathe\" | \"click-toggle\"",
        "defaultValue": "\"interactive\"",
        "description": "Hover/wheel/click scrub, autonomous breathe, or toggle."
      },
      {
        "name": "initialSize",
        "type": "number",
        "defaultValue": "32",
        "description": "Resting portal size percentage (18 to 55)."
      },
      {
        "name": "springSpeed",
        "type": "number",
        "defaultValue": "6.8",
        "description": "Critically damped spring omega."
      },
      {
        "name": "showNav",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Render top studio navigation bar."
      }
    ],
    "files": [
      {
        "name": "grow-reveal-hero.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "landing-page",
      "hero",
      "editorial",
      "tactile",
      "feedback",
      "physics",
      "motion"
    ]
  },
  "curtain-split-hero": {
    "name": "curtain-split-hero",
    "category": "Heroes",
    "title": "Curtain Split Hero",
    "description": "Dual-polarity hero divided by a draggable, spring-loaded diagonal razor seam that tilts with velocity and sweeps autonomously when idle.",
    "variants": [
      "carbon-bone",
      "noir-lime",
      "indigo-sand",
      "espresso-cream"
    ],
    "dependencies": [
      "lucide-react",
      "clsx",
      "tailwind-merge"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { CurtainSplitHero } from \"@/components/ui/curtain-split-hero\";",
    "props": [
      {
        "name": "palette",
        "type": "\"carbon-bone\" | \"noir-lime\" | \"indigo-sand\" | \"espresso-cream\"",
        "defaultValue": "\"carbon-bone\"",
        "description": "Left/right contrast palette."
      },
      {
        "name": "wipeAngle",
        "type": "number",
        "defaultValue": "11",
        "description": "Diagonal slash angle in degrees (-25 to 25)."
      },
      {
        "name": "autoplay",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Autonomous sinusoidal wipe sweep while idle."
      },
      {
        "name": "springSpeed",
        "type": "number",
        "defaultValue": "7.5",
        "description": "Spring chase stiffness."
      },
      {
        "name": "showNav",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Render top header bar."
      }
    ],
    "files": [
      {
        "name": "curtain-split-hero.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "landing-page",
      "hero",
      "editorial",
      "tactile",
      "kinetic",
      "physics",
      "motion"
    ]
  },
  "spotlight-iris-hero": {
    "name": "spotlight-iris-hero",
    "category": "Heroes",
    "title": "Spotlight Iris Hero",
    "description": "Magnetic X-ray optical loupe hero that tracks cursor motion with spring physics, orbits autonomously when idle, and floods full-screen on press-and-hold.",
    "variants": [
      "monochrome-xray",
      "obsidian-emerald",
      "paper-blueprint",
      "noir-amber"
    ],
    "dependencies": [
      "lucide-react",
      "clsx",
      "tailwind-merge"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { SpotlightIrisHero } from \"@/components/ui/spotlight-iris-hero\";",
    "props": [
      {
        "name": "palette",
        "type": "\"monochrome-xray\" | \"obsidian-emerald\" | \"paper-blueprint\" | \"noir-amber\"",
        "defaultValue": "\"monochrome-xray\"",
        "description": "Exterior/X-ray interior palette."
      },
      {
        "name": "lensShape",
        "type": "\"circle\" | \"squircle\" | \"pill\"",
        "defaultValue": "\"circle\"",
        "description": "Optical loupe aperture shape."
      },
      {
        "name": "lensRadius",
        "type": "number",
        "defaultValue": "145",
        "description": "Loupe radius in pixels."
      },
      {
        "name": "autoplay",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Autonomous figure-8 orbit when idle."
      },
      {
        "name": "holdToExpand",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Flood entire hero while pointer is held down."
      },
      {
        "name": "showReticle",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Show optical rim and live X/Y coordinate pill."
      }
    ],
    "files": [
      {
        "name": "spotlight-iris-hero.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "landing-page",
      "hero",
      "editorial",
      "tactile",
      "physics",
      "motion"
    ]
  },
  "circular-gallery": {
    "name": "circular-gallery",
    "category": "Media & Layout",
    "title": "Circular Gallery",
    "description": "Interactive circular ring image gallery with drag-to-spin inertia, configurable radius, item scaling, auto-spin, and smooth radial entrance animation.",
    "variants": [
      "default",
      "compact-spin",
      "wide-ring"
    ],
    "dependencies": [
      "clsx",
      "tailwind-merge"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { CircularGallery } from \"@/components/ui/circular-gallery\";\n\nexport function CircularGalleryDemo() {\n  return (\n    <CircularGallery\n      radiusPercent={38}\n      itemWidth={280}\n      itemHeight={400}\n      itemScale={0.85}\n      borderRadius={8}\n      enableDrag={true}\n      throwResistance={0.35}\n      animationDuration={0.9}\n      showNumbers={true}\n      autoSpin={0}\n    />\n  );\n}",
    "props": [
      {
        "name": "images",
        "type": "string[]",
        "defaultValue": "[]",
        "description": "Array of image URLs to display in the circular gallery"
      },
      {
        "name": "radiusPercent",
        "type": "number",
        "defaultValue": "38",
        "description": "Radius of the circle as a percentage of viewport (10-50)"
      },
      {
        "name": "itemWidth",
        "type": "number",
        "defaultValue": "280",
        "description": "Width of each gallery item in pixels"
      },
      {
        "name": "itemHeight",
        "type": "number",
        "defaultValue": "400",
        "description": "Height of each gallery item in pixels"
      },
      {
        "name": "itemScale",
        "type": "number",
        "defaultValue": "0.85",
        "description": "Scale factor for items (0.5-1.5)"
      },
      {
        "name": "borderRadius",
        "type": "number",
        "defaultValue": "8",
        "description": "Border radius for items in pixels"
      },
      {
        "name": "enableDrag",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Enable drag rotation of the gallery"
      },
      {
        "name": "throwResistance",
        "type": "number",
        "defaultValue": "0.35",
        "description": "Throw resistance for inertia (0-1, lower = more momentum)"
      },
      {
        "name": "animationDuration",
        "type": "number",
        "defaultValue": "0.9",
        "description": "Duration for initial animation in seconds"
      },
      {
        "name": "showNumbers",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Show item numbers on cards"
      },
      {
        "name": "autoSpin",
        "type": "number",
        "defaultValue": "0",
        "description": "Auto-spin speed in degrees per second (0 = disabled)"
      },
      {
        "name": "enableLightbox",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Open a centered lightbox with blurred backdrop when an item is clicked"
      },
      {
        "name": "className",
        "type": "string",
        "defaultValue": "\"\"",
        "description": "Additional CSS classes for the wrapper container"
      },
      {
        "name": "itemClassName",
        "type": "string",
        "defaultValue": "\"\"",
        "description": "Additional CSS classes for each gallery item"
      },
      {
        "name": "onItemClick",
        "type": "(index: number, image: string) => void",
        "defaultValue": "undefined",
        "description": "Callback function when an item is clicked"
      }
    ],
    "files": [
      {
        "name": "circular-gallery.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "editorial",
      "gallery",
      "media",
      "physics",
      "motion",
      "carousel",
      "interactive"
    ]
  },
  "not-found-screen": {
    "name": "not-found-screen",
    "category": "Media & Layout",
    "title": "Not Found Screen",
    "description": "Dark-mode 404 error screen with editorial typography, primary pill CTA, and a 3-column bento grid of destination cards with geometric SVG artwork.",
    "variants": [
      "default",
      "minimal"
    ],
    "dependencies": [
      "clsx",
      "tailwind-merge"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { NotFoundScreen } from \"@/components/ui/not-found-screen\";\n\nexport function NotFoundScreenDemo() {\n  return (\n    <NotFoundScreen\n      eyebrow=\"Oops!\"\n      title=\"That page doesn't seem to exist.\"\n      errorCode=\"Error 404\"\n      ctaLabel=\"Go to homepage\"\n      ctaHref=\"/\"\n      showCounts={true}\n    />\n  );\n}",
    "props": [
      {
        "name": "eyebrow",
        "type": "string",
        "defaultValue": "\"Oops!\"",
        "description": "Muted lead text above the main headline"
      },
      {
        "name": "title",
        "type": "string",
        "defaultValue": "\"That page doesn't seem to exist.\"",
        "description": "Primary 404 headline"
      },
      {
        "name": "errorCode",
        "type": "string",
        "defaultValue": "\"Error 404\"",
        "description": "Subtle error code label below the headline"
      },
      {
        "name": "ctaLabel",
        "type": "string",
        "defaultValue": "\"Go to homepage\"",
        "description": "Label for the primary pill CTA button"
      },
      {
        "name": "ctaHref",
        "type": "string",
        "defaultValue": "\"/\"",
        "description": "Destination URL for the primary CTA"
      },
      {
        "name": "onCtaClick",
        "type": "(e: React.MouseEvent<HTMLAnchorElement>) => void",
        "defaultValue": "undefined",
        "description": "Optional click handler for the primary CTA"
      },
      {
        "name": "cards",
        "type": "NotFoundCardItem[]",
        "defaultValue": "DEFAULT_NOT_FOUND_CARDS",
        "description": "Cards displayed in the bottom bento grid"
      },
      {
        "name": "onCardClick",
        "type": "(card: NotFoundCardItem, index: number, e: React.MouseEvent<HTMLAnchorElement>) => void",
        "defaultValue": "undefined",
        "description": "Optional click handler when a destination card is clicked"
      },
      {
        "name": "showCounts",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Show numeric item counts next to card titles"
      },
      {
        "name": "className",
        "type": "string",
        "defaultValue": "\"\"",
        "description": "Additional CSS classes"
      }
    ],
    "files": [
      {
        "name": "not-found-screen.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "editorial",
      "gallery",
      "media",
      "monochrome",
      "feedback",
      "card",
      "button"
    ]
  },
  "glass-cursor": {
    "name": "glass-cursor",
    "category": "Cursors",
    "title": "Glass Cursor",
    "description": "A WebGL2 liquid-glass metaball cursor that bends and refracts the image beneath it with frosted blur, Fresnel border glow, and specular highlights.",
    "dependencies": [
      "clsx",
      "tailwind-merge"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { GlassCursor } from \"@/registry/ui/glass-cursor\";\n\nexport function GlassCursorDemo() {\n  return (\n    <div className=\"w-full h-96 rounded-2xl overflow-hidden\">\n      <GlassCursor\n        imageUrl=\"https://images.unsplash.com/photo-1522383225653-ed111181a951?auto=format&fit=crop&w=1600&q=80\"\n        dampening={0.4}\n        blobSize={0.095}\n        trailLength={5}\n        opacity={1.0}\n        backgroundColor=\"#000000\"\n        tailFade={0.3}\n        threshold={0.6}\n        refraction={0.2}\n        blurSpread={0.7}\n        borderGlow={0.15}\n        specularGain={0.6}\n        blobWarpAmount={16}\n        blobWarpScale={8}\n      />\n    </div>\n  );\n}",
    "props": [
      {
        "name": "imageUrl",
        "type": "string",
        "defaultValue": "\"https://images.unsplash.com/photo-1522383225653-ed111181a951?auto=format&fit=crop&w=1600&q=80\"",
        "description": "Background image URL refracted by the glass cursor"
      },
      {
        "name": "dampening",
        "type": "number",
        "defaultValue": "0.00",
        "description": "Cursor follow dampening / lag (0.00 to 0.95)"
      },
      {
        "name": "blobSize",
        "type": "number",
        "defaultValue": "0.095",
        "description": "Normalized metaball radius (0.01 to 0.15)"
      },
      {
        "name": "trailLength",
        "type": "number",
        "defaultValue": "40",
        "description": "Number of trailing metaball nodes (4 to 80)"
      },
      {
        "name": "opacity",
        "type": "number",
        "defaultValue": "1.00",
        "description": "Overall glass effect opacity (0.0 to 1.0)"
      },
      {
        "name": "backgroundColor",
        "type": "string",
        "defaultValue": "\"#000000\"",
        "description": "Backdrop color behind the image"
      },
      {
        "name": "tailFade",
        "type": "number",
        "defaultValue": "0.3",
        "description": "Tail size/strength falloff (0.0 to 1.0)"
      },
      {
        "name": "threshold",
        "type": "number",
        "defaultValue": "0.60",
        "description": "Metaball iso-surface threshold (0.10 to 0.95)"
      },
      {
        "name": "refraction",
        "type": "number",
        "defaultValue": "0.30",
        "description": "UV refraction / lens bend strength (0.0 to 1.0)"
      },
      {
        "name": "blurSpread",
        "type": "number",
        "defaultValue": "0.7",
        "description": "Frosted blur spread inside the glass (0.0 to 1.0)"
      },
      {
        "name": "borderGlow",
        "type": "number",
        "defaultValue": "0.15",
        "description": "Fresnel edge glow intensity (0.0 to 1.0)"
      },
      {
        "name": "specularGain",
        "type": "number",
        "defaultValue": "0.6",
        "description": "Specular highlight gain (0.0 to 1.0)"
      },
      {
        "name": "blobWarpAmount",
        "type": "number",
        "defaultValue": "16",
        "description": "Organic contour warp amplitude (0 to 80)"
      },
      {
        "name": "blobWarpScale",
        "type": "number",
        "defaultValue": "5",
        "description": "Organic contour warp spatial scale (1 to 20)"
      }
    ],
    "files": [
      {
        "name": "glass-cursor.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "cursor",
      "interactive",
      "motion",
      "glass"
    ]
  },
  "animated-code-block": {
    "name": "animated-code-block",
    "category": "Data Display",
    "title": "Animated Code Block",
    "description": "Dark-mode animated code window with evolving tabs, active-tab autoplay progress fill, syntax highlighting, smooth line transitions, and live customization.",
    "dependencies": [
      "clsx",
      "tailwind-merge",
      "lucide-react"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { AnimatedCodeBlock, DEFAULT_CONFIG } from \"@/registry/ui/animated-code-block\";\n\nexport function AnimatedCodeBlockDemo() {\n  return <AnimatedCodeBlock config={DEFAULT_CONFIG} />;\n}",
    "props": [
      {
        "name": "config",
        "type": "AnimatedCodeBlockConfig",
        "defaultValue": "DEFAULT_CONFIG",
        "description": "Typed configuration object controlling preset, chrome, frame, dots, theme, colors, typography, and autoplay behavior."
      },
      {
        "name": "tabs",
        "type": "CodeTabItem[]",
        "defaultValue": "undefined",
        "description": "Optional custom code tabs overriding the selected preset."
      },
      {
        "name": "className",
        "type": "string",
        "defaultValue": "\"\"",
        "description": "Additional CSS classes"
      }
    ],
    "files": [
      {
        "name": "animated-code-block.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "dashboard",
      "minimal",
      "monochrome",
      "devtools",
      "loader",
      "tabs"
    ]
  },
  "particle-image": {
    "name": "particle-image",
    "category": "Media & Layout",
    "title": "Particle Image",
    "description": "An image of particles that swirl apart and reform with WebGL2 curl-like noise and cursor repulsion.",
    "dependencies": [
      "clsx",
      "tailwind-merge"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { ParticleImage } from \"@/registry/ui/particle-image\";\n\nexport function ParticleImageDemo() {\n  return (\n    <div className=\"w-full h-96 rounded-2xl overflow-hidden\">\n      <ParticleImage\n        imageUrl=\"https://images.unsplash.com/photo-1578926375605-eaf7559b1458?auto=format&fit=crop&w=900&q=80\"\n        particleCount={500000}\n        particleSize={2.0}\n        particleOpacity={0.65}\n        speed={1.0}\n        noiseScale={0.0005}\n        noiseStrength={0.05}\n        dampening={0.95}\n        lifespan={200}\n        imageOpacity={1.0}\n        cursorStrength={0.1}\n        cursorRadius={100}\n        backgroundColor=\"#ffffff\"\n        showImage={true}\n        cursorInteraction={true}\n        paused={false}\n      />\n    </div>\n  );\n}",
    "props": [
      {
        "name": "imageUrl",
        "type": "string",
        "defaultValue": "\"https://images.unsplash.com/photo-1578926375605-eaf7559b1458?auto=format&fit=crop&w=900&q=80\"",
        "description": "Source image URL sampled for particles"
      },
      {
        "name": "particleCount",
        "type": "number",
        "defaultValue": "500000",
        "description": "Target particle count"
      },
      {
        "name": "particleSize",
        "type": "number",
        "defaultValue": "2.0",
        "description": "Particle point size in px"
      },
      {
        "name": "particleOpacity",
        "type": "number",
        "defaultValue": "0.65",
        "description": "Particle alpha opacity"
      },
      {
        "name": "speed",
        "type": "number",
        "defaultValue": "1.0",
        "description": "Simulation speed multiplier"
      },
      {
        "name": "noiseScale",
        "type": "number",
        "defaultValue": "0.0005",
        "description": "Spatial frequency of swirl noise"
      },
      {
        "name": "noiseStrength",
        "type": "number",
        "defaultValue": "0.05",
        "description": "Swirl force strength"
      },
      {
        "name": "dampening",
        "type": "number",
        "defaultValue": "0.950",
        "description": "Velocity dampening factor"
      },
      {
        "name": "lifespan",
        "type": "number",
        "defaultValue": "200",
        "description": "Particle lifespan before reforming"
      },
      {
        "name": "imageOpacity",
        "type": "number",
        "defaultValue": "1.00",
        "description": "Opacity of the underlying base image"
      },
      {
        "name": "cursorStrength",
        "type": "number",
        "defaultValue": "0.10",
        "description": "Cursor repulsion/swirl strength"
      },
      {
        "name": "cursorRadius",
        "type": "number",
        "defaultValue": "100",
        "description": "Cursor interaction radius in px"
      },
      {
        "name": "backgroundColor",
        "type": "string",
        "defaultValue": "\"#ffffff\"",
        "description": "Background color behind the image/particles"
      },
      {
        "name": "showImage",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Whether to render the underlying base image"
      },
      {
        "name": "cursorInteraction",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Whether cursor movement interacts with particles"
      },
      {
        "name": "paused",
        "type": "boolean",
        "defaultValue": "false",
        "description": "Pause particle simulation"
      }
    ],
    "files": [
      {
        "name": "particle-image.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "editorial",
      "gallery",
      "media",
      "sand"
    ]
  },
  "tessera-trail": {
    "name": "tessera-trail",
    "category": "Cursors",
    "title": "Tessera Trail",
    "description": "A cursor trail of bouncy letter tiles snapped to a grid with glossy gradients, idle autoplay, and click bursts.",
    "dependencies": [
      "clsx",
      "tailwind-merge"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { TesseraTrail } from \"@/registry/ui/tessera-trail\";\n\nexport function TesseraTrailDemo() {\n  return (\n    <div className=\"w-full h-96 rounded-2xl overflow-hidden\">\n      <TesseraTrail\n        preset=\"Candy\"\n        text=\"CREATE\"\n        colorA=\"#5227FF\"\n        colorB=\"#FF9FFC\"\n        letterColor=\"#FFFFFF\"\n        cellSize={40}\n        gap={4.0}\n        radius={9}\n        life={1.1}\n        maxTiles={60}\n        pop={1.0}\n        exitScale={0.5}\n        jitter={0.4}\n        gloss={0.6}\n        spread={3}\n        fontWeight={600}\n        autoplaySpeed={1.0}\n        idleDelay={1.5}\n        burst={true}\n        autoplay={true}\n        interactive={true}\n      />\n    </div>\n  );\n}",
    "props": [
      {
        "name": "preset",
        "type": "\"Candy\" | \"Sunset\" | \"Cyber\" | \"Mono\" | \"Emerald\"",
        "defaultValue": "\"Candy\"",
        "description": "Color preset"
      },
      {
        "name": "text",
        "type": "string",
        "defaultValue": "\"CREATE\"",
        "description": "Characters cycled across spawned tiles"
      },
      {
        "name": "colorA",
        "type": "string",
        "defaultValue": "\"#5227FF\"",
        "description": "Primary gradient start color"
      },
      {
        "name": "colorB",
        "type": "string",
        "defaultValue": "\"#FF9FFC\"",
        "description": "Secondary gradient end color"
      },
      {
        "name": "letterColor",
        "type": "string",
        "defaultValue": "\"#FFFFFF\"",
        "description": "Letter text color"
      },
      {
        "name": "cellSize",
        "type": "number",
        "defaultValue": "40",
        "description": "Grid cell size in px"
      },
      {
        "name": "gap",
        "type": "number",
        "defaultValue": "4.0",
        "description": "Gap between grid cells in px"
      },
      {
        "name": "radius",
        "type": "number",
        "defaultValue": "9",
        "description": "Tile corner radius in px"
      },
      {
        "name": "life",
        "type": "number",
        "defaultValue": "1.10",
        "description": "Tile lifetime in seconds"
      },
      {
        "name": "maxTiles",
        "type": "number",
        "defaultValue": "60",
        "description": "Maximum active tiles"
      },
      {
        "name": "pop",
        "type": "number",
        "defaultValue": "1.00",
        "description": "Pop-in overshoot bounce"
      },
      {
        "name": "exitScale",
        "type": "number",
        "defaultValue": "0.50",
        "description": "Scale at end of tile life"
      },
      {
        "name": "jitter",
        "type": "number",
        "defaultValue": "0.40",
        "description": "Random rotational/positional jitter"
      },
      {
        "name": "gloss",
        "type": "number",
        "defaultValue": "0.60",
        "description": "Top glossy highlight intensity"
      },
      {
        "name": "spread",
        "type": "number",
        "defaultValue": "3",
        "description": "Burst spread radius in grid cells"
      },
      {
        "name": "fontWeight",
        "type": "number",
        "defaultValue": "600",
        "description": "Tile letter font weight"
      },
      {
        "name": "autoplaySpeed",
        "type": "number",
        "defaultValue": "1.00",
        "description": "Autoplay orbit speed multiplier"
      },
      {
        "name": "idleDelay",
        "type": "number",
        "defaultValue": "1.50",
        "description": "Seconds of inactivity before autoplay resumes"
      },
      {
        "name": "burst",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Click to spawn a burst cluster of tiles"
      },
      {
        "name": "autoplay",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Orbit automatically when cursor is idle"
      },
      {
        "name": "interactive",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Respond to pointer movement"
      }
    ],
    "files": [
      {
        "name": "tessera-trail.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "cursor",
      "interactive",
      "motion",
      "minimal"
    ]
  },
  "vinyl-sleeve-carousel": {
    "name": "vinyl-sleeve-carousel",
    "category": "Media & Layout",
    "title": "Vinyl Sleeve Carousel",
    "description": "A 3D fanned album sleeve carousel with a peeking spinning vinyl record, album-reactive accent controls, and drag/wheel navigation.",
    "dependencies": [
      "lucide-react",
      "clsx",
      "tailwind-merge"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { VinylSleeveCarousel } from \"@/registry/ui/vinyl-sleeve-carousel\";\n\nexport function VinylSleeveCarouselDemo() {\n  return (\n    <div className=\"w-full h-[460px] rounded-2xl overflow-hidden\">\n      <VinylSleeveCarousel\n        preset=\"Sleeve\"\n        backgroundColor=\"#0A0A0A\"\n        accentColor=\"#B19EEF\"\n        vinylColor=\"#131116\"\n        aspect={1.0}\n        size={0.62}\n        spread={0.58}\n        stack={0.5}\n        fan={6.0}\n        turn={22}\n        depth={0.5}\n        visible={3}\n        radius={14}\n        dim={0.45}\n        shadow={0.6}\n        rpm={33}\n        interval={4.0}\n        albumAccent={true}\n        vinyl={true}\n        autoplay={true}\n        pauseOnHover={true}\n        loop={true}\n        draggable={true}\n        wheel={true}\n        captions={true}\n        controls={true}\n        paused={false}\n      />\n    </div>\n  );\n}",
    "props": [
      {
        "name": "items",
        "type": "VinylAlbumItem[]",
        "description": "Album items to display"
      },
      {
        "name": "preset",
        "type": "\"Sleeve\" | \"Crate\" | \"Turntable\" | \"Showcase\" | \"Minimal\"",
        "defaultValue": "\"Sleeve\"",
        "description": "Visual layout preset"
      },
      {
        "name": "backgroundColor",
        "type": "string",
        "defaultValue": "\"#0A0A0A\"",
        "description": "Stage background hex color"
      },
      {
        "name": "accentColor",
        "type": "string",
        "defaultValue": "\"#B19EEF\"",
        "description": "Primary accent hex color"
      },
      {
        "name": "vinylColor",
        "type": "string",
        "defaultValue": "\"#131116\"",
        "description": "Vinyl record disc hex color"
      },
      {
        "name": "aspect",
        "type": "number",
        "defaultValue": "1.00",
        "description": "Sleeve aspect ratio"
      },
      {
        "name": "size",
        "type": "number",
        "defaultValue": "0.62",
        "description": "Sleeve scale relative to stage height"
      },
      {
        "name": "spread",
        "type": "number",
        "defaultValue": "0.58",
        "description": "Horizontal spread between sleeves"
      },
      {
        "name": "stack",
        "type": "number",
        "defaultValue": "0.50",
        "description": "Stack compression factor"
      },
      {
        "name": "fan",
        "type": "number",
        "defaultValue": "6.0",
        "description": "Fan tilt angle per step in degrees"
      },
      {
        "name": "turn",
        "type": "number",
        "defaultValue": "22",
        "description": "3D Y-axis turn angle in degrees"
      },
      {
        "name": "depth",
        "type": "number",
        "defaultValue": "0.50",
        "description": "Z-axis depth separation"
      },
      {
        "name": "visible",
        "type": "number",
        "defaultValue": "3",
        "description": "Visible side sleeves per side"
      },
      {
        "name": "radius",
        "type": "number",
        "defaultValue": "14",
        "description": "Sleeve corner radius in px"
      },
      {
        "name": "dim",
        "type": "number",
        "defaultValue": "0.45",
        "description": "Dimming intensity on side sleeves"
      },
      {
        "name": "shadow",
        "type": "number",
        "defaultValue": "0.60",
        "description": "Drop shadow intensity"
      },
      {
        "name": "rpm",
        "type": "number",
        "defaultValue": "33",
        "description": "Vinyl rotation speed in RPM"
      },
      {
        "name": "interval",
        "type": "number",
        "defaultValue": "4.0",
        "description": "Autoplay interval in seconds"
      },
      {
        "name": "albumAccent",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Tint controls using active album accent"
      },
      {
        "name": "vinyl",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Show peeking spinning vinyl disc"
      },
      {
        "name": "autoplay",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Auto-advance albums"
      },
      {
        "name": "pauseOnHover",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Pause autoplay on hover"
      },
      {
        "name": "loop",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Wrap around at ends"
      },
      {
        "name": "draggable",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Drag horizontally to navigate"
      },
      {
        "name": "wheel",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Scroll wheel navigation"
      },
      {
        "name": "captions",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Show active album title and artist"
      },
      {
        "name": "controls",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Show playback and tick controls"
      },
      {
        "name": "paused",
        "type": "boolean",
        "defaultValue": "false",
        "description": "Pause vinyl spin and autoplay"
      }
    ],
    "files": [
      {
        "name": "vinyl-sleeve-carousel.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "editorial",
      "gallery",
      "media",
      "3d",
      "physics",
      "carousel",
      "interactive"
    ]
  },
  "notification-feed": {
    "name": "notification-feed",
    "category": "Overlays",
    "title": "Notification Feed",
    "description": "A live-streaming notification and activity feed with List/Stack layouts, Morph/Slide/Scale/Fade entrances, edge fade, live timestamps, and swipe-to-dismiss.",
    "dependencies": [
      "motion",
      "lucide-react",
      "clsx",
      "tailwind-merge"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { NotificationFeed } from \"@/registry/ui/notification-feed\";\n\nexport function NotificationFeedDemo() {\n  return (\n    <div className=\"w-full h-[460px] rounded-2xl overflow-hidden bg-[#0A0A0A]\">\n      <NotificationFeed\n        preset=\"Feed\"\n        layout=\"List\"\n        position=\"Top\"\n        entrance=\"Morph\"\n        theme=\"Auto\"\n        interval={2600}\n        duration={0.85}\n        initialItems={4}\n        maxItems={8}\n        gap={10}\n        radius={20}\n        padding={12}\n        iconSize={40}\n        edgeFade={120}\n        depthDim={0.35}\n        stackPeek={12}\n        stackDepth={3}\n        expandOnHover={true}\n        pauseOnHover={true}\n        swipeToDismiss={true}\n        liveTime={true}\n        unreadDot={true}\n        intro={true}\n        accentColor=\"#5227FF\"\n        cardColor=\"#191919\"\n      />\n    </div>\n  );\n}",
    "props": [
      {
        "name": "items",
        "type": "Omit<NotificationFeedItem, \"id\">[]",
        "description": "Custom notification templates cycled into the live feed"
      },
      {
        "name": "preset",
        "type": "\"Feed\" | \"Stack\" | \"Compact\" | \"Alerts\" | \"Inbox\"",
        "defaultValue": "\"Feed\"",
        "description": "Visual layout preset"
      },
      {
        "name": "layout",
        "type": "\"List\" | \"Stack\"",
        "defaultValue": "\"List\"",
        "description": "Feed layout mode"
      },
      {
        "name": "position",
        "type": "\"Top\" | \"Bottom\"",
        "defaultValue": "\"Top\"",
        "description": "Feed anchor position"
      },
      {
        "name": "entrance",
        "type": "\"Morph\" | \"Slide\" | \"Scale\" | \"Fade\"",
        "defaultValue": "\"Morph\"",
        "description": "Card entrance animation style"
      },
      {
        "name": "theme",
        "type": "\"Auto\" | \"Dark\" | \"Light\"",
        "defaultValue": "\"Auto\"",
        "description": "Card color theme"
      },
      {
        "name": "interval",
        "type": "number",
        "defaultValue": "2600",
        "description": "Milliseconds between incoming notifications"
      },
      {
        "name": "duration",
        "type": "number",
        "defaultValue": "0.85",
        "description": "Entrance animation duration in seconds"
      },
      {
        "name": "initialItems",
        "type": "number",
        "defaultValue": "4",
        "description": "Initial seeded items"
      },
      {
        "name": "maxItems",
        "type": "number",
        "defaultValue": "8",
        "description": "Maximum retained items"
      },
      {
        "name": "gap",
        "type": "number",
        "defaultValue": "10",
        "description": "Gap between cards in List layout (px)"
      },
      {
        "name": "radius",
        "type": "number",
        "defaultValue": "20",
        "description": "Card border radius (px)"
      },
      {
        "name": "padding",
        "type": "number",
        "defaultValue": "12",
        "description": "Card inner padding (px)"
      },
      {
        "name": "iconSize",
        "type": "number",
        "defaultValue": "40",
        "description": "Avatar/icon badge size (px)"
      },
      {
        "name": "edgeFade",
        "type": "number",
        "defaultValue": "120",
        "description": "Edge mask fade height (px)"
      },
      {
        "name": "depthDim",
        "type": "number",
        "defaultValue": "0.35",
        "description": "Dimming factor on deeper cards"
      },
      {
        "name": "stackPeek",
        "type": "number",
        "defaultValue": "12",
        "description": "Peek offset in Stack layout (px)"
      },
      {
        "name": "stackDepth",
        "type": "number",
        "defaultValue": "3",
        "description": "Max stacked cards behind front card"
      },
      {
        "name": "expandOnHover",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Expand Stack layout on hover"
      },
      {
        "name": "pauseOnHover",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Pause incoming stream on hover"
      },
      {
        "name": "swipeToDismiss",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Swipe horizontally to dismiss cards"
      },
      {
        "name": "liveTime",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Live-updating relative timestamps"
      },
      {
        "name": "unreadDot",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Show unread accent dot"
      },
      {
        "name": "intro",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Stagger initial items on mount"
      },
      {
        "name": "accentColor",
        "type": "string",
        "defaultValue": "\"#5227FF\"",
        "description": "Unread dot accent hex color"
      },
      {
        "name": "cardColor",
        "type": "string",
        "defaultValue": "\"#191919\"",
        "description": "Card background hex color"
      }
    ],
    "files": [
      {
        "name": "notification-feed.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "dashboard",
      "modal",
      "kinetic",
      "feedback",
      "motion",
      "carousel"
    ]
  },
  "ascii-ripple": {
    "name": "ascii-ripple",
    "category": "Backgrounds & Shaders",
    "title": "ASCII Ripple",
    "description": "2D shallow-water wave simulation over monospace prose that refracts characters and morphs wave crests and troughs into ASCII density glyphs.",
    "dependencies": [
      "clsx",
      "tailwind-merge"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { AsciiRipple } from \"@/registry/ui/ascii-ripple\";\n\nexport function AsciiRippleDemo() {\n  return (\n    <div className=\"w-full h-[460px] rounded-2xl overflow-hidden bg-[#09090b]\">\n      <AsciiRipple\n        glyphs=\".:;~=*#%@\"\n        edges=\"Absorb\"\n        interactive={true}\n        textColor=\"#f5f5f4\"\n        crestColor=\"#ffffff\"\n        troughColor=\"#ad57ff\"\n        fontSize={16}\n        lineHeight={1.2}\n        textOpacity={0.15}\n        resolution={3}\n        speed={0.55}\n        damping={0.045}\n        viscosity={0.4}\n        dropStrength={1.2}\n        dropRadius={26}\n        dragStrength={0.3}\n        dragRadius={16}\n        rain={0.0}\n        rainStrength={0.6}\n        sensitivity={2.2}\n        slopeGain={1.0}\n        refraction={4.0}\n        scramble={1.0}\n        scrambleSpeed={90}\n        dither={0.5}\n        vignette={0.6}\n      />\n    </div>\n  );\n}",
    "props": [
      {
        "name": "text",
        "type": "string",
        "description": "Prose text tiled across the background grid"
      },
      {
        "name": "glyphs",
        "type": "string",
        "defaultValue": "\".:;~=*#%@\"",
        "description": "ASCII density glyph ramp"
      },
      {
        "name": "edges",
        "type": "\"Absorb\" | \"Reflect\" | \"Wrap\"",
        "defaultValue": "\"Absorb\"",
        "description": "Wave boundary behavior"
      },
      {
        "name": "interactive",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Enable pointer click drops and drag wakes"
      },
      {
        "name": "textColor",
        "type": "string",
        "defaultValue": "\"#f5f5f4\"",
        "description": "Base prose text hex color"
      },
      {
        "name": "crestColor",
        "type": "string",
        "defaultValue": "\"#ffffff\"",
        "description": "Wave crest highlight hex color"
      },
      {
        "name": "troughColor",
        "type": "string",
        "defaultValue": "\"#ad57ff\"",
        "description": "Wave trough highlight hex color"
      },
      {
        "name": "fontSize",
        "type": "number",
        "defaultValue": "16",
        "description": "Monospace font size in px"
      },
      {
        "name": "lineHeight",
        "type": "number",
        "defaultValue": "1.20",
        "description": "Line height multiplier"
      },
      {
        "name": "textOpacity",
        "type": "number",
        "defaultValue": "0.15",
        "description": "Resting prose opacity"
      },
      {
        "name": "resolution",
        "type": "number",
        "defaultValue": "3",
        "description": "Wave simulation grid density"
      },
      {
        "name": "speed",
        "type": "number",
        "defaultValue": "0.55",
        "description": "Wave propagation speed"
      },
      {
        "name": "damping",
        "type": "number",
        "defaultValue": "0.045",
        "description": "Energy decay per step"
      },
      {
        "name": "viscosity",
        "type": "number",
        "defaultValue": "0.40",
        "description": "Neighbor smoothing / fluid viscosity"
      },
      {
        "name": "dropStrength",
        "type": "number",
        "defaultValue": "1.2",
        "description": "Click drop impulse strength"
      },
      {
        "name": "dropRadius",
        "type": "number",
        "defaultValue": "26",
        "description": "Click drop radius in px"
      },
      {
        "name": "dragStrength",
        "type": "number",
        "defaultValue": "0.30",
        "description": "Pointer drag wake strength"
      },
      {
        "name": "dragRadius",
        "type": "number",
        "defaultValue": "16",
        "description": "Pointer drag wake radius in px"
      },
      {
        "name": "rain",
        "type": "number",
        "defaultValue": "0.0",
        "description": "Ambient rain drops per second"
      },
      {
        "name": "rainStrength",
        "type": "number",
        "defaultValue": "0.6",
        "description": "Ambient rain drop impulse strength"
      },
      {
        "name": "sensitivity",
        "type": "number",
        "defaultValue": "2.2",
        "description": "Wave height sensitivity multiplier"
      },
      {
        "name": "slopeGain",
        "type": "number",
        "defaultValue": "1.0",
        "description": "Wave slope highlight gain"
      },
      {
        "name": "refraction",
        "type": "number",
        "defaultValue": "4.0",
        "description": "Character index refraction displacement"
      },
      {
        "name": "scramble",
        "type": "number",
        "defaultValue": "1.00",
        "description": "Character scramble probability in active waves"
      },
      {
        "name": "scrambleSpeed",
        "type": "number",
        "defaultValue": "90",
        "description": "Scramble refresh interval in ms"
      },
      {
        "name": "dither",
        "type": "number",
        "defaultValue": "0.50",
        "description": "Ordered Bayer dither strength"
      },
      {
        "name": "vignette",
        "type": "number",
        "defaultValue": "0.60",
        "description": "Edge vignette strength"
      }
    ],
    "files": [
      {
        "name": "ascii-ripple.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "background",
      "landing-page",
      "shader",
      "brutalist"
    ]
  },
  "orbital-horizon": {
    "name": "orbital-horizon",
    "category": "Backgrounds & Shaders",
    "title": "Orbital Horizon",
    "description": "WebGL2 planetary dawn shader with a curved limb, atmospheric scattering, solar flare, animated aurora curtains, clouds, starfield, and pointer parallax.",
    "dependencies": [
      "clsx",
      "tailwind-merge"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { OrbitalHorizon } from \"@/registry/ui/orbital-horizon\";\n\nexport function OrbitalHorizonDemo() {\n  return (\n    <div className=\"w-full h-[460px] rounded-2xl overflow-hidden bg-[#0A0A0A]\">\n      <OrbitalHorizon\n        preset=\"Dawn\"\n        warmColor=\"#FF9FFC\"\n        coolColor=\"#5227FF\"\n        backgroundColor=\"#0A0A0A\"\n        horizon={0.72}\n        curvature={1.0}\n        tilt={0}\n        sunPosition={0.15}\n        sunrise={1.0}\n        spread={0.4}\n        atmosphere={1.0}\n        thickness={1.0}\n        rim={1.0}\n        flare={1.0}\n        airglow={0.5}\n        clouds={0.5}\n        stars={0.5}\n        aurora={1.0}\n        speed={0.5}\n        drift={0.5}\n        parallax={0.5}\n        bloom={0.5}\n        grain={0.25}\n        autoAurora={false}\n        interactive={true}\n        intro={true}\n        paused={false}\n      />\n    </div>\n  );\n}",
    "props": [
      {
        "name": "preset",
        "type": "\"Dawn\" | \"Eclipse\" | \"Solaris\" | \"Nebula\" | \"Cryo\"",
        "defaultValue": "\"Dawn\"",
        "description": "Visual atmosphere preset"
      },
      {
        "name": "warmColor",
        "type": "string",
        "defaultValue": "\"#FF9FFC\"",
        "description": "Warm solar highlight hex color"
      },
      {
        "name": "coolColor",
        "type": "string",
        "defaultValue": "\"#5227FF\"",
        "description": "Cool atmospheric scatter hex color"
      },
      {
        "name": "backgroundColor",
        "type": "string",
        "defaultValue": "\"#0A0A0A\"",
        "description": "Deep space background hex color"
      },
      {
        "name": "horizon",
        "type": "number",
        "defaultValue": "0.72",
        "description": "Vertical planetary limb position"
      },
      {
        "name": "curvature",
        "type": "number",
        "defaultValue": "1.00",
        "description": "Planetary arc curvature"
      },
      {
        "name": "tilt",
        "type": "number",
        "defaultValue": "0",
        "description": "Horizon tilt angle in degrees"
      },
      {
        "name": "sunPosition",
        "type": "number",
        "defaultValue": "0.15",
        "description": "Horizontal sun offset along limb"
      },
      {
        "name": "sunrise",
        "type": "number",
        "defaultValue": "1.00",
        "description": "Solar rise intensity"
      },
      {
        "name": "spread",
        "type": "number",
        "defaultValue": "0.40",
        "description": "Atmospheric scatter spread"
      },
      {
        "name": "atmosphere",
        "type": "number",
        "defaultValue": "1.00",
        "description": "Atmosphere glow intensity"
      },
      {
        "name": "thickness",
        "type": "number",
        "defaultValue": "1.00",
        "description": "Atmospheric shell thickness"
      },
      {
        "name": "rim",
        "type": "number",
        "defaultValue": "1.00",
        "description": "Limb rim highlight intensity"
      },
      {
        "name": "flare",
        "type": "number",
        "defaultValue": "1.00",
        "description": "Solar flare intensity"
      },
      {
        "name": "airglow",
        "type": "number",
        "defaultValue": "0.50",
        "description": "Upper-atmosphere airglow band"
      },
      {
        "name": "clouds",
        "type": "number",
        "defaultValue": "0.50",
        "description": "Limb cloud haze intensity"
      },
      {
        "name": "stars",
        "type": "number",
        "defaultValue": "0.50",
        "description": "Starfield density"
      },
      {
        "name": "aurora",
        "type": "number",
        "defaultValue": "1.00",
        "description": "Aurora curtain intensity"
      },
      {
        "name": "speed",
        "type": "number",
        "defaultValue": "0.50",
        "description": "Simulation time speed"
      },
      {
        "name": "drift",
        "type": "number",
        "defaultValue": "0.50",
        "description": "Cloud & star drift speed"
      },
      {
        "name": "parallax",
        "type": "number",
        "defaultValue": "0.50",
        "description": "Pointer parallax depth"
      },
      {
        "name": "bloom",
        "type": "number",
        "defaultValue": "0.50",
        "description": "Glow bloom lift"
      },
      {
        "name": "grain",
        "type": "number",
        "defaultValue": "0.25",
        "description": "Film grain intensity"
      },
      {
        "name": "autoAurora",
        "type": "boolean",
        "defaultValue": "false",
        "description": "Pulse aurora intensity automatically"
      },
      {
        "name": "interactive",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Enable pointer parallax"
      },
      {
        "name": "intro",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Fade-in intro on mount"
      },
      {
        "name": "paused",
        "type": "boolean",
        "defaultValue": "false",
        "description": "Pause shader animation"
      }
    ],
    "files": [
      {
        "name": "orbital-horizon.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "background",
      "landing-page",
      "shader",
      "webgl",
      "scroll",
      "interactive"
    ]
  },
  "prism-carousel": {
    "name": "prism-carousel",
    "category": "Media & Layout",
    "title": "Prism Carousel",
    "description": "A coverflow gallery that sweeps a chromatic dispersion beam across each newly active image, revealing full color from monochrome.",
    "dependencies": [
      "lucide-react",
      "clsx",
      "tailwind-merge"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { PrismCarousel } from \"@/registry/ui/prism-carousel\";\n\nexport function PrismCarouselDemo() {\n  return (\n    <div className=\"w-full h-[460px] rounded-2xl overflow-hidden bg-[#0A0A0A]\">\n      <PrismCarousel\n        preset=\"Prism\"\n        backgroundColor=\"#0A0A0A\"\n        aspect={1.5}\n        size={0.62}\n        neighborScale={0.66}\n        gap={14}\n        radius={18}\n        saturation={0.0}\n        dim={0.2}\n        sweep={1.0}\n        sweepDuration={1.1}\n        dispersion={1.0}\n        interval={4.5}\n        autoplay={true}\n        loop={true}\n        captions={true}\n        controls={true}\n        draggable={true}\n        wheel={true}\n        pauseOnHover={true}\n        paused={false}\n      />\n    </div>\n  );\n}",
    "props": [
      {
        "name": "items",
        "type": "PrismCarouselItem[]",
        "description": "Array of coverflow image items"
      },
      {
        "name": "preset",
        "type": "\"Prism\" | \"Gallery\" | \"Cinema\" | \"Editorial\" | \"Minimal\"",
        "defaultValue": "\"Prism\"",
        "description": "Visual layout preset"
      },
      {
        "name": "backgroundColor",
        "type": "string",
        "defaultValue": "\"#0A0A0A\"",
        "description": "Stage background hex color"
      },
      {
        "name": "aspect",
        "type": "number",
        "defaultValue": "1.50",
        "description": "Active card aspect ratio"
      },
      {
        "name": "size",
        "type": "number",
        "defaultValue": "0.62",
        "description": "Active card scale relative to stage height"
      },
      {
        "name": "neighborScale",
        "type": "number",
        "defaultValue": "0.66",
        "description": "Height scale of adjacent neighbor cards"
      },
      {
        "name": "gap",
        "type": "number",
        "defaultValue": "14",
        "description": "Gap between cards in px"
      },
      {
        "name": "radius",
        "type": "number",
        "defaultValue": "18",
        "description": "Card border radius in px"
      },
      {
        "name": "saturation",
        "type": "number",
        "defaultValue": "0.00",
        "description": "Base saturation before prism sweep"
      },
      {
        "name": "dim",
        "type": "number",
        "defaultValue": "0.20",
        "description": "Dimming factor on neighbor cards"
      },
      {
        "name": "sweep",
        "type": "number",
        "defaultValue": "1.00",
        "description": "Prism light sweep intensity"
      },
      {
        "name": "sweepDuration",
        "type": "number",
        "defaultValue": "1.10",
        "description": "Prism sweep duration in seconds"
      },
      {
        "name": "dispersion",
        "type": "number",
        "defaultValue": "1.00",
        "description": "Chromatic rainbow beam width"
      },
      {
        "name": "interval",
        "type": "number",
        "defaultValue": "4.5",
        "description": "Autoplay interval in seconds"
      },
      {
        "name": "autoplay",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Auto-advance slides"
      },
      {
        "name": "loop",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Wrap around at ends"
      },
      {
        "name": "captions",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Show active title and subtitle"
      },
      {
        "name": "controls",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Show prev/next counter controls"
      },
      {
        "name": "draggable",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Drag horizontally to navigate"
      },
      {
        "name": "wheel",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Scroll wheel navigation"
      },
      {
        "name": "pauseOnHover",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Pause autoplay on hover"
      },
      {
        "name": "paused",
        "type": "boolean",
        "defaultValue": "false",
        "description": "Pause autoplay"
      }
    ],
    "files": [
      {
        "name": "prism-carousel.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "editorial",
      "gallery",
      "media",
      "glass",
      "monochrome",
      "webgl",
      "shader",
      "carousel"
    ]
  },
  "particle-morph": {
    "name": "particle-morph",
    "category": "Media & Layout",
    "title": "Particle Morph",
    "description": "WebGL2 3D particle cloud that morphs between geometric shapes with chaotic dispersion, glowing halos, chromatic aberration, and pointer tilt.",
    "dependencies": [
      "clsx",
      "tailwind-merge"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { ParticleMorph } from \"@/registry/ui/particle-morph\";\n\nexport function ParticleMorphDemo() {\n  return (\n    <div className=\"w-full h-[460px] rounded-2xl overflow-hidden bg-[#0a0a0a]\">\n      <ParticleMorph\n        preset=\"Chaos\"\n        activeImage=\"Cube\"\n        layout=\"Matrix\"\n        colorMode=\"Gradient\"\n        firstColor=\"#5227FF\"\n        secondColor=\"#FF9FFC\"\n        solidColor=\"#ffffff\"\n        backgroundColor=\"#0a0a0a\"\n        density={3.0}\n        particleSize={6.0}\n        sizeByLuminance={0.75}\n        halo={0.4}\n        opacity={0.9}\n        transition={1800}\n        interval={2600}\n        dispersion={1.4}\n        chaos={1.0}\n        idleDrift={1.0}\n        idleSpeed={1.0}\n        tilt={1.0}\n        pointerStrength={1.0}\n        pointerRadius={120}\n        glow={0.35}\n        aberration={0.0}\n        autoplay={true}\n        loop={true}\n      />\n    </div>\n  );\n}",
    "props": [
      {
        "name": "preset",
        "type": "\"Chaos\" | \"Calm\" | \"Nebula\" | \"Matrix\" | \"Prism\"",
        "defaultValue": "\"Chaos\"",
        "description": "Visual particle preset"
      },
      {
        "name": "activeImage",
        "type": "\"Cube\" | \"Sphere\" | \"Torus\" | \"Spiral\" | \"Diamond\"",
        "defaultValue": "\"Cube\"",
        "description": "Target 3D shape"
      },
      {
        "name": "layout",
        "type": "\"Matrix\" | \"Radial\" | \"Scatter\"",
        "defaultValue": "\"Matrix\"",
        "description": "Particle distribution layout"
      },
      {
        "name": "colorMode",
        "type": "\"Gradient\" | \"Solid\"",
        "defaultValue": "\"Gradient\"",
        "description": "Particle coloring mode"
      },
      {
        "name": "firstColor",
        "type": "string",
        "defaultValue": "\"#5227FF\"",
        "description": "Gradient start hex color"
      },
      {
        "name": "secondColor",
        "type": "string",
        "defaultValue": "\"#FF9FFC\"",
        "description": "Gradient end hex color"
      },
      {
        "name": "solidColor",
        "type": "string",
        "defaultValue": "\"#ffffff\"",
        "description": "Solid mode hex color"
      },
      {
        "name": "backgroundColor",
        "type": "string",
        "defaultValue": "\"#0a0a0a\"",
        "description": "Stage background hex color"
      },
      {
        "name": "density",
        "type": "number",
        "defaultValue": "3.0",
        "description": "Particle count density multiplier"
      },
      {
        "name": "particleSize",
        "type": "number",
        "defaultValue": "6.0",
        "description": "Base particle size in px"
      },
      {
        "name": "sizeByLuminance",
        "type": "number",
        "defaultValue": "0.75",
        "description": "Luminance-based size variation"
      },
      {
        "name": "halo",
        "type": "number",
        "defaultValue": "0.40",
        "description": "Particle outer halo softness"
      },
      {
        "name": "opacity",
        "type": "number",
        "defaultValue": "0.90",
        "description": "Particle opacity"
      },
      {
        "name": "transition",
        "type": "number",
        "defaultValue": "1800",
        "description": "Morph transition duration in ms"
      },
      {
        "name": "interval",
        "type": "number",
        "defaultValue": "2600",
        "description": "Autoplay interval in ms"
      },
      {
        "name": "dispersion",
        "type": "number",
        "defaultValue": "1.40",
        "description": "Mid-transition scatter dispersion"
      },
      {
        "name": "chaos",
        "type": "number",
        "defaultValue": "1.00",
        "description": "Turbulent curl chaos factor"
      },
      {
        "name": "idleDrift",
        "type": "number",
        "defaultValue": "1.00",
        "description": "Idle floating drift amplitude"
      },
      {
        "name": "idleSpeed",
        "type": "number",
        "defaultValue": "1.00",
        "description": "Idle motion speed"
      },
      {
        "name": "tilt",
        "type": "number",
        "defaultValue": "1.00",
        "description": "3D pointer tilt sensitivity"
      },
      {
        "name": "pointerStrength",
        "type": "number",
        "defaultValue": "1.00",
        "description": "Pointer repulsion strength"
      },
      {
        "name": "pointerRadius",
        "type": "number",
        "defaultValue": "120",
        "description": "Pointer repulsion radius in px"
      },
      {
        "name": "glow",
        "type": "number",
        "defaultValue": "0.35",
        "description": "Additive glow intensity"
      },
      {
        "name": "aberration",
        "type": "number",
        "defaultValue": "0.00",
        "description": "Chromatic fringe intensity"
      },
      {
        "name": "autoplay",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Automatically cycle shapes"
      },
      {
        "name": "loop",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Loop back after final shape"
      }
    ],
    "files": [
      {
        "name": "particle-morph.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "editorial",
      "gallery",
      "media",
      "sand",
      "kinetic",
      "3d",
      "webgl",
      "shader"
    ]
  },
  "segmented-tabs": {
    "name": "segmented-tabs",
    "category": "Navigation",
    "title": "Segmented Tabs",
    "description": "Minimalist segmented tab control with ref-measured pill indicator, ArrowLeft/ArrowRight navigation, ARIA tablist roles, and reduced-motion support.",
    "dependencies": [
      "clsx",
      "tailwind-merge"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { SegmentedTabs } from \"@/registry/ui/segmented-tabs\";\n\nexport function SegmentedTabsDemo() {\n  return <SegmentedTabs />;\n}",
    "props": [
      {
        "name": "items",
        "type": "SegmentedTabItem[]",
        "description": "Tab items with id, label, and content"
      },
      {
        "name": "defaultValue",
        "type": "string",
        "description": "Initial uncontrolled tab id"
      },
      {
        "name": "value",
        "type": "string",
        "description": "Controlled active tab id"
      },
      {
        "name": "onValueChange",
        "type": "(id: string) => void",
        "description": "Callback when active tab changes"
      }
    ],
    "files": [
      {
        "name": "segmented-tabs.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "navigation",
      "minimal",
      "feedback",
      "motion",
      "tabs"
    ]
  },
  "rolling-counter": {
    "name": "rolling-counter",
    "category": "Data Display",
    "title": "Rolling Counter",
    "description": "Mechanical rolling digit counter with independent vertical digit reels, tabular-nums typography, stepper/preset buttons, and aria-live announcements.",
    "dependencies": [
      "lucide-react",
      "clsx",
      "tailwind-merge"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { RollingCounter } from \"@/registry/ui/rolling-counter\";\n\nexport function RollingCounterDemo() {\n  return <RollingCounter digits={4} label=\"Total Units\" />;\n}",
    "props": [
      {
        "name": "defaultValue",
        "type": "number",
        "defaultValue": "42",
        "description": "Initial counter value"
      },
      {
        "name": "value",
        "type": "number",
        "description": "Controlled counter value"
      },
      {
        "name": "digits",
        "type": "number",
        "defaultValue": "4",
        "description": "Zero-padded digit columns"
      },
      {
        "name": "min",
        "type": "number",
        "defaultValue": "0",
        "description": "Minimum value"
      },
      {
        "name": "max",
        "type": "number",
        "defaultValue": "9999",
        "description": "Maximum value"
      },
      {
        "name": "presets",
        "type": "number[]",
        "description": "Quick preset values"
      },
      {
        "name": "label",
        "type": "string",
        "defaultValue": "\"Total Units\"",
        "description": "Header label"
      }
    ],
    "files": [
      {
        "name": "rolling-counter.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "dashboard",
      "minimal",
      "editorial",
      "button"
    ]
  },
  "hairline-accordion": {
    "name": "hairline-accordion",
    "category": "Data Display",
    "title": "Hairline Accordion",
    "description": "Editorial disclosure list separated by 1px hairline borders using pure CSS 0fr-to-1fr grid-template-rows transitions and hairline plus-to-minus icons.",
    "dependencies": [
      "clsx",
      "tailwind-merge"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { HairlineAccordion } from \"@/registry/ui/hairline-accordion\";\n\nexport function HairlineAccordionDemo() {\n  return <HairlineAccordion />;\n}",
    "props": [
      {
        "name": "items",
        "type": "HairlineAccordionItem[]",
        "description": "Disclosure items"
      },
      {
        "name": "allowMultiple",
        "type": "boolean",
        "defaultValue": "false",
        "description": "Allow multiple open rows simultaneously"
      },
      {
        "name": "defaultOpenIds",
        "type": "string[]",
        "description": "Initially expanded item ids"
      }
    ],
    "files": [
      {
        "name": "hairline-accordion.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "dashboard",
      "minimal",
      "editorial"
    ]
  },
  "command-sheet": {
    "name": "command-sheet",
    "category": "Overlays",
    "title": "Command Sheet",
    "description": "Inline keyboard command sheet with zero shadows, borderless hairline filter input, ArrowUp/ArrowDown/Enter navigation, and gliding offsetTop/offsetHeight highlight bar.",
    "dependencies": [
      "lucide-react",
      "clsx",
      "tailwind-merge"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { CommandSheet } from \"@/registry/ui/command-sheet\";\n\nexport function CommandSheetDemo() {\n  return <CommandSheet placeholder=\"Type a command...\" />;\n}",
    "props": [
      {
        "name": "actions",
        "type": "CommandSheetAction[]",
        "description": "Filterable action items"
      },
      {
        "name": "placeholder",
        "type": "string",
        "defaultValue": "\"Type a command...\"",
        "description": "Search input placeholder"
      },
      {
        "name": "onExecute",
        "type": "(action: CommandSheetAction) => void",
        "description": "Callback when an action is executed"
      }
    ],
    "files": [
      {
        "name": "command-sheet.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "dashboard",
      "modal",
      "minimal",
      "devtools",
      "input"
    ]
  },
  "arc-list": {
    "name": "arc-list",
    "category": "Media & Layout",
    "title": "Arc List",
    "description": "Curved arc list of titles with sweeping highlight, wheel/drag inertia, autoplay, and a synced rounded image preview.",
    "variants": [
      "arc",
      "editorial",
      "minimal",
      "tight",
      "wide"
    ],
    "dependencies": [
      "clsx",
      "tailwind-merge"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { ArcList } from \"@/components/ui/arc-list\";\n\nexport function ArcListDemo() {\n  return (\n    <ArcList\n      preset=\"arc\"\n      imageSide=\"left\"\n      transition=\"blur\"\n      activeColor=\"#B19EEF\"\n      autoplay={true}\n    />\n  );\n}",
    "props": [
      {
        "name": "items",
        "type": "ArcListItem[]",
        "defaultValue": "DEFAULT_ARC_LIST_ITEMS",
        "description": "Items displayed in the arc list and image preview"
      },
      {
        "name": "preset",
        "type": "\"arc\" | \"editorial\" | \"minimal\" | \"tight\" | \"wide\"",
        "defaultValue": "\"arc\"",
        "description": "Visual curve preset"
      },
      {
        "name": "orientation",
        "type": "\"auto\" | \"vertical\" | \"horizontal\"",
        "defaultValue": "\"auto\"",
        "description": "Layout orientation"
      },
      {
        "name": "imageSide",
        "type": "\"left\" | \"right\"",
        "defaultValue": "\"left\"",
        "description": "Which side the preview image sits on"
      },
      {
        "name": "transition",
        "type": "\"blur\" | \"fade\" | \"slide\" | \"scale\"",
        "defaultValue": "\"blur\"",
        "description": "Image transition style"
      },
      {
        "name": "textColor",
        "type": "string",
        "defaultValue": "\"#737373\"",
        "description": "Inactive title text color"
      },
      {
        "name": "activeColor",
        "type": "string",
        "defaultValue": "\"#B19EEF\"",
        "description": "Active title highlight color"
      },
      {
        "name": "backgroundColor",
        "type": "string",
        "defaultValue": "\"#0A0A0A\"",
        "description": "Container background color"
      },
      {
        "name": "curve",
        "type": "number",
        "defaultValue": "0.5",
        "description": "Curvature intensity of the arc (0 to 1)"
      },
      {
        "name": "spacing",
        "type": "number",
        "defaultValue": "76",
        "description": "Spacing between items in px"
      },
      {
        "name": "visible",
        "type": "number",
        "defaultValue": "3",
        "description": "Number of visible items on each side"
      },
      {
        "name": "fade",
        "type": "number",
        "defaultValue": "0.35",
        "description": "Opacity falloff per step from center"
      },
      {
        "name": "shrink",
        "type": "number",
        "defaultValue": "0.1",
        "description": "Scale reduction per step from center"
      },
      {
        "name": "blur",
        "type": "number",
        "defaultValue": "0",
        "description": "Blur amount on inactive items in px"
      },
      {
        "name": "fontSize",
        "type": "number",
        "defaultValue": "30",
        "description": "Font size for item titles in px"
      },
      {
        "name": "fontWeight",
        "type": "number",
        "defaultValue": "600",
        "description": "Font weight for item titles"
      },
      {
        "name": "interval",
        "type": "number",
        "defaultValue": "3.5",
        "description": "Autoplay interval in seconds"
      },
      {
        "name": "smoothing",
        "type": "number",
        "defaultValue": "0.45",
        "description": "Transition smoothing duration in seconds"
      },
      {
        "name": "inertia",
        "type": "number",
        "defaultValue": "0.6",
        "description": "Drag/wheel inertia factor (0 to 1)"
      },
      {
        "name": "imageWidth",
        "type": "number",
        "defaultValue": "340",
        "description": "Preview image width in px"
      },
      {
        "name": "imageAspect",
        "type": "number",
        "defaultValue": "0.78",
        "description": "Preview image aspect ratio"
      },
      {
        "name": "imageRadius",
        "type": "number",
        "defaultValue": "14",
        "description": "Preview image border radius in px"
      },
      {
        "name": "gap",
        "type": "number",
        "defaultValue": "64",
        "description": "Gap between image preview and arc list in px"
      },
      {
        "name": "imageBlur",
        "type": "number",
        "defaultValue": "18",
        "description": "Peak blur in px during blur transition"
      },
      {
        "name": "showIndicator",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Show chevron indicator next to active item"
      },
      {
        "name": "showSubtitles",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Show item subtitles below the active title"
      },
      {
        "name": "autoplay",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Automatically cycle through items"
      },
      {
        "name": "pauseOnHover",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Pause autoplay when pointer hovers"
      },
      {
        "name": "loop",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Loop infinitely around items"
      },
      {
        "name": "wheel",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Allow mouse wheel to scrub through items"
      },
      {
        "name": "draggable",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Allow pointer drag to scrub through items"
      }
    ],
    "files": [
      {
        "name": "arc-list.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "editorial",
      "gallery",
      "media",
      "physics",
      "carousel",
      "interactive"
    ]
  },
  "tuck-pile-footer": {
    "name": "tuck-pile-footer",
    "category": "Navigation",
    "title": "Tuck Pile Footer",
    "description": "Interactive closing footer with a tactile pile of tucked cards, handwritten note, chalk sketch, pointer-lean physics, and a hidden sticker.",
    "variants": [
      "default"
    ],
    "dependencies": [],
    "registryDependencies": [],
    "usage": "import TuckPileFooter from \"@/components/ui/tuck-pile-footer\";\n\nexport function TuckPileFooterDemo() {\n  return <TuckPileFooter height=\"640px\" />;\n}",
    "props": [
      {
        "name": "headline",
        "type": "[string, string]",
        "defaultValue": "[\"Built in the open.\", \"Shipped to your stack.\"]",
        "description": "Two short headline lines, top left"
      },
      {
        "name": "intro",
        "type": "string",
        "defaultValue": "\"Copy-pasteable React primitives...\"",
        "description": "Introductory paragraph, top right"
      },
      {
        "name": "photos",
        "type": "TuckPhoto[]",
        "defaultValue": "DEFAULT_PHOTOS",
        "description": "Four portrait cards in pile order"
      },
      {
        "name": "renderPhoto",
        "type": "(photo: TuckPhoto, index: number) => React.ReactNode",
        "defaultValue": "undefined",
        "description": "Optional custom renderer for photo cards (e.g., live components)"
      },
      {
        "name": "note",
        "type": "string[]",
        "defaultValue": "[\"kilo/ui\", \"v1.48.0 • Open Source\", \"248+ UI Primitives\", \"MIT Licensed\"]",
        "description": "Handwritten lines on the note card"
      },
      {
        "name": "email",
        "type": "string",
        "defaultValue": "\"hello@kiloui.dev\"",
        "description": "Email address for the hidden sticker link"
      },
      {
        "name": "columns",
        "type": "TuckColumn[]",
        "defaultValue": "DEFAULT_COLUMNS",
        "description": "Navigation link columns"
      },
      {
        "name": "tagline",
        "type": "[string, string, string]",
        "defaultValue": "[\"Sketch it. Build it.\", \"Ship it with CLI.\", \"Then the next one.\"]",
        "description": "Three tagline lines, bottom left"
      },
      {
        "name": "height",
        "type": "string",
        "defaultValue": "\"640px\"",
        "description": "Minimum height of the footer"
      }
    ],
    "files": [
      {
        "name": "tuck-pile-footer.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "navigation",
      "minimal",
      "editorial",
      "tactile",
      "physics",
      "interactive"
    ]
  },
  "grain-dissolve": {
    "name": "grain-dissolve",
    "category": "Media & Layout",
    "title": "Grain Dissolve",
    "description": "WebGL2 point-cloud image dissolve where fine grains gather from dust, swirl away from the pointer on soft springs, and ripple on click — supporting any colored or monochrome image.",
    "variants": [
      "photo",
      "mono"
    ],
    "dependencies": [
      "clsx",
      "tailwind-merge"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { GrainDissolve } from \"@/components/ui/grain-dissolve\";\n\nexport function GrainDissolveDemo() {\n  return (\n    <div className=\"h-[460px] w-full rounded-2xl overflow-hidden\">\n      <GrainDissolve\n        src=\"https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=1000&auto=format&fit=crop&q=80\"\n        alt=\"Interactive grain dissolve portrait\"\n        mode=\"photo\"\n        density={1}\n        force={1}\n      />\n    </div>\n  );\n}",
    "props": [
      {
        "name": "src",
        "type": "string",
        "defaultValue": "DEFAULT_GRAIN_DISSOLVE_IMAGE",
        "description": "Image URL (supports both colored and monochrome images)"
      },
      {
        "name": "alt",
        "type": "string",
        "defaultValue": "\"Interactive grain dissolve image\"",
        "description": "Accessible image description"
      },
      {
        "name": "mode",
        "type": "\"photo\" | \"mono\"",
        "defaultValue": "\"photo\"",
        "description": "photo preserves original colors; mono prints light in one color"
      },
      {
        "name": "color",
        "type": "string",
        "defaultValue": "\"#f3efe8\"",
        "description": "Grain color used in mono mode"
      },
      {
        "name": "density",
        "type": "number",
        "defaultValue": "1",
        "description": "Grain packing density (0.5 to 2)"
      },
      {
        "name": "force",
        "type": "number",
        "defaultValue": "1",
        "description": "Pointer swirl force multiplier (0 to 2)"
      },
      {
        "name": "focus",
        "type": "[number, number]",
        "defaultValue": "[0.5, 0.4]",
        "description": "Normalized focal point [x, y] to keep centered"
      },
      {
        "name": "className",
        "type": "string",
        "defaultValue": "\"\"",
        "description": "Additional CSS classes"
      }
    ],
    "files": [
      {
        "name": "grain-dissolve.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "editorial",
      "gallery",
      "media",
      "sand",
      "monochrome",
      "interactive"
    ]
  },
  "dot-matrix-loader": {
    "name": "dot-matrix-loader",
    "category": "Data Display",
    "title": "Dot Matrix Loader",
    "description": "Circular dot-ring progress loader with a glowing leading orb and morphing dot-matrix counter that settles into a custom completion mark.",
    "variants": [
      "default",
      "emerald",
      "amber"
    ],
    "dependencies": [
      "clsx",
      "tailwind-merge"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { DotMatrixLoader } from \"@/components/ui/dot-matrix-loader\";\n\nexport function DotMatrixLoaderDemo() {\n  return (\n    <DotMatrixLoader\n      mark=\"Ready\"\n      color=\"#F3EFE6\"\n      duration={4.6}\n      size={320}\n      loop={true}\n    />\n  );\n}",
    "props": [
      {
        "name": "mark",
        "type": "string",
        "defaultValue": "\"Ready\"",
        "description": "Final label shown in the center dot-matrix at 100%"
      },
      {
        "name": "color",
        "type": "string",
        "defaultValue": "\"#F3EFE6\"",
        "description": "Dot color (hex)"
      },
      {
        "name": "duration",
        "type": "number",
        "defaultValue": "4.6",
        "description": "Count-up duration in seconds"
      },
      {
        "name": "size",
        "type": "number",
        "defaultValue": "320",
        "description": "Diameter of the loader canvas in px"
      },
      {
        "name": "loop",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Restart animation after pausing on the final mark"
      },
      {
        "name": "progress",
        "type": "number",
        "defaultValue": "undefined",
        "description": "Optional controlled progress (0 to 100)"
      },
      {
        "name": "backgroundColor",
        "type": "string",
        "defaultValue": "\"#0a0a0c\"",
        "description": "Container background color"
      },
      {
        "name": "onComplete",
        "type": "() => void",
        "defaultValue": "undefined",
        "description": "Callback fired when progress reaches 100%"
      }
    ],
    "files": [
      {
        "name": "dot-matrix-loader.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "dashboard",
      "minimal",
      "brutalist",
      "loader"
    ]
  },
  "bloom-reveal-hero": {
    "name": "bloom-reveal-hero",
    "category": "Heroes",
    "title": "Bloom Reveal Hero",
    "description": "A two-layer spotlight reveal hero where a compositor-driven radial mask beam wakes dormant moss and wildflowers across charred timber, or reveals any second layered image through the first.",
    "variants": [
      "charred-orchard",
      "obsidian-meadow",
      "twilight-fern"
    ],
    "dependencies": [
      "motion"
    ],
    "registryDependencies": [],
    "usage": "import { BloomRevealHero } from \"@/components/ui/bloom-reveal-hero\";\n\nexport function BloomRevealHeroDemo() {\n  return (\n    <BloomRevealHero\n      headline={\"From dark bark.\\nNew life blooms.\"}\n      baseImage=\"https://imgh.in/host/meyzsj\"\n      revealImage=\"https://imgh.in/host/uopuuf\"\n      palette=\"charred-orchard\"\n      spotlightSize={1}\n      speed={1}\n    />\n  );\n}",
    "props": [
      {
        "name": "height",
        "type": "number | string",
        "defaultValue": "\"100svh\"",
        "description": "Height of the hero container"
      },
      {
        "name": "headline",
        "type": "string",
        "defaultValue": "\"From dark bark.\\nNew life blooms.\"",
        "description": "Editorial display headline (supports \n line breaks)"
      },
      {
        "name": "description",
        "type": "string",
        "defaultValue": "\"Move your pointer across the surface...\"",
        "description": "Supporting editorial paragraph"
      },
      {
        "name": "baseImage",
        "type": "string",
        "defaultValue": "\"https://imgh.in/host/meyzsj\"",
        "description": "Bottom/resting image URL shown outside the spotlight"
      },
      {
        "name": "revealImage",
        "type": "string",
        "defaultValue": "\"https://imgh.in/host/uopuuf\"",
        "description": "Top/revealed image URL masked by the spotlight beam"
      },
      {
        "name": "palette",
        "type": "\"charred-orchard\" | \"obsidian-meadow\" | \"twilight-fern\"",
        "defaultValue": "\"charred-orchard\"",
        "description": "Color mood preset for the spotlight glow"
      },
      {
        "name": "spotlightSize",
        "type": "number",
        "defaultValue": "1",
        "description": "Multiplier for the radial spotlight beam radius"
      },
      {
        "name": "speed",
        "type": "number",
        "defaultValue": "1",
        "description": "Multiplier for the autonomous idle beam drift speed"
      }
    ],
    "files": [
      {
        "name": "bloom-reveal-hero.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "landing-page",
      "hero",
      "editorial",
      "motion"
    ]
  },
  "browser-window": {
    "name": "browser-window",
    "category": "Media & Layout",
    "title": "Browser Window",
    "description": "A browser window that navigates through your pages and screenshots with animated URL typing, chrome presets, loader sweep, and transition modes.",
    "variants": [
      "studio",
      "minimal",
      "showcase",
      "editorial"
    ],
    "dependencies": [
      "motion",
      "lucide-react",
      "clsx",
      "tailwind-merge"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { BrowserWindow } from \"@/components/ui/browser-window\";\n\nexport function BrowserWindowDemo() {\n  return (\n    <BrowserWindow\n      preset=\"studio\"\n      chrome=\"compact\"\n      frame=\"inset\"\n      dots=\"mono\"\n      transition=\"blur\"\n      typing={true}\n      loader={true}\n      controls={true}\n      autoplay={true}\n      loop={true}\n    />\n  );\n}",
    "props": [
      {
        "name": "preset",
        "type": "\"studio\" | \"minimal\" | \"showcase\" | \"editorial\"",
        "defaultValue": "\"studio\"",
        "description": "Overall browser window preset"
      },
      {
        "name": "chrome",
        "type": "\"compact\" | \"tall\" | \"tabs\"",
        "defaultValue": "\"compact\"",
        "description": "Top toolbar layout style"
      },
      {
        "name": "frame",
        "type": "\"inset\" | \"flush\" | \"bordered\"",
        "defaultValue": "\"inset\"",
        "description": "Inner viewport framing"
      },
      {
        "name": "dots",
        "type": "\"mono\" | \"traffic\" | \"none\"",
        "defaultValue": "\"mono\"",
        "description": "Window control dots style"
      },
      {
        "name": "transition",
        "type": "\"blur\" | \"slide\" | \"fade\" | \"scale\"",
        "defaultValue": "\"blur\"",
        "description": "Page transition animation"
      },
      {
        "name": "theme",
        "type": "\"auto\" | \"dark\" | \"light\"",
        "defaultValue": "\"auto\"",
        "description": "Color theme override"
      },
      {
        "name": "accent",
        "type": "string",
        "defaultValue": "\"#A99BFF\"",
        "description": "Accent color for loader bar, cursor, and active indicator"
      },
      {
        "name": "windowBg",
        "type": "string",
        "defaultValue": "\"#111113\"",
        "description": "Browser chrome background color"
      },
      {
        "name": "textColor",
        "type": "string",
        "defaultValue": "\"#E7E7EA\"",
        "description": "Primary text color"
      },
      {
        "name": "radius",
        "type": "number",
        "defaultValue": "16",
        "description": "Outer border radius in px"
      },
      {
        "name": "aspect",
        "type": "number",
        "defaultValue": "1.6",
        "description": "Viewport aspect ratio"
      },
      {
        "name": "interval",
        "type": "number",
        "defaultValue": "4600",
        "description": "Autoplay interval in ms"
      },
      {
        "name": "typing",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Animate URL typing on navigation"
      },
      {
        "name": "loader",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Show top progress bar sweep on page change"
      },
      {
        "name": "scroll",
        "type": "boolean",
        "defaultValue": "false",
        "description": "Gently pan tall screenshots vertically"
      },
      {
        "name": "controls",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Show navigation, reload, and page dot controls"
      },
      {
        "name": "autoplay",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Automatically cycle through pages"
      },
      {
        "name": "loop",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Wrap around at the end of pages"
      },
      {
        "name": "pauseOnHover",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Pause autoplay while hovered"
      }
    ],
    "files": [
      {
        "name": "browser-window.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "editorial",
      "gallery",
      "media",
      "devtools",
      "loader",
      "motion"
    ]
  },
  "ghost-type": {
    "name": "ghost-type",
    "category": "Data Display",
    "title": "Ghost Type",
    "description": "A headline that writes itself with AI-style ghost completions, inline Tab hint, caret styles, and select/backspace/fade clearing.",
    "variants": [
      "editor",
      "terminal",
      "minimal",
      "typewriter"
    ],
    "dependencies": [
      "clsx",
      "tailwind-merge"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { GhostType } from \"@/components/ui/ghost-type\";\n\nexport function GhostTypeDemo() {\n  return (\n    <GhostType\n      preset=\"editor\"\n      text=\"Build anything\"\n      completions=\"with a single prompt. | for your whole team.\"\n      hint={true}\n      sweep={true}\n      loop={true}\n    />\n  );\n}",
    "props": [
      {
        "name": "preset",
        "type": "\"editor\" | \"terminal\" | \"minimal\" | \"typewriter\"",
        "defaultValue": "\"editor\"",
        "description": "Visual and timing preset"
      },
      {
        "name": "text",
        "type": "string",
        "defaultValue": "\"Build anything\"",
        "description": "Primary typed headline prefix"
      },
      {
        "name": "completions",
        "type": "string | string[]",
        "defaultValue": "\"with a single prompt. | for your whole team.\"",
        "description": "Pipe-separated string or array of ghost completions"
      },
      {
        "name": "textColor",
        "type": "string",
        "defaultValue": "\"#FAFAFA\"",
        "description": "Headline text color"
      },
      {
        "name": "accent",
        "type": "string",
        "defaultValue": "\"#8B5CF6\"",
        "description": "Caret, selection, and glow accent color"
      },
      {
        "name": "font",
        "type": "\"inherit\" | \"mono\" | \"serif\" | \"sans\"",
        "defaultValue": "\"inherit\"",
        "description": "Font family"
      },
      {
        "name": "align",
        "type": "\"left\" | \"center\" | \"right\"",
        "defaultValue": "\"center\"",
        "description": "Text alignment"
      },
      {
        "name": "caret",
        "type": "\"bar\" | \"block\" | \"underline\" | \"none\"",
        "defaultValue": "\"bar\"",
        "description": "Caret style"
      },
      {
        "name": "streamBy",
        "type": "\"word\" | \"char\"",
        "defaultValue": "\"word\"",
        "description": "Stream ghost completions by word or character"
      },
      {
        "name": "clearStyle",
        "type": "\"select\" | \"backspace\" | \"fade\"",
        "defaultValue": "\"select\"",
        "description": "How completed suggestions clear before cycling"
      },
      {
        "name": "hintLabel",
        "type": "string",
        "defaultValue": "\"Tab\"",
        "description": "Inline accept key badge label"
      },
      {
        "name": "fontSize",
        "type": "number",
        "defaultValue": "58",
        "description": "Max font size in px"
      },
      {
        "name": "ghostOpacity",
        "type": "number",
        "defaultValue": "0.38",
        "description": "Opacity of unaccepted ghost text"
      },
      {
        "name": "hint",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Show inline Tab hint badge"
      },
      {
        "name": "sweep",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Glow sweep when completion is accepted"
      },
      {
        "name": "loop",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Cycle through completions continuously"
      },
      {
        "name": "clickToAccept",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Click ghost text or press Tab to accept early"
      }
    ],
    "files": [
      {
        "name": "ghost-type.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "dashboard",
      "minimal",
      "ai",
      "tabs"
    ]
  },
  "editorial-column-showcase": {
    "name": "editorial-column-showcase",
    "category": "Heroes",
    "title": "Editorial Column Showcase",
    "description": "An interactive four-column architectural showcase where hovering reveals vertical clip-path slices, clicking expands into a full-bleed editorial story with a circular detail bubble, and a geometric asterisk cursor tracks the pointer.",
    "variants": [
      "auto",
      "light",
      "dark"
    ],
    "dependencies": [
      "motion",
      "lucide-react",
      "clsx",
      "tailwind-merge"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { EditorialColumnShowcase } from \"@/components/ui/editorial-column-showcase\";\n\nexport function EditorialColumnShowcaseDemo() {\n  return (\n    <EditorialColumnShowcase\n      brandName=\"kilo/studio\"\n      taglineTop=\"Where Form\"\n      taglineBottom=\"Meets Quiet Craft\"\n      headlineTop=\"SCULPTING COMFORT\"\n      headlineBottom=\"WITH EVERY CURVE\"\n      ctaLabel=\"EXPLORE COLLECTION\"\n      showCustomCursor={true}\n      theme=\"auto\"\n    />\n  );\n}",
    "props": [
      {
        "name": "brandName",
        "type": "string",
        "defaultValue": "\"kilo/studio\"",
        "description": "Top-left brand lockup label"
      },
      {
        "name": "taglineTop",
        "type": "string",
        "defaultValue": "\"Where Form\"",
        "description": "First line of the second-column tagline"
      },
      {
        "name": "taglineBottom",
        "type": "string",
        "defaultValue": "\"Meets Quiet Craft\"",
        "description": "Second line of the second-column tagline"
      },
      {
        "name": "headlineTop",
        "type": "string",
        "defaultValue": "\"SCULPTING COMFORT\"",
        "description": "First line of the hero display headline"
      },
      {
        "name": "headlineBottom",
        "type": "string",
        "defaultValue": "\"WITH EVERY CURVE\"",
        "description": "Second line of the hero display headline"
      },
      {
        "name": "ctaLabel",
        "type": "string",
        "defaultValue": "\"EXPLORE COLLECTION\"",
        "description": "Pill CTA button label"
      },
      {
        "name": "scrollHintLabel",
        "type": "string",
        "defaultValue": "\"Next chapter\"",
        "description": "Bottom-right action label in expanded story view"
      },
      {
        "name": "sections",
        "type": "ShowcaseSection[]",
        "defaultValue": "DEFAULT_SHOWCASE_SECTIONS",
        "description": "Array of columns/chapters with background and detail thumbnail images"
      },
      {
        "name": "showCustomCursor",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Show the geometric rotating asterisk cursor on desktop hover"
      },
      {
        "name": "theme",
        "type": "\"auto\" | \"light\" | \"dark\"",
        "defaultValue": "\"auto\"",
        "description": "Surface theme mode"
      }
    ],
    "files": [
      {
        "name": "editorial-column-showcase.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "landing-page",
      "hero",
      "editorial",
      "motion",
      "interactive"
    ]
  },
  "circular-reveal-scroll": {
    "name": "circular-reveal-scroll",
    "category": "Media & Layout",
    "title": "Circular Reveal Scroll",
    "description": "Scroll-triggered circular mask transition where a small inline point between words expands smoothly from ~40px to 150% to reveal the next full-screen section.",
    "variants": [
      "ember",
      "crimson",
      "cobalt",
      "image"
    ],
    "dependencies": [
      "motion",
      "clsx",
      "tailwind-merge"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { CircularRevealScroll } from \"@/components/ui/circular-reveal-scroll\";\n\nexport function CircularRevealScrollDemo() {\n  return (\n    <CircularRevealScroll\n      headlineTop=\"Every big picture starts\"\n      headlineLeft=\"as one\"\n      headlineRight=\"small point.\"\n      revealTheme=\"ember\"\n    />\n  );\n}",
    "props": [
      {
        "name": "scrollHeight",
        "type": "string",
        "defaultValue": "\"250vh\"",
        "description": "Outer scroll wrapper height"
      },
      {
        "name": "headlineTop",
        "type": "string",
        "defaultValue": "\"Every big picture starts\"",
        "description": "First headline line"
      },
      {
        "name": "headlineLeft",
        "type": "string",
        "defaultValue": "\"as one\"",
        "description": "Text before the inline circular point"
      },
      {
        "name": "headlineRight",
        "type": "string",
        "defaultValue": "\"small point.\"",
        "description": "Text after the inline circular point"
      },
      {
        "name": "initialRadius",
        "type": "number",
        "defaultValue": "22",
        "description": "Starting circle radius in px"
      },
      {
        "name": "revealTheme",
        "type": "\"ember\" | \"crimson\" | \"cobalt\" | \"image\"",
        "defaultValue": "\"ember\"",
        "description": "Revealed screen background style"
      },
      {
        "name": "revealTitle",
        "type": "string",
        "defaultValue": "\"The Full Canvas.\"",
        "description": "Headline inside the revealed section"
      }
    ],
    "files": [
      {
        "name": "circular-reveal-scroll.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "editorial",
      "gallery",
      "media",
      "motion",
      "scroll"
    ]
  },
  "window-grid": {
    "name": "window-grid",
    "category": "Media & Layout",
    "title": "Window Grid",
    "description": "Asymmetrical editorial collage where square frames open like windows from an anchor corner on scroll using GSAP ScrollTrigger.",
    "variants": [
      "default"
    ],
    "dependencies": [
      "gsap",
      "@gsap/react",
      "clsx",
      "tailwind-merge"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { WindowGrid, DEFAULT_WINDOW_ITEMS } from \"@/components/ui/window-grid\";\n\nexport function WindowGridDemo() {\n  return (\n    <WindowGrid\n      items={DEFAULT_WINDOW_ITEMS}\n      start={0.26}\n      duration={1.4}\n    />\n  );\n}",
    "props": [
      {
        "name": "items",
        "type": "WindowItem[]",
        "defaultValue": "DEFAULT_WINDOW_ITEMS",
        "description": "Array of { src, alt, title, href } items"
      },
      {
        "name": "start",
        "type": "number",
        "defaultValue": "0.26",
        "description": "Initial closed window scale (0 to 1)"
      },
      {
        "name": "duration",
        "type": "number",
        "defaultValue": "1.4",
        "description": "Window opening duration in seconds"
      },
      {
        "name": "scroller",
        "type": "React.RefObject<HTMLElement | null> | string",
        "defaultValue": "undefined",
        "description": "Optional scroll container for nested ScrollTrigger viewports"
      }
    ],
    "files": [
      {
        "name": "window-grid.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "editorial",
      "gallery",
      "media",
      "gsap",
      "scroll"
    ]
  },
  "diagonal-band-marquee": {
    "name": "diagonal-band-marquee",
    "category": "Media & Layout",
    "title": "Diagonal Band Marquee",
    "description": "Dual-track counter-scrolling photo marquee split by an angled diagonal band with tile skew, seamless gap control, and pointer parallax drift.",
    "variants": [
      "default"
    ],
    "dependencies": [
      "clsx",
      "tailwind-merge"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { DiagonalBandMarquee } from \"@/components/ui/diagonal-band-marquee\";\n\nexport function DiagonalBandMarqueeDemo() {\n  return (\n    <DiagonalBandMarquee\n      gap={0}\n      band={14}\n      lean={8}\n      angle={9}\n      drift={24}\n      speed={0.7}\n    />\n  );\n}",
    "props": [
      {
        "name": "gap",
        "type": "number",
        "defaultValue": "0",
        "description": "Gap between photo tiles in px"
      },
      {
        "name": "band",
        "type": "number",
        "defaultValue": "14",
        "description": "Diagonal band gap between top and bottom tracks in px"
      },
      {
        "name": "lean",
        "type": "number",
        "defaultValue": "8",
        "description": "Skew angle of each tile in degrees"
      },
      {
        "name": "angle",
        "type": "number",
        "defaultValue": "9",
        "description": "Diagonal tilt angle of the split seam in degrees"
      },
      {
        "name": "drift",
        "type": "number",
        "defaultValue": "24",
        "description": "Pointer parallax drift intensity in px"
      },
      {
        "name": "speed",
        "type": "number",
        "defaultValue": "0.7",
        "description": "Marquee scroll speed multiplier"
      }
    ],
    "files": [
      {
        "name": "diagonal-band-marquee.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "editorial",
      "gallery",
      "media",
      "kinetic",
      "scroll",
      "marquee",
      "card",
      "interactive"
    ]
  },
  "chromatic-ridges": {
    "name": "chromatic-ridges",
    "category": "Backgrounds & Shaders",
    "title": "Chromatic Ridges",
    "description": "Real-time WebGL fragment shader rendering layered iridescent caustic ridges with domain-warped FBM turbulence, chromatic dispersion, and film grain.",
    "variants": [
      "default"
    ],
    "dependencies": [
      "clsx",
      "tailwind-merge"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { ChromaticRidges } from \"@/components/ui/chromatic-ridges\";\n\nexport function ChromaticRidgesDemo() {\n  return (\n    <ChromaticRidges\n      layers={12}\n      detail={5}\n      turbulence={0.6}\n      swirl={16}\n      colorA=\"#ff6a2a\"\n      colorB=\"#22d3ee\"\n      colorC=\"#c026d3\"\n    />\n  );\n}",
    "props": [
      {
        "name": "layers",
        "type": "number",
        "defaultValue": "12",
        "description": "Number of stacked ridge layers"
      },
      {
        "name": "detail",
        "type": "number",
        "defaultValue": "5",
        "description": "FBM noise octaves"
      },
      {
        "name": "turbulence",
        "type": "number",
        "defaultValue": "0.6",
        "description": "Domain warp turbulence"
      },
      {
        "name": "zoom",
        "type": "number",
        "defaultValue": "1.1",
        "description": "Shader UV scale"
      },
      {
        "name": "swirl",
        "type": "number",
        "defaultValue": "16",
        "description": "Ridge swirl distortion"
      },
      {
        "name": "exposure",
        "type": "number",
        "defaultValue": "0.25",
        "description": "Filmic exposure"
      },
      {
        "name": "gain",
        "type": "number",
        "defaultValue": "2.0",
        "description": "Luminance gain"
      },
      {
        "name": "grain",
        "type": "number",
        "defaultValue": "0.25",
        "description": "Film grain amount"
      },
      {
        "name": "colorA",
        "type": "string",
        "defaultValue": "\"#ff6a2a\"",
        "description": "Primary warm ridge hue"
      },
      {
        "name": "colorB",
        "type": "string",
        "defaultValue": "\"#22d3ee\"",
        "description": "Secondary cyan fringe hue"
      },
      {
        "name": "colorC",
        "type": "string",
        "defaultValue": "\"#c026d3\"",
        "description": "Tertiary magenta hue"
      }
    ],
    "files": [
      {
        "name": "chromatic-ridges.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "background",
      "landing-page",
      "shader",
      "sand",
      "webgl"
    ]
  },
  "kinetic-project-grid": {
    "name": "kinetic-project-grid",
    "category": "Media & Layout",
    "title": "Kinetic Project Grid",
    "description": "Two-column project grid with 3D concave lens distortion and opposing skew on scroll, character-scramble metadata tags, and masked title reveals.",
    "variants": [
      "ribbon",
      "convex",
      "concave",
      "fisheye",
      "trapezoid",
      "parallax"
    ],
    "dependencies": [
      "motion",
      "clsx",
      "tailwind-merge"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { KineticProjectGrid } from \"@/components/ui/kinetic-project-grid\";\n\nexport function KineticProjectGridDemo() {\n  return <KineticProjectGrid maxSkew={4} scrambleOnView={true} />;\n}",
    "props": [
      {
        "name": "items",
        "type": "KineticProjectItem[]",
        "defaultValue": "DEFAULT_KINETIC_PROJECTS",
        "description": "Project cards with id, title, tags, mediaUrl, href"
      },
      {
        "name": "maxSkew",
        "type": "number",
        "defaultValue": "4",
        "description": "Maximum scroll-velocity tilt/skew angle in degrees"
      },
      {
        "name": "scrambleOnView",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Run 300ms glyph scramble decode on scroll into view"
      }
    ],
    "files": [
      {
        "name": "kinetic-project-grid.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "editorial",
      "gallery",
      "media",
      "kinetic",
      "3d",
      "motion",
      "scroll"
    ]
  },
  "dot-matrix-signin": {
    "name": "dot-matrix-signin",
    "category": "Forms & Inputs",
    "title": "Dot Matrix Sign In",
    "description": "Minimalist dark authentication panel set against a shimmering interactive square dot-matrix canvas backdrop with email magic-link submission, OAuth provider buttons, and sign-in/sign-up mode switching.",
    "variants": [
      "column",
      "floating"
    ],
    "dependencies": [
      "lucide-react",
      "clsx",
      "tailwind-merge"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { DotMatrixSignIn } from \"@/components/ui/dot-matrix-signin\";\n\nexport function DotMatrixSignInDemo() {\n  return (\n    <DotMatrixSignIn\n      cardStyle=\"column\"\n      onEmailSubmit={(email, mode) => console.log(mode, email)}\n      onProviderClick={(provider) => console.log(\"OAuth:\", provider)}\n    />\n  );\n}",
    "props": [
      {
        "name": "cardStyle",
        "type": "\"column\" | \"floating\"",
        "defaultValue": "\"column\"",
        "description": "Full-height centered column or floating rounded card."
      },
      {
        "name": "defaultMode",
        "type": "\"signin\" | \"signup\"",
        "defaultValue": "\"signin\"",
        "description": "Initial authentication mode."
      },
      {
        "name": "providers",
        "type": "OAuthProvider[]",
        "defaultValue": "[\"google\", \"github\", \"apple\"]",
        "description": "OAuth provider buttons rendered below the email form."
      },
      {
        "name": "dotColor",
        "type": "string",
        "defaultValue": "\"#ffffff\"",
        "description": "Hex color of the shimmering dot matrix."
      },
      {
        "name": "dotSize",
        "type": "number",
        "defaultValue": "2.5",
        "description": "Square dot size in CSS pixels."
      },
      {
        "name": "dotGap",
        "type": "number",
        "defaultValue": "11",
        "description": "Grid spacing between dot centers in CSS pixels."
      },
      {
        "name": "animationSpeed",
        "type": "number",
        "defaultValue": "1",
        "description": "Shimmer animation speed multiplier."
      },
      {
        "name": "interactive",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Boost dot brightness near the pointer."
      }
    ],
    "files": [
      {
        "name": "dot-matrix-signin.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "form",
      "minimal",
      "brutalist",
      "monochrome",
      "auth",
      "interactive"
    ]
  },
  "lattice-loader": {
    "name": "lattice-loader",
    "category": "Data Display",
    "title": "Lattice Loader",
    "description": "Animated NxN lattice agent status indicator featuring configurable wave propagation patterns (diagonal, spiral, ripple, scanline, random), live stopwatch timer, and smooth checkmark/cross terminal morphing.",
    "variants": [
      "pill",
      "inline",
      "card"
    ],
    "dependencies": [
      "lucide-react",
      "clsx",
      "tailwind-merge"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { LatticeLoader } from \"@/components/ui/lattice-loader\";\n\nexport function LatticeLoaderDemo() {\n  return <LatticeLoader status=\"loading\" pattern=\"diagonal\" size={3} showTimer={true} />;\n}",
    "props": [
      {
        "name": "status",
        "type": "\"loading\" | \"done\" | \"error\" | \"idle\"",
        "defaultValue": "\"loading\"",
        "description": "Execution state of the agent or task."
      },
      {
        "name": "variant",
        "type": "\"pill\" | \"inline\" | \"card\"",
        "defaultValue": "\"pill\"",
        "description": "Visual container presentation."
      },
      {
        "name": "pattern",
        "type": "\"diagonal\" | \"spiral\" | \"ripple\" | \"scanline\" | \"random\"",
        "defaultValue": "\"diagonal\"",
        "description": "Wave propagation pattern across lattice cells."
      },
      {
        "name": "size",
        "type": "3 | 4 | 5",
        "defaultValue": "3",
        "description": "Grid dimension (N x N)."
      },
      {
        "name": "shape",
        "type": "\"square\" | \"round\"",
        "defaultValue": "\"square\"",
        "description": "Shape of each cell."
      },
      {
        "name": "stepMs",
        "type": "number",
        "defaultValue": "95",
        "description": "Milliseconds between wave steps."
      },
      {
        "name": "inkColor",
        "type": "string",
        "defaultValue": "\"#f4f4f5\"",
        "description": "Active cell color while loading."
      },
      {
        "name": "glow",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Enable subtle glow on active cells."
      },
      {
        "name": "showTimer",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Display live elapsed stopwatch timer."
      }
    ],
    "files": [
      {
        "name": "lattice-loader.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "dashboard",
      "minimal",
      "ai",
      "agent",
      "devtools",
      "loader",
      "feedback"
    ]
  },
  "prompt-bar": {
    "name": "prompt-bar",
    "category": "Forms & Inputs",
    "title": "Prompt Bar",
    "description": "AI chat composer with @ context sources menu, / slash commands popover, model picker, file attachment chips, dictation toggle, and an ink-charging send button that morphs into a stop control when streaming.",
    "variants": [
      "default",
      "floating",
      "minimal"
    ],
    "dependencies": [
      "motion",
      "lucide-react",
      "clsx",
      "tailwind-merge"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { PromptBar } from \"@/components/ui/prompt-bar\";\n\nexport function PromptBarDemo() {\n  return <PromptBar variant=\"default\" onSubmit={(payload) => console.log(payload)} />;\n}",
    "props": [
      {
        "name": "variant",
        "type": "\"default\" | \"floating\" | \"minimal\"",
        "defaultValue": "\"default\"",
        "description": "Visual surface style."
      },
      {
        "name": "accentColor",
        "type": "string",
        "defaultValue": "\"#f4f4f5\"",
        "description": "Ink fill color for the send button."
      },
      {
        "name": "showAttachments",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Show attachment paperclip action."
      },
      {
        "name": "showDictation",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Show microphone dictation toggle."
      },
      {
        "name": "showModelPicker",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Show model selector button."
      }
    ],
    "files": [
      {
        "name": "prompt-bar.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "form",
      "minimal",
      "monochrome",
      "ai",
      "motion",
      "button"
    ]
  },
  "agent-reasoning-trace": {
    "name": "agent-reasoning-trace",
    "category": "Data Display",
    "title": "Agent Reasoning Trace",
    "description": "Collapsible AI chain-of-thought and tool-execution timeline with live step progression, per-step durations, replay control, and expandable monospace output snippets.",
    "variants": [
      "timeline",
      "compact",
      "terminal"
    ],
    "dependencies": [
      "motion",
      "lucide-react",
      "clsx",
      "tailwind-merge"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { AgentReasoningTrace } from \"@/components/ui/agent-reasoning-trace\";\n\nexport function AgentReasoningTraceDemo() {\n  return <AgentReasoningTrace variant=\"timeline\" autoPlay={true} />;\n}",
    "props": [
      {
        "name": "variant",
        "type": "\"timeline\" | \"compact\" | \"terminal\"",
        "defaultValue": "\"timeline\"",
        "description": "Visual presentation style."
      },
      {
        "name": "autoPlay",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Automatically progress through demo steps."
      },
      {
        "name": "stepIntervalMs",
        "type": "number",
        "defaultValue": "900",
        "description": "Delay between demo step transitions in ms."
      },
      {
        "name": "accentColor",
        "type": "string",
        "defaultValue": "\"#22c55e\"",
        "description": "Accent color for active/done step nodes."
      }
    ],
    "files": [
      {
        "name": "agent-reasoning-trace.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "dashboard",
      "minimal",
      "ai",
      "agent",
      "motion"
    ]
  },
  "ai-response-stream": {
    "name": "ai-response-stream",
    "category": "Data Display",
    "title": "AI Response Stream",
    "description": "Token-by-token streaming AI response container with glowing caret, clickable inline citation badges, expandable sources drawer, copy/regenerate/feedback actions, and live tok/s readout.",
    "variants": [
      "card",
      "editorial",
      "minimal"
    ],
    "dependencies": [
      "motion",
      "lucide-react",
      "clsx",
      "tailwind-merge"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { AiResponseStream } from \"@/components/ui/ai-response-stream\";\n\nexport function AiResponseStreamDemo() {\n  return <AiResponseStream variant=\"card\" speedMs={28} showCitations={true} />;\n}",
    "props": [
      {
        "name": "variant",
        "type": "\"card\" | \"editorial\" | \"minimal\"",
        "defaultValue": "\"card\"",
        "description": "Visual presentation style."
      },
      {
        "name": "speedMs",
        "type": "number",
        "defaultValue": "28",
        "description": "Milliseconds per streamed word token."
      },
      {
        "name": "showCitations",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Display inline citation pills and sources drawer."
      },
      {
        "name": "showMetrics",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Display live tok/s throughput readout."
      },
      {
        "name": "accentColor",
        "type": "string",
        "defaultValue": "\"#38bdf8\"",
        "description": "Accent color for caret and active citations."
      }
    ],
    "files": [
      {
        "name": "ai-response-stream.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "dashboard",
      "minimal",
      "ai",
      "feedback",
      "motion"
    ]
  },
  "asteroid-belt-planet": {
    "name": "asteroid-belt-planet",
    "category": "Heroes",
    "title": "Asteroid Belt Planet",
    "description": "Real-time three.js hero: a cratered, GPU-baked planet with orbiting companion moons ringed by thousands of tumbling Keplerian asteroids, dust and haze, printed through a dither / halftone stipple pass. Includes 6 planet presets (luna, saturn, mars, europa, obsidian, trappist), rock grabbing/throwing, and [data-shatter] text shattering.",
    "variants": [
      "luna",
      "saturn",
      "mars",
      "europa",
      "obsidian",
      "trappist"
    ],
    "dependencies": [
      "three"
    ],
    "registryDependencies": [],
    "usage": "import AsteroidBeltPlanet from \"@/components/ui/asteroid-belt-planet\";\n\nexport function AsteroidBeltPlanetDemo() {\n  return (\n    <AsteroidBeltPlanet preset=\"luna\" height=\"min(100svh, 900px)\">\n      <div className=\"pointer-events-none absolute bottom-0 left-0 p-6 sm:p-10\">\n        <p data-shatter className=\"w-fit font-mono text-[11px] uppercase tracking-[0.3em] opacity-55\">Kilo UI</p>\n        <h1 data-shatter className=\"mt-3 w-fit max-w-[15ch] font-mono text-3xl font-light leading-[1.08] tracking-tight sm:text-5xl\">\n          Interfaces with their own gravity.\n        </h1>\n      </div>\n    </AsteroidBeltPlanet>\n  );\n}",
    "props": [
      {
        "name": "preset",
        "type": "\"luna\" | \"saturn\" | \"mars\" | \"europa\" | \"obsidian\" | \"trappist\"",
        "defaultValue": "\"luna\"",
        "description": "Named planet, color palette, belt geometry, and moon configuration preset."
      },
      {
        "name": "height",
        "type": "number | string",
        "defaultValue": "\"100svh\"",
        "description": "Explicit container height for the WebGL canvas."
      },
      {
        "name": "params",
        "type": "Partial<BeltPlanetParams>",
        "defaultValue": "BELT_PLANET_DEFAULTS",
        "description": "Overrides for planet framing, craters, moons (0-3), belt density, stipple mode, and palette."
      },
      {
        "name": "interactive",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Enable pointer tilt, rock grabbing/throwing, and belt flinging."
      },
      {
        "name": "shatter",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Break [data-shatter] text into orbiting grains when struck by a thrown rock."
      }
    ],
    "files": [
      {
        "name": "asteroid-belt-planet.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "landing-page",
      "hero",
      "editorial",
      "brutalist",
      "3d",
      "threejs"
    ]
  },
  "lanyard": {
    "name": "lanyard",
    "category": "Media & Layout",
    "title": "3D KiloUI Lanyard",
    "description": "Interactive 3D hanging ID badge with portrait photo, suspended from a sub-stepped Verlet-simulated woven strap branded with the KiloUI logo. Drag to swing with fluid pendulum physics, or click to flip between the creator pass front and QR-coded back.",
    "variants": [
      "obsidian",
      "frosted",
      "emerald"
    ],
    "dependencies": [
      "three",
      "clsx",
      "tailwind-merge"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { Lanyard } from \"@/components/ui/lanyard\";\n\nexport function LanyardDemo() {\n  return <Lanyard name=\"Sourodip\" role=\"Design Engineer\" theme=\"obsidian\" height={520} />;\n}",
    "props": [
      {
        "name": "name",
        "type": "string",
        "defaultValue": "\"Sourodip\"",
        "description": "Card holder display name."
      },
      {
        "name": "role",
        "type": "string",
        "defaultValue": "\"Design Engineer\"",
        "description": "Role or title printed on the badge."
      },
      {
        "name": "handle",
        "type": "string",
        "defaultValue": "\"@kiloui\"",
        "description": "Handle printed on the badge footer."
      },
      {
        "name": "avatarUrl",
        "type": "string",
        "defaultValue": "\"https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=85\"",
        "description": "Portrait photo URL displayed on the front of the badge."
      },
      {
        "name": "theme",
        "type": "\"obsidian\" | \"frosted\" | \"emerald\"",
        "defaultValue": "\"obsidian\"",
        "description": "Card surface theme."
      },
      {
        "name": "strapColor",
        "type": "string",
        "defaultValue": "\"#111214\"",
        "description": "Base color of the woven KiloUI strap."
      },
      {
        "name": "accentColor",
        "type": "string",
        "defaultValue": "\"#22c55e\"",
        "description": "Accent color for the KiloUI slash and badge highlights."
      },
      {
        "name": "gravity",
        "type": "number",
        "defaultValue": "28",
        "description": "Gravity acceleration driving the pendulum swing."
      },
      {
        "name": "interactive",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Enable pointer drag, swing, and click-to-flip."
      }
    ],
    "files": [
      {
        "name": "lanyard.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "editorial",
      "gallery",
      "media",
      "feedback",
      "3d",
      "threejs",
      "physics",
      "interactive"
    ]
  },
  "liquid-orbit": {
    "name": "liquid-orbit",
    "category": "Media & Layout",
    "title": "Liquid Orbit",
    "description": "Three.js 3D concentric orbital photo rings with a custom WebGL edge-refraction and RGB chromatic dispersion post-processing shader that melts outer discs into liquid prismatic streaks along the viewport borders.",
    "variants": [
      "liquid",
      "prism",
      "tunnel",
      "halo",
      "vortex"
    ],
    "dependencies": [
      "three",
      "clsx",
      "tailwind-merge"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { LiquidOrbit } from \"@/components/ui/liquid-orbit\";\n\nexport function LiquidOrbitDemo() {\n  return <LiquidOrbit preset=\"liquid\" height={520} />;\n}",
    "props": [
      {
        "name": "preset",
        "type": "\"liquid\" | \"prism\" | \"tunnel\" | \"halo\" | \"vortex\"",
        "defaultValue": "\"liquid\"",
        "description": "Named visual and shader preset."
      },
      {
        "name": "circles",
        "type": "number",
        "defaultValue": "20",
        "description": "Total number of orbiting photo discs."
      },
      {
        "name": "rings",
        "type": "number",
        "defaultValue": "2",
        "description": "Number of concentric orbital rings."
      },
      {
        "name": "refraction",
        "type": "number",
        "defaultValue": "1",
        "description": "Strength of radial edge liquid stretching."
      },
      {
        "name": "edges",
        "type": "\"all\" | \"horizontal\" | \"vertical\" | \"none\"",
        "defaultValue": "\"all\"",
        "description": "Which viewport edges trigger liquid refraction."
      },
      {
        "name": "dispersion",
        "type": "number",
        "defaultValue": "0.3",
        "description": "RGB chromatic dispersion split in edge trails."
      },
      {
        "name": "blur",
        "type": "number",
        "defaultValue": "0.5",
        "description": "Directional blur along the liquid streaks."
      },
      {
        "name": "flow",
        "type": "number",
        "defaultValue": "0.8",
        "description": "Animated wave ripple speed in edge refraction."
      },
      {
        "name": "interactive",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Tilt and nudge orbit with pointer movement."
      },
      {
        "name": "wheel",
        "type": "boolean",
        "defaultValue": "false",
        "description": "Allow mouse wheel to scrub orbital rotation."
      },
      {
        "name": "focus",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Scale up hovered circle."
      },
      {
        "name": "intro",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Play entrance scale-in animation on mount."
      }
    ],
    "files": [
      {
        "name": "liquid-orbit.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "editorial",
      "gallery",
      "media",
      "3d",
      "threejs",
      "webgl",
      "shader"
    ]
  },
  "split-flap-board": {
    "name": "split-flap-board",
    "title": "Split-Flap Board",
    "category": "Data Display",
    "description": "Mechanical departure-board split-flap display with 3D folding flaps, staggered cascade transitions, and clickable preset cycling.",
    "dependencies": [],
    "variants": [
      "departure",
      "amber",
      "minimal"
    ],
    "props": [
      {
        "name": "variant",
        "type": "\"departure\" | \"amber\" | \"minimal\"",
        "defaultValue": "\"departure\"",
        "description": "Visual color theme."
      },
      {
        "name": "cols",
        "type": "number",
        "defaultValue": "17",
        "description": "Character columns per row."
      },
      {
        "name": "stepMs",
        "type": "number",
        "defaultValue": "55",
        "description": "Milliseconds per single flap step."
      },
      {
        "name": "staggerMs",
        "type": "number",
        "defaultValue": "18",
        "description": "Cascade delay between tiles in ms."
      },
      {
        "name": "showStatus",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Show pulsing status indicator."
      }
    ],
    "files": [
      {
        "name": "split-flap-board.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "dashboard",
      "minimal",
      "brutalist",
      "3d"
    ]
  },
  "caustics-pool": {
    "name": "caustics-pool",
    "title": "Caustics Pool",
    "category": "Backgrounds & Shaders",
    "description": "Real-time WebGL2 Voronoi water caustics shader with interactive pointer & click radial ripples and chromatic dispersion.",
    "dependencies": [],
    "variants": [
      "abyss",
      "emerald",
      "solar"
    ],
    "props": [
      {
        "name": "variant",
        "type": "\"abyss\" | \"emerald\" | \"solar\"",
        "defaultValue": "\"abyss\"",
        "description": "Pool color preset."
      },
      {
        "name": "speed",
        "type": "number",
        "defaultValue": "1",
        "description": "Caustic flow speed multiplier."
      },
      {
        "name": "scale",
        "type": "number",
        "defaultValue": "3.2",
        "description": "Voronoi cell scale."
      },
      {
        "name": "intensity",
        "type": "number",
        "defaultValue": "0.85",
        "description": "Refracted light web brightness."
      },
      {
        "name": "rippleStrength",
        "type": "number",
        "defaultValue": "1",
        "description": "Pointer ripple displacement strength."
      },
      {
        "name": "chromatic",
        "type": "number",
        "defaultValue": "0.7",
        "description": "RGB chromatic fringe on caustic ridges."
      }
    ],
    "files": [
      {
        "name": "caustics-pool.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "background",
      "landing-page",
      "shader",
      "webgl",
      "interactive"
    ]
  },
  "lenticular-card": {
    "name": "lenticular-card",
    "title": "Lenticular Card",
    "category": "Media & Layout",
    "description": "Ribbed optical lenticular lens card that smoothly morphs between three graphic plates with 3D tilt and specular glare.",
    "dependencies": [],
    "variants": [
      "prism",
      "mono",
      "editorial"
    ],
    "props": [
      {
        "name": "variant",
        "type": "\"prism\" | \"mono\" | \"editorial\"",
        "defaultValue": "\"prism\"",
        "description": "Surface finish preset."
      },
      {
        "name": "ribDensity",
        "type": "number",
        "defaultValue": "6",
        "description": "Vertical lenticular rib pitch in px."
      },
      {
        "name": "tiltMax",
        "type": "number",
        "defaultValue": "14",
        "description": "Maximum 3D pointer tilt in degrees."
      },
      {
        "name": "glare",
        "type": "number",
        "defaultValue": "0.55",
        "description": "Specular glare intensity."
      },
      {
        "name": "autoSweep",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Gently sweep angle when pointer is idle."
      }
    ],
    "files": [
      {
        "name": "lenticular-card.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "editorial",
      "gallery",
      "media",
      "glass",
      "3d",
      "threejs",
      "card"
    ]
  },
  "edge-blur-marquee-hero": {
    "name": "edge-blur-marquee-hero",
    "title": "Edge Blur Marquee Hero",
    "category": "Heroes",
    "description": "Full-screen WebGL hero with three draggable image rows that curve into a tunnel and melt into blurred rainbow streaks at the edges.",
    "dependencies": [],
    "variants": [
      "light",
      "dark",
      "prism"
    ],
    "props": [
      {
        "name": "rows",
        "type": "number",
        "defaultValue": "3",
        "description": "Number of marquee rows (1 to 3)."
      },
      {
        "name": "speed",
        "type": "number",
        "defaultValue": "36",
        "description": "Drift speed in px per second."
      },
      {
        "name": "sharp",
        "type": "number",
        "defaultValue": "52",
        "description": "Width of crisp center zone (%)."
      },
      {
        "name": "curve",
        "type": "number",
        "defaultValue": "90",
        "description": "Tunnel curve intensity at edges (%)."
      },
      {
        "name": "blur",
        "type": "number",
        "defaultValue": "18",
        "description": "Edge blur in px."
      },
      {
        "name": "stretch",
        "type": "number",
        "defaultValue": "140",
        "description": "Vertical edge flare (%)."
      },
      {
        "name": "smear",
        "type": "number",
        "defaultValue": "55",
        "description": "Outward liquid smear (%)."
      },
      {
        "name": "rainbow",
        "type": "number",
        "defaultValue": "75",
        "description": "Chromatic rainbow split (%)."
      },
      {
        "name": "wobble",
        "type": "number",
        "defaultValue": "20",
        "description": "Edge liquid ripple (%)."
      },
      {
        "name": "draggable",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Allow dragging and flicking rows."
      }
    ],
    "files": [
      {
        "name": "edge-blur-marquee-hero.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "landing-page",
      "hero",
      "editorial",
      "glass",
      "kinetic",
      "3d",
      "threejs",
      "webgl"
    ]
  },
  "scatter-list": {
    "name": "scatter-list",
    "title": "Scatter List",
    "category": "Data Display",
    "description": "Full-field GSAP & WebGL2 elastic scatter list that deals entries into non-overlapping cells, stretches text with motion blur and chromatic aberration on shuffle, and toggles into an ordered list.",
    "dependencies": [
      "gsap",
      "@gsap/react"
    ],
    "variants": [
      "elastic",
      "plain"
    ],
    "props": [
      {
        "name": "duration",
        "type": "number",
        "defaultValue": "1",
        "description": "Shuffle flight duration in seconds."
      },
      {
        "name": "elastic",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Enable WebGL2 elastic stretch & motion blur."
      },
      {
        "name": "stretch",
        "type": "number",
        "defaultValue": "1",
        "description": "How far gliding entries stretch (0 to 2)."
      },
      {
        "name": "blur",
        "type": "number",
        "defaultValue": "1",
        "description": "Motion blur along the stretch (0 to 2)."
      },
      {
        "name": "aberration",
        "type": "number",
        "defaultValue": "1",
        "description": "Chromatic RGB split while moving (0 to 2)."
      },
      {
        "name": "toggle",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Show Scatter / List mode switch."
      }
    ],
    "files": [
      {
        "name": "scatter-list.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "dashboard",
      "minimal",
      "glass",
      "kinetic",
      "webgl",
      "shader",
      "physics"
    ]
  },
  "3d-ai-mascot": {
    "name": "3d-ai-mascot",
    "title": "3D AI Mascot",
    "category": "Media & Layout",
    "description": "Procedural Three.js SDF 3D AI desktop assistant mascot with 4 distinct character materials (Claymorphic Kibo, Glazed Bird Pico, Anodized Bot Vex, Frosted Glass Luma), 6 animated states, pointer tracking, and a liquid-glass status pill.",
    "dependencies": [
      "three"
    ],
    "variants": [
      "kibo",
      "pico",
      "vex",
      "luma"
    ],
    "props": [
      {
        "name": "character",
        "type": "\"kibo\" | \"pico\" | \"vex\" | \"luma\"",
        "defaultValue": "\"kibo\"",
        "description": "Character SDF silhouette and procedural material preset."
      },
      {
        "name": "state",
        "type": "\"idle\" | \"thinking\" | \"working\" | \"done\" | \"error\" | \"limit\"",
        "defaultValue": "\"idle\"",
        "description": "Animated assistant state and accessory pose."
      },
      {
        "name": "size",
        "type": "number",
        "defaultValue": "240",
        "description": "Canvas width and height in pixels."
      },
      {
        "name": "name",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Optional custom display name inside the status pill."
      },
      {
        "name": "showTag",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Show the liquid-glass name & status pill below the mascot."
      },
      {
        "name": "animate",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Enable continuous 3D animation loop."
      },
      {
        "name": "followPointer",
        "type": "boolean",
        "defaultValue": "false",
        "description": "Track pointer movement with eye gaze and head tilt."
      }
    ],
    "files": [
      {
        "name": "3d-ai-mascot.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "editorial",
      "gallery",
      "media",
      "glass",
      "clay",
      "ai",
      "dashboard",
      "feedback"
    ]
  },
  "cosmic-phenomenon": {
    "name": "cosmic-phenomenon",
    "title": "Cosmic Phenomenon",
    "category": "Backgrounds & Shaders",
    "description": "Procedural Three.js 3D cosmic print studio rendering a relativistic Black Hole, filamentary Supernova remnant, and Cassini-ringed Gas Giant through an offscreen duotone dither, halftone, or smooth film-grain post-processing pass.",
    "dependencies": [
      "three"
    ],
    "variants": [
      "blackhole",
      "supernova",
      "gasgiant"
    ],
    "props": [
      {
        "name": "phenomenon",
        "type": "\"blackhole\" | \"supernova\" | \"gasgiant\"",
        "defaultValue": "\"blackhole\"",
        "description": "3D procedural cosmic phenomenon scene."
      },
      {
        "name": "stipple",
        "type": "\"dither\" | \"halftone\" | \"none\"",
        "defaultValue": "\"dither\"",
        "description": "Print post-processing shader mode."
      },
      {
        "name": "stippleSize",
        "type": "number",
        "defaultValue": "2",
        "description": "Dither cell or halftone pitch size in CSS pixels."
      },
      {
        "name": "levels",
        "type": "number",
        "defaultValue": "4",
        "description": "Quantized tone levels in dither mode."
      },
      {
        "name": "exposure",
        "type": "number",
        "defaultValue": "1.05",
        "description": "Tone-mapping exposure multiplier."
      },
      {
        "name": "speed",
        "type": "number",
        "defaultValue": "1.0",
        "description": "Simulation playback speed multiplier."
      },
      {
        "name": "ink",
        "type": "string",
        "defaultValue": "\"#f2f0ea\"",
        "description": "Foreground duotone ink hex color."
      },
      {
        "name": "background",
        "type": "string",
        "defaultValue": "\"#050506\"",
        "description": "Background deep-space hex color."
      }
    ],
    "files": [
      {
        "name": "cosmic-phenomenon.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "background",
      "landing-page",
      "shader",
      "brutalist",
      "sand",
      "monochrome",
      "3d",
      "threejs"
    ]
  },
  "liquid-ribbon": {
    "name": "liquid-ribbon",
    "title": "Liquid Ribbon",
    "category": "Media & Layout",
    "description": "Kinetic WebGL2 typography marquee with velocity-driven parabolic bending, RGB chromatic aberration, and hover track slowing.",
    "dependencies": [],
    "variants": [
      "dark",
      "light"
    ],
    "props": [
      {
        "name": "theme",
        "type": "\"dark\" | \"light\"",
        "defaultValue": "\"dark\"",
        "description": "Surface and ink theme."
      },
      {
        "name": "stretch",
        "type": "number",
        "defaultValue": "1",
        "description": "Elastic bend and wave stretch intensity."
      },
      {
        "name": "aberration",
        "type": "number",
        "defaultValue": "1",
        "description": "Velocity-driven RGB chromatic split."
      },
      {
        "name": "viscosity",
        "type": "number",
        "defaultValue": "0.65",
        "description": "Momentum damping viscosity."
      },
      {
        "name": "flowSpeed",
        "type": "number",
        "defaultValue": "0.75",
        "description": "Base marquee drift speed."
      }
    ],
    "files": [
      {
        "name": "liquid-ribbon.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "editorial",
      "gallery",
      "media",
      "kinetic",
      "webgl",
      "shader",
      "marquee",
      "interactive"
    ]
  },
  "magnetic-veil": {
    "name": "magnetic-veil",
    "title": "Magnetic Veil",
    "category": "Data Display",
    "description": "Swiss editorial index paired with a spring-chased, velocity-warped WebGL2 procedural shader preview plate.",
    "dependencies": [
      "lucide-react"
    ],
    "variants": [
      "dark",
      "light"
    ],
    "props": [
      {
        "name": "theme",
        "type": "\"dark\" | \"light\"",
        "defaultValue": "\"dark\"",
        "description": "Surface and ink theme."
      },
      {
        "name": "stretch",
        "type": "number",
        "defaultValue": "1",
        "description": "Velocity mesh warp intensity."
      },
      {
        "name": "aberration",
        "type": "number",
        "defaultValue": "1",
        "description": "RGB chromatic aberration on movement."
      },
      {
        "name": "viscosity",
        "type": "number",
        "defaultValue": "0.65",
        "description": "Spring damping viscosity."
      },
      {
        "name": "flowSpeed",
        "type": "number",
        "defaultValue": "0.75",
        "description": "Generative shader animation speed."
      }
    ],
    "files": [
      {
        "name": "magnetic-veil.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "dashboard",
      "minimal",
      "editorial",
      "tactile",
      "kinetic",
      "webgl",
      "shader"
    ]
  },
  "kinetic-deck": {
    "name": "kinetic-deck",
    "title": "Kinetic Deck",
    "category": "Media & Layout",
    "description": "Fluid 3D perspective momentum card arc with spring physics, drag/wheel/keyboard navigation, and cursor specular sheen.",
    "dependencies": [
      "lucide-react"
    ],
    "variants": [
      "dark",
      "light"
    ],
    "props": [
      {
        "name": "initialIndex",
        "type": "number",
        "defaultValue": "2",
        "description": "Initial focused card index."
      },
      {
        "name": "theme",
        "type": "\"dark\" | \"light\"",
        "defaultValue": "\"dark\"",
        "description": "Surface and card theme."
      },
      {
        "name": "stretch",
        "type": "number",
        "defaultValue": "1",
        "description": "3D perspective arc rotation factor."
      },
      {
        "name": "viscosity",
        "type": "number",
        "defaultValue": "0.65",
        "description": "Spring damping viscosity."
      }
    ],
    "files": [
      {
        "name": "kinetic-deck.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "editorial",
      "gallery",
      "media",
      "tactile",
      "glass",
      "kinetic",
      "devtools",
      "3d"
    ]
  },
  "fluid-ink": {
    "name": "fluid-ink",
    "title": "Fluid Ink",
    "category": "Media & Layout",
    "description": "Interactive WebGL2 liquid displacement headline that ripples and splits chromatically under pointer velocity.",
    "dependencies": [],
    "variants": [
      "dark",
      "light"
    ],
    "props": [
      {
        "name": "theme",
        "type": "\"dark\" | \"light\"",
        "defaultValue": "\"dark\"",
        "description": "Surface and ink theme."
      },
      {
        "name": "stretch",
        "type": "number",
        "defaultValue": "1",
        "description": "Liquid ripple displacement strength."
      },
      {
        "name": "aberration",
        "type": "number",
        "defaultValue": "1",
        "description": "Chromatic RGB split intensity."
      },
      {
        "name": "viscosity",
        "type": "number",
        "defaultValue": "0.65",
        "description": "Pointer push damping viscosity."
      },
      {
        "name": "flowSpeed",
        "type": "number",
        "defaultValue": "0.75",
        "description": "Ripple propagation speed."
      },
      {
        "name": "showPresets",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Show clickable phrase preset pills."
      }
    ],
    "files": [
      {
        "name": "fluid-ink.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "editorial",
      "gallery",
      "media",
      "kinetic",
      "monochrome",
      "physics",
      "interactive"
    ]
  },
  "dither-music-player": {
    "name": "dither-music-player",
    "title": "Dither Music Player",
    "category": "Media & Layout",
    "description": "Tactile audio player with an 8x8 Bayer WebGL ordered-dither artwork backdrop, real-time 24-band dot-matrix FFT spectrum scrubber, morphing dot-matrix play/pause controls, and Figma-style SVG squircle geometry.",
    "dependencies": [
      "motion"
    ],
    "variants": [
      "obsidian",
      "amber",
      "emerald",
      "rose"
    ],
    "props": [
      {
        "name": "tracks",
        "type": "MusicTrack[]",
        "defaultValue": "DEFAULT_MUSIC_TRACKS",
        "description": "Playlist tracks with src, title, artist, and artwork."
      },
      {
        "name": "color",
        "type": "string",
        "defaultValue": "\"#ffffff\"",
        "description": "Dot-matrix scrubber and play button accent color."
      },
      {
        "name": "grain",
        "type": "number",
        "defaultValue": "2.5",
        "description": "Ordered-dither cell size in CSS pixels."
      },
      {
        "name": "autoPlay",
        "type": "boolean",
        "defaultValue": "false",
        "description": "Attempt playback automatically on mount."
      },
      {
        "name": "defaultTrackIndex",
        "type": "number",
        "defaultValue": "0",
        "description": "Initial track index."
      },
      {
        "name": "volume",
        "type": "number",
        "defaultValue": "1",
        "description": "Audio volume from 0 to 1."
      },
      {
        "name": "muted",
        "type": "boolean",
        "defaultValue": "false",
        "description": "Mute audio output."
      }
    ],
    "files": [
      {
        "name": "dither-music-player.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "editorial",
      "gallery",
      "media",
      "tactile",
      "brutalist",
      "audio",
      "webgl",
      "shader"
    ]
  },
  "citation-stack": {
    "name": "citation-stack",
    "title": "Citation Stack",
    "category": "Data Display",
    "description": "Interactive AI citation and source provenance stack with relevance score bars, rail/compact layouts, and an expandable excerpt verification drawer.",
    "dependencies": [
      "lucide-react",
      "motion"
    ],
    "variants": [
      "stack",
      "rail",
      "compact"
    ],
    "props": [
      {
        "name": "variant",
        "type": "\"stack\" | \"rail\" | \"compact\"",
        "defaultValue": "\"stack\"",
        "description": "Layout style for citation cards."
      },
      {
        "name": "showScores",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Display relevance percentage indicators."
      }
    ],
    "files": [
      {
        "name": "citation-stack.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "dashboard",
      "minimal",
      "auth",
      "ai",
      "motion",
      "carousel",
      "interactive"
    ]
  },
  "revision-lens": {
    "name": "revision-lens",
    "title": "Revision Lens",
    "category": "Data Display",
    "description": "Word-level LCS diff viewer for AI text rewrites with inline, split, and clean preview modes, change counters, and accept/reject/copy controls.",
    "dependencies": [
      "lucide-react",
      "motion"
    ],
    "variants": [
      "inline",
      "split",
      "clean"
    ],
    "props": [
      {
        "name": "mode",
        "type": "\"inline\" | \"split\" | \"clean\"",
        "defaultValue": "\"inline\"",
        "description": "Diff presentation mode."
      },
      {
        "name": "showStats",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Show added/removed word counts."
      }
    ],
    "files": [
      {
        "name": "revision-lens.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "dashboard",
      "minimal",
      "ai",
      "agent",
      "devtools",
      "motion"
    ]
  },
  "entity-deck": {
    "name": "entity-deck",
    "title": "Entity Deck",
    "category": "Forms & Inputs",
    "description": "Keyboard-navigable @mention and context attachment deck with live search, category filtering, and token budget chips.",
    "dependencies": [
      "lucide-react",
      "motion"
    ],
    "variants": [
      "floating",
      "docked",
      "compact"
    ],
    "props": [
      {
        "name": "variant",
        "type": "\"floating\" | \"docked\" | \"compact\"",
        "defaultValue": "\"floating\"",
        "description": "Container surface style."
      },
      {
        "name": "showTokens",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Show per-entity and total token counts."
      }
    ],
    "files": [
      {
        "name": "entity-deck.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "form",
      "minimal",
      "ai",
      "devtools",
      "motion",
      "carousel",
      "input"
    ]
  },
  "phantom-input": {
    "name": "phantom-input",
    "title": "Phantom Input",
    "category": "Forms & Inputs",
    "description": "Inline ghost-text autocomplete input supporting Tab full-accept, Alt+ArrowRight word-by-word completion, and suggestion cycling.",
    "dependencies": [
      "lucide-react"
    ],
    "variants": [
      "editor",
      "minimal",
      "terminal"
    ],
    "props": [
      {
        "name": "variant",
        "type": "\"editor\" | \"minimal\" | \"terminal\"",
        "defaultValue": "\"editor\"",
        "description": "Visual surface style."
      },
      {
        "name": "showHints",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Show keyboard shortcut hints and quick-complete buttons."
      }
    ],
    "files": [
      {
        "name": "phantom-input.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "form",
      "minimal",
      "ai",
      "tabs",
      "input"
    ]
  },
  "token-gauge": {
    "name": "token-gauge",
    "title": "Token Gauge",
    "category": "Data Display",
    "description": "Context-window telemetry meter with segmented bar, radial arc, and compact views plus interactive segment inspection.",
    "dependencies": [
      "lucide-react",
      "motion"
    ],
    "variants": [
      "bar",
      "arc",
      "compact"
    ],
    "props": [
      {
        "name": "variant",
        "type": "\"bar\" | \"arc\" | \"compact\"",
        "defaultValue": "\"bar\"",
        "description": "Gauge visualization mode."
      },
      {
        "name": "maxTokens",
        "type": "number",
        "defaultValue": "128000",
        "description": "Maximum context window capacity."
      }
    ],
    "files": [
      {
        "name": "token-gauge.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "dashboard",
      "minimal",
      "ai",
      "motion",
      "carousel",
      "tabs",
      "interactive"
    ]
  },
  "approval-gate": {
    "name": "approval-gate",
    "title": "Approval Gate",
    "category": "Overlays",
    "description": "Human-in-the-loop AI tool execution gate with risk classification badges, collapsible JSON argument inspection, and strict verification mode.",
    "dependencies": [
      "lucide-react",
      "motion"
    ],
    "variants": [
      "card",
      "compact",
      "strict"
    ],
    "props": [
      {
        "name": "variant",
        "type": "\"card\" | \"compact\" | \"strict\"",
        "defaultValue": "\"card\"",
        "description": "Gate layout and confirmation strictness."
      },
      {
        "name": "risk",
        "type": "\"low\" | \"elevated\" | \"critical\"",
        "defaultValue": "\"elevated\"",
        "description": "Risk level badge styling."
      }
    ],
    "files": [
      {
        "name": "approval-gate.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "dashboard",
      "modal",
      "auth",
      "ai",
      "agent",
      "devtools",
      "motion"
    ]
  },
  "section-rail": {
    "name": "section-rail",
    "title": "Section Rail",
    "category": "Navigation",
    "description": "Editorial chapter and reading-progress rail with spring-animated active indicator, section summaries, and remaining read-time readout.",
    "dependencies": [
      "lucide-react",
      "motion"
    ],
    "variants": [
      "vertical",
      "floating",
      "minimal"
    ],
    "props": [
      {
        "name": "variant",
        "type": "\"vertical\" | \"floating\" | \"minimal\"",
        "defaultValue": "\"vertical\"",
        "description": "Rail layout style."
      },
      {
        "name": "showReadTime",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Display remaining read-time estimates."
      }
    ],
    "files": [
      {
        "name": "section-rail.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "navigation",
      "minimal",
      "editorial",
      "tactile",
      "loader",
      "physics",
      "motion"
    ]
  },
  "agentic-swarm": {
    "name": "agentic-swarm",
    "title": "Agentic Swarm",
    "category": "Media & Layout",
    "description": "Editorial DOM-measured multi-cursor swarm engine where five specialized AI agent cursors draft, wire, typeset, style, and verify live UI layouts pixel-for-pixel.",
    "dependencies": [
      "lucide-react"
    ],
    "props": [
      {
        "name": "preset",
        "type": "\"hero\" | \"pricing\" | \"analytics\"",
        "defaultValue": "\"hero\"",
        "description": "Built-in layout preset to construct with the cursor swarm."
      },
      {
        "name": "speed",
        "type": "number",
        "defaultValue": "1",
        "description": "Playback speed multiplier for the swarm choreography."
      },
      {
        "name": "guides",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Show architectural slot guide overlays."
      },
      {
        "name": "dark",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Render the studio stage in dark mode."
      },
      {
        "name": "showToolbar",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Display the preset, replay, speed, and theme toolbar."
      }
    ],
    "files": [
      {
        "name": "agentic-swarm.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "editorial",
      "gallery",
      "media",
      "ai",
      "agent"
    ]
  },
  "conveyor-marquee": {
    "name": "conveyor-marquee",
    "title": "Physics Conveyor Marquee",
    "category": "Media & Layout",
    "description": "Interactive 3D WebGL & cannon-es physics conveyor belt marquee with blinking mascot crates, swipe-to-knock rigid-body dynamics, and four material themes.",
    "dependencies": [
      "three",
      "cannon-es"
    ],
    "props": [
      {
        "name": "theme",
        "type": "\"kilo\" | \"obsidian\" | \"archival\" | \"neon\"",
        "defaultValue": "\"kilo\"",
        "description": "Visual material, lighting, and crate artwork theme."
      },
      {
        "name": "speed",
        "type": "number",
        "defaultValue": "2",
        "description": "Conveyor belt speed and direction (-5 to 5)."
      },
      {
        "name": "strikeForce",
        "type": "number",
        "defaultValue": "1.2",
        "description": "Impulse multiplier when sweeping or clicking crates."
      },
      {
        "name": "showControls",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Show the floating glassmorphic theme, speed, and reset dock."
      },
      {
        "name": "showHeader",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Show the centered top eyebrow, headline, and hint."
      },
      {
        "name": "height",
        "type": "number | string",
        "defaultValue": "560",
        "description": "Explicit height of the 3D conveyor stage."
      }
    ],
    "files": [
      {
        "name": "conveyor-marquee.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "editorial",
      "gallery",
      "media",
      "kinetic",
      "ai",
      "m3",
      "3d",
      "threejs"
    ]
  },
  "tactile-spec-rail": {
    "name": "tactile-spec-rail",
    "title": "Tactile Spec Rail",
    "category": "Media & Layout",
    "description": "Interactive 3D WebGL & cannon-es hanging architectural spec-tag rail with pendulum physics, domino impulse waves, click-to-flip technical spec sheets, and four PBR material themes.",
    "dependencies": [
      "three",
      "cannon-es"
    ],
    "props": [
      {
        "name": "theme",
        "type": "\"obsidian\" | \"archival\" | \"kraft\" | \"blueprint\"",
        "defaultValue": "\"obsidian\"",
        "description": "Surface material, lighting, and rail finish theme."
      },
      {
        "name": "strikeForce",
        "type": "number",
        "defaultValue": "1.2",
        "description": "Impulse multiplier for pointer sweeps, clicks, and domino waves."
      },
      {
        "name": "showControls",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Display the floating theme, impulse, flip-all, and force dock."
      },
      {
        "name": "showHeader",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Display the top-center architectural eyebrow and title."
      },
      {
        "name": "height",
        "type": "number | string",
        "defaultValue": "560",
        "description": "Explicit height of the 3D spec rail stage."
      }
    ],
    "files": [
      {
        "name": "tactile-spec-rail.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "editorial",
      "gallery",
      "media",
      "tactile",
      "dashboard",
      "m3",
      "3d",
      "threejs"
    ]
  },
  "tactile-command-deck": {
    "name": "tactile-command-deck",
    "title": "Tactile Command Deck",
    "category": "Media & Layout",
    "description": "Interactive 3D mechanical macropad with sculpted DSA keycaps, cross-stem switches, cannon-es rigid-body pop & homing physics, keyboard Q-C triggers, and four material themes.",
    "dependencies": [
      "three",
      "cannon-es"
    ],
    "props": [
      {
        "name": "theme",
        "type": "\"obsidian\" | \"archival\" | \"kraft\" | \"blueprint\"",
        "defaultValue": "\"obsidian\"",
        "description": "Chassis, keycap, LED, and lighting theme."
      },
      {
        "name": "showControls",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Show the floating theme, ripple, and pop-caps dock."
      },
      {
        "name": "showHeader",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Show the top-center architectural eyebrow and title."
      },
      {
        "name": "height",
        "type": "number | string",
        "defaultValue": "580",
        "description": "Explicit height of the 3D command deck stage."
      }
    ],
    "files": [
      {
        "name": "tactile-command-deck.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "editorial",
      "gallery",
      "media",
      "tactile",
      "devtools",
      "m3",
      "3d",
      "threejs"
    ]
  },
  "vernier-dial": {
    "name": "vernier-dial",
    "category": "Forms & Inputs",
    "title": "Vernier Dial",
    "description": "Precision inertial ruler scrubber with HiDPI ticks, spring tick-snapping, and calibrated preset stops.",
    "variants": [
      "nocturne",
      "alabaster",
      "mist",
      "parchment"
    ],
    "dependencies": [],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { VernierDial } from \"@/components/ui/vernier-dial\";\n\nexport function VernierDialDemo() {\n  return <VernierDial theme=\"nocturne\" defaultValue={60} unit=\"HZ\" />;\n}",
    "props": [
      {
        "name": "theme",
        "type": "\"nocturne\" | \"alabaster\" | \"mist\" | \"parchment\"",
        "defaultValue": "\"nocturne\"",
        "description": "Airy minimal color palette."
      },
      {
        "name": "min",
        "type": "number",
        "defaultValue": "0",
        "description": "Minimum ruler value."
      },
      {
        "name": "max",
        "type": "number",
        "defaultValue": "120",
        "description": "Maximum ruler value."
      },
      {
        "name": "defaultValue",
        "type": "number",
        "defaultValue": "60",
        "description": "Initial dial value."
      },
      {
        "name": "unit",
        "type": "string",
        "defaultValue": "\"HZ\"",
        "description": "Unit label beside the readout."
      },
      {
        "name": "presets",
        "type": "number[]",
        "defaultValue": "[12, 24, 60, 120]",
        "description": "Quick spring-snap preset stops."
      }
    ],
    "files": [
      {
        "name": "vernier-dial.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "form",
      "minimal",
      "tactile",
      "physics",
      "button"
    ]
  },
  "elastic-thread-tabs": {
    "name": "elastic-thread-tabs",
    "category": "Navigation",
    "title": "Elastic Thread Tabs",
    "description": "Pluckable catenary hairline tab navigation driven by a damped harmonic oscillator.",
    "variants": [
      "nocturne",
      "alabaster",
      "mist",
      "parchment"
    ],
    "dependencies": [],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { ElasticThreadTabs } from \"@/components/ui/elastic-thread-tabs\";\n\nexport function ElasticThreadTabsDemo() {\n  return <ElasticThreadTabs theme=\"nocturne\" />;\n}",
    "props": [
      {
        "name": "theme",
        "type": "\"nocturne\" | \"alabaster\" | \"mist\" | \"parchment\"",
        "defaultValue": "\"nocturne\"",
        "description": "Airy minimal color palette."
      },
      {
        "name": "tabs",
        "type": "ElasticThreadTabItem[]",
        "defaultValue": "5 default tabs",
        "description": "Tab labels and descriptions."
      },
      {
        "name": "defaultIndex",
        "type": "number",
        "defaultValue": "0",
        "description": "Initially selected tab index."
      }
    ],
    "files": [
      {
        "name": "elastic-thread-tabs.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "navigation",
      "minimal",
      "physics",
      "tabs"
    ]
  },
  "ink-curtain-index": {
    "name": "ink-curtain-index",
    "category": "Data Display",
    "title": "Ink Curtain Index",
    "description": "Editorial parting list with a gliding ink-curtain band, inline geometric emblems, and click-to-pin focus.",
    "variants": [
      "nocturne",
      "alabaster",
      "mist",
      "parchment"
    ],
    "dependencies": [],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { InkCurtainIndex } from \"@/components/ui/ink-curtain-index\";\n\nexport function InkCurtainIndexDemo() {\n  return <InkCurtainIndex theme=\"nocturne\" />;\n}",
    "props": [
      {
        "name": "theme",
        "type": "\"nocturne\" | \"alabaster\" | \"mist\" | \"parchment\"",
        "defaultValue": "\"nocturne\"",
        "description": "Airy minimal color palette."
      },
      {
        "name": "items",
        "type": "InkCurtainItem[]",
        "defaultValue": "5 primitives",
        "description": "Rows with split serif words, emblems, notes, and tokens."
      }
    ],
    "files": [
      {
        "name": "ink-curtain-index.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "dashboard",
      "minimal",
      "editorial",
      "monochrome",
      "motion",
      "interactive"
    ]
  },
  "paper-stack-deck": {
    "name": "paper-stack-deck",
    "category": "Media & Layout",
    "title": "Paper Stack Deck",
    "description": "Draggable archival index cards with cursor-pivot rotation and spring cycling.",
    "variants": [
      "nocturne",
      "alabaster",
      "mist",
      "parchment"
    ],
    "dependencies": [],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { PaperStackDeck } from \"@/components/ui/paper-stack-deck\";\n\nexport function PaperStackDeckDemo() {\n  return <PaperStackDeck theme=\"nocturne\" />;\n}",
    "props": [
      {
        "name": "theme",
        "type": "\"nocturne\" | \"alabaster\" | \"mist\" | \"parchment\"",
        "defaultValue": "\"nocturne\"",
        "description": "Airy minimal color palette."
      },
      {
        "name": "cards",
        "type": "PaperStackCard[]",
        "defaultValue": "4 archival cards",
        "description": "Stacked archival card entries."
      }
    ],
    "files": [
      {
        "name": "paper-stack-deck.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "editorial",
      "gallery",
      "media",
      "tactile",
      "physics",
      "carousel"
    ]
  },
  "horizon-split-scrub": {
    "name": "horizon-split-scrub",
    "category": "Media & Layout",
    "title": "Horizon Split Scrub",
    "description": "Spring-eased architectural wireframe-to-surface comparison divider.",
    "variants": [
      "nocturne",
      "alabaster",
      "mist",
      "parchment"
    ],
    "dependencies": [],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { HorizonSplitScrub } from \"@/components/ui/horizon-split-scrub\";\n\nexport function HorizonSplitScrubDemo() {\n  return <HorizonSplitScrub theme=\"nocturne\" defaultPosition={50} />;\n}",
    "props": [
      {
        "name": "theme",
        "type": "\"nocturne\" | \"alabaster\" | \"mist\" | \"parchment\"",
        "defaultValue": "\"nocturne\"",
        "description": "Airy minimal color palette."
      },
      {
        "name": "defaultPosition",
        "type": "number",
        "defaultValue": "50",
        "description": "Initial split percentage (0-100)."
      },
      {
        "name": "title",
        "type": "string",
        "defaultValue": "\"Archival Card\"",
        "description": "Rendered card heading."
      }
    ],
    "files": [
      {
        "name": "horizon-split-scrub.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "editorial",
      "gallery",
      "media",
      "tactile",
      "webgl",
      "shader",
      "physics",
      "interactive"
    ]
  },
  "magnetic-glyph-field": {
    "name": "magnetic-glyph-field",
    "category": "Backgrounds & Shaders",
    "title": "Magnetic Glyph Field",
    "description": "High-DPI hairline vector matrix with spring angular inertia, mode switching, and radial click ripples.",
    "variants": [
      "nocturne",
      "alabaster",
      "mist",
      "parchment"
    ],
    "dependencies": [],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { MagneticGlyphField } from \"@/components/ui/magnetic-glyph-field\";\n\nexport function MagneticGlyphFieldDemo() {\n  return <MagneticGlyphField theme=\"nocturne\" defaultMode=\"compass\" />;\n}",
    "props": [
      {
        "name": "theme",
        "type": "\"nocturne\" | \"alabaster\" | \"mist\" | \"parchment\"",
        "defaultValue": "\"nocturne\"",
        "description": "Airy minimal color palette."
      },
      {
        "name": "defaultMode",
        "type": "\"compass\" | \"tangent\" | \"wave\"",
        "defaultValue": "\"compass\"",
        "description": "Initial vector alignment mode."
      },
      {
        "name": "cols",
        "type": "number",
        "defaultValue": "12",
        "description": "Number of glyph columns."
      },
      {
        "name": "rows",
        "type": "number",
        "defaultValue": "6",
        "description": "Number of glyph rows."
      },
      {
        "name": "height",
        "type": "number",
        "defaultValue": "300",
        "description": "Stage height in pixels."
      }
    ],
    "files": [
      {
        "name": "magnetic-glyph-field.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "background",
      "landing-page",
      "shader",
      "minimal",
      "tactile",
      "brutalist",
      "physics",
      "input"
    ]
  },
  "origami-fold-note": {
    "name": "origami-fold-note",
    "category": "Data Display",
    "title": "Origami Fold Note",
    "description": "Three-panel creased paper disclosure using pure CSS 3D transforms and directional crease shading.",
    "variants": [
      "nocturne",
      "alabaster",
      "mist",
      "parchment"
    ],
    "dependencies": [],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { OrigamiFoldNote } from \"@/components/ui/origami-fold-note\";\n\nexport function OrigamiFoldNoteDemo() {\n  return <OrigamiFoldNote theme=\"nocturne\" />;\n}",
    "props": [
      {
        "name": "theme",
        "type": "\"nocturne\" | \"alabaster\" | \"mist\" | \"parchment\"",
        "defaultValue": "\"nocturne\"",
        "description": "Airy minimal color palette."
      },
      {
        "name": "title",
        "type": "string",
        "defaultValue": "\"Release Notes — v2.4 Airy Primitive\"",
        "description": "Disclosure header title."
      },
      {
        "name": "defaultOpen",
        "type": "boolean",
        "defaultValue": "false",
        "description": "Whether panels start unfolded."
      }
    ],
    "files": [
      {
        "name": "origami-fold-note.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "dashboard",
      "minimal",
      "editorial",
      "tactile",
      "3d",
      "threejs"
    ]
  },
  "edge-matrix": {
    "name": "edge-matrix",
    "category": "Data Display",
    "title": "Edge Routing Matrix",
    "description": "Orthogonal Manhattan trace calculator across global edge PoPs with Anycast, Regional, and Failover modes.",
    "variants": [
      "dark",
      "light"
    ],
    "dependencies": [],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { EdgeRoutingMatrix } from \"@/components/ui/edge-matrix\";\n\nexport function EdgeMatrixDemo() {\n  return <EdgeRoutingMatrix theme=\"dark\" defaultMode=\"Anycast\" />;\n}",
    "props": [
      {
        "name": "theme",
        "type": "\"dark\" | \"light\"",
        "defaultValue": "\"dark\"",
        "description": "Pure monochrome light or dark palette."
      },
      {
        "name": "defaultOrigin",
        "type": "string",
        "defaultValue": "\"iad1\"",
        "description": "Initial origin edge node ID."
      },
      {
        "name": "defaultTarget",
        "type": "string",
        "defaultValue": "\"fra1\"",
        "description": "Initial target edge node ID."
      },
      {
        "name": "defaultMode",
        "type": "\"Anycast\" | \"Regional\" | \"Failover\"",
        "defaultValue": "\"Anycast\"",
        "description": "Initial routing topology mode."
      }
    ],
    "files": [
      {
        "name": "edge-matrix.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "dashboard",
      "minimal",
      "brutalist",
      "agent"
    ]
  },
  "build-waterfall": {
    "name": "build-waterfall",
    "category": "Data Display",
    "title": "Build Waterfall Scrubber",
    "description": "Precision timeline inspector with live cache HIT / MISS recalculation and pointer scrub hairline.",
    "variants": [
      "dark",
      "light"
    ],
    "dependencies": [],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { BuildWaterfallScrubber } from \"@/components/ui/build-waterfall\";\n\nexport function BuildWaterfallDemo() {\n  return <BuildWaterfallScrubber theme=\"dark\" />;\n}",
    "props": [
      {
        "name": "theme",
        "type": "\"dark\" | \"light\"",
        "defaultValue": "\"dark\"",
        "description": "Pure monochrome light or dark palette."
      },
      {
        "name": "initialStages",
        "type": "BuildStage[]",
        "defaultValue": "5 stages",
        "description": "Build stages with cached and uncached durations."
      }
    ],
    "files": [
      {
        "name": "build-waterfall.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "dashboard",
      "minimal",
      "agent",
      "interactive"
    ]
  },
  "structural-diff": {
    "name": "structural-diff",
    "category": "Data Display",
    "title": "Structural Diff Inspector",
    "description": "Unified code hunk viewer synchronized to a live architectural DOM blueprint.",
    "variants": [
      "dark",
      "light"
    ],
    "dependencies": [],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { StructuralDiffInspector } from \"@/components/ui/structural-diff\";\n\nexport function StructuralDiffDemo() {\n  return <StructuralDiffInspector theme=\"dark\" />;\n}",
    "props": [
      {
        "name": "theme",
        "type": "\"dark\" | \"light\"",
        "defaultValue": "\"dark\"",
        "description": "Pure monochrome light or dark palette."
      },
      {
        "name": "fileName",
        "type": "string",
        "defaultValue": "\"app/shell.tsx\"",
        "description": "Displayed file path header."
      },
      {
        "name": "lines",
        "type": "DiffLine[]",
        "defaultValue": "8 lines",
        "description": "Diff lines mapped to layout regions."
      }
    ],
    "files": [
      {
        "name": "structural-diff.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "dashboard",
      "minimal",
      "brutalist",
      "agent",
      "devtools"
    ]
  },
  "kinetic-keycaps": {
    "name": "kinetic-keycaps",
    "category": "Actions",
    "title": "Kinetic Keycap Matrix",
    "description": "Flat mechanical command surface responding to pointer presses and focused keyboard shortcuts.",
    "variants": [
      "dark",
      "light"
    ],
    "dependencies": [],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { KineticKeycapSurface } from \"@/components/ui/kinetic-keycaps\";\n\nexport function KineticKeycapsDemo() {\n  return <KineticKeycapSurface theme=\"dark\" />;\n}",
    "props": [
      {
        "name": "theme",
        "type": "\"dark\" | \"light\"",
        "defaultValue": "\"dark\"",
        "description": "Pure monochrome light or dark palette."
      },
      {
        "name": "keys",
        "type": "KeyDef[]",
        "defaultValue": "6 keys",
        "description": "Key definitions with code, label, and action."
      },
      {
        "name": "onKeyTrigger",
        "type": "(key: KeyDef) => void",
        "defaultValue": "undefined",
        "description": "Callback fired when a keycap is pressed."
      }
    ],
    "files": [
      {
        "name": "kinetic-keycaps.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "interactive",
      "minimal",
      "tactile",
      "brutalist",
      "kinetic",
      "devtools"
    ]
  },
  "telemetry-brush": {
    "name": "telemetry-brush",
    "category": "Data Display",
    "title": "Stepped Telemetry Brush",
    "description": "Rectilinear latency histogram with pointer drag range-selection and live AVG/P99 telemetry.",
    "variants": [
      "dark",
      "light"
    ],
    "dependencies": [
      "lucide-react"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { SteppedTelemetryBrush } from \"@/components/ui/telemetry-brush\";\n\nexport function TelemetryBrushDemo() {\n  return <SteppedTelemetryBrush theme=\"dark\" />;\n}",
    "props": [
      {
        "name": "theme",
        "type": "\"dark\" | \"light\"",
        "defaultValue": "\"dark\"",
        "description": "Pure monochrome light or dark palette."
      },
      {
        "name": "data",
        "type": "number[]",
        "defaultValue": "32 buckets",
        "description": "Latency bucket values in milliseconds."
      }
    ],
    "files": [
      {
        "name": "telemetry-brush.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "dashboard",
      "minimal",
      "physics",
      "interactive"
    ]
  },
  "command-tree": {
    "name": "command-tree",
    "category": "Navigation",
    "title": "Inline Command Tree",
    "description": "Zero-modal keyboard-first command palette with nested drill-down views and execution output.",
    "variants": [
      "dark",
      "light"
    ],
    "dependencies": [
      "lucide-react"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { InlineCommandTree } from \"@/components/ui/command-tree\";\n\nexport function CommandTreeDemo() {\n  return <InlineCommandTree theme=\"dark\" />;\n}",
    "props": [
      {
        "name": "theme",
        "type": "\"dark\" | \"light\"",
        "defaultValue": "\"dark\"",
        "description": "Pure monochrome light or dark palette."
      },
      {
        "name": "commands",
        "type": "CommandItem[]",
        "defaultValue": "4 root items",
        "description": "Nested command tree items."
      }
    ],
    "files": [
      {
        "name": "command-tree.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "navigation",
      "minimal",
      "agent",
      "devtools"
    ]
  },
  "string-field": {
    "name": "string-field",
    "category": "Backgrounds & Shaders",
    "title": "String Field",
    "description": "Interactive field of vertical spring-physics strings that part around the pointer, glow with dashed light, and emit drifting particles.",
    "variants": [
      "lime",
      "cyan",
      "amber",
      "rose"
    ],
    "dependencies": [],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { StringField } from \"@/components/ui/string-field\";\n\nexport function StringFieldDemo() {\n  return (\n    <StringField color=\"#a3e635\" className=\"min-h-[420px] flex items-center justify-center bg-[#09090b] text-white\">\n      <div className=\"text-center\">\n        <h2 className=\"text-4xl font-medium tracking-tight\">Pull a string.</h2>\n      </div>\n    </StringField>\n  );\n}",
    "props": [
      {
        "name": "color",
        "type": "string",
        "defaultValue": "\"#a3e635\"",
        "description": "Glow colour of strings near the pointer."
      },
      {
        "name": "lineColor",
        "type": "string",
        "defaultValue": "\"#ffffff\"",
        "description": "Colour of the strings at rest."
      },
      {
        "name": "lineOpacity",
        "type": "number",
        "defaultValue": "0.1",
        "description": "Opacity of the strings at rest (0-1)."
      },
      {
        "name": "sparkColor",
        "type": "string",
        "defaultValue": "\"#fb7185\"",
        "description": "Colour of occasional spark particles."
      },
      {
        "name": "gap",
        "type": "number",
        "defaultValue": "22",
        "description": "Distance between strings in px."
      },
      {
        "name": "reach",
        "type": "number",
        "defaultValue": "70",
        "description": "Pointer influence radius in px."
      },
      {
        "name": "push",
        "type": "number",
        "defaultValue": "12",
        "description": "How far neighbouring strings are pushed aside in px."
      },
      {
        "name": "glow",
        "type": "number",
        "defaultValue": "1",
        "description": "Glow strength (0-2)."
      },
      {
        "name": "particles",
        "type": "number",
        "defaultValue": "10",
        "description": "Particles travelling along the plucked string."
      },
      {
        "name": "speed",
        "type": "number",
        "defaultValue": "1",
        "description": "Speed multiplier for particles and dashes."
      },
      {
        "name": "ambient",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Randomly light up idle strings when not hovering."
      }
    ],
    "files": [
      {
        "name": "string-field.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "background",
      "landing-page",
      "shader",
      "tactile",
      "physics",
      "input",
      "interactive"
    ]
  },
  "polaroid-arc": {
    "name": "polaroid-arc",
    "category": "Media & Layout",
    "title": "Polaroid Arc",
    "description": "Instant photos fanned along a large arc wheel with curved SVG titles, Oklab background tone easing, drag-throw physics, and keyboard navigation.",
    "variants": [
      "editorial",
      "motion"
    ],
    "dependencies": [],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { PolaroidArc, DEFAULT_POLAROID_SLIDES } from \"@/components/ui/polaroid-arc\";\n\nexport function PolaroidArcDemo() {\n  return <PolaroidArc slides={DEFAULT_POLAROID_SLIDES} duration={1.1} />;\n}",
    "props": [
      {
        "name": "slides",
        "type": "ArcSlide[]",
        "defaultValue": "DEFAULT_POLAROID_SLIDES",
        "description": "Slide items with src, alt, title, caption, and tone hex color."
      },
      {
        "name": "duration",
        "type": "number",
        "defaultValue": "1.1",
        "description": "Turn transition duration in seconds."
      },
      {
        "name": "height",
        "type": "number | string",
        "defaultValue": "\"620px\"",
        "description": "Explicit height for the carousel container."
      }
    ],
    "files": [
      {
        "name": "polaroid-arc.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "editorial",
      "gallery",
      "media",
      "devtools",
      "physics",
      "carousel",
      "interactive"
    ]
  },
  "folio-spread": {
    "name": "folio-spread",
    "category": "Media & Layout",
    "title": "Folio Spread",
    "description": "Open physical 3D art-book spread with direct pointer drag-to-peel page turns, live spine crease shading, and Oklab studio tone transitions.",
    "variants": [
      "editorial",
      "motion"
    ],
    "dependencies": [],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { FolioSpread, DEFAULT_FOLIO_PLATES } from \"@/components/ui/folio-spread\";\n\nexport function FolioSpreadDemo() {\n  return <FolioSpread plates={DEFAULT_FOLIO_PLATES} duration={0.95} />;\n}",
    "props": [
      {
        "name": "plates",
        "type": "EditorialPlate[]",
        "defaultValue": "DEFAULT_FOLIO_PLATES",
        "description": "Editorial plates with title, caption, issue, src, alt, and studio tone."
      },
      {
        "name": "duration",
        "type": "number",
        "defaultValue": "0.95",
        "description": "Page turn animation duration in seconds."
      }
    ],
    "files": [
      {
        "name": "folio-spread.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "editorial",
      "gallery",
      "media",
      "tactile",
      "3d",
      "physics",
      "card",
      "interactive"
    ]
  },
  "shutter-blinds": {
    "name": "shutter-blinds",
    "category": "Media & Layout",
    "title": "Shutter Blinds",
    "description": "Full-bleed exhibition wall sliced into vertical 3D architectural louvres that tilt on pointer sweep and flip 180° in a staggered wave.",
    "variants": [
      "editorial",
      "motion"
    ],
    "dependencies": [],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { ShutterBlinds, DEFAULT_SHUTTER_PLATES } from \"@/components/ui/shutter-blinds\";\n\nexport function ShutterBlindsDemo() {\n  return <ShutterBlinds plates={DEFAULT_SHUTTER_PLATES} slats={7} duration={0.95} />;\n}",
    "props": [
      {
        "name": "plates",
        "type": "EditorialPlate[]",
        "defaultValue": "DEFAULT_SHUTTER_PLATES",
        "description": "Editorial plates displayed across the louvre slats."
      },
      {
        "name": "slats",
        "type": "number",
        "defaultValue": "7",
        "description": "Number of vertical architectural louvre slats."
      },
      {
        "name": "duration",
        "type": "number",
        "defaultValue": "0.95",
        "description": "Flip wave duration in seconds."
      }
    ],
    "files": [
      {
        "name": "shutter-blinds.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "editorial",
      "gallery",
      "media",
      "3d",
      "interactive"
    ]
  },
  "contact-sheet-loupe": {
    "name": "contact-sheet-loupe",
    "category": "Media & Layout",
    "title": "Contact Sheet Loupe",
    "description": "35mm darkroom proof sheet on a warm light table with grease-pencil hover framing, shutter curtain reveal, and filmstrip navigation.",
    "variants": [
      "editorial",
      "motion"
    ],
    "dependencies": [],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { ContactSheetLoupe, DEFAULT_CONTACT_PLATES } from \"@/components/ui/contact-sheet-loupe\";\n\nexport function ContactSheetLoupeDemo() {\n  return <ContactSheetLoupe plates={DEFAULT_CONTACT_PLATES} duration={0.85} />;\n}",
    "props": [
      {
        "name": "plates",
        "type": "EditorialPlate[]",
        "defaultValue": "DEFAULT_CONTACT_PLATES",
        "description": "Archival plates rendered on the 35mm contact sheet."
      },
      {
        "name": "duration",
        "type": "number",
        "defaultValue": "0.85",
        "description": "Backdrop tone transition duration in seconds."
      }
    ],
    "files": [
      {
        "name": "contact-sheet-loupe.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "editorial",
      "gallery",
      "media",
      "dashboard",
      "motion",
      "interactive"
    ]
  },
  "tear-ticket": {
    "name": "tear-ticket",
    "category": "Media & Layout",
    "title": "Paper Tear Ticket",
    "description": "Tactile archival paper ticket with progressive fibrous perforation unzip, 3D paper curl physics, tearing fiber flecks, and spring snap-back.",
    "variants": [
      "archival",
      "kraft",
      "vellum",
      "obsidian"
    ],
    "dependencies": [],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { TearTicket } from \"@/components/ui/tear-ticket\";\n\nexport function TearTicketDemo() {\n  return <TearTicket theme=\"archival\" title=\"Tactile Systems 04\" seat=\"04 / 12A\" />;\n}",
    "props": [
      {
        "name": "theme",
        "type": "\"archival\" | \"kraft\" | \"vellum\" | \"obsidian\"",
        "defaultValue": "\"archival\"",
        "description": "Cotton paper stock palette."
      },
      {
        "name": "eyebrow",
        "type": "string",
        "defaultValue": "\"KILO/UI · STUDIO PASS\"",
        "description": "Top eyebrow label."
      },
      {
        "name": "title",
        "type": "string",
        "defaultValue": "\"Tactile Systems 04\"",
        "description": "Main pass title."
      },
      {
        "name": "subtitle",
        "type": "string",
        "defaultValue": "\"Archival Paper & Motion Exhibition\"",
        "description": "Supporting subtitle."
      },
      {
        "name": "date",
        "type": "string",
        "defaultValue": "\"OCT 24 · 19:30\"",
        "description": "Event date/time string."
      },
      {
        "name": "venue",
        "type": "string",
        "defaultValue": "\"GALLERY HALL B\"",
        "description": "Event venue label."
      },
      {
        "name": "seat",
        "type": "string",
        "defaultValue": "\"04 / 12A\"",
        "description": "Stub seat number."
      },
      {
        "name": "serial",
        "type": "string",
        "defaultValue": "\"KLO-0482\"",
        "description": "Ticket serial identifier."
      }
    ],
    "files": [
      {
        "name": "tear-ticket.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "editorial",
      "gallery",
      "media",
      "tactile",
      "3d",
      "physics"
    ]
  },
  "morphing-dock": {
    "name": "morphing-dock",
    "category": "Navigation",
    "title": "Morphing Dock",
    "description": "An icon dock that springs open into interactive panels and resizes smoothly as you switch between them.",
    "variants": [
      "dark",
      "light"
    ],
    "dependencies": [
      "motion",
      "lucide-react"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { MorphingDock } from \"@/components/ui/morphing-dock\";\n\nexport function MorphingDockDemo() {\n  return <MorphingDock theme=\"dark\" defaultOpenId=\"music\" />;\n}",
    "props": [
      {
        "name": "theme",
        "type": "\"dark\" | \"light\"",
        "defaultValue": "\"dark\"",
        "description": "Surface theme for the dock shell and panels."
      },
      {
        "name": "accent",
        "type": "string",
        "defaultValue": "\"#3478F6\"",
        "description": "Accent color for active badges and toggles."
      },
      {
        "name": "panelWidth",
        "type": "number",
        "defaultValue": "370",
        "description": "Expanded panel width in px."
      },
      {
        "name": "radius",
        "type": "number",
        "defaultValue": "30",
        "description": "Expanded dock corner radius in px."
      },
      {
        "name": "stiffness",
        "type": "number",
        "defaultValue": "380",
        "description": "Spring stiffness for layout morphing."
      },
      {
        "name": "damping",
        "type": "number",
        "defaultValue": "34",
        "description": "Spring damping for layout morphing."
      },
      {
        "name": "blur",
        "type": "number",
        "defaultValue": "7",
        "description": "Cross-fade blur amount in px."
      },
      {
        "name": "defaultOpenId",
        "type": "\"music\" | \"calendar\" | \"notifications\" | \"profile\" | \"settings\" | null",
        "defaultValue": "\"music\"",
        "description": "Initially open dock panel."
      }
    ],
    "files": [
      {
        "name": "morphing-dock.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "navigation",
      "minimal",
      "motion",
      "dock",
      "button",
      "interactive"
    ]
  },
  "fan-hover": {
    "name": "fan-hover",
    "category": "Media & Layout",
    "title": "Fan Hover",
    "description": "Stacks of cards fan open in a staggered arc on hover while neighbouring stacks fade and soften into the background.",
    "variants": [
      "library",
      "gallery"
    ],
    "dependencies": [],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { FanHover } from \"@/components/ui/fan-hover\";\n\nexport function FanHoverDemo() {\n  return <FanHover preset=\"library\" spread={27} lift={10} layers={6} />;\n}",
    "props": [
      {
        "name": "preset",
        "type": "\"library\" | \"gallery\"",
        "defaultValue": "\"library\"",
        "description": "Built-in deck collection preset."
      },
      {
        "name": "spread",
        "type": "number",
        "defaultValue": "27",
        "description": "Total fan spread angle in degrees."
      },
      {
        "name": "lift",
        "type": "number",
        "defaultValue": "10",
        "description": "Vertical hover lift in px."
      },
      {
        "name": "layers",
        "type": "number",
        "defaultValue": "6",
        "description": "Number of stacked card layers (2-7)."
      },
      {
        "name": "dimOpacity",
        "type": "number",
        "defaultValue": "0.4",
        "description": "Opacity applied to non-hovered sibling stacks."
      },
      {
        "name": "blur",
        "type": "number",
        "defaultValue": "3",
        "description": "Blur in px applied to non-hovered sibling stacks."
      },
      {
        "name": "showCounts",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Show numeric item counts beneath each deck."
      }
    ],
    "files": [
      {
        "name": "fan-hover.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "editorial",
      "gallery",
      "media",
      "carousel",
      "interactive"
    ]
  },
  "sticker-text-reveal": {
    "name": "sticker-text-reveal",
    "category": "Data Display",
    "title": "Sticker Text Reveal",
    "description": "Editorial text line with highlighted ChatGPT, Gemini, and Claude mentions that pop floating die-cut vinyl logo stickers with a crisp white outline stroke on hover.",
    "variants": [
      "dark",
      "light"
    ],
    "dependencies": [
      "motion"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { StickerTextReveal } from \"@/components/ui/sticker-text-reveal\";\n\nexport function StickerTextRevealDemo() {\n  return <StickerTextReveal theme=\"dark\" highlightStyle=\"pill\" stickerSize={72} strokeWidth={4} />;\n}",
    "props": [
      {
        "name": "theme",
        "type": "\"dark\" | \"light\"",
        "defaultValue": "\"dark\"",
        "description": "Surface and text color theme."
      },
      {
        "name": "highlightStyle",
        "type": "\"pill\" | \"underline\" | \"marker\"",
        "defaultValue": "\"pill\"",
        "description": "Visual highlight treatment for brand tokens."
      },
      {
        "name": "stickerSize",
        "type": "number",
        "defaultValue": "72",
        "description": "Diameter of the floating logo sticker in px."
      },
      {
        "name": "strokeWidth",
        "type": "number",
        "defaultValue": "4",
        "description": "Width of the die-cut white outline stroke in px."
      },
      {
        "name": "followPointer",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Subtly shift and tilt the sticker with horizontal pointer movement."
      }
    ],
    "files": [
      {
        "name": "sticker-text-reveal.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "dashboard",
      "minimal",
      "editorial",
      "monochrome",
      "motion",
      "interactive"
    ]
  },
  "ferrofluid-sculpture": {
    "name": "ferrofluid-sculpture",
    "category": "Backgrounds & Shaders",
    "title": "Ferrofluid Sculpture",
    "description": "Interactive 3D WebGL ferrofluid sphere with simplex-noise Rosensweig spikes, real-time 3D pointer magnetic attraction, click shockwave pulses, and thin-film iridescence.",
    "variants": [
      "iridescent",
      "obsidian",
      "mercury",
      "molten"
    ],
    "dependencies": [
      "three"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { FerrofluidSculpture } from \"@/components/ui/ferrofluid-sculpture\";\n\nexport function FerrofluidSculptureDemo() {\n  return <FerrofluidSculpture variant=\"iridescent\" className=\"h-[460px] rounded-2xl\" />;\n}",
    "props": [
      {
        "name": "variant",
        "type": "\"iridescent\" | \"obsidian\" | \"mercury\" | \"molten\"",
        "defaultValue": "\"iridescent\"",
        "description": "Surface material and reflection preset."
      },
      {
        "name": "spikeDensity",
        "type": "number",
        "defaultValue": "2.6",
        "description": "Spatial frequency of magnetic ferrofluid spikes."
      },
      {
        "name": "spikeHeight",
        "type": "number",
        "defaultValue": "0.32",
        "description": "Maximum radial displacement of spikes."
      },
      {
        "name": "magnetStrength",
        "type": "number",
        "defaultValue": "1.1",
        "description": "Strength of 3D pointer magnetic pull."
      },
      {
        "name": "speed",
        "type": "number",
        "defaultValue": "0.85",
        "description": "Animation speed multiplier."
      },
      {
        "name": "iridescence",
        "type": "number",
        "defaultValue": "0.85",
        "description": "Thin-film chromatic iridescence intensity."
      },
      {
        "name": "autoRotate",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Slowly rotate sculpture when idle."
      },
      {
        "name": "interactive",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Enable pointer magnet, click shockwave, and drag orbit."
      },
      {
        "name": "background",
        "type": "string",
        "defaultValue": "\"#060608\"",
        "description": "Container background color."
      }
    ],
    "files": [
      {
        "name": "ferrofluid-sculpture.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "background",
      "landing-page",
      "shader",
      "3d",
      "threejs",
      "webgl",
      "physics",
      "interactive"
    ]
  },
  "holographic-terrain": {
    "name": "holographic-terrain",
    "category": "Backgrounds & Shaders",
    "title": "Holographic Terrain",
    "description": "Interactive 3D WebGL FBM topographic terrain with anti-aliased contour lines, floating peak beacons, pointer radar lift, radial sonar click waves, and inertial camera orbit.",
    "variants": [
      "cyber",
      "topographic",
      "thermal",
      "alpine"
    ],
    "dependencies": [
      "three"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { HolographicTerrain } from \"@/components/ui/holographic-terrain\";\n\nexport function HolographicTerrainDemo() {\n  return <HolographicTerrain variant=\"cyber\" className=\"h-[460px] rounded-2xl\" />;\n}",
    "props": [
      {
        "name": "variant",
        "type": "\"cyber\" | \"topographic\" | \"thermal\" | \"alpine\"",
        "defaultValue": "\"cyber\"",
        "description": "Terrain color ramp and atmosphere preset."
      },
      {
        "name": "elevation",
        "type": "number",
        "defaultValue": "1.25",
        "description": "Vertical ridge height scale."
      },
      {
        "name": "gridDensity",
        "type": "number",
        "defaultValue": "64",
        "description": "Holographic grid and mesh subdivision density."
      },
      {
        "name": "contourFrequency",
        "type": "number",
        "defaultValue": "12",
        "description": "Topographic contour line frequency."
      },
      {
        "name": "speed",
        "type": "number",
        "defaultValue": "0.7",
        "description": "Terrain drift speed multiplier."
      },
      {
        "name": "cameraTilt",
        "type": "number",
        "defaultValue": "38",
        "description": "Initial camera pitch angle in degrees."
      },
      {
        "name": "wireframeOpacity",
        "type": "number",
        "defaultValue": "0.65",
        "description": "Holographic grid line opacity."
      },
      {
        "name": "showHud",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Show corner telemetry coordinate HUD."
      },
      {
        "name": "interactive",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Enable pointer radar lift, sonar click pulse, and drag orbit."
      }
    ],
    "files": [
      {
        "name": "holographic-terrain.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "background",
      "landing-page",
      "shader",
      "3d",
      "threejs",
      "webgl",
      "interactive"
    ]
  },
  "dot-morph-card": {
    "name": "dot-morph-card",
    "category": "Media & Layout",
    "title": "Dot Morph Card",
    "description": "Interactive dot-particle cards with 5 procedural symbols (code, lotus, orbit, prism, pulse), 4 grain surfaces, and 4 morph choreographies that scatter into dot-matrix typography on hover or click.",
    "variants": [
      "code",
      "lotus",
      "orbit",
      "prism",
      "pulse"
    ],
    "dependencies": [
      "lucide-react"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { DotMorphCard } from \"@/components/ui/dot-morph-card\";\n\nexport function DotMorphCardDemo() {\n  return (\n    <DotMorphCard\n      variant=\"code\"\n      surface=\"obsidian\"\n      motionStyle=\"sand\"\n      title=\"CLEAN CODE\"\n      tag=\"Engineering\"\n      subtitle=\"Dense dot brackets spread as the slash rotates vertically in 3D.\"\n    />\n  );\n}",
    "props": [
      {
        "name": "variant",
        "type": "\"code\" | \"lotus\" | \"orbit\" | \"prism\" | \"pulse\"",
        "defaultValue": "\"code\"",
        "description": "Procedural dot symbol geometry."
      },
      {
        "name": "surface",
        "type": "\"obsidian\" | \"paper\" | \"blueprint\" | \"ember\"",
        "defaultValue": "\"obsidian\"",
        "description": "Card surface palette and grain blend mode."
      },
      {
        "name": "motionStyle",
        "type": "\"sand\" | \"vortex\" | \"cascade\" | \"magnetic\"",
        "defaultValue": "\"sand\"",
        "description": "Particle scatter-and-morph choreography."
      },
      {
        "name": "title",
        "type": "string",
        "defaultValue": "\"CLEAN CODE\"",
        "description": "Dot-matrix headline formed on hover or click."
      },
      {
        "name": "grainOpacity",
        "type": "number",
        "defaultValue": "0.22",
        "description": "Film grain overlay opacity (0-0.45)."
      },
      {
        "name": "forceActive",
        "type": "boolean",
        "defaultValue": "false",
        "description": "Force the card into its morphed typographic state."
      },
      {
        "name": "interactiveRepel",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Gently repel nearby dots around the cursor."
      }
    ],
    "files": [
      {
        "name": "dot-morph-card.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "editorial",
      "gallery",
      "media",
      "glass",
      "brutalist",
      "sand",
      "kinetic",
      "devtools"
    ]
  },
  "kinetic-marquee-ribbon": {
    "name": "kinetic-marquee-ribbon",
    "category": "Data Display",
    "title": "Kinetic Marquee Ribbon",
    "description": "Dual opposing typographic marquee ribbons (solid and outlined display type) that skew and accelerate with pointer velocity.",
    "variants": [
      "editorial",
      "brutalist",
      "neon-ink",
      "paper"
    ],
    "dependencies": [],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { KineticMarqueeRibbon } from \"@/components/ui/kinetic-marquee-ribbon\";\n\nexport function KineticMarqueeRibbonDemo() {\n  return <KineticMarqueeRibbon variant=\"editorial\" speed={48} angle={-3} />;\n}",
    "props": [
      {
        "name": "variant",
        "type": "\"editorial\" | \"brutalist\" | \"neon-ink\" | \"paper\"",
        "defaultValue": "\"editorial\"",
        "description": "Ribbon surface and typography palette."
      },
      {
        "name": "speed",
        "type": "number",
        "defaultValue": "48",
        "description": "Base horizontal drift speed in px/s."
      },
      {
        "name": "angle",
        "type": "number",
        "defaultValue": "-3",
        "description": "Ribbon tilt angle in degrees."
      },
      {
        "name": "pauseOnHover",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Smoothly decelerate when hovered."
      }
    ],
    "files": [
      {
        "name": "kinetic-marquee-ribbon.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "dashboard",
      "minimal",
      "kinetic",
      "marquee",
      "interactive"
    ]
  },
  "magnetic-mesh-button": {
    "name": "magnetic-mesh-button",
    "category": "Actions",
    "title": "Magnetic Mesh Button",
    "description": "Precision action button with an embedded dot-matrix canvas that magnetically warps toward the pointer and fires a radial shockwave on click.",
    "variants": [
      "obsidian",
      "chalk",
      "cobalt",
      "amber"
    ],
    "dependencies": [],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { MagneticMeshButton } from \"@/components/ui/magnetic-mesh-button\";\n\nexport function MagneticMeshButtonDemo() {\n  return <MagneticMeshButton variant=\"obsidian\" label=\"Deploy Primitive\" />;\n}",
    "props": [
      {
        "name": "variant",
        "type": "\"obsidian\" | \"chalk\" | \"cobalt\" | \"amber\"",
        "defaultValue": "\"obsidian\"",
        "description": "Button surface and active dot color."
      },
      {
        "name": "label",
        "type": "string",
        "defaultValue": "\"Deploy Primitive\"",
        "description": "Button text label."
      },
      {
        "name": "dotSpacing",
        "type": "number",
        "defaultValue": "9",
        "description": "Matrix dot spacing in px."
      },
      {
        "name": "magnetStrength",
        "type": "number",
        "defaultValue": "10",
        "description": "Magnetic pull strength in px."
      },
      {
        "name": "rippleOnClick",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Emit radial dot shockwave on click."
      }
    ],
    "files": [
      {
        "name": "magnetic-mesh-button.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "interactive",
      "minimal",
      "brutalist",
      "physics",
      "button"
    ]
  },
  "obstacle-reflow-editorial": {
    "name": "obstacle-reflow-editorial",
    "category": "Data Display",
    "title": "Obstacle Reflow Editorial",
    "description": "Pretext-inspired Canvas 2D typographic reflow engine wrapping editorial paragraph copy around a draggable 3D claymorphic orb at 60/120fps.",
    "variants": [
      "alabaster",
      "clay",
      "obsidian",
      "slate"
    ],
    "dependencies": [],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { ObstacleReflowEditorial } from \"@/components/ui/obstacle-reflow-editorial\";\n\nexport function ObstacleReflowDemo() {\n  return <ObstacleReflowEditorial surface=\"alabaster\" orbRadius={56} />;\n}",
    "props": [
      {
        "name": "surface",
        "type": "\"alabaster\" | \"clay\" | \"obsidian\" | \"slate\"",
        "defaultValue": "\"alabaster\"",
        "description": "Paper and ink surface palette."
      },
      {
        "name": "orbRadius",
        "type": "number",
        "defaultValue": "56",
        "description": "Radius of the draggable claymorphic orb in px."
      },
      {
        "name": "fontSize",
        "type": "number",
        "defaultValue": "16",
        "description": "Editorial body font size in px."
      }
    ],
    "files": [
      {
        "name": "obstacle-reflow-editorial.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "dashboard",
      "minimal",
      "editorial",
      "clay",
      "3d"
    ]
  },
  "anisotropic-dial-control": {
    "name": "anisotropic-dial-control",
    "category": "Forms & Inputs",
    "title": "Anisotropic Dial Control",
    "description": "Tactile 3D claymorphic rotary dial with a recessed well, calibrated tick ring, drag/wheel/keyboard input, and pointer-reactive specular angle.",
    "variants": [
      "clay",
      "obsidian",
      "ceramic",
      "sand"
    ],
    "dependencies": [],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { AnisotropicDialControl } from \"@/components/ui/anisotropic-dial-control\";\n\nexport function DialDemo() {\n  return <AnisotropicDialControl variant=\"clay\" defaultValue={64} label=\"DAMPING\" />;\n}",
    "props": [
      {
        "name": "variant",
        "type": "\"clay\" | \"obsidian\" | \"ceramic\" | \"sand\"",
        "defaultValue": "\"clay\"",
        "description": "Matte claymorphic surface theme."
      },
      {
        "name": "min",
        "type": "number",
        "defaultValue": "0",
        "description": "Minimum value."
      },
      {
        "name": "max",
        "type": "number",
        "defaultValue": "100",
        "description": "Maximum value."
      },
      {
        "name": "defaultValue",
        "type": "number",
        "defaultValue": "64",
        "description": "Initial dial value."
      },
      {
        "name": "label",
        "type": "string",
        "defaultValue": "\"DAMPING\"",
        "description": "Instrument readout label."
      }
    ],
    "files": [
      {
        "name": "anisotropic-dial-control.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "form",
      "minimal",
      "tactile",
      "glass",
      "clay",
      "devtools",
      "3d"
    ]
  },
  "peel-corner-note": {
    "name": "peel-corner-note",
    "category": "Data Display",
    "title": "Peel Corner Note",
    "description": "Archival cardstock card whose bottom-right corner curls dynamically toward the pointer to reveal hidden specifications underneath.",
    "variants": [
      "cotton",
      "kraft",
      "charcoal",
      "vellum"
    ],
    "dependencies": [],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { PeelCornerNote } from \"@/components/ui/peel-corner-note\";\n\nexport function PeelDemo() {\n  return <PeelCornerNote variant=\"cotton\" />;\n}",
    "props": [
      {
        "name": "variant",
        "type": "\"cotton\" | \"kraft\" | \"charcoal\" | \"vellum\"",
        "defaultValue": "\"cotton\"",
        "description": "Paper stock palette."
      },
      {
        "name": "title",
        "type": "string",
        "defaultValue": "\"Archival Note · 04\"",
        "description": "Front sheet heading."
      },
      {
        "name": "hiddenLabel",
        "type": "string",
        "defaultValue": "\"REV 1.45 // VERIFIED\"",
        "description": "Hidden stamp revealed under the curl."
      }
    ],
    "files": [
      {
        "name": "peel-corner-note.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "dashboard",
      "minimal",
      "editorial",
      "tactile",
      "motion",
      "card",
      "interactive"
    ]
  },
  "oscilloscope-state-bar": {
    "name": "oscilloscope-state-bar",
    "category": "Data Display",
    "title": "Oscilloscope State Bar",
    "description": "Minimal Braun-inspired instrument bar with a live parametric Canvas 2D waveform morphing cleanly across idle, listening, processing, and ready states.",
    "variants": [
      "obsidian",
      "clay",
      "paper",
      "phosphor"
    ],
    "dependencies": [],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { OscilloscopeStateBar } from \"@/components/ui/oscilloscope-state-bar\";\n\nexport function OscilloscopeDemo() {\n  return <OscilloscopeStateBar surface=\"obsidian\" state=\"listening\" />;\n}",
    "props": [
      {
        "name": "surface",
        "type": "\"obsidian\" | \"clay\" | \"paper\" | \"phosphor\"",
        "defaultValue": "\"obsidian\"",
        "description": "Instrument chassis palette."
      },
      {
        "name": "state",
        "type": "\"idle\" | \"listening\" | \"processing\" | \"ready\"",
        "defaultValue": "\"listening\"",
        "description": "Active waveform state."
      },
      {
        "name": "amplitude",
        "type": "number",
        "defaultValue": "1",
        "description": "Waveform amplitude multiplier."
      },
      {
        "name": "frequency",
        "type": "number",
        "defaultValue": "1",
        "description": "Waveform frequency multiplier."
      }
    ],
    "files": [
      {
        "name": "oscilloscope-state-bar.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "dashboard",
      "minimal",
      "brutalist",
      "audio"
    ]
  },
  "clay-totem-stack": {
    "name": "clay-totem-stack",
    "category": "Media & Layout",
    "title": "Clay Totem Stack",
    "description": "Balanced 3D vertical totem of sculpted matte claymorphic shapes under Cannon-es rigid-body physics. Sweep or click blocks to topple, drop new spheres, or restack.",
    "variants": [
      "terracotta",
      "studio-clay",
      "obsidian",
      "sage"
    ],
    "dependencies": [
      "three",
      "@types/three",
      "cannon-es"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { ClayTotemStack } from \"@/components/ui/clay-totem-stack\";\n\nexport function ClayTotemStackDemo() {\n  return <ClayTotemStack theme=\"terracotta\" gravity={14} nudgeForce={12} />;\n}",
    "props": [
      {
        "name": "theme",
        "type": "\"terracotta\" | \"studio-clay\" | \"obsidian\" | \"sage\"",
        "defaultValue": "\"terracotta\"",
        "description": "Matte clay studio palette."
      },
      {
        "name": "gravity",
        "type": "number",
        "defaultValue": "14",
        "description": "Downward gravitational acceleration."
      },
      {
        "name": "nudgeForce",
        "type": "number",
        "defaultValue": "12",
        "description": "Impulse strength on click or sweep."
      },
      {
        "name": "headline",
        "type": "string",
        "defaultValue": "\"Sculpted balance.\"",
        "description": "Minimal top-left heading."
      }
    ],
    "files": [
      {
        "name": "clay-totem-stack.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "editorial",
      "gallery",
      "media",
      "clay",
      "3d",
      "threejs",
      "physics",
      "carousel"
    ]
  },
  "clay-newton-cradle": {
    "name": "clay-newton-cradle",
    "category": "Media & Layout",
    "title": "Clay Newton Cradle",
    "description": "Minimalist 3D claymorphic Newton cradle with matte spheres suspended from an architectural arch frame and coupled angular momentum transfer.",
    "variants": [
      "alabaster",
      "terracotta",
      "obsidian",
      "cobalt"
    ],
    "dependencies": [
      "three",
      "@types/three"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { ClayNewtonCradle } from \"@/components/ui/clay-newton-cradle\";\n\nexport function ClayNewtonCradleDemo() {\n  return <ClayNewtonCradle theme=\"alabaster\" ballCount={5} />;\n}",
    "props": [
      {
        "name": "theme",
        "type": "\"alabaster\" | \"terracotta\" | \"obsidian\" | \"cobalt\"",
        "defaultValue": "\"alabaster\"",
        "description": "Matte clay and frame palette."
      },
      {
        "name": "ballCount",
        "type": "number",
        "defaultValue": "5",
        "description": "Number of suspended clay spheres (3-7)."
      },
      {
        "name": "damping",
        "type": "number",
        "defaultValue": "0.9985",
        "description": "Angular velocity damping per frame."
      },
      {
        "name": "headline",
        "type": "string",
        "defaultValue": "\"Transfer of force.\"",
        "description": "Minimal top-left heading."
      }
    ],
    "files": [
      {
        "name": "clay-newton-cradle.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "editorial",
      "gallery",
      "media",
      "minimal",
      "clay",
      "3d",
      "threejs"
    ]
  },
  "clay-tumble-tray": {
    "name": "clay-tumble-tray",
    "category": "Media & Layout",
    "title": "Clay Tumble Tray",
    "description": "Recessed 3D matte clay desk tray filled with tactile geometric pieces under Cannon-es physics. Move pointer to tilt gravity or click to toss.",
    "variants": [
      "ceramic",
      "terracotta",
      "obsidian",
      "matcha"
    ],
    "dependencies": [
      "three",
      "@types/three",
      "cannon-es"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { ClayTumbleTray } from \"@/components/ui/clay-tumble-tray\";\n\nexport function ClayTumbleTrayDemo() {\n  return <ClayTumbleTray theme=\"ceramic\" pieceCount={14} tiltStrength={1} />;\n}",
    "props": [
      {
        "name": "theme",
        "type": "\"ceramic\" | \"terracotta\" | \"obsidian\" | \"matcha\"",
        "defaultValue": "\"ceramic\"",
        "description": "Matte clay tray palette."
      },
      {
        "name": "pieceCount",
        "type": "number",
        "defaultValue": "14",
        "description": "Number of tactile pieces inside the tray (8-22)."
      },
      {
        "name": "tiltStrength",
        "type": "number",
        "defaultValue": "1",
        "description": "Pointer gravity tilt sensitivity."
      },
      {
        "name": "headline",
        "type": "string",
        "defaultValue": "\"Tactile objects.\"",
        "description": "Minimal top-left heading."
      }
    ],
    "files": [
      {
        "name": "clay-tumble-tray.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "editorial",
      "gallery",
      "media",
      "tactile",
      "clay",
      "3d",
      "threejs",
      "physics"
    ]
  },
  "sand-file-upload": {
    "name": "sand-file-upload",
    "category": "Forms & Inputs",
    "title": "Sand File Upload",
    "description": "Seamless sand-particle asset dropzone where monochrome grains morph from a floating upload arrow into a continuous progress ring and emerald checkmark.",
    "variants": [
      "obsidian",
      "paper"
    ],
    "dependencies": [
      "lucide-react"
    ],
    "usage": "import { SandFileUpload } from \"@/components/ui/sand-file-upload\";\n\nexport function SandUploadDemo() {\n  return <SandFileUpload theme=\"dark\" grainOpacity={0.2} />;\n}",
    "props": [
      {
        "name": "theme",
        "type": "\"dark\" | \"light\"",
        "defaultValue": "\"dark\"",
        "description": "Warm obsidian or archival paper grain surface."
      },
      {
        "name": "grainOpacity",
        "type": "number",
        "defaultValue": "0.2",
        "description": "Fractal noise overlay opacity (0 to 0.45)."
      },
      {
        "name": "onUploadComplete",
        "type": "(file: UploadedFileMeta) => void",
        "defaultValue": "undefined",
        "description": "Callback fired when simulated upload finishes."
      }
    ],
    "files": [
      {
        "name": "sand-file-upload.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "form",
      "minimal",
      "sand",
      "kinetic",
      "monochrome",
      "loader",
      "motion"
    ]
  },
  "sand-otp-verification": {
    "name": "sand-otp-verification",
    "category": "Forms & Inputs",
    "title": "Sand OTP Verification",
    "description": "6-digit 2FA verification input paired with a sand-dot padlock whose shackle lifts with each digit and morphs into a checkmark on completion.",
    "variants": [
      "obsidian",
      "paper"
    ],
    "dependencies": [
      "lucide-react"
    ],
    "usage": "import { SandOtpVerification } from \"@/components/ui/sand-otp-verification\";\n\nexport function SandOtpDemo() {\n  return <SandOtpVerification theme=\"dark\" grainOpacity={0.2} />;\n}",
    "props": [
      {
        "name": "theme",
        "type": "\"dark\" | \"light\"",
        "defaultValue": "\"dark\"",
        "description": "Warm obsidian or archival paper grain surface."
      },
      {
        "name": "grainOpacity",
        "type": "number",
        "defaultValue": "0.2",
        "description": "Fractal noise overlay opacity (0 to 0.45)."
      },
      {
        "name": "onVerify",
        "type": "(code: string) => void",
        "defaultValue": "undefined",
        "description": "Callback fired when all 6 digits are verified."
      }
    ],
    "files": [
      {
        "name": "sand-otp-verification.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "form",
      "minimal",
      "sand",
      "auth",
      "input"
    ]
  },
  "sand-voice-capture": {
    "name": "sand-voice-capture",
    "category": "Forms & Inputs",
    "title": "Sand Voice Capture",
    "description": "Acoustic sand-particle dictation card that rests as a calm horizon strip and expands into a multi-band sand wave while streaming a copyable transcript.",
    "variants": [
      "obsidian",
      "paper"
    ],
    "dependencies": [
      "lucide-react"
    ],
    "usage": "import { SandVoiceCapture } from \"@/components/ui/sand-voice-capture\";\n\nexport function SandVoiceDemo() {\n  return <SandVoiceCapture theme=\"dark\" grainOpacity={0.2} />;\n}",
    "props": [
      {
        "name": "theme",
        "type": "\"dark\" | \"light\"",
        "defaultValue": "\"dark\"",
        "description": "Warm obsidian or archival paper grain surface."
      },
      {
        "name": "grainOpacity",
        "type": "number",
        "defaultValue": "0.2",
        "description": "Fractal noise overlay opacity (0 to 0.45)."
      },
      {
        "name": "demoPhrase",
        "type": "string",
        "defaultValue": "\"Ship the v2.4 design tokens...\"",
        "description": "Phrase streamed during recording simulation."
      },
      {
        "name": "onTranscriptChange",
        "type": "(transcript: string) => void",
        "defaultValue": "undefined",
        "description": "Callback fired as transcript updates."
      }
    ],
    "files": [
      {
        "name": "sand-voice-capture.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "form",
      "minimal",
      "sand",
      "audio",
      "webgl",
      "shader",
      "card"
    ]
  },
  "sand-publish-action": {
    "name": "sand-publish-action",
    "category": "Actions",
    "title": "Sand Publish Action",
    "description": "Multi-stage async release trigger with a sand-morphing emblem that transitions from launch chevron to orbital sand vortex to verified checkmark.",
    "variants": [
      "obsidian",
      "paper"
    ],
    "dependencies": [
      "lucide-react"
    ],
    "usage": "import { SandPublishAction } from \"@/components/ui/sand-publish-action\";\n\nexport function SandPublishDemo() {\n  return <SandPublishAction theme=\"dark\" grainOpacity={0.2} />;\n}",
    "props": [
      {
        "name": "theme",
        "type": "\"dark\" | \"light\"",
        "defaultValue": "\"dark\"",
        "description": "Warm obsidian or archival paper grain surface."
      },
      {
        "name": "grainOpacity",
        "type": "number",
        "defaultValue": "0.2",
        "description": "Fractal noise overlay opacity (0 to 0.45)."
      },
      {
        "name": "releaseLabel",
        "type": "string",
        "defaultValue": "\"Release v2.4.0\"",
        "description": "Release eyebrow label shown in ready state."
      },
      {
        "name": "onPublished",
        "type": "() => void",
        "defaultValue": "undefined",
        "description": "Callback fired when deployment completes."
      }
    ],
    "files": [
      {
        "name": "sand-publish-action.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "interactive",
      "minimal",
      "sand",
      "button"
    ]
  },
  "gooey-action-dock": {
    "name": "gooey-action-dock",
    "category": "Actions",
    "title": "Gooey Action Dock",
    "description": "SVG liquid metaball quick-action bar that extrudes 4 spring-damped satellite buttons through a Gaussian blur + alpha threshold filter.",
    "variants": [
      "dark",
      "light"
    ],
    "dependencies": [
      "lucide-react"
    ],
    "usage": "import { GooeyActionDock } from \"@/components/ui/gooey-action-dock\";\n\nexport function GooeyDockDemo() {\n  return <GooeyActionDock theme=\"dark\" spread={148} />;\n}",
    "props": [
      {
        "name": "theme",
        "type": "\"dark\" | \"light\"",
        "defaultValue": "\"dark\"",
        "description": "Carbon dark or gallery light surface."
      },
      {
        "name": "spread",
        "type": "number",
        "defaultValue": "148",
        "description": "Horizontal spread distance in px for outer satellite orbs."
      },
      {
        "name": "onSelect",
        "type": "(actionId: string) => void",
        "defaultValue": "undefined",
        "description": "Callback fired when an action orb is selected."
      }
    ],
    "files": [
      {
        "name": "gooey-action-dock.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "interactive",
      "minimal",
      "tactile",
      "glass",
      "physics",
      "dock"
    ]
  },
  "dynamic-status-capsule": {
    "name": "dynamic-status-capsule",
    "category": "Overlays",
    "title": "Dynamic Status Capsule",
    "description": "Elastic morphing live-activity pill that springs across Idle, Huddle, Export progress, and Synced confirmation states.",
    "variants": [
      "idle",
      "huddle",
      "export",
      "synced"
    ],
    "dependencies": [
      "motion",
      "lucide-react"
    ],
    "usage": "import { DynamicStatusCapsule } from \"@/components/ui/dynamic-status-capsule\";\n\nexport function StatusCapsuleDemo() {\n  return <DynamicStatusCapsule defaultMode=\"idle\" theme=\"dark\" />;\n}",
    "props": [
      {
        "name": "mode",
        "type": "\"idle\" | \"huddle\" | \"export\" | \"synced\"",
        "defaultValue": "undefined",
        "description": "Controlled active capsule state."
      },
      {
        "name": "defaultMode",
        "type": "\"idle\" | \"huddle\" | \"export\" | \"synced\"",
        "defaultValue": "\"idle\"",
        "description": "Initial state when uncontrolled."
      },
      {
        "name": "theme",
        "type": "\"dark\" | \"light\"",
        "defaultValue": "\"dark\"",
        "description": "Surrounding card surface theme."
      },
      {
        "name": "showControls",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Show interactive state selector buttons."
      }
    ],
    "files": [
      {
        "name": "dynamic-status-capsule.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "dashboard",
      "modal",
      "loader",
      "feedback",
      "physics",
      "motion"
    ]
  },
  "radial-iris-switch": {
    "name": "radial-iris-switch",
    "category": "Forms & Inputs",
    "title": "Radial Iris Switch",
    "description": "Click-origin circular clip-path curtain that ripples smoothly from the exact pointer coordinates to toggle Midnight and Daylight modes.",
    "variants": [
      "midnight",
      "daylight"
    ],
    "dependencies": [
      "lucide-react"
    ],
    "usage": "import { RadialIrisSwitch } from \"@/components/ui/radial-iris-switch\";\n\nexport function IrisSwitchDemo() {\n  return <RadialIrisSwitch defaultMode=\"midnight\" theme=\"dark\" />;\n}",
    "props": [
      {
        "name": "mode",
        "type": "\"midnight\" | \"daylight\"",
        "defaultValue": "undefined",
        "description": "Controlled active iris mode."
      },
      {
        "name": "defaultMode",
        "type": "\"midnight\" | \"daylight\"",
        "defaultValue": "\"midnight\"",
        "description": "Initial iris mode."
      },
      {
        "name": "theme",
        "type": "\"dark\" | \"light\"",
        "defaultValue": "\"dark\"",
        "description": "Surrounding card surface theme."
      },
      {
        "name": "onModeChange",
        "type": "(mode: IrisSurfaceMode) => void",
        "defaultValue": "undefined",
        "description": "Callback fired when toggled."
      }
    ],
    "files": [
      {
        "name": "radial-iris-switch.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "form",
      "minimal",
      "motion",
      "button",
      "interactive"
    ]
  },
  "magnetic-app-dock": {
    "name": "magnetic-app-dock",
    "category": "Navigation",
    "title": "Magnetic App Dock",
    "description": "Cosine-curve magnification navigation dock powered by Motion spring values for smooth 60fps pointer proximity scaling.",
    "variants": [
      "dark",
      "light"
    ],
    "dependencies": [
      "motion",
      "lucide-react"
    ],
    "usage": "import { MagneticAppDock } from \"@/components/ui/magnetic-app-dock\";\n\nexport function MagneticDockDemo() {\n  return <MagneticAppDock theme=\"dark\" magnification={1.55} />;\n}",
    "props": [
      {
        "name": "theme",
        "type": "\"dark\" | \"light\"",
        "defaultValue": "\"dark\"",
        "description": "Surface theme."
      },
      {
        "name": "magnification",
        "type": "number",
        "defaultValue": "1.55",
        "description": "Peak icon scale factor under the pointer."
      },
      {
        "name": "defaultActiveId",
        "type": "string",
        "defaultValue": "\"home\"",
        "description": "Initial active route ID."
      },
      {
        "name": "onSelect",
        "type": "(id: string) => void",
        "defaultValue": "undefined",
        "description": "Callback fired when an icon is clicked."
      }
    ],
    "files": [
      {
        "name": "magnetic-app-dock.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "navigation",
      "minimal",
      "tactile",
      "physics",
      "motion",
      "dock",
      "interactive"
    ]
  },
  "elastic-rubber-slider": {
    "name": "elastic-rubber-slider",
    "category": "Forms & Inputs",
    "title": "Elastic Rubber Slider",
    "description": "SVG quadratic Bezier slider track that bows vertically under pointer tension and twangs back via a damped harmonic spring.",
    "variants": [
      "dark",
      "light"
    ],
    "dependencies": [
      "lucide-react"
    ],
    "usage": "import { ElasticRubberSlider } from \"@/components/ui/elastic-rubber-slider\";\n\nexport function RubberSliderDemo() {\n  return <ElasticRubberSlider defaultValue={62} theme=\"dark\" />;\n}",
    "props": [
      {
        "name": "defaultValue",
        "type": "number",
        "defaultValue": "62",
        "description": "Initial slider value (0-100)."
      },
      {
        "name": "theme",
        "type": "\"dark\" | \"light\"",
        "defaultValue": "\"dark\"",
        "description": "Surface theme."
      },
      {
        "name": "accentColor",
        "type": "string",
        "defaultValue": "\"#f43f5e\"",
        "description": "Active track and badge accent color."
      },
      {
        "name": "onChange",
        "type": "(value: number) => void",
        "defaultValue": "undefined",
        "description": "Callback fired when value changes."
      }
    ],
    "files": [
      {
        "name": "elastic-rubber-slider.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "form",
      "minimal",
      "tactile",
      "physics",
      "carousel",
      "button",
      "interactive"
    ]
  },
  "specular-flip-card": {
    "name": "specular-flip-card",
    "category": "Data Display",
    "title": "Specular Flip Card",
    "description": "3D perspective tilt card with dynamic cursor specular sheen on both faces and a 180-degree credential flip.",
    "variants": [
      "obsidian",
      "silver"
    ],
    "dependencies": [
      "lucide-react"
    ],
    "usage": "import { SpecularFlipCard } from \"@/components/ui/specular-flip-card\";\n\nexport function SpecularCardDemo() {\n  return <SpecularFlipCard variant=\"obsidian\" theme=\"dark\" />;\n}",
    "props": [
      {
        "name": "variant",
        "type": "\"obsidian\" | \"silver\"",
        "defaultValue": "\"obsidian\"",
        "description": "Card metallic finish."
      },
      {
        "name": "theme",
        "type": "\"dark\" | \"light\"",
        "defaultValue": "\"dark\"",
        "description": "Surrounding card surface theme."
      },
      {
        "name": "cardholder",
        "type": "string",
        "defaultValue": "\"A. VERMA · TEAM ADMIN\"",
        "description": "Cardholder label."
      },
      {
        "name": "lastFour",
        "type": "string",
        "defaultValue": "\"8842\"",
        "description": "Last four digits."
      }
    ],
    "files": [
      {
        "name": "specular-flip-card.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "dashboard",
      "minimal",
      "glass",
      "auth",
      "3d",
      "card"
    ]
  },
  "liquid-drag": {
    "name": "liquid-drag",
    "category": "Data Display",
    "title": "Liquid Drag",
    "description": "WebGL drag carousel: glass-bending image slides, plus Prism Shutter, Mercury Ripple and Silk Fold 3D studio shader variants.",
    "variants": [
      "glass",
      "prism-shutter",
      "mercury-ripple",
      "silk-fold"
    ],
    "dependencies": [
      "lucide-react"
    ],
    "usage": "import { LiquidDrag } from \"@/components/ui/liquid-drag\";\n\nexport function LiquidDragDemo() {\n  return (\n    <div className=\"w-full max-w-3xl\">\n      <LiquidDrag variant=\"prism-shutter\" customParam={0.45} />\n    </div>\n  );\n}",
    "props": [
      {
        "name": "variant",
        "type": "\"glass\" | \"prism-shutter\" | \"mercury-ripple\" | \"silk-fold\"",
        "defaultValue": "\"glass\"",
        "description": "Glass image carousel or one of three 3D studio shaders."
      },
      {
        "name": "items",
        "type": "LiquidDragItem[]",
        "defaultValue": "4 demo items",
        "description": "Glass variant slides: title, image, background, color, imageScale."
      },
      {
        "name": "customParam",
        "type": "number",
        "defaultValue": "0.5",
        "description": "Studio variants: glass reeds / ripple density / curl angle (0-1)."
      },
      {
        "name": "initialIndex",
        "type": "number",
        "defaultValue": "0",
        "description": "Glass: starting slide."
      },
      {
        "name": "draggable",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Glass: drag/swipe to navigate."
      },
      {
        "name": "rotateImages",
        "type": "boolean",
        "defaultValue": "false",
        "description": "Glass: tilt images with slide offset."
      },
      {
        "name": "keyboard",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Glass: arrow-key navigation."
      },
      {
        "name": "showArrows",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Glass: show prev/next buttons."
      },
      {
        "name": "loop",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Wrap around at the ends."
      },
      {
        "name": "duration",
        "type": "number",
        "defaultValue": "0.85",
        "description": "Transition time in seconds."
      },
      {
        "name": "dragSensitivity",
        "type": "number",
        "defaultValue": "1",
        "description": "Drag distance multiplier."
      },
      {
        "name": "distortion",
        "type": "number",
        "defaultValue": "1",
        "description": "Bend strength at the seam."
      },
      {
        "name": "dispersion",
        "type": "number",
        "defaultValue": "1",
        "description": "Chromatic split strength."
      },
      {
        "name": "shine",
        "type": "number",
        "defaultValue": "1",
        "description": "Specular gleam strength."
      },
      {
        "name": "titleSize",
        "type": "number",
        "defaultValue": "1",
        "description": "Glass: title scale."
      },
      {
        "name": "imageSize",
        "type": "number",
        "defaultValue": "1",
        "description": "Glass: image scale."
      },
      {
        "name": "fontFamily",
        "type": "string",
        "defaultValue": "\"Helvetica Neue, Arial, sans-serif\"",
        "description": "Glass: title font."
      },
      {
        "name": "fontWeight",
        "type": "number",
        "defaultValue": "500",
        "description": "Glass: title weight."
      },
      {
        "name": "maxDpr",
        "type": "number",
        "defaultValue": "2",
        "description": "Glass: max device pixel ratio."
      },
      {
        "name": "onIndexChange",
        "type": "(index: number) => void",
        "defaultValue": "-",
        "description": "Fires when the slide changes."
      }
    ],
    "files": [
      {
        "name": "liquid-drag.tsx",
        "type": "components:ui"
      },
      {
        "name": "liquid-drag-studio.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "dashboard",
      "minimal",
      "tactile",
      "glass",
      "3d",
      "webgl",
      "shader"
    ]
  },
  "peel-sticker": {
    "name": "peel-sticker",
    "category": "Data Display",
    "title": "Peel Sticker",
    "description": "Minimal satin foil collector decal with polygon half-plane clipping, mirrored silicone liner, and pointer-reactive sheen.",
    "variants": [
      "atelier",
      "mono",
      "object"
    ],
    "dependencies": [],
    "usage": "import { PeelSticker } from \"@/components/ui/peel-sticker\";\n\nexport function PeelStickerDemo() {\n  return <PeelSticker preset=\"atelier\" theme=\"dark\" />;\n}",
    "props": [
      {
        "name": "preset",
        "type": "\"atelier\" | \"mono\" | \"object\"",
        "defaultValue": "\"atelier\"",
        "description": "Visual decal edition preset."
      },
      {
        "name": "theme",
        "type": "\"dark\" | \"light\"",
        "defaultValue": "\"dark\"",
        "description": "Surrounding surface color theme."
      },
      {
        "name": "size",
        "type": "number",
        "defaultValue": "204",
        "description": "Sticker diameter/size in pixels."
      },
      {
        "name": "soundEnabled",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Enable synthesized peel and tick Foley SFX."
      },
      {
        "name": "showControls",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Show minimal swatch dots and hint below the decal."
      }
    ],
    "files": [
      {
        "name": "peel-sticker.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "dashboard",
      "minimal",
      "tactile",
      "interactive"
    ]
  },
  "ink-stamp": {
    "name": "ink-stamp",
    "category": "Actions",
    "title": "Ink Stamp",
    "description": "Laid-cotton proofing card with four letterpress rubber-stamp geometries, ink distress speckles, and synthesized thud SFX.",
    "variants": [
      "approved",
      "verified",
      "shipped",
      "draft"
    ],
    "dependencies": [
      "lucide-react"
    ],
    "usage": "import { InkStamp } from \"@/components/ui/ink-stamp\";\n\nexport function InkStampDemo() {\n  return <InkStamp defaultStamp=\"approved\" theme=\"dark\" autoCycle={true} />;\n}",
    "props": [
      {
        "name": "defaultStamp",
        "type": "\"approved\" | \"verified\" | \"shipped\" | \"draft\"",
        "defaultValue": "\"approved\"",
        "description": "Initial active stamp geometry and ink."
      },
      {
        "name": "theme",
        "type": "\"dark\" | \"light\"",
        "defaultValue": "\"dark\"",
        "description": "Surface color theme."
      },
      {
        "name": "autoCycle",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Cycle to the next stamp geometry after each impression."
      },
      {
        "name": "soundEnabled",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Enable synthesized stamp thud and tick SFX."
      }
    ],
    "files": [
      {
        "name": "ink-stamp.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "interactive",
      "minimal",
      "tactile",
      "monochrome",
      "physics",
      "card"
    ]
  },
  "pull-cord": {
    "name": "pull-cord",
    "category": "Actions",
    "title": "Pull Cord",
    "description": "Nine-node Verlet pendulum pull-cord switch with idle RAF sleep, IntersectionObserver pausing, and brass or graphite hardware.",
    "variants": [
      "brass",
      "graphite"
    ],
    "dependencies": [],
    "usage": "import { PullCord } from \"@/components/ui/pull-cord\";\n\nexport function PullCordDemo() {\n  return (\n    <div className=\"h-[340px] w-full max-w-xs\">\n      <PullCord finish=\"brass\" defaultOn={true} />\n    </div>\n  );\n}",
    "props": [
      {
        "name": "finish",
        "type": "\"brass\" | \"graphite\"",
        "defaultValue": "\"brass\"",
        "description": "Metallic finish for canopy, ball-chain, and acorn fob."
      },
      {
        "name": "defaultOn",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Uncontrolled initial illuminated state."
      },
      {
        "name": "isOn",
        "type": "boolean",
        "defaultValue": "undefined",
        "description": "Controlled illuminated state."
      },
      {
        "name": "onToggle",
        "type": "(on: boolean) => void",
        "defaultValue": "undefined",
        "description": "Callback fired when pulled or tapped."
      },
      {
        "name": "soundEnabled",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Enable synthesized pull-chain switch SFX."
      }
    ],
    "files": [
      {
        "name": "pull-cord.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "interactive",
      "minimal",
      "tactile",
      "physics",
      "button"
    ]
  },
  "zipper-reveal": {
    "name": "zipper-reveal",
    "category": "Data Display",
    "title": "Zipper Reveal",
    "description": "Herringbone weave zipper with 24 interlocking metallic teeth, velocity-hinged pull-tab, and copyable secret code reveal.",
    "variants": [
      "brass",
      "steel"
    ],
    "dependencies": [
      "lucide-react"
    ],
    "usage": "import { ZipperReveal } from \"@/components/ui/zipper-reveal\";\n\nexport function ZipperRevealDemo() {\n  return <ZipperReveal finish=\"brass\" theme=\"dark\" secretCode=\"TACTILE-26\" />;\n}",
    "props": [
      {
        "name": "theme",
        "type": "\"dark\" | \"light\"",
        "defaultValue": "\"dark\"",
        "description": "Surface color theme for herringbone fabric panels."
      },
      {
        "name": "finish",
        "type": "\"brass\" | \"steel\"",
        "defaultValue": "\"brass\"",
        "description": "Metallic finish for teeth, slider, and pull-tab."
      },
      {
        "name": "secretLabel",
        "type": "string",
        "defaultValue": "\"Private Key\"",
        "description": "Label displayed beside the revealed code."
      },
      {
        "name": "secretCode",
        "type": "string",
        "defaultValue": "\"TACTILE-26\"",
        "description": "Copyable code revealed when unzipped."
      },
      {
        "name": "defaultProgress",
        "type": "number",
        "defaultValue": "0.18",
        "description": "Initial zipper opening progress (0 to 1)."
      },
      {
        "name": "soundEnabled",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Enable synthesized zipper tooth and copy SFX."
      }
    ],
    "files": [
      {
        "name": "zipper-reveal.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "dashboard",
      "minimal",
      "tactile",
      "kinetic",
      "devtools",
      "motion",
      "tabs"
    ]
  },
  "neon-script-partners": {
    "name": "neon-script-partners",
    "category": "Media & Layout",
    "title": "Neon Script Partners",
    "description": "Editorial partners section with a hand-drawn brush signature revealed stroke-by-stroke behind typeset brand marks and subtle scroll drift.",
    "variants": [
      "paper",
      "obsidian"
    ],
    "dependencies": [
      "motion"
    ],
    "usage": "import { NeonScriptPartners } from \"@/components/ui/neon-script-partners\";\n\nexport function NeonScriptPartnersDemo() {\n  return <NeonScriptPartners theme=\"paper\" accentColor=\"#ff6a13\" />;\n}",
    "props": [
      {
        "name": "theme",
        "type": "\"paper\" | \"obsidian\"",
        "defaultValue": "\"paper\"",
        "description": "Surface color theme."
      },
      {
        "name": "accentColor",
        "type": "string",
        "defaultValue": "\"#ff6a13\"",
        "description": "Stroke color of the hand-drawn brush signature."
      },
      {
        "name": "headingLines",
        "type": "[string, string]",
        "defaultValue": "[\"Partners\", \"& Campaigns\"]",
        "description": "Two-line uppercase heading."
      },
      {
        "name": "description",
        "type": "string",
        "defaultValue": "\"The list stays short on purpose...\"",
        "description": "Supporting paragraph aligned opposite the heading."
      },
      {
        "name": "brands",
        "type": "NeonScriptBrand[]",
        "defaultValue": "DEFAULT_BRANDS",
        "description": "Typeset partner brand marks across the bottom row."
      },
      {
        "name": "grainOpacity",
        "type": "number",
        "defaultValue": "0.22",
        "description": "Opacity of the unscaled SVG grain overlay (0 to 0.4)."
      },
      {
        "name": "compact",
        "type": "boolean",
        "defaultValue": "false",
        "description": "Use compact height for preview cards instead of 94vh."
      }
    ],
    "files": [
      {
        "name": "neon-script-partners.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "editorial",
      "gallery",
      "media",
      "minimal",
      "motion",
      "scroll",
      "interactive"
    ]
  },
  "subject-depth-stage": {
    "name": "subject-depth-stage",
    "category": "Media & Layout",
    "title": "Subject Depth Stage",
    "description": "Dual-layer depth stage with 9 click-reactive WebGL2 background styles (radial rush, cine convex, dream float, 35mm analog grain, noir halftone, fluted prism split, ripple shockwave, pixel mosaic, and duotone flash), sine-wave floating cutout, and drag-and-drop image slots.",
    "variants": [
      "radial-rush",
      "cine-convex",
      "dream-float",
      "analog-grain",
      "noir-halftone",
      "prism-split",
      "ripple-shock",
      "pixel-mosaic",
      "duotone-flash"
    ],
    "dependencies": [],
    "usage": "import { SubjectDepthStage } from \"@/components/ui/subject-depth-stage\";\n\nexport function SubjectDepthStageDemo() {\n  return (\n    <div className=\"aspect-[3/4] w-full max-w-sm\">\n      <SubjectDepthStage\n        preset=\"radial-rush\"\n        convexStrength={0.48}\n        motionBlur={1.10}\n        grainStrength={0.45}\n        sineAmplitude={0.3}\n        sineSpeed={0.2}\n        clickCycle={false}\n        allowUpload={true}\n      />\n    </div>\n  );\n}",
    "props": [
      {
        "name": "backgroundSrc",
        "type": "string",
        "defaultValue": "\"https://i.ibb.co/MywcVzJq/image.png\"",
        "description": "Background image URL (CORS-enabled for WebGL2)."
      },
      {
        "name": "subjectSrc",
        "type": "string",
        "defaultValue": "\"https://i.ibb.co/NdNtkfZ5/image.png\"",
        "description": "Transparent foreground subject cutout (PNG/WebP)."
      },
      {
        "name": "preset",
        "type": "\"radial-rush\" | \"cine-convex\" | \"dream-float\" | \"analog-grain\" | \"noir-halftone\" | \"prism-split\" | \"ripple-shock\" | \"pixel-mosaic\" | \"duotone-flash\"",
        "defaultValue": "\"radial-rush\"",
        "description": "Interactive optical, grain, halftone, prism, ripple, mosaic, or duotone style."
      },
      {
        "name": "convexStrength",
        "type": "number",
        "defaultValue": "0.48",
        "description": "Background convex barrel distortion strength (0 to 1)."
      },
      {
        "name": "motionBlur",
        "type": "number",
        "defaultValue": "1.1",
        "description": "16-tap radial/directional motion blur intensity (0 to 1.5)."
      },
      {
        "name": "grainStrength",
        "type": "number",
        "defaultValue": "0.45",
        "description": "Organic film / paper grain intensity (0 to 1)."
      },
      {
        "name": "sineAmplitude",
        "type": "number",
        "defaultValue": "0.3",
        "description": "Sine-wave float and sway amplitude (0 to 2)."
      },
      {
        "name": "sineSpeed",
        "type": "number",
        "defaultValue": "0.2",
        "description": "Sine-wave animation speed (0.2 to 2.5)."
      },
      {
        "name": "clickCycle",
        "type": "boolean",
        "defaultValue": "false",
        "description": "Clicking the stage triggers the shockwave and cycles to the next variant."
      },
      {
        "name": "allowUpload",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Show minimal drag-and-drop / click slots to replace BG and FG."
      },
      {
        "name": "interactive",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Enable pointer parallax and click reactions."
      }
    ],
    "files": [
      {
        "name": "subject-depth-stage.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "editorial",
      "gallery",
      "media",
      "glass",
      "sand",
      "3d",
      "physics",
      "interactive"
    ]
  },
  "noel-snow-auth": {
    "name": "noel-snow-auth",
    "category": "Forms & Inputs",
    "title": "Noël Snow Auth",
    "description": "Interactive 3D Nordmann Fir Christmas tree with GLSL aurora sky, pendulum baubles, and a minimal split auth panel with live 2D snow accumulation.",
    "variants": [
      "dark",
      "light"
    ],
    "dependencies": [
      "three",
      "@types/three",
      "lucide-react",
      "clsx",
      "tailwind-merge"
    ],
    "usage": "import { NoelSnowAuth } from \"@/components/ui/noel-snow-auth\";\n\nexport function NoelSnowAuthDemo() {\n  return (\n    <NoelSnowAuth\n      defaultTheme=\"dark\"\n      defaultLightMode=\"warm\"\n      onSignIn={(data) => console.log(\"Sign in:\", data)}\n      onSignUp={(data) => console.log(\"Sign up:\", data)}\n    />\n  );\n}",
    "props": [
      {
        "name": "brandName",
        "type": "string",
        "defaultValue": "\"NOËL\"",
        "description": "Brand wordmark shown at the top of the auth panel."
      },
      {
        "name": "defaultTheme",
        "type": "\"dark\" | \"light\"",
        "defaultValue": "\"dark\"",
        "description": "Initial visual theme; syncs live when changed."
      },
      {
        "name": "defaultLightMode",
        "type": "\"warm\" | \"festive\" | \"chase\" | \"radiant\"",
        "defaultValue": "\"warm\"",
        "description": "Initial fairy-light animation mode; syncs live when changed."
      },
      {
        "name": "showThemeToggle",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Show the top-right scoped light/dark theme toggle."
      },
      {
        "name": "showSceneControls",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Show the Shake, Wind, + Bauble, and Lights HUD controls."
      },
      {
        "name": "showSocialLogin",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Show the Apple and Google social sign-in buttons."
      },
      {
        "name": "enablePanelSnow",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Enable interactive 2D snowdrifts on auth inputs and buttons."
      },
      {
        "name": "onSignIn",
        "type": "(data: { email: string; password: string }) => void",
        "description": "Called when the Sign in form passes validation."
      },
      {
        "name": "onSignUp",
        "type": "(data: { name: string; email: string; password: string }) => void",
        "description": "Called when the Create account form passes validation."
      },
      {
        "name": "onSocialAuth",
        "type": "(provider: \"Apple\" | \"Google\") => void",
        "description": "Called when a social sign-in button is clicked."
      },
      {
        "name": "className",
        "type": "string",
        "description": "Optional className applied to the root split container."
      }
    ],
    "files": [
      {
        "name": "noel-snow-auth.tsx",
        "type": "components:ui"
      }
    ],
    "tags": [
      "saas",
      "form",
      "minimal",
      "auth",
      "3d",
      "threejs",
      "webgl",
      "shader"
    ]
  },
  "ash-glow-navbar": {
    "name": "ash-glow-navbar",
    "category": "Navigation",
    "title": "Ash Glow Navbar",
    "description": "Borderless Dark Ash navigation bar with a descending dark blurry top glow canopy, split ticket CTA, rounded or sharp edge variants, and 5 layouts.",
    "variants": [
      "command",
      "minimal",
      "floating-pills",
      "compact",
      "terminal"
    ],
    "dependencies": [
      "clsx",
      "tailwind-merge",
      "lucide-react"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { AshGlowNavbar } from \"@/components/ui/ash-glow-navbar\";\n\nexport function AshGlowNavbarDemo() {\n  return (\n    <AshGlowNavbar\n      variant=\"command\"\n      edges=\"rounded\"\n      glowHeight={128}\n      glowIntensity={1.05}\n      ashSurface=\"#191a1d\"\n      accentColor=\"#0088ff\"\n      onSegmentChange={(id) => console.log(\"Mode:\", id)}\n      onCtaClick={() => console.log(\"Upgrade\")}\n    />\n  );\n}",
    "props": [
      {
        "name": "variant",
        "type": "\"command\" | \"minimal\" | \"floating-pills\" | \"compact\" | \"terminal\"",
        "defaultValue": "\"command\"",
        "description": "Selects between 5 Dark Ash navbar layout designs."
      },
      {
        "name": "edges",
        "type": "\"rounded\" | \"sharp\"",
        "defaultValue": "\"rounded\"",
        "description": "Toggle between rounded pill geometry and retro sharp edges."
      },
      {
        "name": "contained",
        "type": "boolean",
        "defaultValue": "false",
        "description": "Render inline inside a preview or container instead of fixed to the viewport."
      },
      {
        "name": "sticky",
        "type": "boolean",
        "defaultValue": "false",
        "description": "Keep header pinned to the top of its scroll container when contained is true."
      },
      {
        "name": "showTopGlow",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Toggle the descending dark blurry top glow behind borderless modules."
      },
      {
        "name": "glowColor",
        "type": "string",
        "defaultValue": "\"#08090b\"",
        "description": "Base dark color for AshTopGlow gradients and soft canopy."
      },
      {
        "name": "glowHeight",
        "type": "number",
        "defaultValue": "128",
        "description": "Height in pixels of the descending top glow fade."
      },
      {
        "name": "glowIntensity",
        "type": "number",
        "defaultValue": "1.05",
        "description": "Opacity multiplier for the overhead top glow (0 to 1.4)."
      },
      {
        "name": "ashSurface",
        "type": "string",
        "defaultValue": "\"#191a1d\"",
        "description": "Solid Dark Ash surface color for floating controls (zero backdrop blur)."
      },
      {
        "name": "accentColor",
        "type": "string",
        "defaultValue": "\"#0088ff\"",
        "description": "Accent color applied to the split ticket CTA and active indicators."
      },
      {
        "name": "brandName",
        "type": "string",
        "defaultValue": "\"KILO\"",
        "description": "Wordmark label rendered next to the geometric brand icon."
      },
      {
        "name": "segments",
        "type": "AshGlowNavSegment[]",
        "description": "Mode toggle items displayed in command and compact variants."
      },
      {
        "name": "links",
        "type": "AshGlowNavLink[]",
        "description": "Navigation links displayed in minimal, floating-pills, and terminal variants."
      },
      {
        "name": "searchPlaceholder",
        "type": "string",
        "defaultValue": "\"Search everything\"",
        "description": "Placeholder text for the recessed search bar."
      },
      {
        "name": "searchShortcut",
        "type": "string",
        "defaultValue": "\"/\"",
        "description": "Keycap label rendered inside the search well."
      },
      {
        "name": "ctaLabel",
        "type": "string",
        "defaultValue": "\"Upgrade\"",
        "description": "Primary split CTA text."
      },
      {
        "name": "ctaBadge",
        "type": "string",
        "defaultValue": "\"2 free\"",
        "description": "Optional white ticket-stub badge inside the primary CTA."
      },
      {
        "name": "onSegmentChange",
        "type": "(id: string) => void",
        "description": "Callback fired when a mode segment is selected."
      },
      {
        "name": "onLinkClick",
        "type": "(id: string, link: AshGlowNavLink) => void",
        "description": "Callback fired when a navigation link is clicked."
      },
      {
        "name": "onBookmarkToggle",
        "type": "(next: boolean) => void",
        "description": "Callback fired when the bookmark button is toggled."
      },
      {
        "name": "onCtaClick",
        "type": "() => void",
        "description": "Callback fired when the primary CTA is clicked."
      }
    ],
    "tags": [
      "navigation",
      "navbar",
      "pill",
      "rounded",
      "sharp",
      "retro",
      "dark-ash",
      "glow",
      "command",
      "minimal"
    ],
    "files": [
      {
        "name": "ash-glow-navbar.tsx",
        "type": "components:ui"
      }
    ]
  },
  "finance-bento": {
    "name": "finance-bento",
    "category": "Data Display",
    "title": "Finance Bento",
    "description": "Dark personal-finance bento dashboard for fiat, stocks, and crypto with animated dot-matrix net-worth counter, stream chart, allocation half-gauge, KPI tiles, mirrored cash flow waves, crypto sparklines, and weekly stock bars.",
    "variants": [
      "default"
    ],
    "dependencies": [],
    "registryDependencies": [],
    "usage": "import { FinanceBento, FINANCE_BENTO_DEMO_DATA, FINANCE_BENTO_DEMO_AVATAR } from \"@/components/ui/finance-bento\";\n\nexport function FinanceBentoDemo() {\n  return (\n    <FinanceBento\n      className=\"mx-auto max-w-[1320px]\"\n      data={FINANCE_BENTO_DEMO_DATA}\n      title=\"Overview\"\n      subtitle=\"Updated today, 09:41\"\n      avatar={FINANCE_BENTO_DEMO_AVATAR}\n      avatarAlt=\"Profile\"\n    />\n  );\n}",
    "props": [
      {
        "name": "data",
        "type": "FinanceBentoData",
        "defaultValue": "FINANCE_BENTO_DEMO_DATA",
        "description": "Month-end balances history, upcoming payments, goals, cash flow waves, crypto OHLC rows, and weekly stock volume."
      },
      {
        "name": "title",
        "type": "string",
        "defaultValue": "\"Overview\"",
        "description": "Main dashboard header title."
      },
      {
        "name": "subtitle",
        "type": "string",
        "defaultValue": "\"Updated today, 09:41\"",
        "description": "Secondary status timestamp shown beside the title."
      },
      {
        "name": "avatar",
        "type": "string",
        "description": "Optional profile avatar image URL or data URI."
      },
      {
        "name": "avatarAlt",
        "type": "string",
        "defaultValue": "\"Profile\"",
        "description": "Accessible alt text for the profile avatar."
      },
      {
        "name": "credit",
        "type": "boolean",
        "defaultValue": "false",
        "description": "Show the optional attribution badge beneath the bento grid."
      },
      {
        "name": "className",
        "type": "string",
        "description": "Additional classes applied to the root container."
      },
      {
        "name": "style",
        "type": "React.CSSProperties",
        "description": "Optional inline styles on the root container."
      }
    ],
    "tags": [
      "finance",
      "bento",
      "dashboard",
      "charts",
      "crypto",
      "stocks",
      "portfolio",
      "data-display",
      "svg",
      "dark"
    ],
    "files": [
      {
        "name": "finance-bento.tsx",
        "type": "components:ui"
      }
    ]
  },
  "avatar-group": {
    "name": "avatar-group",
    "category": "Data Display",
    "title": "Avatar Group",
    "description": "Overlapping avatar stack with spring-loaded lift animation, dynamic z-index elevation, accessible keyboard/hover tooltips, and invertible overlap order.",
    "variants": [
      "default",
      "inverted",
      "compact"
    ],
    "dependencies": [
      "motion"
    ],
    "registryDependencies": [],
    "usage": "import { Avatar, AvatarFallback, AvatarImage } from \"@/components/ui/avatar\";\nimport { AvatarGroup, AvatarGroupTooltip, AVATAR_GROUP_DEMO_ITEMS } from \"@/components/ui/avatar-group\";\n\nexport function AvatarGroupDemo() {\n  return (\n    <AvatarGroup className=\"h-12 -space-x-3\">\n      {AVATAR_GROUP_DEMO_ITEMS.map((avatar, index) => (\n        <Avatar key={index} className=\"size-12 border-2 border-background\">\n          <AvatarImage src={avatar.src} alt={avatar.tooltip} />\n          <AvatarFallback>{avatar.fallback}</AvatarFallback>\n          <AvatarGroupTooltip>\n            <p>{avatar.tooltip}</p>\n          </AvatarGroupTooltip>\n        </Avatar>\n      ))}\n    </AvatarGroup>\n  );\n}",
    "props": [
      {
        "name": "children",
        "type": "React.ReactElement[] | React.ReactNode",
        "description": "Avatar elements rendered inside the overlapping stack."
      },
      {
        "name": "invertOverlap",
        "type": "boolean",
        "defaultValue": "false",
        "description": "Invert stacking order so the leftmost avatar renders on top."
      },
      {
        "name": "translate",
        "type": "string | number",
        "defaultValue": "\"-30%\"",
        "description": "Vertical lift offset applied on hover or focus."
      },
      {
        "name": "transition",
        "type": "Transition",
        "defaultValue": "{ type: \"spring\", stiffness: 300, damping: 17 }",
        "description": "Motion spring transition for avatar lift."
      },
      {
        "name": "tooltipProps",
        "type": "Omit<TooltipProps, \"children\">",
        "defaultValue": "{ side: \"top\", sideOffset: 16 }",
        "description": "Placement side and offset forwarded to each avatar tooltip."
      },
      {
        "name": "className",
        "type": "string",
        "description": "Additional classes applied to the group container."
      }
    ],
    "tags": [
      "avatar",
      "avatar-group",
      "tooltip",
      "stack",
      "team",
      "users",
      "motion",
      "spring",
      "data-display"
    ],
    "files": [
      {
        "name": "avatar-group.tsx",
        "type": "components:ui"
      }
    ]
  },
  "animated-scroll": {
    "name": "animated-scroll",
    "category": "Media & Layout",
    "title": "Animated Scroll",
    "description": "Direction-aware split-screen curtain scroll showcase where opposing halves glide past one another via mouse wheel, keyboard arrows, floating rail controls, or autoplay.",
    "variants": [
      "default",
      "autoplay",
      "minimal"
    ],
    "dependencies": [
      "lucide-react"
    ],
    "registryDependencies": [],
    "usage": "import ScrollAdventure from \"@/components/ui/animated-scroll\";\n\nexport function AnimatedScrollDemo() {\n  return (\n    <div className=\"w-full h-screen\">\n      <ScrollAdventure />\n    </div>\n  );\n}",
    "props": [
      {
        "name": "pages",
        "type": "AnimatedScrollPage[]",
        "defaultValue": "ANIMATED_SCROLL_DEMO_PAGES",
        "description": "Slide definitions with alternating left/right background images and editorial content."
      },
      {
        "name": "initialPage",
        "type": "number",
        "defaultValue": "1",
        "description": "1-indexed initial active slide."
      },
      {
        "name": "durationMs",
        "type": "number",
        "defaultValue": "900",
        "description": "Transition duration in milliseconds for the opposing curtain panels."
      },
      {
        "name": "contained",
        "type": "boolean",
        "defaultValue": "false",
        "description": "Confine wheel and keyboard listeners to the component container instead of window."
      },
      {
        "name": "showControls",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Display the floating right-side rail dots, chevron buttons, and bottom page counter."
      },
      {
        "name": "autoPlay",
        "type": "boolean",
        "defaultValue": "false",
        "description": "Automatically cycle through slides, pausing on pointer hover."
      },
      {
        "name": "autoPlayIntervalMs",
        "type": "number",
        "defaultValue": "3800",
        "description": "Interval in milliseconds between autoplay transitions."
      },
      {
        "name": "onPageChange",
        "type": "(page: number) => void",
        "description": "Callback fired whenever the active 1-indexed page changes."
      }
    ],
    "tags": [
      "scroll",
      "split-screen",
      "curtain",
      "fullpage",
      "parallax",
      "editorial",
      "layout"
    ],
    "files": [
      {
        "name": "animated-scroll.tsx",
        "type": "components:ui"
      }
    ]
  },
  "source-stack": {
    "name": "source-stack",
    "category": "Data Display",
    "title": "Source Stack",
    "description": "Compact stack of overlapping citation badges that springs open into an interactive source preview card with directional transitions, keyboard navigation, and outbound links.",
    "variants": [
      "default",
      "expanded",
      "compact"
    ],
    "dependencies": [
      "motion",
      "lucide-react"
    ],
    "registryDependencies": [],
    "usage": "import { SourceStack } from \"@/components/ui/source-stack\";\n\nexport function SourceStackDemo() {\n  return <SourceStack />;\n}",
    "props": [
      {
        "name": "sources",
        "type": "readonly Citation[]",
        "defaultValue": "SOURCE_STACK_DEMO_SOURCES",
        "description": "Citation entries containing publisher, title, href, optional excerpt, icon, and brand color."
      },
      {
        "name": "defaultOpen",
        "type": "boolean",
        "defaultValue": "false",
        "description": "Initial expanded state of the stack."
      },
      {
        "name": "defaultIndex",
        "type": "number",
        "defaultValue": "0",
        "description": "Initial active source index."
      },
      {
        "name": "label",
        "type": "string",
        "defaultValue": "\"Sources\"",
        "description": "Plural label displayed beside the source count when collapsed."
      },
      {
        "name": "showExcerpt",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Show the citation excerpt snippet inside the expanded preview card."
      },
      {
        "name": "newTab",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Open outbound source links in a new browser tab."
      },
      {
        "name": "iconSize",
        "type": "number",
        "defaultValue": "30",
        "description": "Diameter in pixels of each circular publisher badge."
      },
      {
        "name": "overlap",
        "type": "number",
        "defaultValue": "9",
        "description": "Pixel overlap between adjacent badges when collapsed."
      },
      {
        "name": "width",
        "type": "number",
        "defaultValue": "332",
        "description": "Width in pixels of the expanded source preview panel."
      },
      {
        "name": "radius",
        "type": "number",
        "defaultValue": "22",
        "description": "Outer border radius in pixels when expanded."
      },
      {
        "name": "duration",
        "type": "number",
        "defaultValue": "340",
        "description": "Spring transition duration in milliseconds."
      },
      {
        "name": "surfaceColor",
        "type": "string",
        "defaultValue": "\"light-dark(#f5f5f6, #19191b)\"",
        "description": "CSS surface background color supporting light-dark()."
      },
      {
        "name": "color",
        "type": "string",
        "defaultValue": "\"light-dark(#18181b, #fafafa)\"",
        "description": "CSS foreground ink color supporting light-dark()."
      },
      {
        "name": "onOpenChange",
        "type": "(open: boolean) => void",
        "description": "Callback fired when the stack expands or collapses."
      },
      {
        "name": "onSourceChange",
        "type": "(index: number, source: Citation) => void",
        "description": "Callback fired when the selected source changes."
      }
    ],
    "tags": [
      "citations",
      "sources",
      "stack",
      "ai",
      "references",
      "popover",
      "motion",
      "data-display"
    ],
    "files": [
      {
        "name": "source-stack.tsx",
        "type": "components:ui"
      }
    ]
  },
  "radial-bloom-menu": {
    "name": "radial-bloom-menu",
    "category": "Navigation",
    "title": "Radial Bloom Menu",
    "description": "Minimalist circular 3-bar hamburger that smoothly morphs leftward or rightward into a rounded squircle card with huge watermark-faded typography that lifts into bright focus with colored blur glow on hover.",
    "variants": [
      "right",
      "left",
      "light",
      "minimal"
    ],
    "dependencies": [
      "motion",
      "lucide-react"
    ],
    "registryDependencies": [],
    "usage": "import { RadialBloomMenu } from \"@/components/ui/radial-bloom-menu\";\n\nexport function RadialBloomMenuDemo() {\n  return (\n    <div className=\"flex w-full justify-end p-6\">\n      <RadialBloomMenu align=\"right\" defaultOpen />\n    </div>\n  );\n}",
    "props": [
      {
        "name": "items",
        "type": "RadialMenuItem[]",
        "defaultValue": "RADIAL_BLOOM_DEMO_ITEMS",
        "description": "Navigation items with label, optional href, description, routeHint, and hover accent hex."
      },
      {
        "name": "align",
        "type": "\"right\" | \"left\"",
        "defaultValue": "\"right\"",
        "description": "Trigger anchor side. \"right\" blooms leftward; \"left\" blooms rightward."
      },
      {
        "name": "surface",
        "type": "\"dark\" | \"light\"",
        "defaultValue": "\"dark\"",
        "description": "Surface palette for the circular trigger and expanded panel."
      },
      {
        "name": "accentColor",
        "type": "string",
        "defaultValue": "\"#7c3aed\"",
        "description": "Base colored tint used for the feathered bottom blur veil and ambient glow."
      },
      {
        "name": "defaultOpen",
        "type": "boolean",
        "defaultValue": "false",
        "description": "Initial expanded state when uncontrolled."
      },
      {
        "name": "open",
        "type": "boolean",
        "description": "Controlled expanded state."
      },
      {
        "name": "onOpenChange",
        "type": "(open: boolean) => void",
        "description": "Callback fired when the menu opens or closes."
      },
      {
        "name": "onSelect",
        "type": "(item: RadialMenuItem) => void",
        "description": "Optional callback fired when a navigation item is clicked."
      },
      {
        "name": "minimal",
        "type": "boolean",
        "defaultValue": "false",
        "description": "Pure monochrome minimalist mode disabling colored blur glow, arrow, and descriptions."
      },
      {
        "name": "contained",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Render inline inside a parent container (true) or fixed to viewport (false)."
      },
      {
        "name": "width",
        "type": "number",
        "defaultValue": "340",
        "description": "Width (in pixels) of the expanded squircle menu panel."
      },
      {
        "name": "showBottomVeil",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Display the solid-blur bottom mist tucking resting labels and the lower menu edge."
      },
      {
        "name": "showAmbientBloom",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Display the drifting radial accent glow and trigger ring echo on hover/focus."
      },
      {
        "name": "brandLabel",
        "type": "string",
        "defaultValue": "\"Navigation\"",
        "description": "Small mono heading beside the circular toggle inside the open panel."
      },
      {
        "name": "footerLabel",
        "type": "string",
        "defaultValue": "\"ESC to close\"",
        "description": "Quiet hint rendered along the bottom-left edge of the menu."
      }
    ],
    "tags": [
      "hamburger",
      "menu",
      "navigation",
      "radial",
      "clip-path",
      "blur",
      "spotlight",
      "motion"
    ],
    "files": [
      {
        "name": "radial-bloom-menu.tsx",
        "type": "components:ui"
      }
    ]
  },
  "morph-product-card": {
    "name": "morph-product-card",
    "category": "Data Display",
    "title": "Morph Product Card",
    "description": "Compact product teaser card whose background smoothly grows on click while gliding the hero image into a swipeable horizontal scroll gallery and unfolding finishes, specs, and purchase actions.",
    "variants": [
      "default",
      "expanded",
      "light"
    ],
    "dependencies": [
      "motion",
      "lucide-react"
    ],
    "registryDependencies": [],
    "usage": "import { MorphProductCard } from \"@/components/ui/morph-product-card\";\n\nexport function MorphProductCardDemo() {\n  return (\n    <div className=\"flex w-full items-center justify-center py-8 px-4\">\n      <MorphProductCard />\n    </div>\n  );\n}",
    "props": [
      {
        "name": "product",
        "type": "MorphProductData",
        "defaultValue": "MORPH_PRODUCT_DEMO_DATA",
        "description": "Product metadata, gallery images, finish swatches, and spec chips."
      },
      {
        "name": "surface",
        "type": "\"dark\" | \"light\"",
        "defaultValue": "\"dark\"",
        "description": "Surface palette for the compact and expanded card states."
      },
      {
        "name": "defaultOpen",
        "type": "boolean",
        "defaultValue": "false",
        "description": "Initial expanded state when uncontrolled."
      },
      {
        "name": "open",
        "type": "boolean",
        "description": "Controlled expanded state."
      },
      {
        "name": "onOpenChange",
        "type": "(open: boolean) => void",
        "description": "Callback fired when the card expands or collapses."
      },
      {
        "name": "onAddToBag",
        "type": "(product: MorphProductData, finish: ProductFinish) => void",
        "description": "Callback fired when the user clicks Add to Bag."
      },
      {
        "name": "showAmbientGlow",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Show a soft ambient glow tinted by the selected finish swatch."
      },
      {
        "name": "closeOnOutsideClick",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Collapse the expanded card when clicking outside."
      }
    ],
    "tags": [
      "product",
      "card",
      "ecommerce",
      "morph",
      "expand",
      "gallery",
      "scroll",
      "motion",
      "data-display"
    ],
    "files": [
      {
        "name": "morph-product-card.tsx",
        "type": "components:ui"
      }
    ]
  },
  "morph-action-button": {
    "name": "morph-action-button",
    "category": "Actions",
    "title": "Morph Action Button",
    "description": "4-state morphing pill button whose inset arrow stub seamlessly expands leftward on hover, then morphs into a solid loading spinner and animated checkmark on click.",
    "variants": [
      "default",
      "obsidian",
      "emerald",
      "cobalt"
    ],
    "dependencies": [
      "motion"
    ],
    "registryDependencies": [],
    "usage": "import { MorphActionButton } from \"@/components/ui/morph-action-button\";\n\nexport function MorphActionButtonDemo() {\n  return (\n    <div className=\"flex w-full items-center justify-center py-8 px-4\">\n      <MorphActionButton label=\"Continue\" hoverLabel=\"Continue\" />\n    </div>\n  );\n}",
    "props": [
      {
        "name": "label",
        "type": "string",
        "defaultValue": "\"Continue\"",
        "description": "Idle text displayed on the left side of the pill."
      },
      {
        "name": "hoverLabel",
        "type": "string",
        "defaultValue": "label",
        "description": "Centered dark text revealed inside the expanded white capsule on hover or focus."
      },
      {
        "name": "variant",
        "type": "\"default\" | \"obsidian\" | \"emerald\" | \"cobalt\"",
        "defaultValue": "\"default\"",
        "description": "Preset accent palette for the pill surface."
      },
      {
        "name": "accentColor",
        "type": "string",
        "defaultValue": "\"#F36A3E\"",
        "description": "Custom pill accent background color overriding the variant preset."
      },
      {
        "name": "size",
        "type": "\"sm\" | \"md\" | \"lg\"",
        "defaultValue": "\"md\"",
        "description": "Height, intrinsic minimum width, and icon scale preset."
      },
      {
        "name": "status",
        "type": "\"idle\" | \"loading\" | \"success\"",
        "description": "Controlled lifecycle status for externally managed async flows."
      },
      {
        "name": "onStatusChange",
        "type": "(status: MorphActionStatus) => void",
        "description": "Callback fired whenever the button status transitions."
      },
      {
        "name": "onAction",
        "type": "() => Promise<void> | void",
        "description": "Action handler triggered on click; returning a Promise holds loading until it resolves."
      },
      {
        "name": "loadingDuration",
        "type": "number",
        "defaultValue": "1400",
        "description": "Loading spinner duration in ms when onAction is synchronous."
      },
      {
        "name": "successDuration",
        "type": "number",
        "defaultValue": "1800",
        "description": "Success checkmark hold duration in ms before auto-resetting."
      },
      {
        "name": "autoReset",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Automatically return to idle after the success checkmark completes."
      }
    ],
    "tags": [
      "button",
      "morph",
      "pill",
      "loading",
      "success",
      "action",
      "micro-interaction",
      "motion"
    ],
    "files": [
      {
        "name": "morph-action-button.tsx",
        "type": "components:ui"
      }
    ]
  },
  "equation-synthesis-hero": {
    "name": "equation-synthesis-hero",
    "category": "Heroes",
    "title": "Equation Synthesis Hero",
    "description": "Asymmetric monochrome hero where 24 mathematical equations type simultaneously in place—one per text label, readout, graph, button, badge, and switch—and morph into the live hero.",
    "variants": [
      "dark",
      "light"
    ],
    "dependencies": [
      "motion",
      "lucide-react"
    ],
    "registryDependencies": [],
    "usage": "import { EquationSynthesisHero } from \"@/components/ui/equation-synthesis-hero\";\n\nexport function EquationSynthesisHeroDemo() {\n  return <EquationSynthesisHero height={540} variant=\"dark\" />;\n}",
    "props": [
      {
        "name": "variant",
        "type": "\"dark\" | \"light\"",
        "defaultValue": "\"dark\"",
        "description": "Pure monochrome surface preset."
      },
      {
        "name": "brand",
        "type": "string",
        "defaultValue": "\"KILO / STUDIO\"",
        "description": "Top-left brand mark label."
      },
      {
        "name": "headline",
        "type": "string",
        "defaultValue": "\"Build interfaces that compute.\"",
        "description": "Display headline revealed when its equation resolves."
      },
      {
        "name": "subheadline",
        "type": "string",
        "defaultValue": "\"Zero-runtime monochrome primitives...\"",
        "description": "Editorial copy revealed when its equation resolves."
      },
      {
        "name": "ctaLabel",
        "type": "string",
        "defaultValue": "\"Start Building\"",
        "description": "Primary inverted monochrome CTA button label."
      },
      {
        "name": "height",
        "type": "number | string",
        "defaultValue": "540",
        "description": "Minimum height of the hero section."
      },
      {
        "name": "typingSpeed",
        "type": "number",
        "defaultValue": "1",
        "description": "Typing speed multiplier from 0.5 to 2.5."
      },
      {
        "name": "autoplay",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Automatically run parallel equation synthesis on mount."
      },
      {
        "name": "showNav",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Display top navigation bar with f(x) and replay controls."
      }
    ],
    "tags": [
      "hero",
      "monochrome",
      "minimal",
      "math",
      "equations",
      "morph",
      "typing",
      "bento",
      "motion"
    ],
    "files": [
      {
        "name": "equation-synthesis-hero.tsx",
        "type": "components:ui"
      }
    ]
  },
  "camera-choreography-hero": {
    "name": "camera-choreography-hero",
    "category": "Heroes",
    "title": "Camera Choreography Hero",
    "description": "Pure scroll-driven 6-act Vercel Geist camera stage with velocity-based directional SVG motion blur: corporate hero panning right to Kilo UI logo + Creative Components, morphing into oversized white text, zooming into its center letter to flood pure white, assembling a monochrome white-theme Finance Bento live on scroll, then dynamically panning into EdgeBlurMarqueeHero (3 rows) and AsteroidBeltPlanet.",
    "variants": [
      "default"
    ],
    "dependencies": [
      "motion",
      "lucide-react",
      "three"
    ],
    "registryDependencies": [
      "edge-blur-marquee-hero",
      "asteroid-belt-planet"
    ],
    "usage": "import { CameraChoreographyHero } from \"@/components/ui/camera-choreography-hero\";\n\nexport function CameraChoreographyHeroDemo() {\n  return (\n    <CameraChoreographyHero\n      motionBlur={1}\n      damping={9}\n      runwayScale={1000}\n      contained\n      height={600}\n      showProgress\n    />\n  );\n}",
    "props": [
      {
        "name": "brand",
        "type": "string",
        "defaultValue": "\"KILO UI\"",
        "description": "Top-left brand mark rendered next to the Kilo UI K/ logo."
      },
      {
        "name": "headline",
        "type": "string",
        "defaultValue": "\"Interfaces built for motion.\"",
        "description": "Main corporate display headline for Act 1."
      },
      {
        "name": "subheadline",
        "type": "string",
        "description": "Supporting copy under the Act 1 headline."
      },
      {
        "name": "cliCommand",
        "type": "string",
        "defaultValue": "\"npx @kilo-ui/cli init\"",
        "description": "Copyable CLI snippet beside the primary CTA."
      },
      {
        "name": "tagline",
        "type": "string",
        "defaultValue": "\"Creative Components\"",
        "description": "Centered lockup text beside the Kilo UI logo after panning right."
      },
      {
        "name": "zoomWord",
        "type": "string",
        "defaultValue": "\"BUILD\"",
        "description": "Monumental white display word zoomed into via its center letter stem to flood pure white."
      },
      {
        "name": "ctaLabel",
        "type": "string",
        "defaultValue": "\"Explore Components\"",
        "description": "Primary inverted monochrome CTA label."
      },
      {
        "name": "onCtaClick",
        "type": "() => void",
        "description": "Callback fired when clicking the primary CTA."
      },
      {
        "name": "motionBlur",
        "type": "number",
        "defaultValue": "1",
        "description": "Directional SVG motion blur intensity during fast camera pans (0 disables)."
      },
      {
        "name": "damping",
        "type": "number",
        "defaultValue": "9",
        "description": "Scroll inertia damping factor (4 = silky cinematic, 16 = snappy)."
      },
      {
        "name": "runwayScale",
        "type": "number",
        "defaultValue": "1000",
        "description": "Scroll runway length in percent/vh (600 to 1400)."
      },
      {
        "name": "contained",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Use an internal scrollable runway (true) or full-page scroll (false)."
      },
      {
        "name": "height",
        "type": "number | string",
        "defaultValue": "600",
        "description": "Container height when contained is true."
      },
      {
        "name": "showProgress",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Show the whisper-thin 1px top scroll hairline and minimal act counter."
      }
    ],
    "tags": [
      "hero",
      "vercel",
      "geist",
      "scroll",
      "camera",
      "pan",
      "zoom",
      "motion-blur",
      "finance-bento",
      "edge-blur-marquee-hero",
      "asteroid-belt-planet"
    ],
    "files": [
      {
        "name": "camera-choreography-hero.tsx",
        "type": "components:ui"
      }
    ]
  },
  "elastic-typing-cursor": {
    "name": "elastic-typing-cursor",
    "category": "Typing Cursor",
    "title": "Elastic Pill Cursor",
    "description": "Thick horizontal typing cursor that stretches into an exact-color clip-path highlight pill across the active typing burst and elastically shrinks back on pause.",
    "variants": [
      "light",
      "dark"
    ],
    "dependencies": [
      "motion"
    ],
    "registryDependencies": [],
    "usage": "import { ElasticTypingCursor } from \"@/components/ui/elastic-typing-cursor\";\n\nexport function ElasticPillCursorDemo() {\n  return (\n    <ElasticTypingCursor\n      theme=\"light\"\n      backgroundColor=\"#ffffff\"\n      textColor=\"#09090b\"\n      highlightColor=\"#000000\"\n      highlightTextColor=\"#ffffff\"\n    />\n  );\n}",
    "props": [
      {
        "name": "highlightColor",
        "type": "string",
        "defaultValue": "\"#000000\"",
        "description": "Active highlight pill background color."
      },
      {
        "name": "highlightTextColor",
        "type": "string",
        "defaultValue": "\"#ffffff\"",
        "description": "Active highlight pill text color."
      },
      {
        "name": "pillRadius",
        "type": "number",
        "defaultValue": "8",
        "description": "Active pill corner radius in px (0 to 24)."
      },
      {
        "name": "placeholder",
        "type": "string",
        "defaultValue": "\"Type fast — try 'elephant'...\"",
        "description": "Placeholder text shown when empty."
      },
      {
        "name": "theme",
        "type": "\"light\" | \"dark\"",
        "defaultValue": "\"light\"",
        "description": "Color theme preset: light or dark."
      },
      {
        "name": "backgroundColor",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Card surface background color (hex/CSS)."
      },
      {
        "name": "textColor",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Main settled text color."
      },
      {
        "name": "placeholderColor",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Placeholder text color."
      },
      {
        "name": "borderColor",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Card resting border color."
      },
      {
        "name": "cursorColor",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Idle horizontal bar / cursor color."
      },
      {
        "name": "fontSize",
        "type": "number",
        "defaultValue": "28",
        "description": "Font size in px (18 to 48)."
      },
      {
        "name": "borderRadius",
        "type": "number",
        "defaultValue": "16",
        "description": "Card outer border radius in px (0 to 32)."
      },
      {
        "name": "cursorWidth",
        "type": "number",
        "defaultValue": "18",
        "description": "Idle horizontal cursor bar width in px (8 to 36)."
      },
      {
        "name": "cursorThickness",
        "type": "number",
        "defaultValue": "4",
        "description": "Idle horizontal cursor bar thickness in px (2 to 10)."
      },
      {
        "name": "pauseDelay",
        "type": "number",
        "defaultValue": "420",
        "description": "Milliseconds of inactivity before the cursor settles back to idle."
      },
      {
        "name": "elasticity",
        "type": "number",
        "defaultValue": "1.0",
        "description": "Elastic spring bounce multiplier (0.4 to 1.8)."
      },
      {
        "name": "autoDemo",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Automatically types \"elephant\" on mount until custom text is entered."
      }
    ],
    "tags": [
      "typing-cursor",
      "cursor",
      "elastic",
      "pill",
      "input",
      "multiline"
    ],
    "files": [
      {
        "name": "elastic-typing-cursor.tsx",
        "type": "components:ui"
      }
    ]
  },
  "particle-forge-cursor": {
    "name": "particle-forge-cursor",
    "category": "Typing Cursor",
    "title": "Particle Forge Cursor",
    "description": "Samples each typed glyph via an offscreen canvas so micro-particles converge to assemble every letter, and shatters deleted characters outward on backspace.",
    "variants": [
      "light",
      "dark"
    ],
    "dependencies": [
      "motion"
    ],
    "registryDependencies": [
      "elastic-typing-cursor"
    ],
    "usage": "import { ParticleForgeCursor } from \"@/components/ui/particle-forge-cursor\";\n\nexport function ParticleForgeCursorDemo() {\n  return (\n    <ParticleForgeCursor\n      theme=\"light\"\n      particleCount={34}\n      particleSize={1.0}\n    />\n  );\n}",
    "props": [
      {
        "name": "particleColor",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Color of assembling and shattering glyph particles."
      },
      {
        "name": "particleCount",
        "type": "number",
        "defaultValue": "34",
        "description": "Particle count sampled per glyph (12 to 64)."
      },
      {
        "name": "particleSize",
        "type": "number",
        "defaultValue": "1.0",
        "description": "Particle radius multiplier (0.6 to 2.2)."
      },
      {
        "name": "placeholder",
        "type": "string",
        "defaultValue": "\"Type fast — try 'elephant'...\"",
        "description": "Placeholder text shown when empty."
      },
      {
        "name": "theme",
        "type": "\"light\" | \"dark\"",
        "defaultValue": "\"light\"",
        "description": "Color theme preset: light or dark."
      },
      {
        "name": "backgroundColor",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Card surface background color (hex/CSS)."
      },
      {
        "name": "textColor",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Main settled text color."
      },
      {
        "name": "placeholderColor",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Placeholder text color."
      },
      {
        "name": "borderColor",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Card resting border color."
      },
      {
        "name": "cursorColor",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Idle horizontal bar / cursor color."
      },
      {
        "name": "fontSize",
        "type": "number",
        "defaultValue": "28",
        "description": "Font size in px (18 to 48)."
      },
      {
        "name": "borderRadius",
        "type": "number",
        "defaultValue": "16",
        "description": "Card outer border radius in px (0 to 32)."
      },
      {
        "name": "cursorWidth",
        "type": "number",
        "defaultValue": "18",
        "description": "Idle horizontal cursor bar width in px (8 to 36)."
      },
      {
        "name": "cursorThickness",
        "type": "number",
        "defaultValue": "4",
        "description": "Idle horizontal cursor bar thickness in px (2 to 10)."
      },
      {
        "name": "pauseDelay",
        "type": "number",
        "defaultValue": "420",
        "description": "Milliseconds of inactivity before the cursor settles back to idle."
      },
      {
        "name": "elasticity",
        "type": "number",
        "defaultValue": "1.0",
        "description": "Elastic spring bounce multiplier (0.4 to 1.8)."
      },
      {
        "name": "autoDemo",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Automatically types \"elephant\" on mount until custom text is entered."
      }
    ],
    "tags": [
      "typing-cursor",
      "cursor",
      "particles",
      "canvas",
      "input",
      "multiline"
    ],
    "files": [
      {
        "name": "particle-forge-cursor.tsx",
        "type": "components:ui"
      }
    ]
  },
  "paper-engrave-cursor": {
    "name": "paper-engrave-cursor",
    "category": "Typing Cursor",
    "title": "Paper Engrave Cursor",
    "description": "Tactile letterpress typing surface with debossed text-shadow, card punch recoil, recessed canvas compression rings, dry fiber specks, and a slamming die-stamp cursor bar.",
    "variants": [
      "light",
      "dark"
    ],
    "dependencies": [
      "motion"
    ],
    "registryDependencies": [
      "elastic-typing-cursor"
    ],
    "usage": "import { PaperEngraveCursor } from \"@/components/ui/paper-engrave-cursor\";\n\nexport function PaperEngraveCursorDemo() {\n  return (\n    <PaperEngraveCursor\n      theme=\"light\"\n      punchIntensity={1.0}\n    />\n  );\n}",
    "props": [
      {
        "name": "effectColor",
        "type": "string",
        "defaultValue": "\"#786c5c\"",
        "description": "Deboss shockwave ring and dry fiber speck tint."
      },
      {
        "name": "punchIntensity",
        "type": "number",
        "defaultValue": "1.0",
        "description": "Physical recoil and deboss ring strength (0 to 2.0)."
      },
      {
        "name": "placeholder",
        "type": "string",
        "defaultValue": "\"Type fast — try 'elephant'...\"",
        "description": "Placeholder text shown when empty."
      },
      {
        "name": "theme",
        "type": "\"light\" | \"dark\"",
        "defaultValue": "\"light\"",
        "description": "Color theme preset: light or dark."
      },
      {
        "name": "backgroundColor",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Card surface background color (hex/CSS)."
      },
      {
        "name": "textColor",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Main settled text color."
      },
      {
        "name": "placeholderColor",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Placeholder text color."
      },
      {
        "name": "borderColor",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Card resting border color."
      },
      {
        "name": "cursorColor",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Idle horizontal bar / cursor color."
      },
      {
        "name": "fontSize",
        "type": "number",
        "defaultValue": "28",
        "description": "Font size in px (18 to 48)."
      },
      {
        "name": "borderRadius",
        "type": "number",
        "defaultValue": "16",
        "description": "Card outer border radius in px (0 to 32)."
      },
      {
        "name": "cursorWidth",
        "type": "number",
        "defaultValue": "18",
        "description": "Idle horizontal cursor bar width in px (8 to 36)."
      },
      {
        "name": "cursorThickness",
        "type": "number",
        "defaultValue": "4",
        "description": "Idle horizontal cursor bar thickness in px (2 to 10)."
      },
      {
        "name": "pauseDelay",
        "type": "number",
        "defaultValue": "420",
        "description": "Milliseconds of inactivity before the cursor settles back to idle."
      },
      {
        "name": "elasticity",
        "type": "number",
        "defaultValue": "1.0",
        "description": "Elastic spring bounce multiplier (0.4 to 1.8)."
      },
      {
        "name": "autoDemo",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Automatically types \"elephant\" on mount until custom text is entered."
      }
    ],
    "tags": [
      "typing-cursor",
      "cursor",
      "paper",
      "letterpress",
      "engrave",
      "stamp"
    ],
    "files": [
      {
        "name": "paper-engrave-cursor.tsx",
        "type": "components:ui"
      }
    ]
  },
  "ink-bleed-cursor": {
    "name": "ink-bleed-cursor",
    "category": "Typing Cursor",
    "title": "Ink Bleed Cursor",
    "description": "Fountain-pen style typing cursor where fresh glyphs settle from soft blur and scale while a capillary absorption ring blooms beneath each stroke.",
    "variants": [
      "light",
      "dark"
    ],
    "dependencies": [
      "motion"
    ],
    "registryDependencies": [
      "elastic-typing-cursor"
    ],
    "usage": "import { InkBleedCursor } from \"@/components/ui/ink-bleed-cursor\";\n\nexport function InkBleedCursorDemo() {\n  return <InkBleedCursor theme=\"light\" />;\n}",
    "props": [
      {
        "name": "effectColor",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Capillary ink absorption bloom color."
      },
      {
        "name": "placeholder",
        "type": "string",
        "defaultValue": "\"Type fast — try 'elephant'...\"",
        "description": "Placeholder text shown when empty."
      },
      {
        "name": "theme",
        "type": "\"light\" | \"dark\"",
        "defaultValue": "\"light\"",
        "description": "Color theme preset: light or dark."
      },
      {
        "name": "backgroundColor",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Card surface background color (hex/CSS)."
      },
      {
        "name": "textColor",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Main settled text color."
      },
      {
        "name": "placeholderColor",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Placeholder text color."
      },
      {
        "name": "borderColor",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Card resting border color."
      },
      {
        "name": "cursorColor",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Idle horizontal bar / cursor color."
      },
      {
        "name": "fontSize",
        "type": "number",
        "defaultValue": "28",
        "description": "Font size in px (18 to 48)."
      },
      {
        "name": "borderRadius",
        "type": "number",
        "defaultValue": "16",
        "description": "Card outer border radius in px (0 to 32)."
      },
      {
        "name": "cursorWidth",
        "type": "number",
        "defaultValue": "18",
        "description": "Idle horizontal cursor bar width in px (8 to 36)."
      },
      {
        "name": "cursorThickness",
        "type": "number",
        "defaultValue": "4",
        "description": "Idle horizontal cursor bar thickness in px (2 to 10)."
      },
      {
        "name": "pauseDelay",
        "type": "number",
        "defaultValue": "420",
        "description": "Milliseconds of inactivity before the cursor settles back to idle."
      },
      {
        "name": "elasticity",
        "type": "number",
        "defaultValue": "1.0",
        "description": "Elastic spring bounce multiplier (0.4 to 1.8)."
      },
      {
        "name": "autoDemo",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Automatically types \"elephant\" on mount until custom text is entered."
      }
    ],
    "tags": [
      "typing-cursor",
      "cursor",
      "ink",
      "blur",
      "input",
      "multiline"
    ],
    "files": [
      {
        "name": "ink-bleed-cursor.tsx",
        "type": "components:ui"
      }
    ]
  },
  "gravity-drop-cursor": {
    "name": "gravity-drop-cursor",
    "category": "Typing Cursor",
    "title": "Gravity Drop Cursor",
    "description": "Physics-weighted typing cursor where each letter drops into place with squash-and-stretch impact while the horizontal cursor bar dips and rebounds.",
    "variants": [
      "light",
      "dark"
    ],
    "dependencies": [
      "motion"
    ],
    "registryDependencies": [
      "elastic-typing-cursor"
    ],
    "usage": "import { GravityDropCursor } from \"@/components/ui/gravity-drop-cursor\";\n\nexport function GravityDropCursorDemo() {\n  return <GravityDropCursor theme=\"light\" dropHeight={20} />;\n}",
    "props": [
      {
        "name": "dropHeight",
        "type": "number",
        "defaultValue": "20",
        "description": "Initial vertical fall height in px (8 to 36)."
      },
      {
        "name": "placeholder",
        "type": "string",
        "defaultValue": "\"Type fast — try 'elephant'...\"",
        "description": "Placeholder text shown when empty."
      },
      {
        "name": "theme",
        "type": "\"light\" | \"dark\"",
        "defaultValue": "\"light\"",
        "description": "Color theme preset: light or dark."
      },
      {
        "name": "backgroundColor",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Card surface background color (hex/CSS)."
      },
      {
        "name": "textColor",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Main settled text color."
      },
      {
        "name": "placeholderColor",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Placeholder text color."
      },
      {
        "name": "borderColor",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Card resting border color."
      },
      {
        "name": "cursorColor",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Idle horizontal bar / cursor color."
      },
      {
        "name": "fontSize",
        "type": "number",
        "defaultValue": "28",
        "description": "Font size in px (18 to 48)."
      },
      {
        "name": "borderRadius",
        "type": "number",
        "defaultValue": "16",
        "description": "Card outer border radius in px (0 to 32)."
      },
      {
        "name": "cursorWidth",
        "type": "number",
        "defaultValue": "18",
        "description": "Idle horizontal cursor bar width in px (8 to 36)."
      },
      {
        "name": "cursorThickness",
        "type": "number",
        "defaultValue": "4",
        "description": "Idle horizontal cursor bar thickness in px (2 to 10)."
      },
      {
        "name": "pauseDelay",
        "type": "number",
        "defaultValue": "420",
        "description": "Milliseconds of inactivity before the cursor settles back to idle."
      },
      {
        "name": "elasticity",
        "type": "number",
        "defaultValue": "1.0",
        "description": "Elastic spring bounce multiplier (0.4 to 1.8)."
      },
      {
        "name": "autoDemo",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Automatically types \"elephant\" on mount until custom text is entered."
      }
    ],
    "tags": [
      "typing-cursor",
      "cursor",
      "gravity",
      "physics",
      "input",
      "multiline"
    ],
    "files": [
      {
        "name": "gravity-drop-cursor.tsx",
        "type": "components:ui"
      }
    ]
  },
  "laser-etch-cursor": {
    "name": "laser-etch-cursor",
    "category": "Typing Cursor",
    "title": "Laser Etch Cursor",
    "description": "High-precision thermal typing cursor where a vertical laser beam strikes each typed glyph, spraying sparks with customizable beam and spark core colors.",
    "variants": [
      "light",
      "dark"
    ],
    "dependencies": [
      "motion"
    ],
    "registryDependencies": [
      "elastic-typing-cursor"
    ],
    "usage": "import { LaserEtchCursor } from \"@/components/ui/laser-etch-cursor\";\n\nexport function LaserEtchCursorDemo() {\n  return (\n    <LaserEtchCursor\n      theme=\"dark\"\n      laserColor=\"#f97316\"\n      sparkColor=\"#fde047\"\n    />\n  );\n}",
    "props": [
      {
        "name": "laserColor",
        "type": "string",
        "defaultValue": "\"#f97316\"",
        "description": "Primary laser beam, diode dot, and thermal flash color."
      },
      {
        "name": "sparkColor",
        "type": "string",
        "defaultValue": "\"#fde047\"",
        "description": "Secondary hot spark core color."
      },
      {
        "name": "placeholder",
        "type": "string",
        "defaultValue": "\"Type fast — try 'elephant'...\"",
        "description": "Placeholder text shown when empty."
      },
      {
        "name": "theme",
        "type": "\"light\" | \"dark\"",
        "defaultValue": "\"light\"",
        "description": "Color theme preset: light or dark."
      },
      {
        "name": "backgroundColor",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Card surface background color (hex/CSS)."
      },
      {
        "name": "textColor",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Main settled text color."
      },
      {
        "name": "placeholderColor",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Placeholder text color."
      },
      {
        "name": "borderColor",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Card resting border color."
      },
      {
        "name": "cursorColor",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Idle horizontal bar / cursor color."
      },
      {
        "name": "fontSize",
        "type": "number",
        "defaultValue": "28",
        "description": "Font size in px (18 to 48)."
      },
      {
        "name": "borderRadius",
        "type": "number",
        "defaultValue": "16",
        "description": "Card outer border radius in px (0 to 32)."
      },
      {
        "name": "cursorWidth",
        "type": "number",
        "defaultValue": "18",
        "description": "Idle horizontal cursor bar width in px (8 to 36)."
      },
      {
        "name": "cursorThickness",
        "type": "number",
        "defaultValue": "4",
        "description": "Idle horizontal cursor bar thickness in px (2 to 10)."
      },
      {
        "name": "pauseDelay",
        "type": "number",
        "defaultValue": "420",
        "description": "Milliseconds of inactivity before the cursor settles back to idle."
      },
      {
        "name": "elasticity",
        "type": "number",
        "defaultValue": "1.0",
        "description": "Elastic spring bounce multiplier (0.4 to 1.8)."
      },
      {
        "name": "autoDemo",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Automatically types \"elephant\" on mount until custom text is entered."
      }
    ],
    "tags": [
      "typing-cursor",
      "cursor",
      "laser",
      "sparks",
      "input",
      "multiline"
    ],
    "files": [
      {
        "name": "laser-etch-cursor.tsx",
        "type": "components:ui"
      }
    ]
  },
  "kinetic-wave-cursor": {
    "name": "kinetic-wave-cursor",
    "category": "Typing Cursor",
    "title": "Kinetic Wave Cursor",
    "description": "Live sinusoidal canvas wave underline driven by typing speed that crests beneath newly typed characters and flattens back into a crisp horizontal bar on pause.",
    "variants": [
      "light",
      "dark"
    ],
    "dependencies": [
      "motion"
    ],
    "registryDependencies": [
      "elastic-typing-cursor"
    ],
    "usage": "import { KineticWaveCursor } from \"@/components/ui/kinetic-wave-cursor\";\n\nexport function KineticWaveCursorDemo() {\n  return <KineticWaveCursor theme=\"light\" waveAmplitude={4.6} />;\n}",
    "props": [
      {
        "name": "effectColor",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Wave stroke color."
      },
      {
        "name": "waveAmplitude",
        "type": "number",
        "defaultValue": "4.6",
        "description": "Peak wave height in px (1.5 to 10)."
      },
      {
        "name": "placeholder",
        "type": "string",
        "defaultValue": "\"Type fast — try 'elephant'...\"",
        "description": "Placeholder text shown when empty."
      },
      {
        "name": "theme",
        "type": "\"light\" | \"dark\"",
        "defaultValue": "\"light\"",
        "description": "Color theme preset: light or dark."
      },
      {
        "name": "backgroundColor",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Card surface background color (hex/CSS)."
      },
      {
        "name": "textColor",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Main settled text color."
      },
      {
        "name": "placeholderColor",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Placeholder text color."
      },
      {
        "name": "borderColor",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Card resting border color."
      },
      {
        "name": "cursorColor",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Idle horizontal bar / cursor color."
      },
      {
        "name": "fontSize",
        "type": "number",
        "defaultValue": "28",
        "description": "Font size in px (18 to 48)."
      },
      {
        "name": "borderRadius",
        "type": "number",
        "defaultValue": "16",
        "description": "Card outer border radius in px (0 to 32)."
      },
      {
        "name": "cursorWidth",
        "type": "number",
        "defaultValue": "18",
        "description": "Idle horizontal cursor bar width in px (8 to 36)."
      },
      {
        "name": "cursorThickness",
        "type": "number",
        "defaultValue": "4",
        "description": "Idle horizontal cursor bar thickness in px (2 to 10)."
      },
      {
        "name": "pauseDelay",
        "type": "number",
        "defaultValue": "420",
        "description": "Milliseconds of inactivity before the cursor settles back to idle."
      },
      {
        "name": "elasticity",
        "type": "number",
        "defaultValue": "1.0",
        "description": "Elastic spring bounce multiplier (0.4 to 1.8)."
      },
      {
        "name": "autoDemo",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Automatically types \"elephant\" on mount until custom text is entered."
      }
    ],
    "tags": [
      "typing-cursor",
      "cursor",
      "wave",
      "underline",
      "input",
      "multiline"
    ],
    "files": [
      {
        "name": "kinetic-wave-cursor.tsx",
        "type": "components:ui"
      }
    ]
  },
  "bracket-caliper-cursor": {
    "name": "bracket-caliper-cursor",
    "category": "Typing Cursor",
    "title": "Bracket Caliper Cursor",
    "description": "Drafting-style caliper jaws with serif ticks and a faint measuring hairline that expand around the active typing burst and zip shut into a horizontal cursor bar on pause.",
    "variants": [
      "light",
      "dark"
    ],
    "dependencies": [
      "motion"
    ],
    "registryDependencies": [
      "elastic-typing-cursor"
    ],
    "usage": "import { BracketCaliperCursor } from \"@/components/ui/bracket-caliper-cursor\";\n\nexport function BracketCaliperCursorDemo() {\n  return <BracketCaliperCursor theme=\"light\" />;\n}",
    "props": [
      {
        "name": "effectColor",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Drafting caliper jaws and hairline color."
      },
      {
        "name": "placeholder",
        "type": "string",
        "defaultValue": "\"Type fast — try 'elephant'...\"",
        "description": "Placeholder text shown when empty."
      },
      {
        "name": "theme",
        "type": "\"light\" | \"dark\"",
        "defaultValue": "\"light\"",
        "description": "Color theme preset: light or dark."
      },
      {
        "name": "backgroundColor",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Card surface background color (hex/CSS)."
      },
      {
        "name": "textColor",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Main settled text color."
      },
      {
        "name": "placeholderColor",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Placeholder text color."
      },
      {
        "name": "borderColor",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Card resting border color."
      },
      {
        "name": "cursorColor",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Idle horizontal bar / cursor color."
      },
      {
        "name": "fontSize",
        "type": "number",
        "defaultValue": "28",
        "description": "Font size in px (18 to 48)."
      },
      {
        "name": "borderRadius",
        "type": "number",
        "defaultValue": "16",
        "description": "Card outer border radius in px (0 to 32)."
      },
      {
        "name": "cursorWidth",
        "type": "number",
        "defaultValue": "18",
        "description": "Idle horizontal cursor bar width in px (8 to 36)."
      },
      {
        "name": "cursorThickness",
        "type": "number",
        "defaultValue": "4",
        "description": "Idle horizontal cursor bar thickness in px (2 to 10)."
      },
      {
        "name": "pauseDelay",
        "type": "number",
        "defaultValue": "420",
        "description": "Milliseconds of inactivity before the cursor settles back to idle."
      },
      {
        "name": "elasticity",
        "type": "number",
        "defaultValue": "1.0",
        "description": "Elastic spring bounce multiplier (0.4 to 1.8)."
      },
      {
        "name": "autoDemo",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Automatically types \"elephant\" on mount until custom text is entered."
      }
    ],
    "tags": [
      "typing-cursor",
      "cursor",
      "caliper",
      "bracket",
      "input",
      "multiline"
    ],
    "files": [
      {
        "name": "bracket-caliper-cursor.tsx",
        "type": "components:ui"
      }
    ]
  },
  "kinetic-squash-cursor": {
    "name": "kinetic-squash-cursor",
    "category": "Typing Cursor",
    "title": "Kinetic Squash Cursor",
    "description": "Velocity-reactive rubber squash-and-stretch typing cursor where fast keystrokes deform glyphs proportionally while the horizontal bar stretches and snaps back.",
    "variants": [
      "light",
      "dark"
    ],
    "dependencies": [
      "motion"
    ],
    "registryDependencies": [
      "elastic-typing-cursor"
    ],
    "usage": "import { KineticSquashCursor } from \"@/components/ui/kinetic-squash-cursor\";\n\nexport function KineticSquashCursorDemo() {\n  return <KineticSquashCursor theme=\"light\" elasticity={1.2} />;\n}",
    "props": [
      {
        "name": "placeholder",
        "type": "string",
        "defaultValue": "\"Type fast — try 'elephant'...\"",
        "description": "Placeholder text shown when empty."
      },
      {
        "name": "theme",
        "type": "\"light\" | \"dark\"",
        "defaultValue": "\"light\"",
        "description": "Color theme preset: light or dark."
      },
      {
        "name": "backgroundColor",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Card surface background color (hex/CSS)."
      },
      {
        "name": "textColor",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Main settled text color."
      },
      {
        "name": "placeholderColor",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Placeholder text color."
      },
      {
        "name": "borderColor",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Card resting border color."
      },
      {
        "name": "cursorColor",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Idle horizontal bar / cursor color."
      },
      {
        "name": "fontSize",
        "type": "number",
        "defaultValue": "28",
        "description": "Font size in px (18 to 48)."
      },
      {
        "name": "borderRadius",
        "type": "number",
        "defaultValue": "16",
        "description": "Card outer border radius in px (0 to 32)."
      },
      {
        "name": "cursorWidth",
        "type": "number",
        "defaultValue": "18",
        "description": "Idle horizontal cursor bar width in px (8 to 36)."
      },
      {
        "name": "cursorThickness",
        "type": "number",
        "defaultValue": "4",
        "description": "Idle horizontal cursor bar thickness in px (2 to 10)."
      },
      {
        "name": "pauseDelay",
        "type": "number",
        "defaultValue": "420",
        "description": "Milliseconds of inactivity before the cursor settles back to idle."
      },
      {
        "name": "elasticity",
        "type": "number",
        "defaultValue": "1.0",
        "description": "Elastic spring bounce multiplier (0.4 to 1.8)."
      },
      {
        "name": "autoDemo",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Automatically types \"elephant\" on mount until custom text is entered."
      }
    ],
    "tags": [
      "typing-cursor",
      "cursor",
      "squash",
      "spring",
      "input",
      "multiline"
    ],
    "files": [
      {
        "name": "kinetic-squash-cursor.tsx",
        "type": "components:ui"
      }
    ]
  },
  "lineart-typing-cursor": {
    "name": "lineart-typing-cursor",
    "category": "Typing Cursor",
    "title": "Lineart Sketch Cursor",
    "description": "Minimal architectural pen-plotter typing cursor that traces each glyph contour with progressive vector lineart, drafting corner crosshairs, hollow-to-solid fill transitions, and subtle baseline ruler guides.",
    "variants": [
      "light",
      "dark"
    ],
    "dependencies": [
      "motion"
    ],
    "registryDependencies": [
      "elastic-typing-cursor"
    ],
    "usage": "import { LineartTypingCursor } from \"@/components/ui/lineart-typing-cursor\";\n\nexport function LineartTypingCursorDemo() {\n  return (\n    <LineartTypingCursor\n      theme=\"light\"\n      strokeWidth={1.1}\n    />\n  );\n}",
    "props": [
      {
        "name": "effectColor",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Lineart stroke, crosshair, and ruler guide color."
      },
      {
        "name": "strokeWidth",
        "type": "number",
        "defaultValue": "1.1",
        "description": "Outline stroke weight in px (0.5 to 2.5)."
      },
      {
        "name": "placeholder",
        "type": "string",
        "defaultValue": "\"Type fast — try 'elephant'...\"",
        "description": "Placeholder text shown when empty."
      },
      {
        "name": "theme",
        "type": "\"light\" | \"dark\"",
        "defaultValue": "\"light\"",
        "description": "Color theme preset: light or dark."
      },
      {
        "name": "backgroundColor",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Card surface background color (hex/CSS)."
      },
      {
        "name": "textColor",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Main settled text color."
      },
      {
        "name": "placeholderColor",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Placeholder text color."
      },
      {
        "name": "borderColor",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Card resting border color."
      },
      {
        "name": "cursorColor",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Idle horizontal bar / cursor color."
      },
      {
        "name": "fontSize",
        "type": "number",
        "defaultValue": "28",
        "description": "Font size in px (18 to 48)."
      },
      {
        "name": "borderRadius",
        "type": "number",
        "defaultValue": "16",
        "description": "Card outer border radius in px (0 to 32)."
      },
      {
        "name": "cursorWidth",
        "type": "number",
        "defaultValue": "18",
        "description": "Idle horizontal cursor bar width in px (8 to 36)."
      },
      {
        "name": "cursorThickness",
        "type": "number",
        "defaultValue": "4",
        "description": "Idle horizontal cursor bar thickness in px (2 to 10)."
      },
      {
        "name": "pauseDelay",
        "type": "number",
        "defaultValue": "420",
        "description": "Milliseconds of inactivity before the cursor settles back to idle."
      },
      {
        "name": "elasticity",
        "type": "number",
        "defaultValue": "1.0",
        "description": "Elastic spring bounce multiplier (0.4 to 1.8)."
      },
      {
        "name": "autoDemo",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Automatically types \"elephant\" on mount until custom text is entered."
      }
    ],
    "tags": [
      "typing-cursor",
      "cursor",
      "lineart",
      "sketch",
      "plotter",
      "outline",
      "minimal"
    ],
    "files": [
      {
        "name": "lineart-typing-cursor.tsx",
        "type": "components:ui"
      }
    ]
  },
  "split-flap-cursor": {
    "name": "split-flap-cursor",
    "category": "Typing Cursor",
    "title": "Split-Flap Cursor",
    "description": "Minimal departure-board typing cursor where every letter flips forward along a 3D midline hinge with a razor-thin horizontal seam flash and dual-plate cursor bar.",
    "variants": [
      "light",
      "dark"
    ],
    "dependencies": [
      "motion"
    ],
    "registryDependencies": [
      "elastic-typing-cursor"
    ],
    "usage": "import { SplitFlapCursor } from \"@/components/ui/split-flap-cursor\";\n\nexport function SplitFlapCursorDemo() {\n  return <SplitFlapCursor theme=\"light\" />;\n}",
    "props": [
      {
        "name": "effectColor",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Hinge seam flash tint."
      },
      {
        "name": "placeholder",
        "type": "string",
        "defaultValue": "\"Type fast — try 'elephant'...\"",
        "description": "Placeholder text shown when empty."
      },
      {
        "name": "theme",
        "type": "\"light\" | \"dark\"",
        "defaultValue": "\"light\"",
        "description": "Color theme preset: light or dark."
      },
      {
        "name": "backgroundColor",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Card surface background color (hex/CSS)."
      },
      {
        "name": "textColor",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Main settled text color."
      },
      {
        "name": "placeholderColor",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Placeholder text color."
      },
      {
        "name": "borderColor",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Card resting border color."
      },
      {
        "name": "cursorColor",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Idle horizontal bar / cursor color."
      },
      {
        "name": "fontSize",
        "type": "number",
        "defaultValue": "28",
        "description": "Font size in px (18 to 48)."
      },
      {
        "name": "borderRadius",
        "type": "number",
        "defaultValue": "16",
        "description": "Card outer border radius in px (0 to 32)."
      },
      {
        "name": "cursorWidth",
        "type": "number",
        "defaultValue": "18",
        "description": "Idle horizontal cursor bar width in px (8 to 36)."
      },
      {
        "name": "cursorThickness",
        "type": "number",
        "defaultValue": "4",
        "description": "Idle horizontal cursor bar thickness in px (2 to 10)."
      },
      {
        "name": "pauseDelay",
        "type": "number",
        "defaultValue": "420",
        "description": "Milliseconds of inactivity before the cursor settles back to idle."
      },
      {
        "name": "elasticity",
        "type": "number",
        "defaultValue": "1.0",
        "description": "Elastic spring bounce multiplier (0.4 to 1.8)."
      },
      {
        "name": "autoDemo",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Automatically types \"elephant\" on mount until custom text is entered."
      }
    ],
    "tags": [
      "typing-cursor",
      "cursor",
      "split-flap",
      "flip",
      "3d",
      "minimal"
    ],
    "files": [
      {
        "name": "split-flap-cursor.tsx",
        "type": "components:ui"
      }
    ]
  },
  "cipher-decode-cursor": {
    "name": "cipher-decode-cursor",
    "category": "Typing Cursor",
    "title": "Cipher Decode Cursor",
    "description": "Clean cryptographic typing cursor where each typed glyph flickers briefly through minimal braille cipher frames before locking cleanly into the target character.",
    "variants": [
      "light",
      "dark"
    ],
    "dependencies": [
      "motion"
    ],
    "registryDependencies": [
      "elastic-typing-cursor"
    ],
    "usage": "import { CipherDecodeCursor } from \"@/components/ui/cipher-decode-cursor\";\n\nexport function CipherDecodeCursorDemo() {\n  return <CipherDecodeCursor theme=\"dark\" />;\n}",
    "props": [
      {
        "name": "effectColor",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Cipher braille flicker and active dot accent color."
      },
      {
        "name": "placeholder",
        "type": "string",
        "defaultValue": "\"Type fast — try 'elephant'...\"",
        "description": "Placeholder text shown when empty."
      },
      {
        "name": "theme",
        "type": "\"light\" | \"dark\"",
        "defaultValue": "\"light\"",
        "description": "Color theme preset: light or dark."
      },
      {
        "name": "backgroundColor",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Card surface background color (hex/CSS)."
      },
      {
        "name": "textColor",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Main settled text color."
      },
      {
        "name": "placeholderColor",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Placeholder text color."
      },
      {
        "name": "borderColor",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Card resting border color."
      },
      {
        "name": "cursorColor",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Idle horizontal bar / cursor color."
      },
      {
        "name": "fontSize",
        "type": "number",
        "defaultValue": "28",
        "description": "Font size in px (18 to 48)."
      },
      {
        "name": "borderRadius",
        "type": "number",
        "defaultValue": "16",
        "description": "Card outer border radius in px (0 to 32)."
      },
      {
        "name": "cursorWidth",
        "type": "number",
        "defaultValue": "18",
        "description": "Idle horizontal cursor bar width in px (8 to 36)."
      },
      {
        "name": "cursorThickness",
        "type": "number",
        "defaultValue": "4",
        "description": "Idle horizontal cursor bar thickness in px (2 to 10)."
      },
      {
        "name": "pauseDelay",
        "type": "number",
        "defaultValue": "420",
        "description": "Milliseconds of inactivity before the cursor settles back to idle."
      },
      {
        "name": "elasticity",
        "type": "number",
        "defaultValue": "1.0",
        "description": "Elastic spring bounce multiplier (0.4 to 1.8)."
      },
      {
        "name": "autoDemo",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Automatically types \"elephant\" on mount until custom text is entered."
      }
    ],
    "tags": [
      "typing-cursor",
      "cursor",
      "cipher",
      "decode",
      "braille",
      "minimal"
    ],
    "files": [
      {
        "name": "cipher-decode-cursor.tsx",
        "type": "components:ui"
      }
    ]
  },
  "tape-label-cursor": {
    "name": "tape-label-cursor",
    "category": "Typing Cursor",
    "title": "Tape Label Cursor",
    "description": "Precision label-maker typing cursor that extrudes a crisp sharp-edged tape strip behind each active word burst and fires a vertical guillotine cut-flash line on pause.",
    "variants": [
      "light",
      "dark"
    ],
    "dependencies": [
      "motion"
    ],
    "registryDependencies": [
      "elastic-typing-cursor"
    ],
    "usage": "import { TapeLabelCursor } from \"@/components/ui/tape-label-cursor\";\n\nexport function TapeLabelCursorDemo() {\n  return (\n    <TapeLabelCursor\n      theme=\"light\"\n      highlightColor=\"#000000\"\n      highlightTextColor=\"#ffffff\"\n    />\n  );\n}",
    "props": [
      {
        "name": "highlightColor",
        "type": "string",
        "defaultValue": "\"#000000\"",
        "description": "Active tape strip background color."
      },
      {
        "name": "highlightTextColor",
        "type": "string",
        "defaultValue": "\"#ffffff\"",
        "description": "Active tape strip text color."
      },
      {
        "name": "placeholder",
        "type": "string",
        "defaultValue": "\"Type fast — try 'elephant'...\"",
        "description": "Placeholder text shown when empty."
      },
      {
        "name": "theme",
        "type": "\"light\" | \"dark\"",
        "defaultValue": "\"light\"",
        "description": "Color theme preset: light or dark."
      },
      {
        "name": "backgroundColor",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Card surface background color (hex/CSS)."
      },
      {
        "name": "textColor",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Main settled text color."
      },
      {
        "name": "placeholderColor",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Placeholder text color."
      },
      {
        "name": "borderColor",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Card resting border color."
      },
      {
        "name": "cursorColor",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Idle horizontal bar / cursor color."
      },
      {
        "name": "fontSize",
        "type": "number",
        "defaultValue": "28",
        "description": "Font size in px (18 to 48)."
      },
      {
        "name": "borderRadius",
        "type": "number",
        "defaultValue": "16",
        "description": "Card outer border radius in px (0 to 32)."
      },
      {
        "name": "cursorWidth",
        "type": "number",
        "defaultValue": "18",
        "description": "Idle horizontal cursor bar width in px (8 to 36)."
      },
      {
        "name": "cursorThickness",
        "type": "number",
        "defaultValue": "4",
        "description": "Idle horizontal cursor bar thickness in px (2 to 10)."
      },
      {
        "name": "pauseDelay",
        "type": "number",
        "defaultValue": "420",
        "description": "Milliseconds of inactivity before the cursor settles back to idle."
      },
      {
        "name": "elasticity",
        "type": "number",
        "defaultValue": "1.0",
        "description": "Elastic spring bounce multiplier (0.4 to 1.8)."
      },
      {
        "name": "autoDemo",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Automatically types \"elephant\" on mount until custom text is entered."
      }
    ],
    "tags": [
      "typing-cursor",
      "cursor",
      "tape",
      "label",
      "clip-path",
      "minimal"
    ],
    "files": [
      {
        "name": "tape-label-cursor.tsx",
        "type": "components:ui"
      }
    ]
  },
  "echo-ripple-cursor": {
    "name": "echo-ripple-cursor",
    "category": "Typing Cursor",
    "title": "Echo Ripple Cursor",
    "description": "Calm minimal typing cursor that emits staggered concentric hairline rings from every keystroke while each letter blooms softly into focus.",
    "variants": [
      "light",
      "dark"
    ],
    "dependencies": [
      "motion"
    ],
    "registryDependencies": [
      "elastic-typing-cursor"
    ],
    "usage": "import { EchoRippleCursor } from \"@/components/ui/echo-ripple-cursor\";\n\nexport function EchoRippleCursorDemo() {\n  return <EchoRippleCursor theme=\"light\" />;\n}",
    "props": [
      {
        "name": "effectColor",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Concentric hairline ripple stroke color."
      },
      {
        "name": "placeholder",
        "type": "string",
        "defaultValue": "\"Type fast — try 'elephant'...\"",
        "description": "Placeholder text shown when empty."
      },
      {
        "name": "theme",
        "type": "\"light\" | \"dark\"",
        "defaultValue": "\"light\"",
        "description": "Color theme preset: light or dark."
      },
      {
        "name": "backgroundColor",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Card surface background color (hex/CSS)."
      },
      {
        "name": "textColor",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Main settled text color."
      },
      {
        "name": "placeholderColor",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Placeholder text color."
      },
      {
        "name": "borderColor",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Card resting border color."
      },
      {
        "name": "cursorColor",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Idle horizontal bar / cursor color."
      },
      {
        "name": "fontSize",
        "type": "number",
        "defaultValue": "28",
        "description": "Font size in px (18 to 48)."
      },
      {
        "name": "borderRadius",
        "type": "number",
        "defaultValue": "16",
        "description": "Card outer border radius in px (0 to 32)."
      },
      {
        "name": "cursorWidth",
        "type": "number",
        "defaultValue": "18",
        "description": "Idle horizontal cursor bar width in px (8 to 36)."
      },
      {
        "name": "cursorThickness",
        "type": "number",
        "defaultValue": "4",
        "description": "Idle horizontal cursor bar thickness in px (2 to 10)."
      },
      {
        "name": "pauseDelay",
        "type": "number",
        "defaultValue": "420",
        "description": "Milliseconds of inactivity before the cursor settles back to idle."
      },
      {
        "name": "elasticity",
        "type": "number",
        "defaultValue": "1.0",
        "description": "Elastic spring bounce multiplier (0.4 to 1.8)."
      },
      {
        "name": "autoDemo",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Automatically types \"elephant\" on mount until custom text is entered."
      }
    ],
    "tags": [
      "typing-cursor",
      "cursor",
      "echo",
      "ripple",
      "hairline",
      "minimal"
    ],
    "files": [
      {
        "name": "echo-ripple-cursor.tsx",
        "type": "components:ui"
      }
    ]
  },
  "wave-reveal": {
    "name": "wave-reveal",
    "category": "Data Display",
    "title": "Wave Reveal",
    "description": "Liquid chromatic wave transition with SVG lens displacement, rippling color crest, particle sparks, and drifting edge rim glow.",
    "variants": [
      "vertical",
      "horizontal",
      "center"
    ],
    "dependencies": [
      "motion",
      "clsx",
      "tailwind-merge"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { useState } from \"react\";\nimport { WaveReveal } from \"@/components/ui/wave-reveal\";\n\nexport function WaveRevealDemo() {\n  const [sent, setSent] = useState(false);\n\n  return (\n    <WaveReveal\n      revealed={sent}\n      className=\"w-72 rounded-2xl border border-border\"\n      revealedContent={\n        <div className=\"flex flex-col gap-3 p-5\">\n          <p className=\"text-sm font-medium\">Invite sent</p>\n          <button\n            type=\"button\"\n            onClick={() => setSent(false)}\n            className=\"h-10 rounded-full border border-border text-sm\"\n          >\n            Done\n          </button>\n        </div>\n      }\n    >\n      <div className=\"flex flex-col gap-3 p-5\">\n        <p className=\"text-sm font-medium\">Invite your team</p>\n        <button\n          type=\"button\"\n          onClick={() => setSent(true)}\n          className=\"h-10 rounded-full bg-primary text-sm text-primary-foreground\"\n        >\n          Send invite\n        </button>\n      </div>\n    </WaveReveal>\n  );\n}",
    "props": [
      {
        "name": "children",
        "type": "React.ReactNode",
        "required": true,
        "description": "The first screen, shown while revealed is false."
      },
      {
        "name": "revealedContent",
        "type": "React.ReactNode",
        "required": true,
        "description": "The screen the wave carries in when revealed turns true."
      },
      {
        "name": "revealed",
        "type": "boolean",
        "required": true,
        "description": "Which screen shows. Flip it to play the wave forward or back."
      },
      {
        "name": "type",
        "type": "\"vertical\" | \"horizontal\" | \"center\"",
        "defaultValue": "\"vertical\"",
        "description": "Shape of the wave front: vertical arc, horizontal arc, or expanding center ring."
      },
      {
        "name": "sourceRef",
        "type": "RefObject<HTMLElement | null>",
        "defaultValue": "undefined",
        "description": "Element the wave leaves from. Without it, leaves from the last pointer press inside."
      },
      {
        "name": "duration",
        "type": "number",
        "defaultValue": "1.6",
        "description": "Time the wave takes to cross the screen in seconds (gather and linger add ~1.3s)."
      },
      {
        "name": "colors",
        "type": "string[]",
        "defaultValue": "[\"#ffc915\", \"#7ec4ff\", \"#eb64a0\", \"#ffb07a\", \"#7fd9ee\"]",
        "description": "Colors of the wave band and drifting edge rim glow."
      },
      {
        "name": "distortion",
        "type": "number",
        "defaultValue": "26",
        "description": "How far the wave swells the screen under it in px. 0 disables SVG lens distortion."
      },
      {
        "name": "onRevealComplete",
        "type": "(revealed: boolean) => void",
        "defaultValue": "undefined",
        "description": "Called when a wave finishes, with the revealed value it carried in."
      }
    ],
    "tags": [
      "wave",
      "reveal",
      "transition",
      "distortion",
      "chromatic",
      "lens",
      "motion",
      "card",
      "ripple"
    ],
    "files": [
      {
        "name": "wave-reveal.tsx",
        "type": "components:ui"
      }
    ]
  },
  "noise-reveal": {
    "name": "noise-reveal",
    "category": "Media & Layout",
    "title": "Noise Reveal",
    "description": "WebGL image reveal driven by a 3D Perlin-noise dissolve mask and radial vertex wave displacement with viewport and manual triggers.",
    "variants": [
      "manual",
      "view"
    ],
    "dependencies": [
      "three",
      "@types/three",
      "clsx",
      "tailwind-merge"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { useState } from \"react\";\nimport { NoiseReveal } from \"@/components/ui/noise-reveal\";\n\nexport function NoiseRevealDemo() {\n  const [revealed, setRevealed] = useState(true);\n\n  return (\n    <div className=\"flex w-full flex-col items-center gap-4\">\n      <NoiseReveal\n        src=\"/images/sunflowers.jpg\"\n        alt=\"Sunflowers in sunlight\"\n        trigger=\"manual\"\n        revealed={revealed}\n        className=\"h-[300px] max-w-md rounded-xl overflow-hidden\"\n      />\n      <button\n        type=\"button\"\n        onClick={() => setRevealed(!revealed)}\n        className=\"rounded-md bg-foreground px-4 py-2 text-sm font-medium text-background transition-opacity hover:opacity-80\"\n      >\n        {revealed ? \"Hide\" : \"Reveal\"} image\n      </button>\n    </div>\n  );\n}",
    "props": [
      {
        "name": "src",
        "type": "string",
        "required": true,
        "description": "Image URL rendered inside the WebGL shader plane."
      },
      {
        "name": "alt",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Accessible label applied when provided (sets role=\"img\")."
      },
      {
        "name": "trigger",
        "type": "\"view\" | \"manual\"",
        "defaultValue": "\"view\"",
        "description": "Reveal trigger mode: once on viewport entry or controlled manually via revealed."
      },
      {
        "name": "revealed",
        "type": "boolean",
        "defaultValue": "false",
        "description": "Manual reveal state used when trigger=\"manual\" (supports re-hiding)."
      },
      {
        "name": "duration",
        "type": "number",
        "defaultValue": "1.5",
        "description": "Reveal animation duration in seconds."
      },
      {
        "name": "delay",
        "type": "number",
        "defaultValue": "0",
        "description": "Delay before revealing in seconds when trigger=\"view\"."
      },
      {
        "name": "className",
        "type": "string",
        "defaultValue": "\"\"",
        "description": "Additional CSS classes for the container element."
      }
    ],
    "tags": [
      "noise",
      "reveal",
      "webgl",
      "threejs",
      "shader",
      "perlin",
      "dissolve",
      "image",
      "transition"
    ],
    "files": [
      {
        "name": "noise-reveal.tsx",
        "type": "components:ui"
      }
    ]
  },
  "audio-geometry": {
    "name": "audio-geometry",
    "category": "Labs",
    "title": "Audio Geometry",
    "description": "Interactive acoustic visualizer and real Web Audio synthesizer player with radial frequency sculpture, waveform scrubbing, reverse playback, and three built-in musical tracks.",
    "variants": [
      "porsche-ds",
      "vercel-geist",
      "ft-origami"
    ],
    "dependencies": [
      "lucide-react",
      "clsx",
      "tailwind-merge"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { AudioGeometry } from \"@/components/ui/audio-geometry\";\n\nexport function Demo() {\n  return <AudioGeometry variant=\"porsche-ds\" preset=\"percussive-pulse\" />;\n}",
    "props": [
      {
        "name": "variant",
        "type": "\"porsche-ds\" | \"vercel-geist\" | \"ft-origami\"",
        "defaultValue": "\"porsche-ds\"",
        "description": "Kilo UI design-system instrument preset."
      },
      {
        "name": "preset",
        "type": "\"percussive-pulse\" | \"ambient-swell\" | \"polyrhythm\"",
        "defaultValue": "\"percussive-pulse\"",
        "description": "Built-in musical synthesizer loop."
      },
      {
        "name": "lookaheadMs",
        "type": "number",
        "defaultValue": "120",
        "description": "Anticipation window in milliseconds ahead of upcoming beats."
      },
      {
        "name": "reverse",
        "type": "boolean",
        "defaultValue": "false",
        "description": "Play audio and geometry backwards."
      },
      {
        "name": "reducedMotion",
        "type": "boolean",
        "defaultValue": "undefined",
        "description": "Optional override for reduced-motion behavior."
      }
    ],
    "tags": [
      "labs",
      "audio",
      "music",
      "visualizer",
      "waveform",
      "web-audio",
      "player"
    ],
    "files": [
      {
        "name": "audio-geometry.tsx",
        "type": "components:ui"
      }
    ]
  },
  "optical-budget": {
    "name": "optical-budget",
    "category": "Labs",
    "title": "Optical Budget",
    "description": "Adaptive smooth-scroll editorial feed that gently simplifies heavy cards during fast scrolls and restores crisp detail before the feed comes to rest.",
    "variants": [
      "artsy-palette",
      "vercel-geist",
      "google-m3"
    ],
    "dependencies": [
      "lucide-react",
      "clsx",
      "tailwind-merge"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { OpticalBudget } from \"@/components/ui/optical-budget\";\n\nexport function Demo() {\n  return <OpticalBudget variant=\"artsy-palette\" maxFrameWeight={95} />;\n}",
    "props": [
      {
        "name": "variant",
        "type": "\"artsy-palette\" | \"vercel-geist\" | \"google-m3\"",
        "defaultValue": "\"artsy-palette\"",
        "description": "Kilo UI design-system feed preset."
      },
      {
        "name": "maxFrameWeight",
        "type": "number",
        "defaultValue": "95",
        "description": "Visual complexity threshold before simplifying cards."
      },
      {
        "name": "reducedMotion",
        "type": "boolean",
        "defaultValue": "undefined",
        "description": "Optional override for reduced-motion behavior."
      }
    ],
    "tags": [
      "labs",
      "scroll",
      "feed",
      "performance",
      "editorial",
      "adaptive"
    ],
    "files": [
      {
        "name": "optical-budget.tsx",
        "type": "components:ui"
      }
    ]
  },
  "intent-map": {
    "name": "intent-map",
    "category": "Labs",
    "title": "Intent Map",
    "description": "Smart diagonal mega-menu navigation that anticipates cursor movement toward open submenus so flyouts never flicker or close prematurely.",
    "variants": [
      "github-primer",
      "vercel-geist",
      "palantir-blueprint"
    ],
    "dependencies": [
      "lucide-react",
      "clsx",
      "tailwind-merge"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { IntentMap } from \"@/components/ui/intent-map\";\n\nexport function Demo() {\n  return <IntentMap variant=\"github-primer\" showGuide={true} />;\n}",
    "props": [
      {
        "name": "variant",
        "type": "\"github-primer\" | \"vercel-geist\" | \"palantir-blueprint\"",
        "defaultValue": "\"github-primer\"",
        "description": "Kilo UI design-system menu preset."
      },
      {
        "name": "lookaheadMs",
        "type": "number",
        "defaultValue": "140",
        "description": "Cursor anticipation window in milliseconds."
      },
      {
        "name": "showGuide",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Show subtle diagonal safe-triangle guide overlay."
      },
      {
        "name": "reducedMotion",
        "type": "boolean",
        "defaultValue": "undefined",
        "description": "Optional override for reduced-motion behavior."
      }
    ],
    "tags": [
      "labs",
      "menu",
      "navigation",
      "mega-menu",
      "intent",
      "hover",
      "diagonal"
    ],
    "files": [
      {
        "name": "intent-map.tsx",
        "type": "components:ui"
      }
    ]
  },
  "watermark-text": {
    "name": "watermark-text",
    "category": "Data Display",
    "title": "Watermark Text",
    "description": "Corporate bold gradient watermark typography that adapts cleanly to dark and light themes with configurable scale, opacity intensity, semantic element, and optional horizontal edge fade.",
    "variants": [
      "strong",
      "default",
      "subtle"
    ],
    "dependencies": [
      "clsx",
      "tailwind-merge"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { WatermarkText } from \"@/components/ui/watermark-text\";\n\nexport function Demo() {\n  return (\n    <WatermarkText as=\"h1\" size=\"display\" intensity=\"strong\">\n      Kilo UI\n    </WatermarkText>\n  );\n}",
    "props": [
      {
        "name": "as",
        "type": "\"h1\" | \"h2\" | \"h3\" | \"p\" | \"span\" | \"div\"",
        "defaultValue": "\"span\"",
        "description": "Semantic HTML element to render."
      },
      {
        "name": "size",
        "type": "\"sm\" | \"md\" | \"lg\" | \"xl\" | \"display\"",
        "defaultValue": "\"lg\"",
        "description": "Responsive corporate display scale preset."
      },
      {
        "name": "intensity",
        "type": "\"subtle\" | \"default\" | \"strong\"",
        "defaultValue": "\"default\"",
        "description": "Vertical gradient fade opacity (adapts to light and dark themes)."
      },
      {
        "name": "fadeEdge",
        "type": "\"none\" | \"right\" | \"left\"",
        "defaultValue": "\"none\"",
        "description": "Optional horizontal edge mask fade."
      },
      {
        "name": "children",
        "type": "React.ReactNode",
        "defaultValue": "—",
        "description": "Text or inline content to render in watermark style."
      },
      {
        "name": "className",
        "type": "string",
        "defaultValue": "\"\"",
        "description": "Additional CSS classes."
      }
    ],
    "tags": [
      "watermark",
      "typography",
      "text",
      "display",
      "gradient",
      "heading",
      "minimal"
    ],
    "files": [
      {
        "name": "watermark-text.tsx",
        "type": "components:ui"
      }
    ]
  },
  "knitted-wool": {
    "name": "knitted-wool",
    "category": "Backgrounds & Shaders",
    "title": "Knitted Wool",
    "description": "Physical WebGL2 spun-wool shader with zero pointer tracking and two distinct variants: diagonal braided cable wool with Oren-Nayar matte shading and domain-warped simplex micro-fibers, and a flat macro cream stockinette hero background.",
    "variants": [
      "braided",
      "hero-knit"
    ],
    "dependencies": [
      "clsx",
      "tailwind-merge"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { KnittedWool, HeroKnittedWool } from \"@/registry/ui/knitted-wool\";\n\nexport function KnittedWoolDemo() {\n  return (\n    <div className=\"w-full h-screen\">\n      {/* Variant 1: Diagonal Braided Wool */}\n      <KnittedWool variant=\"braided\" preset=\"Cobalt\" />\n\n      {/* Variant 2: Flat Cream Stockinette Hero Background */}\n      {/* <HeroKnittedWool tint=\"#d9e2ec\" /> */}\n    </div>\n  );\n}",
    "props": [
      {
        "name": "variant",
        "type": "'braided' | 'hero-knit'",
        "defaultValue": "'braided'",
        "description": "High-level look variant: diagonal braided wool or flat macro cream hero-knit."
      },
      {
        "name": "preset",
        "type": "'Cobalt' | 'Cream' | 'Midnight' | 'Ivory' | 'Amber' | 'Emerald' | 'Berry' | 'Sunset' | 'Prism'",
        "defaultValue": "'Cobalt' / 'Cream'",
        "description": "Calibrated dyed-yarn or natural undyed merino preset."
      },
      {
        "name": "pattern",
        "type": "'cable' | 'stockinette' | 'ribbed' | 'basketweave'",
        "defaultValue": "'cable' / 'stockinette'",
        "description": "Knit fabric stitch architecture."
      },
      {
        "name": "colorMode",
        "type": "'solid' | 'heathered' | 'variegated' | 'rainbow'",
        "defaultValue": "'heathered'",
        "description": "Multi-tone yarn dye mixing strategy."
      },
      {
        "name": "tint",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Optional quick tint color applied gently across the wool palette."
      },
      {
        "name": "primaryColor",
        "type": "string",
        "defaultValue": "'#36558F' / '#EFE8DC'",
        "description": "Primary yarn dye hex color."
      },
      {
        "name": "secondaryColor",
        "type": "string",
        "defaultValue": "'#28416E' / '#E0D6C5'",
        "description": "Secondary ply or blend hex color."
      },
      {
        "name": "accentColor",
        "type": "string",
        "defaultValue": "'#9DB5DA' / '#FCF9F4'",
        "description": "Highlight / stray-fiber accent hex color."
      },
      {
        "name": "shadowColor",
        "type": "string",
        "defaultValue": "'#141A29' / '#9C8D79'",
        "description": "Warm soft crevice ambient-occlusion tint hex color."
      },
      {
        "name": "vibrance",
        "type": "number",
        "defaultValue": "0.94 / 0.88",
        "description": "Natural yarn saturation multiplier (0 to 2)."
      },
      {
        "name": "heatherAmount",
        "type": "number",
        "defaultValue": "0.56 / 0.48",
        "description": "Per-fiber marled melange variation (0 to 1)."
      },
      {
        "name": "scale",
        "type": "number",
        "defaultValue": "1.0 / 0.92",
        "description": "Macro pattern zoom / stitch density (0.5 to 3)."
      },
      {
        "name": "angle",
        "type": "number",
        "defaultValue": "32 / 0",
        "description": "Diagonal orientation in degrees (-90 to 90)."
      },
      {
        "name": "strandCount",
        "type": "2 | 3",
        "defaultValue": "3",
        "description": "Number of braided strands per cable (Variant 1)."
      },
      {
        "name": "stitchDensity",
        "type": "number",
        "defaultValue": "1.05 / 1.0",
        "description": "Stitch rows packed along each cable/column (0.6 to 2.2)."
      },
      {
        "name": "cableTwist",
        "type": "number",
        "defaultValue": "1.0",
        "description": "Braid over/under crossing tightness (0.4 to 2.2)."
      },
      {
        "name": "reliefDepth",
        "type": "number",
        "defaultValue": "1.08 / 0.95",
        "description": "3D surface relief plumpness for normals (0.3 to 2)."
      },
      {
        "name": "organicWarp",
        "type": "number",
        "defaultValue": "0.65 / 0.82",
        "description": "Hand-knit irregular sway, spacing and tension wobble (0 to 1.5)."
      },
      {
        "name": "plyTwist",
        "type": "number",
        "defaultValue": "1.15",
        "description": "Helical ply twist frequency inside stitch legs (0.3 to 2.5)."
      },
      {
        "name": "fiberDensity",
        "type": "number",
        "defaultValue": "1.18",
        "description": "Individual spun-wool micro-filament density (0.3 to 2)."
      },
      {
        "name": "fuzz",
        "type": "number",
        "defaultValue": "1.25",
        "description": "Stray wool halo fuzz and edge scatter (0 to 2)."
      },
      {
        "name": "aoStrength",
        "type": "number",
        "defaultValue": "0.88 / 0.68",
        "description": "Soft warm crevice ambient occlusion depth (0 to 1.5)."
      },
      {
        "name": "lightAngle",
        "type": "number",
        "defaultValue": "128 / 116",
        "description": "Key light azimuth angle in degrees (0 to 360)."
      },
      {
        "name": "lightElevation",
        "type": "number",
        "defaultValue": "0.72 / 0.96",
        "description": "Key light elevation (0.15 grazing to 1.35 overhead)."
      },
      {
        "name": "sheen",
        "type": "number",
        "defaultValue": "0.85 / 0.72",
        "description": "Grazing-angle wool fuzz sheen intensity (0 to 2)."
      },
      {
        "name": "anisotropy",
        "type": "number",
        "defaultValue": "0.85",
        "description": "Broad fiber roughness highlight intensity (0 to 2)."
      },
      {
        "name": "warmth",
        "type": "number",
        "defaultValue": "-0.06 / 0.24",
        "description": "Lighting color temperature (-1 cool to +1 warm)."
      },
      {
        "name": "exposure",
        "type": "number",
        "defaultValue": "1.06 / 1.04",
        "description": "Overall linear exposure brightness (0.5 to 2)."
      },
      {
        "name": "vignette",
        "type": "number",
        "defaultValue": "0.52 / 0.34",
        "description": "Soft macro edge depth falloff / vignette (0 to 1)."
      },
      {
        "name": "grain",
        "type": "number",
        "defaultValue": "0.1",
        "description": "Subtle photographic sensor grain (0 to 0.5)."
      },
      {
        "name": "speed",
        "type": "number",
        "defaultValue": "0.35",
        "description": "Slow deterministic u_time breathing & light-drift speed (0 to 2.5)."
      },
      {
        "name": "paused",
        "type": "boolean",
        "defaultValue": "false",
        "description": "Freeze ambient motion for a static render."
      },
      {
        "name": "resolutionScale",
        "type": "number",
        "defaultValue": "1.0",
        "description": "Canvas DPR multiplier (0.5 to 2)."
      },
      {
        "name": "children",
        "type": "React.ReactNode",
        "defaultValue": "undefined",
        "description": "Optional foreground content rendered above the wool surface."
      }
    ],
    "tags": [
      "shader",
      "webgl2",
      "glsl",
      "wool",
      "knitted",
      "cable-knit",
      "stockinette",
      "hero-background",
      "oren-nayar",
      "fabric",
      "textile",
      "procedural"
    ],
    "files": [
      {
        "name": "knitted-wool.tsx",
        "type": "components:ui"
      }
    ]
  },
  "silk-ribbons": {
    "name": "silk-ribbons",
    "category": "Backgrounds & Shaders",
    "title": "Silk Ribbons",
    "description": "Layered physical silk ribbons WebGL2 shader with 3 to 16 flowing bands, crisp stratum bevel highlights, soft cast overlap shadows, moving satin sheen, 5 sweep layouts, 6 vibrant palettes, and pointer deflection ripples.",
    "variants": [
      "Sunset",
      "Aurora",
      "Prism",
      "Ocean",
      "Orchid",
      "Mono"
    ],
    "dependencies": [
      "clsx",
      "tailwind-merge"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { SilkRibbons } from \"@/registry/ui/silk-ribbons\";\n\nexport function SilkRibbonsDemo() {\n  return (\n    <div className=\"w-full h-screen\">\n      <SilkRibbons\n        preset=\"Sunset\"\n        layout=\"right\"\n        ribbonCount={9}\n        ribbonWidth={0.068}\n        waveAmp={0.16}\n        shadowDepth={0.95}\n        bevelGlow={0.95}\n        silkSheen={0.95}\n        interactive={true}\n      />\n    </div>\n  );\n}",
    "props": [
      {
        "name": "preset",
        "type": "'Sunset' | 'Aurora' | 'Prism' | 'Ocean' | 'Orchid' | 'Mono'",
        "defaultValue": "'Sunset'",
        "description": "Named multi-stop ribbon color preset."
      },
      {
        "name": "layout",
        "type": "'right' | 'left' | 'center' | 'diagonal' | 'split'",
        "defaultValue": "'right'",
        "description": "Viewport placement and sweep orientation."
      },
      {
        "name": "stackOrder",
        "type": "'right-over-left' | 'left-over-right'",
        "defaultValue": "'right-over-left'",
        "description": "Which edge overlaps on top of its neighbor."
      },
      {
        "name": "ribbonCount",
        "type": "number",
        "defaultValue": "9",
        "description": "Total layered silk ribbons in the stack (3 to 16)."
      },
      {
        "name": "ribbonWidth",
        "type": "number",
        "defaultValue": "0.068",
        "description": "Width of each ribbon band (0.025 to 0.16)."
      },
      {
        "name": "ribbonGap",
        "type": "number",
        "defaultValue": "0",
        "description": "Optional dark gap between ribbons (0 for overlap)."
      },
      {
        "name": "offsetX",
        "type": "number",
        "defaultValue": "0",
        "description": "Horizontal anchor shift (-0.6 to 0.6)."
      },
      {
        "name": "colorStart",
        "type": "string",
        "defaultValue": "'#7C2AE8'",
        "description": "Leading edge ribbon color (hex)."
      },
      {
        "name": "colorMid",
        "type": "string",
        "defaultValue": "'#FF2E7A'",
        "description": "Mid-stack gradient color (hex)."
      },
      {
        "name": "colorEnd",
        "type": "string",
        "defaultValue": "'#FFE135'",
        "description": "Trailing edge ribbon color (hex)."
      },
      {
        "name": "backgroundColor",
        "type": "string",
        "defaultValue": "'#0C0E11'",
        "description": "Backdrop color behind the ribbons (hex)."
      },
      {
        "name": "vibrance",
        "type": "number",
        "defaultValue": "1.18",
        "description": "Saturation multiplier (0.2 to 2.0)."
      },
      {
        "name": "hueShift",
        "type": "number",
        "defaultValue": "0",
        "description": "Global hue rotation in degrees (-180 to 180)."
      },
      {
        "name": "waveAmp",
        "type": "number",
        "defaultValue": "0.16",
        "description": "S-curve horizontal wave amplitude (0 to 0.45)."
      },
      {
        "name": "waveFreq",
        "type": "number",
        "defaultValue": "1.0",
        "description": "S-curve wave frequency along Y (0.4 to 2.5)."
      },
      {
        "name": "curveTilt",
        "type": "number",
        "defaultValue": "-0.34",
        "description": "Diagonal sweep slant (-1.2 to 1.2)."
      },
      {
        "name": "curveFan",
        "type": "number",
        "defaultValue": "0.08",
        "description": "Top-to-bottom ribbon fanning spread (-0.5 to 0.8)."
      },
      {
        "name": "shadowDepth",
        "type": "number",
        "defaultValue": "0.95",
        "description": "Cast shadow depth between ribbons (0 to 1.5)."
      },
      {
        "name": "shadowSpread",
        "type": "number",
        "defaultValue": "0.72",
        "description": "Cast shadow softness spread (0.2 to 2.0)."
      },
      {
        "name": "bevelGlow",
        "type": "number",
        "defaultValue": "0.95",
        "description": "Specular bevel rim glow along raised edges (0 to 2)."
      },
      {
        "name": "silkSheen",
        "type": "number",
        "defaultValue": "0.95",
        "description": "Travelling satin sheen intensity (0 to 2)."
      },
      {
        "name": "speed",
        "type": "number",
        "defaultValue": "0.65",
        "description": "Animated wave breathing speed (0 to 2.5)."
      },
      {
        "name": "grain",
        "type": "number",
        "defaultValue": "0.08",
        "description": "Anti-banding film grain amount (0 to 0.3)."
      },
      {
        "name": "interactive",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Enable cursor deflection and click ripples."
      },
      {
        "name": "paused",
        "type": "boolean",
        "defaultValue": "false",
        "description": "Freeze ambient wave motion."
      },
      {
        "name": "children",
        "type": "React.ReactNode",
        "defaultValue": "undefined",
        "description": "Optional foreground overlay content."
      }
    ],
    "tags": [
      "shader",
      "webgl2",
      "ribbons",
      "silk",
      "strata",
      "layered",
      "gradient",
      "background",
      "interactive"
    ],
    "files": [
      {
        "name": "silk-ribbons.tsx",
        "type": "components:ui"
      }
    ]
  },
  "kinetic-flip-text": {
    "name": "kinetic-flip-text",
    "category": "Data Display",
    "title": "Kinetic Flip Text",
    "description": "3D perspective dual-face flip typography component supporting character or word splitting, X/Y/diagonal axes, staggered wave propagation, interactive per-character hover ripple, auto/manual/inView triggers, and reduced-motion accessibility.",
    "variants": [
      "x",
      "y",
      "diagonal"
    ],
    "dependencies": [
      "motion",
      "clsx",
      "tailwind-merge"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { KineticFlipText } from \"@/registry/ui/kinetic-flip-text\";\n\nexport function KineticFlipTextDemo() {\n  return (\n    <KineticFlipText\n      text=\"MOTION DESIGN\"\n      backText=\"KINETIC CRAFT\"\n      splitBy=\"characters\"\n      axis=\"x\"\n      trigger=\"hover\"\n      backColor=\"#22d3ee\"\n      className=\"text-4xl font-bold tracking-tight\"\n    />\n  );\n}",
    "props": [
      {
        "name": "text",
        "type": "string",
        "required": true,
        "description": "Primary front-face text."
      },
      {
        "name": "backText",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Optional back-face text shown on flip."
      },
      {
        "name": "splitBy",
        "type": "'characters' | 'words'",
        "defaultValue": "'characters'",
        "description": "Granularity for staggered 3D flips."
      },
      {
        "name": "axis",
        "type": "'x' | 'y' | 'diagonal'",
        "defaultValue": "'x'",
        "description": "3D rotation axis for each flipping unit."
      },
      {
        "name": "trigger",
        "type": "'hover' | 'auto' | 'inView' | 'manual'",
        "defaultValue": "'hover'",
        "description": "Trigger initiating the flip animation."
      },
      {
        "name": "flipped",
        "type": "boolean",
        "defaultValue": "undefined",
        "description": "Controlled flip state for trigger='manual'."
      },
      {
        "name": "direction",
        "type": "'ltr' | 'rtl' | 'center'",
        "defaultValue": "'ltr'",
        "description": "Stagger wave direction across units."
      },
      {
        "name": "stagger",
        "type": "number",
        "defaultValue": "0.032",
        "description": "Delay between units in seconds."
      },
      {
        "name": "duration",
        "type": "number",
        "defaultValue": "0.56",
        "description": "Single unit flip duration in seconds."
      },
      {
        "name": "interval",
        "type": "number",
        "defaultValue": "2600",
        "description": "Hold interval in ms for auto mode."
      },
      {
        "name": "perspective",
        "type": "number",
        "defaultValue": "900",
        "description": "CSS 3D perspective distance in pixels."
      },
      {
        "name": "hoverRipple",
        "type": "boolean",
        "defaultValue": "false",
        "description": "Flip individual characters as cursor sweeps across."
      },
      {
        "name": "frontColor",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Front-face text color."
      },
      {
        "name": "backColor",
        "type": "string",
        "defaultValue": "'#22d3ee'",
        "description": "Back-face accent text color."
      }
    ],
    "tags": [
      "typography",
      "text",
      "3d",
      "flip",
      "motion",
      "kinetic",
      "stagger",
      "hover",
      "reveal"
    ],
    "files": [
      {
        "name": "kinetic-flip-text.tsx",
        "type": "components:ui"
      }
    ]
  },
  "cycle-word-text": {
    "name": "cycle-word-text",
    "category": "Data Display",
    "title": "Cycle Word Text",
    "description": "Animated inline word-swap headline primitive with smooth layout-width morphing, 5 transition effects (slide, flip, blur, mask, spring), 4 highlight styles (plain, gradient, underline, pill), pause-on-hover, and click-to-advance.",
    "variants": [
      "slide",
      "flip",
      "blur",
      "mask",
      "spring"
    ],
    "dependencies": [
      "motion",
      "clsx",
      "tailwind-merge"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { CycleWordText } from \"@/registry/ui/cycle-word-text\";\n\nexport function CycleWordTextDemo() {\n  return (\n    <CycleWordText\n      prefix=\"Craft interfaces that feel\"\n      words={[\"tactile\", \"effortless\", \"cinematic\", \"magnetic\"]}\n      suffix=\".\"\n      effect=\"slide\"\n      highlightStyle=\"gradient\"\n    />\n  );\n}",
    "props": [
      {
        "name": "prefix",
        "type": "string",
        "defaultValue": "'Craft interfaces that feel'",
        "description": "Static lead-in copy."
      },
      {
        "name": "words",
        "type": "string[]",
        "defaultValue": "['tactile', ...]",
        "description": "Array of words/phrases to cycle through."
      },
      {
        "name": "suffix",
        "type": "string",
        "defaultValue": "'.'",
        "description": "Static trailing copy."
      },
      {
        "name": "effect",
        "type": "'slide' | 'flip' | 'blur' | 'mask' | 'spring'",
        "defaultValue": "'slide'",
        "description": "Transition style between words."
      },
      {
        "name": "direction",
        "type": "'up' | 'down'",
        "defaultValue": "'up'",
        "description": "Vertical swap direction."
      },
      {
        "name": "interval",
        "type": "number",
        "defaultValue": "2200",
        "description": "Hold duration per word in milliseconds."
      },
      {
        "name": "duration",
        "type": "number",
        "defaultValue": "0.48",
        "description": "Transition duration in seconds."
      },
      {
        "name": "highlightStyle",
        "type": "'plain' | 'gradient' | 'underline' | 'pill'",
        "defaultValue": "'gradient'",
        "description": "Visual emphasis on the active word."
      },
      {
        "name": "accentColor",
        "type": "string",
        "defaultValue": "'#22D3EE'",
        "description": "Primary accent hex color."
      },
      {
        "name": "secondaryAccentColor",
        "type": "string",
        "defaultValue": "'#A855F7'",
        "description": "Secondary gradient accent hex color."
      },
      {
        "name": "pauseOnHover",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Pause cycling while hovered."
      },
      {
        "name": "clickToAdvance",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Advance immediately on click."
      },
      {
        "name": "loop",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Loop back to first word after the last."
      }
    ],
    "tags": [
      "typography",
      "text",
      "word-swap",
      "rotating",
      "headline",
      "motion",
      "animated",
      "hero"
    ],
    "files": [
      {
        "name": "cycle-word-text.tsx",
        "type": "components:ui"
      }
    ]
  },
  "liquid-glass-card": {
    "name": "liquid-glass-card",
    "category": "Media & Layout",
    "title": "Liquid Glass Card",
    "description": "Spatial liquid glass container with unique per-instance SVG refraction (Chromium), cross-browser frosted blur fallback, directional specular sheen, bevel rim highlights, elastic drag-to-pull spring physics, and expandable sizing.",
    "variants": [
      "smoked",
      "crystal",
      "clear"
    ],
    "dependencies": [
      "motion",
      "clsx",
      "tailwind-merge"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { LiquidGlassCard } from \"@/components/ui/liquid-glass-card\";\n\nexport function LiquidGlassCardDemo() {\n  return (\n    <LiquidGlassCard tone=\"smoked\" blurIntensity=\"lg\" borderRadius=\"24px\" draggable className=\"p-6\">\n      <div className=\"text-5xl font-semibold tabular-nums\">+6°C</div>\n      <div className=\"mt-1 text-sm opacity-80\">Sea of clouds · Zuluk, Sikkim</div>\n    </LiquidGlassCard>\n  );\n}",
    "props": [
      {
        "name": "tone",
        "type": "'smoked' | 'crystal' | 'clear'",
        "defaultValue": "'smoked'",
        "description": "Surface tint calibrated for bright skies, frost, or clear glass."
      },
      {
        "name": "blurIntensity",
        "type": "'none' | 'sm' | 'md' | 'lg' | 'xl'",
        "defaultValue": "'lg'",
        "description": "Backdrop blur radius."
      },
      {
        "name": "shadowIntensity",
        "type": "'none' | 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl'",
        "defaultValue": "'md'",
        "description": "Inner glass bevel rim highlight strength."
      },
      {
        "name": "glowIntensity",
        "type": "'none' | 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl'",
        "defaultValue": "'sm'",
        "description": "Outer drop shadow and halo glow depth."
      },
      {
        "name": "refract",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Enable Chromium SVG turbulence displacement via backdrop-filter."
      },
      {
        "name": "refractScale",
        "type": "number",
        "defaultValue": "26",
        "description": "Displacement map strength (0–90)."
      },
      {
        "name": "borderRadius",
        "type": "string",
        "defaultValue": "'24px'",
        "description": "Card corner radius."
      },
      {
        "name": "specular",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Render top-left directional specular sheen."
      },
      {
        "name": "draggable",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Elastic drag-to-pull spring tether."
      },
      {
        "name": "expandable",
        "type": "boolean",
        "defaultValue": "false",
        "description": "Click card body to toggle expanded dimensions."
      },
      {
        "name": "expanded",
        "type": "boolean",
        "defaultValue": "undefined",
        "description": "Optional controlled expanded state."
      },
      {
        "name": "onExpandedChange",
        "type": "(expanded: boolean) => void",
        "defaultValue": "undefined",
        "description": "Callback fired when expanded state toggles."
      }
    ],
    "tags": [
      "liquid-glass",
      "glassmorphism",
      "spatial",
      "visionos",
      "card",
      "refraction",
      "motion",
      "draggable"
    ],
    "files": [
      {
        "name": "liquid-glass-card.tsx",
        "type": "components:ui"
      }
    ]
  },
  "spatial-scroll-hero": {
    "name": "spatial-scroll-hero",
    "category": "Heroes",
    "title": "Spatial Scroll Hero",
    "description": "Scroll-scrubbed spatial camera hero powered by a lightweight progressive WebP frame sequence (2.9 MB total across 100 frames) gliding from a mountain road through a cabin desk out to a cloud sea, featuring a persistent glass travel navbar, inline trip booking bar, cabin storytelling beat, and interactive Liquid Glass UI finale.",
    "variants": [
      "editorial",
      "split",
      "glass-panel"
    ],
    "dependencies": [
      "motion",
      "lucide-react",
      "clsx",
      "tailwind-merge"
    ],
    "registryDependencies": [
      "utils",
      "liquid-glass-card"
    ],
    "usage": "import { SpatialScrollHero } from \"@/components/ui/spatial-scroll-hero\";\n\nexport function SpatialScrollHeroDemo() {\n  return (\n    <SpatialScrollHero\n      variant=\"editorial\"\n      glassTone=\"smoked\"\n      contained\n      height={600}\n      runwayVh={360}\n    />\n  );\n}",
    "props": [
      {
        "name": "brand",
        "type": "string",
        "defaultValue": "'ALTITUDE'",
        "description": "Travel brand wordmark in the persistent glass nav bar."
      },
      {
        "name": "ctaLabel",
        "type": "string",
        "defaultValue": "'Book a Stay'",
        "description": "Primary navigation CTA button label."
      },
      {
        "name": "showNav",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Display the persistent top travel glass navigation bar."
      },
      {
        "name": "variant",
        "type": "'editorial' | 'split' | 'glass-panel'",
        "defaultValue": "'editorial'",
        "description": "End-state left-aligned travel hero layout (editorial text, split stay card, or glass panel)."
      },
      {
        "name": "glassTone",
        "type": "'smoked' | 'crystal' | 'clear'",
        "defaultValue": "'smoked'",
        "description": "Liquid glass surface tint."
      },
      {
        "name": "frameCount",
        "type": "number",
        "defaultValue": "100",
        "description": "Total frames in the WebP image sequence."
      },
      {
        "name": "frameUrl",
        "type": "(index: number) => string",
        "defaultValue": "default resolver",
        "description": "Maps 0-based frame index to URL."
      },
      {
        "name": "videoSrc",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Optional MP4/WebM fallback instead of frame sequence."
      },
      {
        "name": "runwayVh",
        "type": "number",
        "defaultValue": "360",
        "description": "Scroll runway length in vh/% (240–650)."
      },
      {
        "name": "damping",
        "type": "number",
        "defaultValue": "14",
        "description": "Scroll smoothing inertia factor."
      },
      {
        "name": "blurIntensity",
        "type": "'none' | 'sm' | 'md' | 'lg' | 'xl'",
        "defaultValue": "'lg'",
        "description": "Liquid glass backdrop blur strength."
      },
      {
        "name": "refract",
        "type": "boolean",
        "defaultValue": "false",
        "description": "Enable Chromium SVG backdrop refraction (off by default for silky scrolling)."
      },
      {
        "name": "refractScale",
        "type": "number",
        "defaultValue": "22",
        "description": "SVG displacement strength (0–90)."
      },
      {
        "name": "draggableCards",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Allow elastic dragging of glass cards."
      },
      {
        "name": "contained",
        "type": "boolean",
        "defaultValue": "false",
        "description": "Use internal scroll runway instead of window scroll."
      },
      {
        "name": "height",
        "type": "number | string",
        "defaultValue": "600",
        "description": "Explicit container height when contained is true."
      },
      {
        "name": "showProgress",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Display top hairline progress bar and chapter pills."
      },
      {
        "name": "showCaptions",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Display road and cabin chapter captions."
      },
      {
        "name": "previewMode",
        "type": "boolean",
        "defaultValue": "false",
        "description": "Render only the 18 KB end vista frame for fast overview cards."
      },
      {
        "name": "endContent",
        "type": "React.ReactNode",
        "defaultValue": "undefined",
        "description": "Custom end-state UI replacing the default glass cluster."
      }
    ],
    "tags": [
      "hero",
      "scroll",
      "spatial",
      "video",
      "frames",
      "canvas",
      "liquid-glass",
      "motion",
      "cinematic"
    ],
    "files": [
      {
        "name": "spatial-scroll-hero.tsx",
        "type": "components:ui"
      }
    ]
  },
  "contour-navbar": {
    "name": "contour-navbar",
    "category": "Navigation",
    "title": "Contour Navbar",
    "description": "Architectural ink-on-paper navigation bar with 5 hand-inked line-art plates (canyon, peaks, waves, dune, arch), plate emblem, archival paper grain, gliding SVG cliff-hatch active indicator, morphing dot-to-diamond separators, ink-curtain CTA button, expandable plate-switching drawer, and 3 palettes (paper, blueprint, obsidian).",
    "variants": [
      "drafting",
      "floating",
      "minimal"
    ],
    "dependencies": [
      "motion",
      "lucide-react",
      "clsx",
      "tailwind-merge"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { ContourNavbar } from \"@/components/ui/contour-navbar\";\n\nexport function ContourNavbarDemo() {\n  return (\n    <ContourNavbar\n      variant=\"drafting\"\n      theme=\"paper\"\n      prefix=\"NAV\"\n      brand=\"THE CHASM\"\n      ctaLabel=\"Launch\"\n    />\n  );\n}",
    "props": [
      {
        "name": "variant",
        "type": "'drafting' | 'floating' | 'minimal'",
        "defaultValue": "'drafting'",
        "description": "Navigation bar layout preset."
      },
      {
        "name": "theme",
        "type": "'paper' | 'blueprint' | 'obsidian'",
        "defaultValue": "'paper'",
        "description": "Archival paper, slate blueprint, or nocturnal ink surface palette."
      },
      {
        "name": "artVariant",
        "type": "'canyon' | 'peaks' | 'waves' | 'dune' | 'arch'",
        "defaultValue": "'canyon'",
        "description": "Hand-inked line-art plate for the emblem, drawer preview, and ContourLineArt companion."
      },
      {
        "name": "showEmblem",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Show minimalist geometric line-art emblem beside the brand lockup."
      },
      {
        "name": "prefix",
        "type": "string",
        "defaultValue": "'NAV'",
        "description": "Short monospace prefix before the slash divider."
      },
      {
        "name": "brand",
        "type": "string",
        "defaultValue": "'THE CHASM'",
        "description": "Primary brand wordmark."
      },
      {
        "name": "items",
        "type": "ContourNavItem[]",
        "defaultValue": "DEFAULT_CONTOUR_NAV_ITEMS",
        "description": "Nav links with optional index, coords, elevation, and summary."
      },
      {
        "name": "activeId",
        "type": "string",
        "defaultValue": "undefined",
        "description": "Controlled active navigation item ID."
      },
      {
        "name": "onActiveChange",
        "type": "(id: string) => void",
        "defaultValue": "undefined",
        "description": "Callback fired on link selection."
      },
      {
        "name": "ctaLabel",
        "type": "string",
        "defaultValue": "'Launch'",
        "description": "Primary outlined action button label."
      },
      {
        "name": "onCtaClick",
        "type": "() => void",
        "defaultValue": "undefined",
        "description": "Callback fired when clicking the CTA button."
      },
      {
        "name": "scrollProgress",
        "type": "number",
        "defaultValue": "undefined",
        "description": "Optional manual scroll progress (0–1) for the bottom elevation ruler."
      },
      {
        "name": "sticky",
        "type": "boolean",
        "defaultValue": "false",
        "description": "Stick navbar to top and auto-bind ruler to window scroll."
      },
      {
        "name": "showCoords",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Display live elevation chip."
      },
      {
        "name": "showIndexDrawer",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Enable the expandable topographic field-index drawer."
      },
      {
        "name": "showHatchIndicator",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Show gliding SVG cliff-hatch indicator beneath active link."
      },
      {
        "name": "showIndices",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Show monospace 01..04 link indices."
      }
    ],
    "tags": [
      "navbar",
      "navigation",
      "editorial",
      "topographic",
      "ink",
      "minimal",
      "architectural",
      "drawer",
      "motion"
    ],
    "files": [
      {
        "name": "contour-navbar.tsx",
        "type": "components:ui"
      }
    ]
  },
  "drift-canvas": {
    "name": "drift-canvas",
    "category": "Backgrounds & Shaders",
    "title": "Drift Canvas",
    "description": "Interactive WebGL2 granular floor shader covered in realistic snow, dust, or sand with only 2027 sculpted through the blanket. Click and drag to carve physical finger trenches with displaced berm rims, gravity slumping, raymarched low-angle trench shadows, sparkling glints, drag puff bursts, Clean sweep, and animated Storm Reset.",
    "variants": [
      "snow",
      "dust",
      "sand"
    ],
    "dependencies": [
      "motion",
      "lucide-react",
      "clsx",
      "tailwind-merge"
    ],
    "registryDependencies": [
      "utils"
    ],
    "usage": "import { DriftCanvas } from \"@/components/ui/drift-canvas\";\n\nexport function DriftCanvasDemo() {\n  return (\n    <DriftCanvas\n      variant=\"snow\"\n      text=\"2027\"\n      brushSize={18}\n      depth={0.88}\n      className=\"h-[520px] w-full rounded-2xl\"\n    />\n  );\n}",
    "props": [
      {
        "name": "variant",
        "type": "'snow' | 'dust' | 'sand'",
        "defaultValue": "'snow'",
        "description": "Granular floor material preset."
      },
      {
        "name": "text",
        "type": "string",
        "defaultValue": "'2027'",
        "description": "Centerpiece carved through the floor (pass empty string for blank)."
      },
      {
        "name": "brushSize",
        "type": "number",
        "defaultValue": "18",
        "description": "Finger brush radius in simulation pixels (8–32)."
      },
      {
        "name": "depth",
        "type": "number",
        "defaultValue": "0.88",
        "description": "Carving pressure depth (0.35–1.0)."
      },
      {
        "name": "coverThickness",
        "type": "number",
        "defaultValue": "0.78",
        "description": "Thickness of the granular blanket (0.4–1.0)."
      },
      {
        "name": "lightAngle",
        "type": "number",
        "defaultValue": "318",
        "description": "Grazing sunlight azimuth angle in degrees."
      },
      {
        "name": "lightIntensity",
        "type": "number",
        "defaultValue": "1.05",
        "description": "Sunlight contrast and trench shadow intensity."
      },
      {
        "name": "ambientParticles",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Render subtle drifting snow, dust motes, or wind grains."
      },
      {
        "name": "preserveTextOnReset",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Re-etch carved text after a storm reset."
      },
      {
        "name": "showControls",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Show floating Clean and Storm Reset pill controls."
      },
      {
        "name": "paused",
        "type": "boolean",
        "defaultValue": "false",
        "description": "Pause ambient loop for static cards."
      },
      {
        "name": "previewMode",
        "type": "boolean",
        "defaultValue": "false",
        "description": "Lightweight static single-frame preview mode."
      },
      {
        "name": "textXRatio",
        "type": "number",
        "defaultValue": "0.5",
        "description": "Horizontal center ratio for carved text (0.2–0.8)."
      },
      {
        "name": "textYRatio",
        "type": "number",
        "defaultValue": "0.48",
        "description": "Vertical center ratio for carved text (0.2–0.8)."
      },
      {
        "name": "digitScale",
        "type": "number",
        "defaultValue": "1",
        "description": "Scale multiplier for finger-carved digits (0.3–1.25)."
      },
      {
        "name": "showClearButton",
        "type": "boolean",
        "defaultValue": "true",
        "description": "Show the Clean button inside the floating controls pill."
      },
      {
        "name": "maxDpr",
        "type": "number",
        "defaultValue": "1.75",
        "description": "Maximum device pixel ratio cap for the WebGL canvas."
      },
      {
        "name": "controlsClassName",
        "type": "string",
        "defaultValue": "-",
        "description": "Optional class override for the floating controls pill."
      },
      {
        "name": "onStormChange",
        "type": "function",
        "defaultValue": "-",
        "description": "Callback fired when a storm sweep starts or finishes."
      }
    ],
    "tags": [
      "shader",
      "webgl2",
      "snow",
      "sand",
      "dust",
      "2027",
      "interactive",
      "physics",
      "drawing",
      "background"
    ],
    "files": [
      {
        "name": "drift-canvas.tsx",
        "type": "components:ui"
      }
    ]
  }
};
