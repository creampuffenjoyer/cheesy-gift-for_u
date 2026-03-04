// =============================================
// MUSIC PLAYER & NIGHT MODE IMPLEMENTATION
// =============================================

// Music playlists
const musicPlaylists = {
  light: [
    './assets/pixels/music/light_music/Ballad of Many Waters.mp3',
    './assets/pixels/music/light_music/Merry-Go-Round of Life - from \'Howl\'s Moving Castle\'.mp3',
    './assets/pixels/music/light_music/Nocturne Op. 9 No. 2.mp3',
    './assets/pixels/music/light_music/Poesy of Chrysolite.mp3',
    './assets/pixels/music/light_music/Que le vent soit doux.mp3',
    './assets/pixels/music/light_music/Sorush\'s Purity.mp3',
    './assets/pixels/music/light_music/The Name of Life (From _Spirited Away_) [Piano Version].mp3',
    './assets/pixels/music/light_music/Tipsy Sips.mp3'
  ],
  night: [
    './assets/pixels/music/night_music/Clair de Lune.mp3',
    './assets/pixels/music/night_music/Dreams\' Swirling Whispers.mp3',
    './assets/pixels/music/night_music/Myriad of Lights - _Fleeting Colors in Flight_ Original Game Soundtrack EP.mp3',
    './assets/pixels/music/night_music/Once-Joyful Dream.mp3',
    './assets/pixels/music/night_music/Pluie sur la ville.mp3',
    './assets/pixels/music/night_music/Resonance of Khvarena.mp3',
    './assets/pixels/music/night_music/Vast and Blue.mp3'
  ]
};

// Main background images for different modes
const mainBackgroundImages = {
  light: [
    './assets/pixels/backround/light/hmcbg1.jpg',
    './assets/pixels/backround/light/hmcbg2.jpg',
    './assets/pixels/backround/light/SAbg1.jpg',
    './assets/pixels/backround/light/SAbg2.jpg',
    './assets/pixels/backround/light/SAbg3.jpg',
    './assets/pixels/backround/light/sgbg1.jpg',
    './assets/pixels/backround/light/sgbg2.jpg'
  ],
  night: [
    './assets/pixels/backround/night/liyuebg.jpg',
    './assets/pixels/backround/night/SAbg4.jpg',
    './assets/pixels/backround/night/sgbg3.jpg',
    './assets/pixels/backround/night/sgbg4.jpg',
    './assets/pixels/backround/night/yournamebg1.jpg'
  ]
};

// Content background images for different modes
const contentBackgroundImages = {
  light: [
    './assets/pixels/backround/light/main-bg.png'
  ],
  night: [
    './assets/pixels/backround/night/main-bg.png'
  ]
};

// Mascot images
const mascotImages = {
  light: './assets/pixels/jokes/kaeya_light.jpg',
  night: './assets/pixels/jokes/xiao_night.jpg'
};

// =============================================
// GLOBAL VARIABLES
// =============================================
let currentMode = 'light';
let currentTrackIndex = 0;
let currentMainBackgroundIndex = 0;
let currentContentBackgroundIndex = 0;
let isPlaying = false;
let sound = null;
let shuffledPlaylist = [];

// =============================================
// DOM ELEMENTS
// =============================================
const body = document.body;
const imageContent = document.querySelector('.image-content');
const mainButton = document.getElementById('main-button');
const finalMessage = document.querySelector('.final-message');
const nightModeToggle = document.getElementById('night-mode-toggle');
const playPauseBtn = document.getElementById('play-pause-btn');
const skipBtn = document.getElementById('skip-btn');
const volumeSlider = document.getElementById('volume-slider');
const playIcon = document.querySelector('.play-icon');
const pauseIcon = document.querySelector('.pause-icon');
const transitionOverlay = document.querySelector('.background-transition-overlay');
const particleContainer = document.querySelector('.particle-container');

// =============================================
// MUSIC PLAYER FUNCTIONS
// =============================================

// Shuffle array using Fisher-Yates algorithm
function shuffleArray(array) {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

// Initialize shuffled playlist
function initializePlaylist() {
  shuffledPlaylist = shuffleArray(musicPlaylists[currentMode]);
  currentTrackIndex = 0;
}

// Create and play audio
function playAudio(trackPath) {
  if (sound) {
    sound.unload();
  }
  
  sound = new Howl({
    src: [trackPath],
    html5: true,
    volume: volumeSlider.value / 100,
    onend: () => {
      // Play next track when current ends
      playNextTrack();
    },
    onplay: () => {
      isPlaying = true;
      playIcon.style.display = 'none';
      pauseIcon.style.display = 'inline';
      updateParticleIntensity();
      startParticleGeneration();
    },
    onpause: () => {
      isPlaying = false;
      playIcon.style.display = 'inline';
      pauseIcon.style.display = 'none';
      updateParticleIntensity();
    }
  });
  
  sound.play();
}

// Play next track
function playNextTrack() {
  currentTrackIndex = (currentTrackIndex + 1) % shuffledPlaylist.length;
  playAudio(shuffledPlaylist[currentTrackIndex]);
  changeMainBackground();
}

// Toggle play/pause
function togglePlayPause() {
  if (!sound) {
    initializePlaylist();
    playAudio(shuffledPlaylist[currentTrackIndex]);
    changeMainBackground();
  } else if (isPlaying) {
    sound.pause();
  } else {
    sound.play();
  }
}

// Skip to next track
function skipTrack() {
  if (sound) {
    playNextTrack();
  }
}

// =============================================
// BACKGROUND TRANSITION FUNCTIONS
// =============================================

// Particle system configuration
const particleTypes = {
  light: [
    { class: 'particle-flower', animation: 'floatGentle', weight: 3 },
    { class: 'particle-sakura', animation: 'floatGentle', weight: 3 },
    { class: 'particle-star', animation: 'swirl', weight: 2 },
    { class: 'particle-music', animation: 'musicFloat', weight: 2 }
  ],
  night: [
    { class: 'particle-snow', animation: 'fall', weight: 3 },
    { class: 'particle-water', animation: 'fall', weight: 2 },
    { class: 'particle-star', animation: 'swirl', weight: 3 },
    { class: 'particle-music', animation: 'musicFloat', weight: 2 }
  ]
};

let particleInterval = null;
let particleIntensity = 1;

// Create single particle with specific type
function createParticle(particleType) {
  const particle = document.createElement('div');
  particle.className = `particle ${particleType.class}`;
  
  // Random position
  particle.style.left = Math.random() * 100 + '%';
  particle.style.top = Math.random() * 100 + '%';
  
  // Random size variation
  const scale = 0.7 + Math.random() * 0.6;
  particle.style.transform = `scale(${scale})`;
  
  // Random animation duration and delay
  const duration = (Math.random() * 3 + 4) / particleIntensity;
  const delay = Math.random() * 2;
  particle.style.animation = `${particleType.animation} ${duration}s ease-in-out ${delay}s infinite`;
  
  // Random opacity variation
  particle.style.opacity = 0.6 + Math.random() * 0.4;
  
  particleContainer.appendChild(particle);
  
  // Remove particle after animation completes
  setTimeout(() => {
    if (particle.parentNode) {
      particle.parentNode.removeChild(particle);
    }
  }, (duration + delay) * 1000);
}

// Create burst of particles for transitions
function createParticleBurst(count = 20) {
  const types = particleTypes[currentMode];
  
  for (let i = 0; i < count; i++) {
    setTimeout(() => {
      const weightedTypes = [];
      types.forEach(type => {
        for (let j = 0; j < type.weight; j++) {
          weightedTypes.push(type);
        }
      });
      
      const randomType = weightedTypes[Math.floor(Math.random() * weightedTypes.length)];
      createParticle(randomType);
    }, i * 50);
  }
}

// Start continuous particle generation
function startParticleGeneration() {
  if (particleInterval) return;
  
  const generateParticles = () => {
    const types = particleTypes[currentMode];
    
    // Generate 1-3 particles per interval
    const count = Math.floor(Math.random() * 3) + 1;
    
    for (let i = 0; i < count; i++) {
      const weightedTypes = [];
      types.forEach(type => {
        for (let j = 0; j < type.weight; j++) {
          weightedTypes.push(type);
        }
      });
      
      const randomType = weightedTypes[Math.floor(Math.random() * weightedTypes.length)];
      createParticle(randomType);
    }
  };
  
  // Generate particles every 800ms - adjust intensity based on music
  particleInterval = setInterval(generateParticles, 800 / particleIntensity);
}

// Stop continuous particle generation
function stopParticleGeneration() {
  if (particleInterval) {
    clearInterval(particleInterval);
    particleInterval = null;
  }
}

// Update particle intensity based on music
function updateParticleIntensity() {
  if (isPlaying) {
    // Increase intensity when music is playing
    particleIntensity = 1.5;
  } else {
    // Decrease intensity when music is paused
    particleIntensity = 0.8;
  }
}

// Create particle effects (legacy function for transitions)
function createParticles() {
  createParticleBurst(15);
}

// Change main background with beautiful animations
function changeMainBackground() {
  const backgrounds = mainBackgroundImages[currentMode];
  currentMainBackgroundIndex = (currentMainBackgroundIndex + 1) % backgrounds.length;
  
  // Add container pulse effect
  container.classList.add('transitioning');
  
  // Activate overlay
  transitionOverlay.classList.add('active');
  
  // Create enhanced particle burst for background change
  createParticleBurst(25);
  
  // Add zoom effect to body
  body.style.transform = 'scale(1.05)';
  body.style.filter = 'blur(2px) brightness(1.1)';
  
  // Preload next image
  const img = new Image();
  img.src = backgrounds[currentMainBackgroundIndex];
  
  img.onload = () => {
    // Change main background image
    body.style.backgroundImage = `url('${backgrounds[currentMainBackgroundIndex]}')`;
    
    // Add color pulse animation
    body.style.animation = 'colorPulse 1s ease-in-out';
    
    setTimeout(() => {
      // Reset effects
      body.style.transform = 'scale(1)';
      body.style.filter = 'none';
      body.style.animation = '';
      
      // Remove overlay and container effect
      transitionOverlay.classList.remove('active');
      container.classList.remove('transitioning');
    }, 800);
  };
}

// Change content background with beautiful animations
function changeContentBackground() {
  const backgrounds = contentBackgroundImages[currentMode];
  currentContentBackgroundIndex = (currentContentBackgroundIndex + 1) % backgrounds.length;
  
  // Add rotation and scale effect
  imageContent.style.transform = 'rotateY(180deg) scale(0.8)';
  imageContent.style.opacity = '0';
  
  // Preload next image
  const img = new Image();
  img.src = backgrounds[currentContentBackgroundIndex];
  
  img.onload = () => {
    // Change content background image
    imageContent.style.backgroundImage = `url('${backgrounds[currentContentBackgroundIndex]}')`;
    
    setTimeout(() => {
      // Reset with smooth animation
      imageContent.style.transform = 'rotateY(0deg) scale(1)';
      imageContent.style.opacity = '1';
    }, 200);
  };
}

// =============================================
// NIGHT MODE FUNCTIONS
// =============================================

// Toggle night mode with beautiful animation
function toggleNightMode() {
  const wasLight = currentMode === 'light';
  currentMode = wasLight ? 'night' : 'light';
  
  // Special night mode transition effect
  body.style.transform = 'scale(1.1) rotate(2deg)';
  body.style.filter = wasLight ? 'brightness(0.3) contrast(1.2)' : 'brightness(1.1) contrast(0.9)';
  
  // Create burst of particles with new theme
  createParticleBurst(30);
  
  // Stop current particle generation and restart with new theme
  stopParticleGeneration();
  
  // Activate overlay
  transitionOverlay.classList.add('active');
  
  setTimeout(() => {
    // Update body class for CSS variables
    if (currentMode === 'night') {
      body.classList.add('night-mode');
      nightModeToggle.textContent = '☀️';
    } else {
      body.classList.remove('night-mode');
      nightModeToggle.textContent = '🌙';
    }
    
    // Update mascot
    updateMascot();
    
    // Restart music with new playlist
    if (sound) {
      sound.unload();
    }
    initializePlaylist();
    if (isPlaying) {
      playAudio(shuffledPlaylist[currentTrackIndex]);
    }
    
    // Reset background indices and change both backgrounds
    currentMainBackgroundIndex = -1;
    currentContentBackgroundIndex = -1;
    changeMainBackground();
    changeContentBackground();
    
    // Restart particle generation with new theme if music is playing
    if (isPlaying) {
      setTimeout(() => {
        startParticleGeneration();
      }, 1000);
    }
    
    // Reset body effects
    setTimeout(() => {
      body.style.transform = 'scale(1) rotate(0deg)';
      body.style.filter = 'none';
      transitionOverlay.classList.remove('active');
    }, 1000);
  }, 500);
}


// Update mascot image
function updateMascot() {
  const mascotImg = new Image();
  mascotImg.src = mascotImages[currentMode];
  
  mascotImg.onload = () => {
    imageContent.style.backgroundImage = `url('${mascotImages[currentMode]}')`;
    currentBackgroundIndex = -1; // Reset background index
  };
}

// =============================================
// VOLUME CONTROL
// =============================================

function updateVolume() {
  if (sound) {
    sound.volume(volumeSlider.value / 100);
  }
}

// =============================================
// EVENT LISTENERS
// =============================================

// Music controls
playPauseBtn.addEventListener('click', togglePlayPause);
skipBtn.addEventListener('click', skipTrack);
volumeSlider.addEventListener('input', updateVolume);

// Night mode toggle
nightModeToggle.addEventListener('click', toggleNightMode);

// Original button functionality
mainButton.addEventListener('click', () => {
  const images = [
    './assets/image-content/image-1.png',
    './assets/image-content/image-2.png',
    './assets/image-content/image-3.png',
    './assets/image-content/image-4.png',
    './assets/image-content/image-5.png',
    './assets/image-content/image-6.png'
  ];
  
  let currentIndex = 0;
  
  function updateImage() {
    imageContent.style.opacity = 0;
    
    const img = new Image();
    img.src = images[currentIndex];
    
    img.onload = () => {
      imageContent.style.backgroundImage = `url('${images[currentIndex]}')`;
      imageContent.style.opacity = 1;
    };
  }
  
  currentIndex++;
  
  if (currentIndex < images.length) {
    updateImage();
  }
  
  if (currentIndex === images.length - 1) {
    mainButton.style.display = 'none';
    finalMessage.style.display = 'block';
  }
});

// =============================================
// DRAG FUNCTIONALITY
// =============================================

const container = document.querySelector('.container');
let isDragging = false;
let currentX;
let currentY;
let initialX;
let initialY;
let xOffset = 0;
let yOffset = 0;

function dragStart(e) {
  if (e.target.closest('.music-btn') || e.target.closest('#volume-slider') || e.target.closest('#main-button')) {
    return; // Don't drag when clicking on buttons
  }
  
  initialX = e.clientX - xOffset;
  initialY = e.clientY - yOffset;

  if (e.target.closest('.container')) {
    isDragging = true;
    container.classList.add('dragging');
  }
}

function dragEnd(e) {
  initialX = currentX;
  initialY = currentY;
  isDragging = false;
  container.classList.remove('dragging');
}

function drag(e) {
  if (isDragging) {
    e.preventDefault();
    currentX = e.clientX - initialX;
    currentY = e.clientY - initialY;
    xOffset = currentX;
    yOffset = currentY;

    container.style.transform = `translate(${currentX}px, ${currentY}px)`;
  }
}

// Add drag event listeners
container.addEventListener('mousedown', dragStart);
document.addEventListener('mousemove', drag);
document.addEventListener('mouseup', dragEnd);

// =============================================
// INITIALIZATION
// =============================================

// Set initial backgrounds
body.style.backgroundImage = `url('${mainBackgroundImages.light[0]}')`;
imageContent.style.backgroundImage = `url('${contentBackgroundImages.light[0]}')`;

// Set initial mascot
updateMascot();

// Initialize playlist
initializePlaylist();