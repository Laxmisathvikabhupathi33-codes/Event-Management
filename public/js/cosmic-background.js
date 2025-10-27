// Cosmic Background with Animated Meteors and Particles
document.addEventListener('DOMContentLoaded', function() {
    // Initialize tsparticles for cosmic particles
    tsParticles.load("tsparticles", {
        background: {
            color: {
                value: "#000011",
            },
        },
        fpsLimit: 120,
        interactivity: {
            events: {
                onClick: {
                    enable: true,
                    mode: "push",
                },
                onHover: {
                    enable: true,
                    mode: "repulse",
                },
                resize: true,
            },
            modes: {
                push: {
                    quantity: 4,
                },
                repulse: {
                    distance: 200,
                    duration: 0.4,
                },
            },
        },
        particles: {
            color: {
                value: ["#ffffff", "#ffd700", "#ff6b6b", "#4ecdc4", "#45b7d1"],
            },
            links: {
                color: "#ffffff",
                distance: 150,
                enable: true,
                opacity: 0.1,
                width: 1,
            },
            collisions: {
                enable: true,
            },
            move: {
                direction: "none",
                enable: true,
                outModes: {
                    default: "bounce",
                },
                random: true,
                speed: 1,
                straight: false,
            },
            number: {
                density: {
                    enable: true,
                    area: 800,
                },
                value: 80,
            },
            opacity: {
                value: { min: 0.1, max: 0.8 },
                animation: {
                    enable: true,
                    speed: 1,
                    minimumValue: 0.1,
                    sync: false,
                },
            },
            shape: {
                type: ["circle", "star"],
            },
            size: {
                value: { min: 1, max: 3 },
                animation: {
                    enable: true,
                    speed: 2,
                    minimumValue: 0.1,
                    sync: false,
                },
            },
        },
        detectRetina: true,
    });

    // Create animated meteors
    createMeteors();

    // Create shooting stars
    createShootingStars();

    // Create nebula effect
    createNebula();
});

function createMeteors() {
    const meteorCount = 8;
    for (let i = 0; i < meteorCount; i++) {
        const meteor = document.createElement('div');
        meteor.className = 'cosmic-meteor';
        meteor.style.left = Math.random() * 100 + '%';
        meteor.style.top = Math.random() * 50 + '%';
        meteor.style.animationDelay = Math.random() * 20 + 's';
        meteor.style.animationDuration = (Math.random() * 5 + 5) + 's';
        document.body.appendChild(meteor);

        // Remove meteor after animation
        setTimeout(() => {
            if (document.body.contains(meteor)) {
                document.body.removeChild(meteor);
            }
        }, 25000);
    }

    // Recreate meteors periodically
    setInterval(() => {
        const meteor = document.createElement('div');
        meteor.className = 'cosmic-meteor';
        meteor.style.left = Math.random() * 100 + '%';
        meteor.style.top = Math.random() * 50 + '%';
        meteor.style.animationDelay = '0s';
        meteor.style.animationDuration = (Math.random() * 5 + 5) + 's';
        document.body.appendChild(meteor);

        setTimeout(() => {
            if (document.body.contains(meteor)) {
                document.body.removeChild(meteor);
            }
        }, 10000);
    }, 8000);
}

function createShootingStars() {
    const starCount = 5;
    for (let i = 0; i < starCount; i++) {
        const star = document.createElement('div');
        star.className = 'shooting-star';
        star.style.left = Math.random() * 100 + '%';
        star.style.top = Math.random() * 50 + '%';
        star.style.animationDelay = Math.random() * 15 + 's';
        star.style.animationDuration = (Math.random() * 2 + 1) + 's';
        document.body.appendChild(star);

        setTimeout(() => {
            if (document.body.contains(star)) {
                document.body.removeChild(star);
            }
        }, 18000);
    }

    // Recreate shooting stars periodically
    setInterval(() => {
        const star = document.createElement('div');
        star.className = 'shooting-star';
        star.style.left = Math.random() * 100 + '%';
        star.style.top = Math.random() * 50 + '%';
        star.style.animationDelay = '0s';
        star.style.animationDuration = (Math.random() * 2 + 1) + 's';
        document.body.appendChild(star);

        setTimeout(() => {
            if (document.body.contains(star)) {
                document.body.removeChild(star);
            }
        }, 3000);
    }, 12000);
}

function createNebula() {
    const nebula = document.createElement('div');
    nebula.className = 'cosmic-nebula';
    document.body.appendChild(nebula);

    // Animate nebula with GSAP
    gsap.to(nebula, {
        rotation: 360,
        duration: 60,
        repeat: -1,
        ease: "none"
    });

    gsap.to(nebula, {
        scale: 1.2,
        duration: 30,
        repeat: -1,
        yoyo: true,
        ease: "power2.inOut"
    });
}

// Add cosmic styles dynamically
const cosmicStyles = document.createElement('style');
cosmicStyles.textContent = `
    #tsparticles {
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        z-index: -3;
        pointer-events: none;
    }

    .cosmic-meteor {
        position: fixed;
        width: 2px;
        height: 2px;
        background: linear-gradient(45deg, #fff, #ffd700);
        border-radius: 50%;
        box-shadow:
            0 0 10px rgba(255, 255, 255, 0.8),
            0 0 20px rgba(255, 215, 0, 0.6),
            0 0 30px rgba(255, 215, 0, 0.4),
            0 0 40px rgba(255, 215, 0, 0.2),
            0 0 50px rgba(255, 215, 0, 0.1);
        animation: cosmicMeteorShoot linear infinite;
        z-index: -2;
        opacity: 0;
        pointer-events: none;
    }

    .cosmic-meteor::before {
        content: '';
        position: absolute;
        top: 50%;
        left: 50%;
        width: 100px;
        height: 2px;
        background: linear-gradient(90deg, rgba(255, 215, 0, 0.8), transparent);
        transform: translate(-50%, -50%) rotate(45deg);
        transform-origin: 0 50%;
        animation: cosmicMeteorTrail linear infinite;
    }

    @keyframes cosmicMeteorShoot {
        0% {
            transform: translateX(-100px) translateY(-100px) rotate(45deg) scale(1);
            opacity: 0;
        }
        10% {
            opacity: 1;
        }
        90% {
            opacity: 1;
        }
        100% {
            transform: translateX(calc(100vw + 100px)) translateY(calc(100vh + 100px)) rotate(45deg) scale(0.5);
            opacity: 0;
        }
    }

    @keyframes cosmicMeteorTrail {
        0% {
            width: 0;
            opacity: 0;
        }
        10% {
            width: 50px;
            opacity: 0.8;
        }
        90% {
            width: 100px;
            opacity: 0.8;
        }
        100% {
            width: 150px;
            opacity: 0;
        }
    }

    .shooting-star {
        position: fixed;
        width: 1px;
        height: 1px;
        background: #ffffff;
        border-radius: 50%;
        box-shadow:
            0 0 5px rgba(255, 255, 255, 1),
            0 0 10px rgba(255, 255, 255, 0.8),
            0 0 15px rgba(255, 255, 255, 0.6);
        animation: shootingStar linear infinite;
        z-index: -2;
        opacity: 0;
        pointer-events: none;
    }

    .shooting-star::after {
        content: '';
        position: absolute;
        top: 50%;
        left: 50%;
        width: 80px;
        height: 1px;
        background: linear-gradient(90deg, rgba(255, 255, 255, 1), transparent);
        transform: translate(-50%, -50%) rotate(-45deg);
        transform-origin: 0 50%;
        animation: shootingStarTrail linear infinite;
    }

    @keyframes shootingStar {
        0% {
            transform: translateX(-50px) translateY(-50px) scale(1);
            opacity: 0;
        }
        20% {
            opacity: 1;
        }
        80% {
            opacity: 1;
        }
        100% {
            transform: translateX(calc(100vw + 50px)) translateY(calc(100vh + 50px)) scale(0.3);
            opacity: 0;
        }
    }

    @keyframes shootingStarTrail {
        0% {
            width: 0;
            opacity: 0;
        }
        20% {
            width: 40px;
            opacity: 1;
        }
        80% {
            width: 80px;
            opacity: 1;
        }
        100% {
            width: 120px;
            opacity: 0;
        }
    }

    .cosmic-nebula {
        position: fixed;
        top: 20%;
        left: 20%;
        width: 60%;
        height: 60%;
        background: radial-gradient(circle, rgba(138, 43, 226, 0.1) 0%, rgba(75, 0, 130, 0.05) 50%, transparent 100%);
        border-radius: 50%;
        z-index: -3;
        pointer-events: none;
        filter: blur(50px);
    }

    .cosmic-nebula::before {
        content: '';
        position: absolute;
        top: 10%;
        left: 10%;
        width: 80%;
        height: 80%;
        background: radial-gradient(circle, rgba(255, 20, 147, 0.08) 0%, rgba(255, 69, 0, 0.04) 50%, transparent 100%);
        border-radius: 50%;
        filter: blur(30px);
    }

    .cosmic-nebula::after {
        content: '';
        position: absolute;
        top: 20%;
        left: 20%;
        width: 60%;
        height: 60%;
        background: radial-gradient(circle, rgba(0, 191, 255, 0.06) 0%, rgba(30, 144, 255, 0.03) 50%, transparent 100%);
        border-radius: 50%;
        filter: blur(40px);
    }
`;
document.head.appendChild(cosmicStyles);

// Add tsparticles container
const particlesContainer = document.createElement('div');
particlesContainer.id = 'tsparticles';
document.body.appendChild(particlesContainer);
