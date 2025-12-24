# Canvas SIAU

Canvas SIAU is an interactive overlay element management system for OTT (Over-The-Top) streaming platforms. It allows content creators to design, manage, and deploy interactive overlay elements like L-Banners, Corner Banners, Spin Wheels, and Forms.

## Getting Started

### Install Dependencies 
```bash 
npm install
```

### Development Server
```bash
npm run dev
```
The application will be available at `http://localhost:5173/`

### Build for Production
```bash
npm run build
```

### Preview Production Build
```bash
npm run preview
```

### Linting
```bash
npm run lint
```

## Tech Stack
- **React 19** - JavaScript library for building user interfaces
- **Vite** - Fast build tool and development server
- **ESLint** - Code quality and consistency
- **React Router** - Client-side routing

## Project Structure

```
src/
├── components/       # Reusable UI components
│   ├── LBannerEditor.jsx
│   ├── CornerBannerEditor.jsx
│   ├── Header.jsx
│   └── ...
├── pages/           # Main application pages
│   ├── Console.jsx
│   ├── Listing.jsx
│   ├── Editor.jsx
│   └── Scripts.jsx
└── assets/          # Static assets
```

## Documentation

### Overlay Element Structure Documentation
The project uses a unified data structure pattern for all overlay elements. See the following documents for detailed information:

#### Quick Reference
- **[OVERLAY_ELEMENTS_OVERVIEW.md](./OVERLAY_ELEMENTS_OVERVIEW.md)** - Quick reference comparing all element types

#### L-Banner (L-Squeeze) Element
- **[L_BANNER_STRUCTURE.md](./L_BANNER_STRUCTURE.md)** - Complete structure definition with examples
- **[L_BANNER_COMPARISON.md](./L_BANNER_COMPARISON.md)** - Comparison with alternative structures and migration guide

#### Corner Banner Element
- **[CORNER_BANNER_STRUCTURE.md](./CORNER_BANNER_STRUCTURE.md)** - Complete structure definition with examples
- **[CORNER_BANNER_COMPARISON.md](./CORNER_BANNER_COMPARISON.md)** - Comparison with alternative structures and migration guide

### Structure Pattern
All overlay elements follow a consistent pattern:

```javascript
{
  meta: {
    // Element metadata (id, brand, title, status, timestamps, users)
  },
  configuration: {
    layout: { /* physical layout */ },
    content: { /* content and media */ },
    animation: { /* animation properties */ },
    behavior: { /* behavioral properties */ }
  }
}
```

## Features

- **Multi-Brand Support** - Manage elements across different OTT brands
- **Visual Editor** - WYSIWYG editor with real-time preview
- **Element Types**:
  - L-Banner (L-Squeeze) - Two-segment L-shaped overlays
  - Corner Banner - Single rectangular corner overlays
  - Spin Wheel - Interactive gamification elements
  - Forms - Lead capture and survey elements
- **Content Types** - Support for images, videos, and polls
- **Animation System** - Customizable entrance animations
- **Responsive Design** - Configurable dimensions and positions

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
