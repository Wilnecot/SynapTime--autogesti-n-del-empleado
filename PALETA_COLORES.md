# 🎨 Paleta de Colores SynapTime

## Colores Principales

### Verde Primario (`primary`)
Color principal de la marca, usado para elementos principales y acciones importantes.

- **50**: `#f0f7ed` - Fondo muy claro
- **100**: `#dcecd4` - Fondo claro
- **200**: `#b9d9a9` - Bordes suaves
- **300**: `#8fc077` - Elementos secundarios
- **400**: `#69a74d` - Hover states
- **500**: `#29661D` ⭐ **Principal** - Botones, headers, enlaces
- **600**: `#235519` - Hover de botones
- **700**: `#1d4415` - Textos importantes
- **800**: `#183611` - Textos oscuros
- **900**: `#132c0e` - Textos muy oscuros

### Amarillo/Dorado Acento (`accent`)
Color de acento para destacar información importante y elementos secundarios.

- **50**: `#fef9e7` - Fondo muy claro
- **100**: `#fdf0c4` - Fondo claro
- **200**: `#fbe188` - Bordes suaves
- **300**: `#f9d24c` - Elementos secundarios
- **400**: `#f7c320` - Hover states
- **500**: `#C4981C` ⭐ **Principal** - Botones secundarios, badges
- **600**: `#a67e17` - Hover de botones
- **700**: `#886513` - Textos importantes
- **800**: `#6a4f0f` - Textos oscuros
- **900**: `#4c390b` - Textos muy oscuros

### Grises Neutros (`neutral`)
Colores neutros para fondos, bordes y textos.

- **50**: `#FEFEFE` - Blanco casi puro
- **100**: `#F8F8FB` - Fondo de página
- **200**: `#E8EBED` - Bordes y separadores
- **300**: `#A6A4A2` - Bordes activos
- **400**: `#8a8886` - Textos secundarios
- **500**: `#6e6c6a` - Textos normales
- **600**: `#52504e` - Textos importantes
- **700**: `#363432` - Textos destacados
- **800**: `#2B2D24` - Textos muy oscuros
- **900**: `#1a1816` - Negro casi puro

### Marrón (`brown`)
Color complementario para elementos especiales.

- **500**: `#573D20` - Principal
- **600**: `#4a3319` - Hover
- **700**: `#3d2915` - Oscuro

## Uso en Componentes

### Botones
- **Primary**: `bg-primary-500` con hover `bg-primary-600`
- **Secondary**: `bg-accent-500` con hover `bg-accent-600`
- **Ghost**: `text-neutral-700` con hover `bg-neutral-100`

### Badges
- **Success**: `bg-primary-100 text-primary-800 border-primary-200`
- **Warning**: `bg-accent-100 text-accent-800 border-accent-200`
- **Default**: `bg-neutral-200 text-neutral-700 border-neutral-300`

### Inputs
- **Border**: `border-neutral-300`
- **Focus**: `ring-primary-500 border-primary-500`
- **Disabled**: `bg-neutral-100`

### Cards
- **Background**: `bg-white`
- **Border**: `border-neutral-200`
- **Shadow**: `shadow-md` con hover `shadow-lg`

### Header
- **Background**: `bg-gradient-to-r from-primary-600 to-primary-500`
- **Logo Badge**: `bg-accent-500`
- **Text**: `text-white`

### Dashboard Cards
- **Vacaciones**: `from-primary-50 to-primary-100` con borde `border-primary-500`
- **Permisos**: `from-accent-50 to-accent-100` con borde `border-accent-500`
- **Médicos**: `from-neutral-50 to-neutral-200` con borde `border-neutral-400`

## Gradientes

### Login Background
```css
bg-gradient-to-br from-primary-500 to-primary-700
```

### Header
```css
bg-gradient-to-r from-primary-600 to-primary-500
```

### Cards con Gradiente
```css
bg-gradient-to-br from-primary-50 to-primary-100
bg-gradient-to-br from-accent-50 to-accent-100
bg-gradient-to-br from-neutral-50 to-neutral-200
```

## Accesibilidad

Todos los colores cumplen con WCAG AA para contraste:
- Textos oscuros sobre fondos claros (ratio > 4.5:1)
- Textos blancos sobre fondos oscuros (ratio > 4.5:1)
- Botones con suficiente contraste
- Estados de focus claramente visibles

## Implementación en Tailwind

Los colores están configurados en `tailwind.config.js`:

```javascript
theme: {
  extend: {
    colors: {
      primary: { /* verde */ },
      accent: { /* amarillo/dorado */ },
      neutral: { /* grises */ },
      brown: { /* marrón */ }
    }
  }
}
```

## Ejemplos de Uso

```jsx
// Botón primario
<Button variant="primary">Guardar</Button>

// Card con gradiente
<Card className="bg-gradient-to-br from-primary-50 to-primary-100 border-l-4 border-primary-500">
  {/* contenido */}
</Card>

// Badge de éxito
<Badge variant="success">APROBADA</Badge>

// Input con focus verde
<Input label="Email" className="focus:ring-primary-500" />

// Header con gradiente
<header className="bg-gradient-to-r from-primary-600 to-primary-500">
  {/* contenido */}
</header>
```
