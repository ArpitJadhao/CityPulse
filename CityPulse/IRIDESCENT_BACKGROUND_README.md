# Iridescent Background Component

A beautiful, interactive WebGL-powered iridescent background component for React applications.

## Features

- **Real-time WebGL rendering** using OGL library
- **Mouse interaction** - background responds to mouse movement
- **Customizable colors** - RGB color arrays
- **Adjustable speed** - control animation speed
- **Configurable amplitude** - control mouse effect intensity
- **Responsive design** - adapts to container size
- **Performance optimized** - uses requestAnimationFrame for smooth animations

## Installation

The component requires the `ogl` library:

```bash
npm install ogl
```

## Usage

### Basic Usage

```tsx
import IridescentBackground from "@/components/iridescent-background";

function MyComponent() {
  return (
    <div className="h-screen">
      <IridescentBackground />
    </div>
  );
}
```

### With Custom Props

```tsx
<IridescentBackground 
  color={[0.5, 0.8, 1.0]}  // Blue theme
  speed={0.8}                // Animation speed
  amplitude={0.15}           // Mouse effect intensity
  mouseReact={true}          // Enable mouse interaction
  className="w-full h-full"  // Custom CSS classes
/>
```

### As Full-Screen Background

```tsx
<IridescentBackground 
  color={[0.3, 0.6, 0.9]} 
  speed={0.5} 
  amplitude={0.08}
  className="fixed inset-0 -z-10 opacity-30"
/>
```

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `color` | `[number, number, number]` | `[1, 1, 1]` | RGB color array (0-1 range) |
| `speed` | `number` | `1.0` | Animation speed multiplier |
| `amplitude` | `number` | `0.1` | Mouse interaction intensity |
| `mouseReact` | `boolean` | `true` | Enable/disable mouse interaction |
| `className` | `string` | `"w-full h-full"` | CSS classes for the container |
| `...rest` | `any` | - | Additional props passed to the container div |

## Examples

### Color Themes

```tsx
// Blue theme
<IridescentBackground color={[0.2, 0.4, 0.8]} />

// Purple theme  
<IridescentBackground color={[0.8, 0.3, 0.9]} />

// Green theme
<IridescentBackground color={[0.3, 0.8, 0.4]} />

// Orange theme
<IridescentBackground color={[1.0, 0.6, 0.2]} />
```

### Speed Variations

```tsx
// Slow and gentle
<IridescentBackground speed={0.3} />

// Medium speed
<IridescentBackground speed={0.8} />

// Fast and dynamic
<IridescentBackground speed={1.5} />
```

### Mouse Interaction

```tsx
// Subtle mouse effect
<IridescentBackground amplitude={0.05} />

// Strong mouse effect
<IridescentBackground amplitude={0.2} />

// Disable mouse interaction
<IridescentBackground mouseReact={false} />
```

## Integration Examples

### Dashboard Background

```tsx
function Dashboard() {
  return (
    <div className="min-h-screen relative">
      <IridescentBackground 
        color={[0.3, 0.6, 0.9]} 
        speed={0.5} 
        amplitude={0.08}
        className="fixed inset-0 -z-10 opacity-30"
      />
      
      <div className="relative z-10">
        {/* Your dashboard content */}
      </div>
    </div>
  );
}
```

### Card Background

```tsx
function Card() {
  return (
    <div className="relative h-64 rounded-lg overflow-hidden">
      <IridescentBackground 
        color={[0.8, 0.3, 0.9]} 
        speed={1.2} 
        amplitude={0.18}
        className="w-full h-full"
      />
      <div className="absolute inset-0 flex items-center justify-center">
        <h3 className="text-white font-semibold">Card Content</h3>
      </div>
    </div>
  );
}
```

## Performance Considerations

- The component uses WebGL for hardware-accelerated rendering
- Animation frame rate is optimized with requestAnimationFrame
- WebGL context is properly cleaned up on component unmount
- Resize events are throttled to prevent performance issues

## Browser Support

- Modern browsers with WebGL support
- Chrome, Firefox, Safari, Edge (latest versions)
- Mobile browsers with WebGL support

## Troubleshooting

### Component not rendering
- Ensure the container has dimensions (width/height)
- Check browser console for WebGL errors
- Verify `ogl` dependency is installed

### Performance issues
- Reduce `speed` prop for slower animations
- Lower `amplitude` for less intensive mouse effects
- Consider disabling mouse interaction on mobile devices

### Visual artifacts
- Ensure container has proper overflow handling
- Check for conflicting CSS transforms
- Verify WebGL context is properly initialized

## Demo Pages

- **Main Demo**: `/iridescent-demo` - Full-screen interactive demo
- **Examples**: Various color and speed combinations
- **Integration**: Shows how to use in real applications

## License

This component is part of the CityPulse2 project and follows the same licensing terms.
