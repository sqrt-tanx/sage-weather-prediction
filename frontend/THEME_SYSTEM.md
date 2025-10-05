# Theme System Documentation

## Overview
This project implements a light/dark mode theme system using React Context and Tailwind CSS v4. The system provides smooth transitions between themes and automatically switches logos and colors.

## Architecture

### 1. Theme Context (`src/ThemeContext.jsx`)
- **Purpose**: Manages global theme state using React Context
- **State**: `isDark` boolean (default: `true`)
- **Methods**: `toggleTheme()` to switch between themes
- **DOM Integration**: Automatically applies/removes `dark` class to `document.documentElement`

```jsx
const { isDark, toggleTheme } = useTheme();
```

### 2. Theme Toggle Button (`src/ThemeToggle.jsx`)
- **Position**: Fixed top-right corner (`top-6 right-6`)
- **Icons**: Sun (light mode) and Moon (dark mode) with rotation animations
- **Styling**: Floating design with hover effects and smooth transitions
- **Accessibility**: Proper ARIA labels for screen readers

### 3. Theme Integration (`src/LandingPage.jsx`)
- **Background**: `bg-gray-900` (dark) ↔ `bg-gray-50` (light)
- **Text**: `text-white` (dark) ↔ `text-gray-800` (light)
- **Logos**: Automatically switches between dark/light variants
- **Transitions**: 700ms background, 500ms for logos/text

## Asset Structure
```
src/assets/
├── sage_dark.png    # Dark theme logo
├── sage_light.png   # Light theme logo
├── nsac_dark.svg    # Dark theme logo
└── nsac_light.svg   # Light theme logo
```

## Usage in Components

### Basic Theme Consumption
```jsx
import { useTheme } from './ThemeContext';

const MyComponent = () => {
  const { isDark } = useTheme();
  
  return (
    <div className={isDark ? 'bg-gray-900 text-white' : 'bg-white text-gray-900'}>
      Content
    </div>
  );
};
```

### Adding Smooth Transitions
```jsx
<div className={`
  transition-all duration-700 ease-in-out
  ${isDark ? 'bg-gray-900 text-white' : 'bg-gray-50 text-gray-800'}
`}>
  Content with smooth theme transitions
</div>
```

### Asset Switching
```jsx
<img 
  src={isDark ? darkLogo : lightLogo} 
  alt="Logo"
  className="transition-all duration-500 ease-in-out"
/>
```

## Dependencies
- **lucide-react**: For Sun/Moon toggle icons
- **Tailwind CSS v4**: For styling and transitions
- **React Context**: For state management

## Extending the System

### Adding New Themed Components
1. Import `useTheme` hook
2. Use conditional styling based on `isDark` state
3. Add transition classes for smooth theme changes
4. Follow the established color palette

### Color Palette
- **Dark Mode**: `bg-gray-900`, `text-white`, `border-gray-600`
- **Light Mode**: `bg-gray-50`, `text-gray-800`, `border-gray-200`
- **Accents**: `text-yellow-400` (dark), `text-gray-800` (light)

## Best Practices
- Always add `transition-all duration-[time] ease-in-out` for smooth theme changes
- Use the established color tokens for consistency
- Test both themes when adding new components
- Consider accessibility (contrast ratios) for both themes