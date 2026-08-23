/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./src/**/*.{html,js,ts,jsx,tsx}"
  ],
  theme: {
    extend: {
      "colors": {
        "primary-fixed": "#ffe16d",
        "on-primary": "#ffffff",
        "tertiary-container": "#d9dadb",
        "on-primary-fixed": "#221b00",
        "on-surface": "#1b1c1c",
        "background": "#fbf9f9",
        "on-tertiary-container": "#5d5f60",
        "on-primary-container": "#705e00",
        "surface-dim": "#dbdad9",
        "on-tertiary-fixed-variant": "#454748",
        "secondary-fixed-dim": "#c8c6c5",
        "primary-fixed-dim": "#e9c400",
        "outline": "#7e775f",
        "secondary-container": "#e2dfde",
        "tertiary-fixed-dim": "#c5c7c8",
        "surface-container-low": "#f5f3f3",
        "surface-container": "#efeded",
        "inverse-on-surface": "#f2f0f0",
        "inverse-surface": "#303031",
        "secondary-fixed": "#e5e2e1",
        "error": "#ba1a1a",
        "surface-variant": "#e3e2e2",
        "surface": "#fbf9f9",
        "secondary": "#5f5e5e",
        "on-surface-variant": "#4d4732",
        "surface-bright": "#fbf9f9",
        "surface-container-lowest": "#ffffff",
        "inverse-primary": "#e9c400",
        "on-secondary-container": "#636262",
        "primary": "#705d00",
        "surface-tint": "#705d00",
        "on-secondary": "#ffffff",
        "on-background": "#1b1c1c",
        "on-error": "#ffffff",
        "on-primary-fixed-variant": "#544600",
        "tertiary": "#5c5f60",
        "on-secondary-fixed-variant": "#474746",
        "tertiary-fixed": "#e1e3e4",
        "surface-container-high": "#e9e8e7",
        "on-error-container": "#93000a",
        "on-secondary-fixed": "#1c1b1b",
        "surface-container-highest": "#e3e2e2",
        "error-container": "#ffdad6",
        "outline-variant": "#d0c6ab",
        "primary-container": "#ffd700",
        "on-tertiary": "#ffffff",
        "on-tertiary-fixed": "#191c1d"
      },
      "borderRadius": {
        "DEFAULT": "0.25rem",
        "lg": "0.5rem",
        "xl": "0.75rem",
        "full": "9999px"
      },
      "spacing": {
        "gutter": "24px",
        "margin-desktop": "48px",
        "container-max": "1280px",
        "base": "8px",
        "margin-mobile": "16px"
      },
      "fontFamily": {
        "display-lg-mobile": ["Plus Jakarta Sans"],
        "body-md": ["Plus Jakarta Sans"],
        "display-lg": ["Plus Jakarta Sans"],
        "label-sm": ["Plus Jakarta Sans"],
        "body-lg": ["Plus Jakarta Sans"],
        "headline-md": ["Plus Jakarta Sans"]
      },
      "fontSize": {
        "display-lg-mobile": ["32px", { "lineHeight": "1.2", "letterSpacing": "-0.02em", "fontWeight": "800" }],
        "body-md": ["16px", { "lineHeight": "1.6", "fontWeight": "400" }],
        "display-lg": ["48px", { "lineHeight": "1.2", "letterSpacing": "-0.02em", "fontWeight": "800" }],
        "label-sm": ["14px", { "lineHeight": "1", "letterSpacing": "0.01em", "fontWeight": "600" }],
        "body-lg": ["18px", { "lineHeight": "1.6", "fontWeight": "400" }],
        "headline-md": ["24px", { "lineHeight": "1.3", "fontWeight": "700" }]
      }
    },
  },
}
