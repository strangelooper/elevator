// Moodboard - Infinite Canvas Application
class Moodboard {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');

        // Canvas state
        this.offsetX = 0;
        this.offsetY = 0;
        this.scale = 1;
        this.isDragging = false;
        this.dragStartX = 0;
        this.dragStartY = 0;

        // Elements on the canvas
        this.elements = [];
        this.selectedElement = null;
        this.currentTool = null;
        this.currentColor = '#FFE66D';

        // Line drawing state
        this.lineStart = null;
        this.tempLineEnd = null;

        // Dragging elements
        this.draggingElement = null;
        this.dragOffsetX = 0;
        this.dragOffsetY = 0;

        this.init();
    }

    init() {
        this.resizeCanvas();
        window.addEventListener('resize', () => this.resizeCanvas());

        this.setupEventListeners();
        this.render();
    }

    resizeCanvas() {
        const rect = this.canvas.getBoundingClientRect();
        this.canvas.width = rect.width;
        this.canvas.height = rect.height;
        this.render();
    }

    setupEventListeners() {
        // Mouse events
        this.canvas.addEventListener('mousedown', (e) => this.onMouseDown(e));
        this.canvas.addEventListener('mousemove', (e) => this.onMouseMove(e));
        this.canvas.addEventListener('mouseup', (e) => this.onMouseUp(e));
        this.canvas.addEventListener('wheel', (e) => this.onWheel(e));

        // Touch events for mobile
        this.canvas.addEventListener('touchstart', (e) => this.onTouchStart(e));
        this.canvas.addEventListener('touchmove', (e) => this.onTouchMove(e));
        this.canvas.addEventListener('touchend', (e) => this.onTouchEnd(e));

        // Toolbar buttons
        document.getElementById('addNoteBtn').addEventListener('click', () => this.setTool('note'));
        document.getElementById('addTextBtn').addEventListener('click', () => this.setTool('text'));
        document.getElementById('addImageBtn').addEventListener('click', () => this.setTool('image'));
        document.getElementById('addLineBtn').addEventListener('click', () => this.setTool('line'));
        document.getElementById('deleteBtn').addEventListener('click', () => this.deleteSelected());
        document.getElementById('clearBtn').addEventListener('click', () => this.clearCanvas());
        document.getElementById('resetViewBtn').addEventListener('click', () => this.resetView());
        document.getElementById('zoomInBtn').addEventListener('click', () => this.zoom(1.2));
        document.getElementById('zoomOutBtn').addEventListener('click', () => this.zoom(0.8));
        document.getElementById('colorPicker').addEventListener('change', (e) => {
            this.currentColor = e.target.value;
            if (this.selectedElement) {
                this.selectedElement.color = this.currentColor;
                this.render();
            }
        });

        // Image upload
        document.getElementById('imageUpload').addEventListener('change', (e) => this.handleImageUpload(e));

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => this.onKeyDown(e));
    }

    setTool(tool) {
        // Remove active state from all buttons
        document.querySelectorAll('.tool-btn').forEach(btn => btn.classList.remove('active'));

        if (this.currentTool === tool) {
            this.currentTool = null;
        } else {
            this.currentTool = tool;
            // Add active state to clicked button
            const toolButtons = {
                'note': 'addNoteBtn',
                'text': 'addTextBtn',
                'image': 'addImageBtn',
                'line': 'addLineBtn'
            };
            if (toolButtons[tool]) {
                document.getElementById(toolButtons[tool]).classList.add('active');
            }
        }

        if (tool === 'image') {
            document.getElementById('imageUpload').click();
        }
    }

    getMousePos(e) {
        const rect = this.canvas.getBoundingClientRect();
        const x = (e.clientX - rect.left - this.offsetX) / this.scale;
        const y = (e.clientY - rect.top - this.offsetY) / this.scale;
        return { x, y };
    }

    onMouseDown(e) {
        const pos = this.getMousePos(e);

        // Check if clicking on an element
        const clickedElement = this.getElementAtPosition(pos.x, pos.y);

        if (this.currentTool === 'line') {
            if (!this.lineStart) {
                // Start line from an element or empty space
                this.lineStart = clickedElement || { x: pos.x, y: pos.y };
            } else {
                // End line
                const lineEnd = clickedElement || { x: pos.x, y: pos.y };
                this.addLine(this.lineStart, lineEnd);
                this.lineStart = null;
                this.tempLineEnd = null;
                this.currentTool = null;
                document.getElementById('addLineBtn').classList.remove('active');
            }
            this.render();
            return;
        }

        if (clickedElement) {
            this.selectedElement = clickedElement;
            this.draggingElement = clickedElement;
            this.dragOffsetX = pos.x - clickedElement.x;
            this.dragOffsetY = pos.y - clickedElement.y;
            document.getElementById('colorPicker').value = clickedElement.color || this.currentColor;
            this.render();
        } else if (this.currentTool === 'note') {
            this.addNote(pos.x, pos.y);
            this.currentTool = null;
            document.getElementById('addNoteBtn').classList.remove('active');
        } else if (this.currentTool === 'text') {
            this.addText(pos.x, pos.y);
            this.currentTool = null;
            document.getElementById('addTextBtn').classList.remove('active');
        } else {
            // Start panning
            this.isDragging = true;
            this.dragStartX = e.clientX - this.offsetX;
            this.dragStartY = e.clientY - this.offsetY;
            this.selectedElement = null;
        }
    }

    onMouseMove(e) {
        const pos = this.getMousePos(e);

        if (this.currentTool === 'line' && this.lineStart) {
            this.tempLineEnd = { x: pos.x, y: pos.y };
            this.render();
            return;
        }

        if (this.draggingElement) {
            this.draggingElement.x = pos.x - this.dragOffsetX;
            this.draggingElement.y = pos.y - this.dragOffsetY;
            this.render();
        } else if (this.isDragging) {
            this.offsetX = e.clientX - this.dragStartX;
            this.offsetY = e.clientY - this.dragStartY;
            this.render();
        }
    }

    onMouseUp(e) {
        this.isDragging = false;
        this.draggingElement = null;
    }

    onWheel(e) {
        e.preventDefault();
        const delta = e.deltaY > 0 ? 0.9 : 1.1;
        const mouseX = e.clientX - this.canvas.getBoundingClientRect().left;
        const mouseY = e.clientY - this.canvas.getBoundingClientRect().top;

        const worldX = (mouseX - this.offsetX) / this.scale;
        const worldY = (mouseY - this.offsetY) / this.scale;

        this.scale *= delta;
        this.scale = Math.max(0.1, Math.min(5, this.scale));

        this.offsetX = mouseX - worldX * this.scale;
        this.offsetY = mouseY - worldY * this.scale;

        this.updateZoomDisplay();
        this.render();
    }

    // Touch events for mobile
    onTouchStart(e) {
        if (e.touches.length === 1) {
            const touch = e.touches[0];
            this.onMouseDown({ clientX: touch.clientX, clientY: touch.clientY });
        }
    }

    onTouchMove(e) {
        e.preventDefault();
        if (e.touches.length === 1) {
            const touch = e.touches[0];
            this.onMouseMove({ clientX: touch.clientX, clientY: touch.clientY });
        }
    }

    onTouchEnd(e) {
        this.onMouseUp(e);
    }

    onKeyDown(e) {
        if (e.key === 'Delete' || e.key === 'Backspace') {
            this.deleteSelected();
        } else if (e.key === 'n' || e.key === 'N') {
            this.setTool('note');
        } else if (e.key === 't' || e.key === 'T') {
            this.setTool('text');
        } else if (e.key === 'l' || e.key === 'L') {
            this.setTool('line');
        } else if (e.key === 'i' || e.key === 'I') {
            this.setTool('image');
        } else if (e.key === 'Escape') {
            this.currentTool = null;
            this.lineStart = null;
            this.tempLineEnd = null;
            document.querySelectorAll('.tool-btn').forEach(btn => btn.classList.remove('active'));
            this.render();
        }
    }

    zoom(factor) {
        const centerX = this.canvas.width / 2;
        const centerY = this.canvas.height / 2;

        const worldX = (centerX - this.offsetX) / this.scale;
        const worldY = (centerY - this.offsetY) / this.scale;

        this.scale *= factor;
        this.scale = Math.max(0.1, Math.min(5, this.scale));

        this.offsetX = centerX - worldX * this.scale;
        this.offsetY = centerY - worldY * this.scale;

        this.updateZoomDisplay();
        this.render();
    }

    updateZoomDisplay() {
        document.getElementById('zoomLevel').textContent = Math.round(this.scale * 100) + '%';
    }

    resetView() {
        this.offsetX = 0;
        this.offsetY = 0;
        this.scale = 1;
        this.updateZoomDisplay();
        this.render();
    }

    addNote(x, y) {
        const text = prompt('Enter note text:');
        if (text) {
            this.elements.push({
                type: 'note',
                x: x,
                y: y,
                width: 200,
                height: 150,
                text: text,
                color: this.currentColor
            });
            this.render();
        }
    }

    addText(x, y) {
        const text = prompt('Enter text:');
        if (text) {
            this.elements.push({
                type: 'text',
                x: x,
                y: y,
                text: text,
                color: this.currentColor,
                fontSize: 24
            });
            this.render();
        }
    }

    addLine(start, end) {
        this.elements.push({
            type: 'line',
            start: { x: start.x, y: start.y, element: start.type ? start : null },
            end: { x: end.x, y: end.y, element: end.type ? end : null },
            color: this.currentColor
        });
        this.render();
    }

    handleImageUpload(e) {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
                const img = new Image();
                img.onload = () => {
                    this.elements.push({
                        type: 'image',
                        x: (this.canvas.width / 2 - this.offsetX) / this.scale,
                        y: (this.canvas.height / 2 - this.offsetY) / this.scale,
                        width: img.width,
                        height: img.height,
                        image: img,
                        color: '#ffffff'
                    });
                    this.render();
                };
                img.src = event.target.result;
            };
            reader.readAsDataURL(file);
        }
        this.currentTool = null;
        e.target.value = ''; // Reset file input
    }

    getElementAtPosition(x, y) {
        // Check in reverse order (top elements first)
        for (let i = this.elements.length - 1; i >= 0; i--) {
            const elem = this.elements[i];

            if (elem.type === 'note' || elem.type === 'image') {
                if (x >= elem.x && x <= elem.x + elem.width &&
                    y >= elem.y && y <= elem.y + elem.height) {
                    return elem;
                }
            } else if (elem.type === 'text') {
                // Approximate text bounds
                const width = elem.text.length * elem.fontSize * 0.6;
                const height = elem.fontSize * 1.2;
                if (x >= elem.x && x <= elem.x + width &&
                    y >= elem.y - height && y <= elem.y) {
                    return elem;
                }
            } else if (elem.type === 'line') {
                // Check if click is near the line
                const dist = this.distanceToLine(x, y, elem.start.x, elem.start.y, elem.end.x, elem.end.y);
                if (dist < 10 / this.scale) {
                    return elem;
                }
            }
        }
        return null;
    }

    distanceToLine(px, py, x1, y1, x2, y2) {
        const A = px - x1;
        const B = py - y1;
        const C = x2 - x1;
        const D = y2 - y1;

        const dot = A * C + B * D;
        const lenSq = C * C + D * D;
        let param = -1;

        if (lenSq !== 0) param = dot / lenSq;

        let xx, yy;

        if (param < 0) {
            xx = x1;
            yy = y1;
        } else if (param > 1) {
            xx = x2;
            yy = y2;
        } else {
            xx = x1 + param * C;
            yy = y1 + param * D;
        }

        const dx = px - xx;
        const dy = py - yy;
        return Math.sqrt(dx * dx + dy * dy);
    }

    deleteSelected() {
        if (this.selectedElement) {
            const index = this.elements.indexOf(this.selectedElement);
            if (index > -1) {
                this.elements.splice(index, 1);
                this.selectedElement = null;
                this.render();
            }
        }
    }

    clearCanvas() {
        if (confirm('Are you sure you want to clear all elements?')) {
            this.elements = [];
            this.selectedElement = null;
            this.render();
        }
    }

    render() {
        // Clear canvas
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        // Save context state
        this.ctx.save();

        // Apply transformations
        this.ctx.translate(this.offsetX, this.offsetY);
        this.ctx.scale(this.scale, this.scale);

        // Draw dotted background
        this.drawDottedBackground();

        // Draw lines first (so they appear behind other elements)
        this.elements.filter(e => e.type === 'line').forEach(elem => this.drawLine(elem));

        // Draw temporary line if in line mode
        if (this.lineStart && this.tempLineEnd) {
            this.ctx.save();
            this.ctx.strokeStyle = this.currentColor;
            this.ctx.lineWidth = 2 / this.scale;
            this.ctx.setLineDash([5 / this.scale, 5 / this.scale]);
            this.ctx.beginPath();
            this.ctx.moveTo(this.lineStart.x, this.lineStart.y);
            this.ctx.lineTo(this.tempLineEnd.x, this.tempLineEnd.y);
            this.ctx.stroke();
            this.ctx.restore();
        }

        // Draw other elements
        this.elements.filter(e => e.type !== 'line').forEach(elem => {
            switch (elem.type) {
                case 'note':
                    this.drawNote(elem);
                    break;
                case 'text':
                    this.drawText(elem);
                    break;
                case 'image':
                    this.drawImage(elem);
                    break;
            }
        });

        // Restore context state
        this.ctx.restore();
    }

    drawDottedBackground() {
        const dotSpacing = 30;
        const dotRadius = 1.5 / this.scale;

        // Calculate visible area in world coordinates
        const startX = Math.floor(-this.offsetX / this.scale / dotSpacing) * dotSpacing;
        const startY = Math.floor(-this.offsetY / this.scale / dotSpacing) * dotSpacing;
        const endX = startX + (this.canvas.width / this.scale) + dotSpacing;
        const endY = startY + (this.canvas.height / this.scale) + dotSpacing;

        this.ctx.fillStyle = '#d0d0d0';

        for (let x = startX; x < endX; x += dotSpacing) {
            for (let y = startY; y < endY; y += dotSpacing) {
                this.ctx.beginPath();
                this.ctx.arc(x, y, dotRadius, 0, Math.PI * 2);
                this.ctx.fill();
            }
        }
    }

    drawNote(elem) {
        const isSelected = elem === this.selectedElement;

        // Shadow
        this.ctx.save();
        this.ctx.shadowColor = 'rgba(0, 0, 0, 0.2)';
        this.ctx.shadowBlur = 10 / this.scale;
        this.ctx.shadowOffsetX = 2 / this.scale;
        this.ctx.shadowOffsetY = 2 / this.scale;

        // Note background
        this.ctx.fillStyle = elem.color;
        this.ctx.fillRect(elem.x, elem.y, elem.width, elem.height);

        this.ctx.restore();

        // Border
        if (isSelected) {
            this.ctx.strokeStyle = '#0066ff';
            this.ctx.lineWidth = 3 / this.scale;
        } else {
            this.ctx.strokeStyle = '#999';
            this.ctx.lineWidth = 1 / this.scale;
        }
        this.ctx.strokeRect(elem.x, elem.y, elem.width, elem.height);

        // Text
        this.ctx.fillStyle = '#333';
        this.ctx.font = `${14 / this.scale}px Arial`;
        this.wrapText(elem.text, elem.x + 10, elem.y + 20, elem.width - 20, 18 / this.scale);
    }

    drawText(elem) {
        const isSelected = elem === this.selectedElement;

        this.ctx.save();
        this.ctx.font = `${elem.fontSize}px Arial`;
        this.ctx.fillStyle = elem.color;

        if (isSelected) {
            // Draw selection background
            const metrics = this.ctx.measureText(elem.text);
            this.ctx.fillStyle = 'rgba(0, 102, 255, 0.1)';
            this.ctx.fillRect(elem.x - 5, elem.y - elem.fontSize,
                             metrics.width + 10, elem.fontSize * 1.2);
            this.ctx.fillStyle = elem.color;
        }

        this.ctx.fillText(elem.text, elem.x, elem.y);
        this.ctx.restore();
    }

    drawImage(elem) {
        const isSelected = elem === this.selectedElement;

        this.ctx.save();

        // Shadow
        this.ctx.shadowColor = 'rgba(0, 0, 0, 0.2)';
        this.ctx.shadowBlur = 10 / this.scale;
        this.ctx.shadowOffsetX = 2 / this.scale;
        this.ctx.shadowOffsetY = 2 / this.scale;

        this.ctx.drawImage(elem.image, elem.x, elem.y, elem.width, elem.height);

        this.ctx.restore();

        // Border
        if (isSelected) {
            this.ctx.strokeStyle = '#0066ff';
            this.ctx.lineWidth = 3 / this.scale;
            this.ctx.strokeRect(elem.x, elem.y, elem.width, elem.height);
        }
    }

    drawLine(elem) {
        const isSelected = elem === this.selectedElement;

        this.ctx.save();
        this.ctx.strokeStyle = elem.color;
        this.ctx.lineWidth = (isSelected ? 4 : 2) / this.scale;

        this.ctx.beginPath();

        // Get start position
        let startX = elem.start.x;
        let startY = elem.start.y;
        if (elem.start.element) {
            startX = elem.start.element.x + (elem.start.element.width || 0) / 2;
            startY = elem.start.element.y + (elem.start.element.height || 0) / 2;
        }

        // Get end position
        let endX = elem.end.x;
        let endY = elem.end.y;
        if (elem.end.element) {
            endX = elem.end.element.x + (elem.end.element.width || 0) / 2;
            endY = elem.end.element.y + (elem.end.element.height || 0) / 2;
        }

        this.ctx.moveTo(startX, startY);
        this.ctx.lineTo(endX, endY);
        this.ctx.stroke();

        // Draw arrow at the end
        const angle = Math.atan2(endY - startY, endX - startX);
        const arrowSize = 15 / this.scale;

        this.ctx.beginPath();
        this.ctx.moveTo(endX, endY);
        this.ctx.lineTo(
            endX - arrowSize * Math.cos(angle - Math.PI / 6),
            endY - arrowSize * Math.sin(angle - Math.PI / 6)
        );
        this.ctx.moveTo(endX, endY);
        this.ctx.lineTo(
            endX - arrowSize * Math.cos(angle + Math.PI / 6),
            endY - arrowSize * Math.sin(angle + Math.PI / 6)
        );
        this.ctx.stroke();

        this.ctx.restore();
    }

    wrapText(text, x, y, maxWidth, lineHeight) {
        const words = text.split(' ');
        let line = '';
        let currentY = y;

        for (let n = 0; n < words.length; n++) {
            const testLine = line + words[n] + ' ';
            const metrics = this.ctx.measureText(testLine);

            if (metrics.width > maxWidth && n > 0) {
                this.ctx.fillText(line, x, currentY);
                line = words[n] + ' ';
                currentY += lineHeight;
            } else {
                line = testLine;
            }
        }
        this.ctx.fillText(line, x, currentY);
    }
}

// Initialize the moodboard when the page loads
window.addEventListener('DOMContentLoaded', () => {
    const moodboard = new Moodboard('moodboardCanvas');
});
