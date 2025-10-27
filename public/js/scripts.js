// Navigation function
function navigateTo(url) {
    window.location.href = url;
}

// 3D Block Animation
document.addEventListener('DOMContentLoaded', function() {
    const blocks = document.querySelectorAll('.block');

    blocks.forEach(block => {
        block.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-15px) rotateX(10deg) rotateY(10deg) scale(1.05)';
        });

        block.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0) rotateX(0) rotateY(0) scale(1)';
        });
    });
});

// Enhanced Confetti Animation for Certificates (10 seconds with birthday pops)
function showConfetti() {
    const duration = 10 * 1000; // 10 seconds
    const animationEnd = Date.now() + duration;
    const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0 };

    function randomInRange(min, max) {
        return Math.random() * (max - min) + min;
    }

    const interval = setInterval(function() {
        const timeLeft = animationEnd - Date.now();

        if (timeLeft <= 0) {
            return clearInterval(interval);
        }

        const particleCount = 50 * (timeLeft / duration);

        // Main confetti from sides
        confetti(Object.assign({}, defaults, {
            particleCount,
            origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 }
        }));
        confetti(Object.assign({}, defaults, {
            particleCount,
            origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 }
        }));

        // Birthday pops from bottom left
        confetti({
            particleCount: 25,
            angle: 60,
            spread: 55,
            origin: { x: 0, y: 1 },
            colors: ['#ff6b6b', '#4ecdc4', '#45b7d1', '#f9ca24', '#f0932b', '#eb4d4b', '#6c5ce7', '#fd79a8', '#a29bfe'],
            startVelocity: 45,
            gravity: 0.8
        });

        // Birthday pops from bottom right
        confetti({
            particleCount: 25,
            angle: 120,
            spread: 55,
            origin: { x: 1, y: 1 },
            colors: ['#ff6b6b', '#4ecdc4', '#45b7d1', '#f9ca24', '#f0932b', '#eb4d4b', '#6c5ce7', '#fd79a8', '#a29bfe'],
            startVelocity: 45,
            gravity: 0.8
        });

        // Center celebration bursts
        if (Math.random() < 0.4) {
            confetti({
                particleCount: 40,
                startVelocity: 65,
                spread: 360,
                origin: { x: Math.random(), y: Math.random() - 0.2 },
                colors: ['#ff6b6b', '#4ecdc4', '#45b7d1', '#f9ca24', '#f0932b', '#eb4d4b', '#6c5ce7', '#a29bfe', '#fd79a8', '#00b894', '#e17055'],
                gravity: 0.6
            });
        }

        // Extra side bursts for wow effect
        if (Math.random() < 0.2) {
            confetti({
                particleCount: 30,
                angle: 90,
                spread: 180,
                origin: { x: Math.random() > 0.5 ? 0 : 1, y: Math.random() },
                colors: ['#ffd700', '#ff69b4', '#00ff00', '#ff4500', '#1e90ff', '#daa520'],
                startVelocity: 75,
                gravity: 0.5
            });
        }
    }, 200); // More frequent bursts
}

// CSS Animation for Confetti
const style = document.createElement('style');
style.textContent = `
    @keyframes fall {
        to {
            transform: translateY(100vh) rotate(720deg);
        }
    }

    @keyframes spin {
        from { transform: rotate(0deg); }
        to { transform: rotate(360deg); }
    }

    .confetti > div {
        border-radius: 50%;
        box-shadow: 0 2px 4px rgba(0,0,0,0.2);
    }
`;
document.head.appendChild(style);

// Show confetti when certificate is viewed
document.addEventListener('click', function(e) {
    if (e.target.classList.contains('certificate-link')) {
        showConfetti();
        // Show congratulations message
        const message = e.target.parentElement.querySelector('.congratulations-message');
        if (message) {
            message.style.display = 'block';
            setTimeout(() => {
                message.style.display = 'none';
            }, 5000);
        }
        // Add sparkle particles to certificate item
        addSparkleParticles(e.target.parentElement);
    }
});

// Show confetti when student registers for an event
function showRegistrationConfetti() {
    showConfetti();
}

// Add sparkle particles to certificate items
function addSparkleParticles(container) {
    for (let i = 0; i < 8; i++) {
        const sparkle = document.createElement('div');
        sparkle.className = 'sparkle';
        sparkle.style.left = Math.random() * 100 + '%';
        sparkle.style.top = Math.random() * 100 + '%';
        sparkle.style.animationDelay = Math.random() * 2 + 's';
        container.appendChild(sparkle);

        // Remove sparkle after animation
        setTimeout(() => {
            if (container.contains(sparkle)) {
                container.removeChild(sparkle);
            }
        }, 4000);
    }
}

// Create falling rose petals
function createPetals() {
    const petalCount = 50; // Number of petals
    for (let i = 0; i < petalCount; i++) {
        const petal = document.createElement('div');
        petal.className = 'petal';
        petal.style.left = Math.random() * 100 + 'vw';
        petal.style.animationDuration = (Math.random() * 10 + 10) + 's'; // 10-20 seconds
        petal.style.animationDelay = Math.random() * 10 + 's';
        petal.style.transform = `rotate(${Math.random() * 360}deg)`;
        document.body.appendChild(petal);

        // Remove petal after animation
        setTimeout(() => {
            if (document.body.contains(petal)) {
                document.body.removeChild(petal);
            }
        }, 20000); // Match max animation duration
    }
}

// Initialize petals on page load
document.addEventListener('DOMContentLoaded', function() {
    createPetals();
    // Recreate petals periodically
    setInterval(createPetals, 15000); // Every 15 seconds
});
