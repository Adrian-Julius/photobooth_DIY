const video = document.getElementById("video");
const canvas = document.getElementById("layoutCanvas");
const canvasContext = canvas.getContext("2d");

const frameImg = new Image();
frameImg.src = "./assets/frame1.avif"; // Preload frame image once

// --- GLOBAL STATE VARIABLES ---
let capturedPhotosData = []; // Stores captured photo Data URLs
let selectedLayout;
let maxPhotos;
let photoCount = 0; // The current count of captured photos
let layoutWidth, layoutHeight, styleWidth, styleHeight;

// Start webcam ------------------------------------------------------------------------
navigator.mediaDevices
  .getUserMedia({ video: true })
  .then((stream) => (video.srcObject = stream))
  .catch(() => alert("Camera access denied 🥹‼️"));

// Check localStorage for previous photos on load
const storedPhotos = JSON.parse(localStorage.getItem("photoboothPhotos"));
if (storedPhotos && Array.isArray(storedPhotos) && storedPhotos.length > 0) {
  capturedPhotosData = storedPhotos;
  photoCount = capturedPhotosData.length;
  // Note: Redraw will happen after layout selection on 'Proceed'
}

// Change the video and photo filter according to the user ----------------------------
const filter = document.getElementById("filter");

filter.addEventListener("change", (event) => {
  const selectedFilter = event.target.value;

  video.style.filter = selectedFilter;
  canvasContext.filter = selectedFilter;
});

// Change the photo frame according to the user ----------------------------
const frameOptions = document.getElementById("frame"); // Assuming your select element uses id="frame"

if (frameOptions) {
  frameOptions.addEventListener("change", (event) => {
    const selectedFrameFile = event.target.value;

    // 1. Update the image source
    frameImg.src = `./assets/${selectedFrameFile}`;

    // Wait for the new frame image to fully load
    frameImg.onload = () => {
      console.log(`New frame loaded: ${selectedFrameFile}`);
      redrawCanvas(); // This is the crucial step to show the new frame
    };

    // Fallback: If the image is cached and already complete, redraw immediately
    if (frameImg.complete) {
      redrawCanvas();
    }
  });
}

// Timer / Countdown button -----------------------------------------------------------
let selectedOption = 3; // Default
const options = [3, 5, 10]; // seconds

document.getElementById("timerBtn").addEventListener("click", (event) => {
  let currentIndex = options.indexOf(selectedOption);
  currentIndex = (currentIndex + 1) % options.length;
  selectedOption = options[currentIndex];
  event.target.textContent = `𝓣𝓲𝓶𝓮𝓻 ⌛: ${selectedOption}𝓼`;
});

// Automatic/Manual button -----------------------------------------------------------
let captureType = "Automatic"; // default type set to manual (consistent with previous fixes)
let autoIntervalId = null; // To store the ID for stopping the automatic interval

document.getElementById("autoManualBtn").addEventListener("click", (event) => {
  if (captureType === "Automatic") {
    captureType = "Manual";
    event.target.textContent = "𝓜𝓪𝓷𝓾𝓪𝓵 👱";
    if (autoIntervalId) {
      clearInterval(autoIntervalId);
      autoIntervalId = null;
    }
  } else {
    captureType = "Automatic";
    event.target.textContent = "𝓐𝓾𝓽𝓸𝓶𝓪𝓽𝓲𝓬 🤖";
  }
  console.log("Mode changed to:", captureType);
});

// Proceed button --------------------------------------------------------------------
document.getElementById("proceedBtn").addEventListener("click", () => {
  selectedLayout = parseInt(document.getElementById("layoutOptions").value);

  // Reset state and clear storage when starting a new layout session
  photoCount = 0;
  capturedPhotosData = [];
  localStorage.removeItem("photoboothPhotos");
  canvasContext.clearRect(0, 0, canvas.width, canvas.height);

  // CHANGE STYLES OF SOME ELEMENTS
  document.querySelector(".videoButtonsContainer").style.display = "block";
  document.querySelector(".photosContainer").style.display = "flex";
  document.querySelector(".layoutContainer").style.display = "none";
  document.getElementById("h2Header").style.display = "none";
  document.getElementById("goBackBtn").style.display = "block";

  switch (selectedLayout) {
    case 1:
      maxPhotos = 3;
      layoutWidth = 600;
      layoutHeight = 1800;
      styleWidth = "2.33in";
      styleHeight = "7.05in";
      break;
    case 2:
      maxPhotos = 4;
      layoutWidth = 600;
      layoutHeight = 1800;
      styleWidth = "2.33in";
      styleHeight = "7.05in";
      break;
    case 3:
      maxPhotos = 6;
      layoutWidth = 1200;
      layoutHeight = 1800;
      styleWidth = "4in";
      styleHeight = "6in";
      break;
    case 4:
      maxPhotos = 1;
      layoutWidth = 1200;
      layoutHeight = 1800;
      styleWidth = "4in";
      styleHeight = "6in";
      break;
    case 5:
      maxPhotos = 1;
      layoutWidth = 1800;
      layoutHeight = 1200;
      styleWidth = "6in";
      styleHeight = "4in";
      break;
    case 6:
      maxPhotos = 3;
      layoutWidth = 1800;
      layoutHeight = 1200;
      styleWidth = "6in";
      styleHeight = "4in";
      break;
    default:
      maxPhotos = 3;
      layoutWidth = 600;
      layoutHeight = 1800;
      styleWidth = "2.33in";
      styleHeight = "7.05in";
      break;
  }

  // SETTING THE LAYOUT SIZES
  canvas.width = layoutWidth;
  canvas.height = layoutHeight;
  canvas.style.width = styleWidth;
  canvas.style.height = styleHeight;

  // Redraw canvas with the new size (just the frame)
  redrawCanvas();
});

// Back button --------------------------------------------------------------------
document.getElementById("goBackBtn").addEventListener("click", () => {
  photoCount = 0;
  capturedPhotosData = [];
  localStorage.removeItem("photoboothPhotos");
  canvasContext.clearRect(0, 0, canvas.width, canvas.height);

  selectedLayout = 1; // Default selection

  // Stop auto interval if running
  if (autoIntervalId) {
    clearInterval(autoIntervalId);
    autoIntervalId = null;
  }

  // RESET STYLES OF SOME ELEMENTS
  document.querySelector(".videoButtonsContainer").style.display = "none";
  document.querySelector(".photosContainer").style.display = "none";
  document.querySelector(".layoutContainer").style.display = "flex";
  document.getElementById("h2Header").style.display = "block";
  document.getElementById("goBackBtn").style.display = "none";
});

// Countdown appearing function ---------------------------------------------------------
const captureBtn = document.getElementById("captureBtn");

function appearCountdown(callback) {
  let remainingSeconds = selectedOption;

  photoCount++;

  // captureBtn.disabled = true;

  captureBtn.classList.add("active");
  captureBtn.textContent = remainingSeconds;

  console.log(remainingSeconds);

  const countdownInterval = setInterval(() => {
    remainingSeconds--;

    if (remainingSeconds <= 0) {
      clearInterval(countdownInterval);

      if (callback) {
        callback();
      }

      captureBtn.classList.remove("active");
      captureBtn.textContent = "𝓒𝓪𝓹𝓽𝓾𝓻𝓮 📷";

      console.log("Smile!");
      // captureBtn.disabled = false;
    } else {
      captureBtn.textContent = remainingSeconds;
      
      console.log(remainingSeconds);
    }
  }, 1000);
}

// Capture Image function ----------------------------------------------------
const captureImage = () => {
  const tempCanvas = document.createElement("canvas");
  tempCanvas.width = video.videoWidth;
  tempCanvas.height = video.videoHeight;
  const tempContext = tempCanvas.getContext("2d");

  // Apply mirror effect to the temporary context
  tempContext.translate(tempCanvas.width, 0);
  tempContext.scale(-1, 1);

  tempContext.filter = video.style.filter || "none";
  tempContext.drawImage(video, 0, 0, tempCanvas.width, tempCanvas.height);

  const currentPhotoDataURL = tempCanvas.toDataURL("image/png");

  capturedPhotosData.push(currentPhotoDataURL);
  localStorage.setItem("photoboothPhotos", JSON.stringify(capturedPhotosData));

  redrawCanvas();
};

// Capture button --------------------------------------------------------------------
document.getElementById("captureBtn").addEventListener("click", () => {
  if (photoCount >= maxPhotos) {
    alert(
      `You already captured the maximum of ${maxPhotos} photos for this layout!`
    );
    clearInterval(autoIntervalId);
    autoIntervalId = null;
    return;
  }

  if (captureType === "Manual") {
    appearCountdown(captureImage);
  } else {
    // Automatic Mode
    let seconds = selectedOption * 1000;
    let intervalDelay = (selectedOption + 1) * 1000;

    // Start interval only if not already running
    if (!autoIntervalId) {
      appearCountdown(captureImage);

      const setTimer = setInterval(() => {
        if (photoCount >= maxPhotos) {
          clearInterval(setTimer);
          autoIntervalId = null;
          return;
        }
        appearCountdown(captureImage);
      }, intervalDelay);
      autoIntervalId = setTimer; // Store interval ID
    } else {
      appearCountdown(captureImage);
    }
  }
});

// calculate photo position based on layout
const getPhotoPosition = (index, layout, max) => {
  let photoWidth, photoHeight, x, y;

  // Define margins/padding once
  const sideGap = 40;
  const topBottomReserved = 200; // Space reserved for header/footer (total)

  switch (layout) {
    case 1:
      // maxPhotos is 3. LayoutHeight is 1800.
      const verticalGap1 = 50; // Gap between photos

      // Calculate height
      const usableHeight1 = canvas.height - topBottomReserved;
      const photoGapSpace1 = (max - 1) * verticalGap1;
      photoHeight = (usableHeight1 - photoGapSpace1) / max;

      photoWidth = canvas.width - sideGap * 2;
      x = sideGap;

      // Y position
      const startY1 = 100; // Starting point from the top
      y = startY1 + index * (photoHeight + verticalGap1);
      break;

    case 2:
      photoWidth = canvas.width - 80;
      photoHeight = (canvas.height - 250) / max;
      x = 40;
      y = 50 + index * (photoHeight + 40);
      break;

    case 3:
      const col = index % 2;
      const row = Math.floor(index / 2);
      const leftGap = 40;
      const columnGap = 30;
      photoWidth = (canvas.width - leftGap * 2 - columnGap) / 2;
      photoHeight = (canvas.height - 300) / 3;
      x = col === 0 ? leftGap : leftGap + photoWidth + columnGap;
      y = 50 + row * (photoHeight + 50);
      break;

    case 4:
      photoWidth = canvas.width - 160;
      photoHeight = (canvas.height - 250) / max;
      x = 80;
      y = 80;
      break;

    case 5:
      photoWidth = canvas.width - 160;
      photoHeight = (canvas.height - 250) / max;
      x = 80;
      y = 80;
      break;
    case 6:
      photoWidth = (canvas.width - 100) / 3;
      photoHeight = canvas.height - 200;
      const horizontalGap = (canvas.width - photoWidth * 3) / 4; // Equal spacing
      x = horizontalGap + index * (photoWidth + horizontalGap);
      y = 50;
      break;

    default:
      photoWidth = canvas.width - 80;
      photoHeight = (canvas.height - 350) / max;
      x = 40;
      y = index * (photoHeight + 50) + 50;
      break;
  }
  return { x, y, photoWidth, photoHeight };
};

const redrawPhotosOnCanvas = () => {
  // Return a Promise that tracks all image loading operations
  return new Promise((resolve, reject) => {
    if (capturedPhotosData.length === 0) {
      resolve(); // Resolve immediately if there are no photos
      return;
    }

    let loadedCount = 0;
    const totalPhotos = capturedPhotosData.length;

    capturedPhotosData.forEach((dataURL, index) => {
      const img = new Image();
      img.onload = () => {
        const { x, y, photoWidth, photoHeight } = getPhotoPosition(
          index,
          selectedLayout,
          maxPhotos
        );
        // Draw the photo data onto the canvas
        canvasContext.drawImage(img, x, y, photoWidth, photoHeight);

        loadedCount++;
        if (loadedCount === totalPhotos) {
          resolve(); // Resolve the Promise once ALL photos are loaded and drawn
        }
      };
      img.onerror = reject; // Reject on error
      img.src = dataURL; // Use the stored image data (Base64 URL)
    });
  });
};

// Main function to redraw the canvas with all captured images and the frame - NOW RETURNS A PROMISE
// const redrawCanvas = () => {
//   return new Promise((resolve) => {
//     // Clear canvas before redrawing everything
//     canvasContext.clearRect(0, 0, canvas.width, canvas.height);

//     // 1. Draw the Background Frame first
//     const drawFrameAndPhotos = () => {
//       canvasContext.drawImage(frameImg, 0, 0, canvas.width, canvas.height);
//       // After drawing the frame, wait for photos to be drawn
//       redrawPhotosOnCanvas().then(resolve);
//     };

//     if (frameImg.complete && frameImg.naturalHeight !== 0) {
//       drawFrameAndPhotos();
//     } else {
//       // If the frame image isn't loaded yet, set onload handler
//       frameImg.onload = drawFrameAndPhotos;
//     }
//   });
// };

// Main function to redraw the canvas with all captured images and the frame - NOW RETURNS A PROMISE
const redrawCanvas = () => {
  return new Promise((resolve) => {
    // Clear canvas before redrawing everything
    canvasContext.clearRect(0, 0, canvas.width, canvas.height);

    const drawFrameAndPhotos = () => {
      canvasContext.filter = "none";
      canvasContext.drawImage(frameImg, 0, 0, canvas.width, canvas.height);

      canvasContext.filter = video.style.filter || "none";

      redrawPhotosOnCanvas().then(() => {
        canvasContext.filter = "none";
        resolve();
      });
    };

    if (frameImg.complete && frameImg.naturalHeight !== 0) {
      drawFrameAndPhotos();
    } else {
      // If the frame image isn't loaded yet, set onload handler
      frameImg.onload = drawFrameAndPhotos;
    }
  });
};

// Print button --------------------------------------------------------------
document.getElementById("printBtn").addEventListener("click", () => {
  // Wait for all images to be redrawn before printing
  redrawCanvas().then(() => {
    window.print();
  });
});

// Download button -----------------------------------------------------------
document.getElementById("downloadBtn").addEventListener("click", () => {
  // Wait for redraw to complete before attempting download
  redrawCanvas().then(() => {
    const link = document.createElement("a");
    link.download = "photobooth-strip.png";
    link.href = canvas.toDataURL("image/png");
    link.click();
  });
});

// Clear Gallery button -----------------------------------------------------------
document.getElementById("clearBtn").addEventListener("click", () => {
  // Stop automatic capture if running
  if (autoIntervalId) {
    clearInterval(autoIntervalId);
    autoIntervalId = null;
  }

  canvasContext.clearRect(0, 0, canvas.width, canvas.height);
  localStorage.removeItem("photoboothPhotos");
  capturedPhotosData = [];
  photoCount = 0;

  // Re-draw the empty canvas with just the frame
  redrawCanvas();
});
