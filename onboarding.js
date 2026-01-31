// Onboarding screen navigation logic

let currentScreen = 0;
const screens = ['splash', 'empathy', 'rule', 'promise', 'ritual', 'home', 'rest-timer', 'rest-active', 'rest-complete'];
let restTimer = null;
let remainingSeconds = 0;

// Initialize onboarding when DOM is ready
document.addEventListener('DOMContentLoaded', function () {
    // Auto transition from splash after 1.5 seconds
    setTimeout(() => {
        nextScreen('splash', 'empathy');
    }, 1500);

    // Rule screen tap handler
    document.getElementById('rule').addEventListener('click', function (e) {
        if (e.target.classList.contains('tap-indicator') || e.target.closest('.character-container')) {
            const character = document.getElementById('rule-character');
            character.classList.add('nodding');
            setTimeout(() => {
                nextScreen('rule', 'promise');
            }, 600);
        }
    });
});

function nextScreen(from, to) {
    const fromScreen = document.getElementById(from);
    const toScreen = document.getElementById(to);

    fromScreen.classList.remove('active');
    fromScreen.classList.add('exit');

    setTimeout(() => {
        fromScreen.classList.remove('exit');
        toScreen.classList.add('active');

        // Update progress dots
        currentScreen = screens.indexOf(to);
        updateProgress();

        // Trigger animations for new screen
        triggerAnimations(to);

        // Center today card when entering home screen
        if (to === 'home') {
            setTimeout(scrollToTodayCard, 100);
        }
    }, 300);
}

function updateProgress() {
    const dots = document.querySelectorAll('.dot-dark');
    dots.forEach((dot, index) => {
        dot.classList.remove('active');
        if (index === currentScreen) {
            dot.classList.add('active');
        }
    });

    // Hide progress on home screen and beyond
    if (currentScreen >= 5) {
        document.getElementById('progress').style.opacity = '0';
    } else {
        document.getElementById('progress').style.opacity = '1';
    }
}

function triggerAnimations(screenId) {
    const screen = document.getElementById(screenId);

    // Re-trigger animations by removing and re-adding elements
    const animatedElements = screen.querySelectorAll('.title, .subtitle, .btn, .title-dark, .subtitle-dark, .rule-text-reveal, .rule-character-reveal, .rule-tap-reveal');
    animatedElements.forEach(el => {
        el.style.animation = 'none';
        el.offsetHeight; // Trigger reflow
        el.style.animation = null;
    });
}

// Rest flow functions
function startRestFlow() {
    nextScreen('home', 'rest-timer');
}

function startRest(minutes) {
    remainingSeconds = minutes * 60;
    window.selectedRestMinutes = minutes;
    updateTimerDisplay();
    nextScreen('rest-timer', 'rest-active');

    // Start countdown
    restTimer = setInterval(() => {
        remainingSeconds--;
        updateTimerDisplay();

        if (remainingSeconds <= 0) {
            clearInterval(restTimer);
            completeRest();
        }
    }, 1000);
}

function startCustomRest() {
    const input = document.getElementById('custom-minutes');
    const minutes = parseInt(input.value);

    if (isNaN(minutes) || minutes < 1 || minutes > 30) {
        input.style.borderColor = '#ff6b6b';
        setTimeout(() => {
            input.style.borderColor = 'rgba(168, 230, 207, 0.3)';
        }, 1000);
        return;
    }

    startRest(minutes);
}

function updateTimerDisplay() {
    const minutes = Math.floor(remainingSeconds / 60);
    const seconds = remainingSeconds % 60;
    const display = `${minutes}:${seconds.toString().padStart(2, '0')}`;
    document.getElementById('timer-display').textContent = display;
}

function skipRest() {
    if (restTimer) {
        clearInterval(restTimer);
    }
    completeRest();
}

function completeRest() {
    // Update completed rest time display
    const completedTimeElement = document.getElementById('completed-rest-time');
    if (completedTimeElement && window.selectedRestMinutes) {
        completedTimeElement.textContent = window.selectedRestMinutes + '분';
    }

    nextScreen('rest-active', 'rest-complete');
}

function backToHome() {
    nextScreen('rest-complete', 'home');
    // Center today card in weekly history
    setTimeout(scrollToTodayCard, 400);
}

// Scroll weekly history to center "오늘" card
function scrollToTodayCard() {
    const scrollContainer = document.getElementById('weekly-scroll');
    const todayCard = document.getElementById('today-card');

    if (scrollContainer && todayCard) {
        const containerWidth = scrollContainer.offsetWidth;
        const cardLeft = todayCard.offsetLeft;
        const cardWidth = todayCard.offsetWidth;

        // Calculate scroll position to center the today card
        const scrollLeft = cardLeft - (containerWidth / 2) + (cardWidth / 2);

        scrollContainer.scrollTo({
            left: scrollLeft,
            behavior: 'smooth'
        });
    }
}

// Update today's date on home screen
function updateTodayDate() {
    const now = new Date();
    const month = now.getMonth() + 1;
    const day = now.getDate();
    const dayOfWeek = now.getDay();
    const dayNames = ['일', '월', '화', '수', '목', '금', '토'];
    const dateElement = document.getElementById('today-date');
    if (dateElement) {
        dateElement.textContent = `${month}월 ${day}일 (${dayNames[dayOfWeek]})`;
    }
}

// Format rest time for display
function formatRestTime(totalMinutes) {
    if (totalMinutes === 0) {
        return '0분 쉬었어요';
    } else if (totalMinutes >= 60) {
        const hours = Math.floor(totalMinutes / 60);
        const mins = totalMinutes % 60;
        if (mins === 0) {
            return `${hours}시간 쉬었어요`;
        }
        return `${hours}시간 ${mins}분 쉬었어요`;
    } else {
        return `${totalMinutes}분 쉬었어요`;
    }
}

// Scroll Picker Variables
let selectedMinutes = 5;
let pickerScrollY = 0;
let isDragging = false;
let startY = 0;
let startScrollY = 0;

// Initialize scroll picker
function initPicker() {
    const pickerScroll = document.getElementById('picker-scroll');
    if (!pickerScroll) return;

    // Generate picker items (1-30 minutes)
    pickerScroll.innerHTML = '';
    for (let i = 1; i <= 30; i++) {
        const item = document.createElement('div');
        item.className = 'picker-item' + (i === 5 ? ' active' : '');
        item.textContent = i;
        item.dataset.value = i;
        item.addEventListener('click', () => selectMinute(i));
        pickerScroll.appendChild(item);
    }

    // Set initial position (default to 5 minutes)
    selectedMinutes = 5;
    updatePickerPosition();

    // Add touch/mouse events for scrolling
    const picker = document.getElementById('minute-picker');

    picker.addEventListener('touchstart', handlePickerStart, { passive: true });
    picker.addEventListener('touchmove', handlePickerMove, { passive: false });
    picker.addEventListener('touchend', handlePickerEnd);

    picker.addEventListener('mousedown', handlePickerStart);
    picker.addEventListener('mousemove', handlePickerMove);
    picker.addEventListener('mouseup', handlePickerEnd);
    picker.addEventListener('mouseleave', handlePickerEnd);

    // Add wheel support
    picker.addEventListener('wheel', handlePickerWheel, { passive: false });
}

function handlePickerStart(e) {
    isDragging = true;
    startY = e.touches ? e.touches[0].clientY : e.clientY;
    startScrollY = pickerScrollY;
}

function handlePickerMove(e) {
    if (!isDragging) return;
    e.preventDefault();

    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    const deltaY = clientY - startY;
    pickerScrollY = startScrollY + deltaY;

    // Clamp values (1-30 range)
    const maxScroll = 0;
    const minScroll = -29 * 40; // 29 items * 40px height
    pickerScrollY = Math.max(minScroll, Math.min(maxScroll, pickerScrollY));

    document.getElementById('picker-scroll').style.transform = `translateY(${pickerScrollY}px)`;

    // Update active item
    const index = Math.round(-pickerScrollY / 40);
    selectedMinutes = Math.max(1, Math.min(30, index + 1));
    updateActiveItem();
}

function handlePickerEnd() {
    if (!isDragging) return;
    isDragging = false;

    // Snap to nearest item
    const index = Math.round(-pickerScrollY / 40);
    selectedMinutes = Math.max(1, Math.min(30, index + 1));
    updatePickerPosition();
}

function handlePickerWheel(e) {
    e.preventDefault();
    const delta = e.deltaY > 0 ? 1 : -1;
    selectedMinutes = Math.max(1, Math.min(30, selectedMinutes + delta));
    updatePickerPosition();
}

function selectMinute(minute) {
    selectedMinutes = minute;
    updatePickerPosition();
}

function updatePickerPosition() {
    pickerScrollY = -(selectedMinutes - 1) * 40;
    const pickerScroll = document.getElementById('picker-scroll');
    if (pickerScroll) {
        pickerScroll.style.transform = `translateY(${pickerScrollY}px)`;
    }
    updateActiveItem();
}

function updateActiveItem() {
    const items = document.querySelectorAll('.picker-item');
    items.forEach((item, index) => {
        if (index + 1 === selectedMinutes) {
            item.classList.add('active');
        } else {
            item.classList.remove('active');
        }
    });
}

function startPickerRest() {
    startRest(selectedMinutes);
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', function () {
    setTimeout(updateTodayDate, 100);
    setTimeout(initPicker, 200);
});
