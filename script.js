const colorPicker = document.getElementById("color");
const brushSizeSelector = document.getElementById("BrushSize");
const penTool = document.getElementById("pen");
const eraserTool = document.getElementById("eraser");
const drawSquareBtn = document.getElementById("square");
const clearCanvasBtn = document.getElementById("clean");
const DownloadDrawingBtn = document.getElementById("download");
const canvas = document.getElementById("canvas");

// Line , eraser , clear drawing , downaload, Square

const ctx = canvas.getContext("2d");

// Make canvas responsive to container size
function resizeCanvas() {
    const container = canvas.parentElement;
    canvas.width = Math.min(container.clientWidth, 800); // Max width of 800px
    canvas.height = Math.min(window.innerHeight * 0.7, 500); // Max height of 500px
}

// Initialize canvas size
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

let isDrawing = false;
let currentTool = "pen";
let isDrawingShape = false; // Changed from isDrawingSquare to isDrawingShape for flexibility
let shapeType = ""; // To store the current shape type
ctx.strokeStyle = colorPicker.value;
ctx.lineWidth = brushSizeSelector.value;
ctx.lineCap = "round";

let startX = 0;
let startY = 0;
let snapshot;

// Update brush size when slider changes
brushSizeSelector.addEventListener("input", function() {
    ctx.lineWidth = brushSizeSelector.value;
});

// Update color when color picker changes
colorPicker.addEventListener("input", function() {
    if(currentTool !== "eraser") {
        ctx.strokeStyle = colorPicker.value;
    }
});

function startDraw(e) {
    isDrawing = true;
    startX = e.offsetX;
    startY = e.offsetY;

    if (isDrawingShape) {
        // Save the canvas state before starting to draw the shape
        snapshot = ctx.getImageData(0, 0, canvas.width, canvas.height);
    } else {
        ctx.beginPath();
        ctx.moveTo(e.offsetX, e.offsetY);
    }
}

function draw(e) {
    if (!isDrawing) return;

    if (isDrawingShape) {
        // Restore the original state to avoid trails, then draw the new shape
        ctx.putImageData(snapshot, 0, 0);

        let width = e.offsetX - startX;
        let height = e.offsetY - startY;

        switch(shapeType) {
            case "square":
            case "rectangle":
                ctx.strokeStyle = colorPicker.value;
                ctx.lineWidth = brushSizeSelector.value;
                ctx.strokeRect(startX, startY, width, height);
                break;
        }
    } else {
        ctx.strokeStyle = currentTool == "eraser" ? "#ffffff" : colorPicker.value;
        ctx.lineWidth = brushSizeSelector.value;
        ctx.lineTo(e.offsetX, e.offsetY);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(e.offsetX, e.offsetY);
    }
}

function stopDrawing(e) {
    if(isDrawing && isDrawingShape) {
        // Finalize the shape when mouse is released
        let width = e.offsetX - startX;
        let height = e.offsetY - startY;

        switch(shapeType) {
            case "square":
            case "rectangle":
                ctx.strokeStyle = colorPicker.value;
                ctx.lineWidth = brushSizeSelector.value;
                ctx.strokeRect(startX, startY, width, height);
                break;
        }
    }
    isDrawing = false;
}

// Tool selection event handlers
eraserTool.addEventListener("click", function() {
    isDrawingShape = false;
    penTool.classList.remove("active");
    eraserTool.classList.add("active");
    drawSquareBtn.classList.remove("active");
    currentTool = "eraser";
    ctx.strokeStyle = "#ffffff"; // Set eraser color to white (background)
});
penTool.addEventListener("click", function() {
    isDrawingShape = false;
    penTool.classList.add("active");
    eraserTool.classList.remove("active");
    drawSquareBtn.classList.remove("active");
    currentTool = "pen";
    ctx.strokeStyle = colorPicker.value; // Reset to selected color
});

drawSquareBtn.addEventListener("click", function() {
    penTool.classList.remove("active");
    eraserTool.classList.remove("active");
    drawSquareBtn.classList.add("active");
    isDrawingShape = true;
    shapeType = "rectangle"; // Could be extended to "square" for constrained squares
    currentTool = "shape";
});

clearCanvasBtn.addEventListener("click", function() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
});

DownloadDrawingBtn.addEventListener("click", function() {
    let canvasImage = canvas.toDataURL("image/png");
    let anchorEle = document.createElement("a");
    anchorEle.href = canvasImage;
    anchorEle.download = "drawing.png";
    document.body.appendChild(anchorEle);
    anchorEle.click();
    document.body.removeChild(anchorEle);
});

// Mouse event listeners
canvas.addEventListener("mousedown", startDraw);
canvas.addEventListener("mousemove", draw);
canvas.addEventListener("mouseup", stopDrawing);

// Touch event listeners for mobile devices
canvas.addEventListener("touchstart", function(e) {
    e.preventDefault();
    const touch = e.touches[0];
    const mouseEvent = new MouseEvent("mousedown", {
        clientX: touch.clientX,
        clientY: touch.clientY
    });
    canvas.dispatchEvent(mouseEvent);
});

canvas.addEventListener("touchmove", function(e) {
    e.preventDefault();
    const touch = e.touches[0];
    const mouseEvent = new MouseEvent("mousemove", {
        clientX: touch.clientX,
        clientY: touch.clientY
    });
    canvas.dispatchEvent(mouseEvent);
});

canvas.addEventListener("touchend", function(e) {
    e.preventDefault();
    const mouseEvent = new MouseEvent("mouseup", {});
    canvas.dispatchEvent(mouseEvent);
});