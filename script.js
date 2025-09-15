document.addEventListener('DOMContentLoaded', function () {
    const stations = document.querySelectorAll('.station-point');
    const contents = document.querySelectorAll('.generation-content');
    const trainSlider = document.querySelector('.train-slider');
    const mobileTrain = document.querySelector('.mobile-train');
    const railwayTrack = document.querySelector('.railway-track');
    const prevBtn = document.querySelector('.control-btn.prev');
    const nextBtn = document.querySelector('.control-btn.next');
    const menuToggle = document.querySelector(".menu-toggle");
    const navLinks = document.querySelector(".nav-links");

    let stopPositions = [];
    let activeIndex = 0;
    let isDragging = false;
    let startPos = 0;
    let startTrainPos = 0;
    let trackSize = 0;
    let isMobile = window.matchMedia("(max-width: 768px)").matches;


    function initTimeline() {
        stations[0]?.classList.add('active');
        contents[0]?.classList.add('active');
        calculateStops();
        updateTrainPosition();
        setupTimelineEvents();
    }

    function calculateStops() {
        if (isMobile) {
            const mobileContainer = document.querySelector('.mobile-train-container');
            if (!mobileContainer || !mobileTrain) return;
            trackSize = mobileContainer.offsetHeight - mobileTrain.offsetHeight;
        } else {
            if (!railwayTrack || !trainSlider) return;
            trackSize = railwayTrack.offsetWidth - trainSlider.offsetWidth;
        }

        stopPositions = Array.from({ length: stations.length }, (_, i) =>
            (i / (stations.length - 1)) * trackSize
        );
    }

    function updateTrainPosition() {
        const pos = stopPositions[activeIndex];
        if (isMobile && mobileTrain) {
            mobileTrain.style.top = `${pos}px`;
        } else if (trainSlider) {
            trainSlider.style.left = `${pos}px`;
        }
    }

    function snapTrainToClosestStop(currentPos) {
        const closestIndex = stopPositions.reduce((closest, pos, i) =>
            Math.abs(currentPos - pos) < Math.abs(currentPos - stopPositions[closest]) ? i : closest, 0
        );
        moveToStation(closestIndex);
    }

    function moveToStation(index) {
        if (index < 0 || index >= stations.length) return;

        stations.forEach((s, i) => s.classList.toggle('active', i === index));
        contents.forEach((c, i) => c.classList.toggle('active', i === index));

        activeIndex = index;
        updateTrainPosition();
        playTrainSound();
    }

    function playTrainSound() {
        try {
            const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioCtx.createOscillator();
            const gainNode = audioCtx.createGain();
            oscillator.connect(gainNode);
            gainNode.connect(audioCtx.destination);

            oscillator.type = 'sawtooth';
            oscillator.frequency.setValueAtTime(200, audioCtx.currentTime);
            oscillator.frequency.exponentialRampToValueAtTime(100, audioCtx.currentTime + 0.3);
            gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.3);

            oscillator.start();
            oscillator.stop(audioCtx.currentTime + 0.3);
        } catch {
            console.log('Audio context not supported');
        }
    }

    function setupTimelineEvents() {
        stations.forEach((station, i) => {
            station.addEventListener('click', () => moveToStation(i));
            station.addEventListener('touchend', e => {
                e.preventDefault();
                moveToStation(i);
            });
        });

        if (trainSlider && !isMobile) {
            const drag = (clientX) => {
                const newLeft = startTrainPos + clientX - startPos;
                if (newLeft >= 0 && newLeft <= trackSize) {
                    trainSlider.style.left = `${newLeft}px`;
                }
            };

            trainSlider.addEventListener('mousedown', e => {
                isDragging = true;
                startPos = e.clientX;
                startTrainPos = parseInt(getComputedStyle(trainSlider).left, 10) || 0;
                trainSlider.classList.add('moving');
                e.preventDefault();
            });

            document.addEventListener('mousemove', e => isDragging && drag(e.clientX));
            document.addEventListener('mouseup', () => {
                if (!isDragging) return;
                isDragging = false;
                trainSlider.classList.remove('moving');
                snapTrainToClosestStop(parseInt(trainSlider.style.left, 10) || 0);
            });
        }

        if (mobileTrain && isMobile) {
            const drag = (clientY) => {
                const newTop = startTrainPos + clientY - startPos;
                if (newTop >= 0 && newTop <= trackSize) {
                    mobileTrain.style.top = `${newTop}px`;
                }
            };

            mobileTrain.addEventListener('touchstart', e => {
                isDragging = true;
                startPos = e.touches[0].clientY;
                startTrainPos = parseInt(getComputedStyle(mobileTrain).top, 10) || 0;
                mobileTrain.classList.add('moving');
                e.preventDefault();
            });

            document.addEventListener('touchmove', e => isDragging && drag(e.touches[0].clientY));
            document.addEventListener('touchend', () => {
                if (!isDragging) return;
                isDragging = false;
                mobileTrain.classList.remove('moving');
                snapTrainToClosestStop(parseInt(mobileTrain.style.top, 10) || 0);
            });
        }

        if (!isMobile) {
            document.addEventListener('keydown', e => {
                if (e.key === 'ArrowRight') moveToStation(activeIndex + 1);
                if (e.key === 'ArrowLeft') moveToStation(activeIndex - 1);
            });
        }
    }

    /** ---------------- MODALS ---------------- **/

    window.openModal = function (id) {
        const modal = document.getElementById(id);
        if (!modal) return;
        modal.style.display = "flex";
        document.body.style.overflow = "hidden";
    };

    window.closeModal = function (id) {
        const modal = document.getElementById(id);
        if (!modal) return;
        modal.style.display = "none";
        document.body.style.overflow = "auto";
    };

    window.onclick = function (e) {
        document.querySelectorAll(".modal").forEach(modal => {
            if (e.target === modal) {
                modal.style.display = "none";
                document.body.style.overflow = "auto";
            }
        });
    };

    document.addEventListener('keydown', e => {
        if (e.key === "Escape") {
            document.querySelectorAll(".modal").forEach(modal => {
                if (modal.style.display === "flex") {
                    modal.style.display = "none";
                    document.body.style.overflow = "auto";
                }
            });
        }
    });

    /** ---------------- MUSIC TOGGLE ---------------- **/
    const bgMusic = document.getElementById("bg-music");
    const toggleBtn = document.getElementById("music-toggle");

    if (bgMusic && toggleBtn) {
        document.body.addEventListener('click', () => {
            if (bgMusic.paused && localStorage.getItem('musicPreference') === 'on') {
                bgMusic.play().catch(() => {});
            }
        }, { once: true });

        toggleBtn.addEventListener("click", () => {
            if (bgMusic.paused) {
                bgMusic.play().then(() => {
                    toggleBtn.textContent = "🔊 Music On";
                    localStorage.setItem('musicPreference', 'on');
                }).catch(() => toggleBtn.textContent = "❌ Click to Enable");
            } else {
                bgMusic.pause();
                toggleBtn.textContent = "🔇 Music Off";
                localStorage.setItem('musicPreference', 'off');
            }
        });

        if (localStorage.getItem('musicPreference') === 'on') {
            toggleBtn.textContent = "🔊 Music On";
            setTimeout(() => bgMusic.play().catch(() => {}), 1000);
        } else {
            toggleBtn.textContent = "🔇 Music Off";
        }
    }

    /** ---------------- MOBILE MENU ---------------- **/
    if (menuToggle && navLinks) {
        menuToggle.addEventListener("click", () => {
            navLinks.classList.toggle("active");
            document.body.style.overflow =
                navLinks.classList.contains("active") && isMobile ? "hidden" : "auto";
        });

        navLinks.querySelectorAll("a").forEach(link => {
            link.addEventListener("click", () => {
                navLinks.classList.remove("active");
                document.body.style.overflow = "auto";
            });
        });

        document.addEventListener("click", e => {
            if (navLinks.classList.contains("active") &&
                !navLinks.contains(e.target) &&
                !menuToggle.contains(e.target) && isMobile) {
                navLinks.classList.remove("active");
                document.body.style.overflow = "auto";
            }
        });
    }

    window.addEventListener('resize', () => {
        clearTimeout(window.resizeTimeout);
        window.resizeTimeout = setTimeout(() => {
            const newIsMobile = window.matchMedia("(max-width: 768px)").matches;
            if (isMobile !== newIsMobile) {
                window.location.reload();
            } else {
                calculateStops();
                updateTrainPosition();
            }
        }, 250);
    });

    initTimeline();
});
