# Elevator - Moodboard with Infinite Canvas

A lightweight JavaScript library for creating interactive moodboards with an infinite dotted canvas. Perfect for brainstorming, visual planning, and creative collaboration.

## Features

- 🎨 **Infinite Dotted Canvas** - Pan and zoom freely across an unlimited workspace
- 📝 **Text & Notes** - Add sticky notes and text labels with custom colors
- 🔗 **Connector Lines** - Draw arrows to connect related ideas
- 🖼️ **Images** - Upload and place images anywhere on your canvas
- 🎨 **Color Customization** - Choose colors for any element
- 📱 **Touch Support** - Works on mobile and tablet devices
- ⌨️ **Keyboard Shortcuts** - Fast workflows with keyboard controls

## Quick Start

Simply open `index.html` in your web browser. No build process or dependencies required!

```bash
# Clone the repository
git clone <repository-url>
cd elevator

# Open in browser
open index.html
# or
python3 -m http.server 8000
# then visit http://localhost:8000
```

## Usage

### Navigation

- **Pan**: Click and drag on empty space
- **Zoom**: Mouse wheel or use the +/- buttons
- **Reset View**: Click the 🎯 button or press the reset view button

### Adding Elements

#### Notes (Sticky Notes)
1. Click the "📝 Note" button or press `N`
2. Click anywhere on the canvas
3. Enter your text in the prompt
4. The note will appear with the selected color

#### Text Labels
1. Click the "✏️ Text" button or press `T`
2. Click where you want the text
3. Enter your text
4. Text appears in the selected color

#### Images
1. Click the "🖼️ Image" button or press `I`
2. Select an image file from your computer
3. The image will appear in the center of your view
4. Drag to reposition

#### Connector Lines
1. Click the "↔️ Line" button or press `L`
2. Click on the start point (element or empty space)
3. Move to see a preview line
4. Click on the end point to create the connection
5. Lines automatically connect to element centers when applicable

### Editing Elements

- **Move**: Click and drag any element
- **Select**: Click on an element to select it (blue border)
- **Change Color**: Select an element, then use the color picker
- **Delete**: Select an element and press `Delete`, `Backspace`, or click 🗑️

### Keyboard Shortcuts

- `N` - Add Note
- `T` - Add Text
- `L` - Add Connector Line
- `I` - Add Image
- `Delete` / `Backspace` - Delete selected element
- `Escape` - Cancel current tool

## Library Usage

You can also use Elevator as a library in your own projects:

```html
<!DOCTYPE html>
<html>
<head>
    <link rel="stylesheet" href="styles.css">
</head>
<body>
    <div class="container">
        <canvas id="myCanvas"></canvas>
    </div>
    <script src="moodboard.js"></script>
    <script>
        // Initialize with your canvas ID
        const board = new Moodboard('myCanvas');
    </script>
</body>
</html>
```

## Browser Compatibility

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Mobile browsers with touch support

## Technical Details

### Architecture

- **Pure JavaScript** - No frameworks or dependencies
- **HTML5 Canvas** - Hardware-accelerated rendering
- **Responsive Design** - Adapts to any screen size
- **Event-driven** - Efficient event handling for smooth interaction

### File Structure

```
elevator/
├── index.html        # Main application page
├── moodboard.js      # Core library (Moodboard class)
├── styles.css        # Styling and layout
├── README.md         # Documentation
└── LICENSE           # License information
```

### Class: Moodboard

The main class that handles all canvas operations.

```javascript
// Constructor
new Moodboard(canvasId)

// Public methods
moodboard.addNote(x, y)           // Add a note at position
moodboard.addText(x, y)           // Add text at position
moodboard.addLine(start, end)     // Add connector line
moodboard.deleteSelected()         // Delete selected element
moodboard.clearCanvas()            // Clear all elements
moodboard.resetView()              // Reset pan/zoom
moodboard.zoom(factor)             // Zoom in/out
```

## Customization

### Change Default Colors

Edit the `currentColor` initialization in `moodboard.js`:

```javascript
this.currentColor = '#FFE66D'; // Change to your preferred color
```

### Modify Canvas Appearance

Edit the dotted background in the `drawDottedBackground()` method:

```javascript
const dotSpacing = 30;      // Distance between dots
const dotRadius = 1.5;      // Size of dots
this.ctx.fillStyle = '#d0d0d0'; // Dot color
```

### Customize Element Sizes

Modify default sizes in the respective methods:

```javascript
// Note size
width: 200,
height: 150,

// Text font size
fontSize: 24
```

## Examples

### Creating a Mind Map
1. Add a central note with your main topic
2. Add surrounding notes for related ideas
3. Use connector lines to show relationships
4. Color-code by category

### Design Mood Board
1. Upload inspiration images
2. Add text labels for themes
3. Connect related elements with lines
4. Use colors to organize by mood

### Project Planning
1. Create notes for tasks
2. Add text for dates/deadlines
3. Draw lines to show dependencies
4. Color-code by priority

## Contributing

Contributions are welcome! Feel free to submit issues or pull requests.

## License

See LICENSE file for details.

## Credits

Built with vanilla JavaScript and HTML5 Canvas API.
