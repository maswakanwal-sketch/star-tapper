/* ==========================================
   STAR TAPPER
   Simple Vanilla JavaScript Game
========================================== */


/* ==========================================
   GET HTML ELEMENTS
========================================== */

const homeScreen = document.getElementById("homeScreen");
const gameScreen = document.getElementById("gameScreen");
const gameOverScreen = document.getElementById("gameOverScreen");

const playButton = document.getElementById("playButton");
const playAgainButton = document.getElementById("playAgainButton");
const homeButton = document.getElementById("homeButton");

const gameArea = document.getElementById("gameArea");

const scoreDisplay = document.getElementById("score");
const timeDisplay = document.getElementById("time");

const finalScoreDisplay = document.getElementById("finalScore");
const scoreMessage = document.getElementById("scoreMessage");


/* ==========================================
   GAME VARIABLES
========================================== */

let score = 0;

let timeLeft = 30;

let gameRunning = false;

let timerInterval = null;

let spawnInterval = null;

let animationFrame = null;


/*
   This array stores all stars currently
   falling on the screen.
*/
let stars = [];


/*
   Each star gets a unique ID.
   This helps make sure a star
   cannot be counted twice.
*/
let nextStarId = 0;


/*
   Web Audio variables
*/
let audioContext = null;


/* ==========================================
   BUTTON EVENTS
========================================== */

playButton.addEventListener("click", startGame);

playAgainButton.addEventListener("click", startGame);

homeButton.addEventListener("click", goHome);


/* ==========================================
   START GAME
========================================== */

function startGame() {

    /*
       Make sure any previous game is
       completely cleaned up first.
    */
    stopEverything();

    /*
       Reset game values.
    */
    score = 0;
    timeLeft = 30;
    stars = [];
    nextStarId = 0;

    /*
       Update the screen.
    */
    scoreDisplay.textContent = score;
    timeDisplay.textContent = timeLeft;

    /*
       Remove old stars from the game area.
    */
    gameArea.innerHTML = "";

    /*
       Show the game screen.
    */
    showScreen(gameScreen);

    /*
       The browser allows audio after
       the user clicks the Play button.
    */
    startAudio();

    /*
       Tell the game that it is running.
    */
    gameRunning = true;

    /*
       Start the 30-second timer.
    */
    startTimer();

    /*
       Start creating stars.
    */
    startSpawningStars();

    /*
       Start moving stars.
    */
    animationFrame = requestAnimationFrame(updateStars);
}


/* ==========================================
   TIMER
========================================== */

function startTimer() {

    timerInterval = setInterval(() => {

        if (!gameRunning) {
            return;
        }

        timeLeft--;

        timeDisplay.textContent = timeLeft;

        /*
           When the timer reaches zero,
           finish the game.
        */
        if (timeLeft <= 0) {
            endGame();
        }

    }, 1000);
}


/* ==========================================
   SPAWN STARS
========================================== */

function startSpawningStars() {

    /*
       Create the first star quickly.
    */
    spawnStar();

    /*
       Create new stars every 700ms.
    */
    spawnInterval = setInterval(() => {

        if (gameRunning) {
            spawnStar();
        }

    }, 700);
}


/* ==========================================
   CREATE A STAR
========================================== */

function spawnStar() {

    if (!gameRunning) {
        return;
    }

    /*
       Create a new div.
    */
    const starElement = document.createElement("div");

    starElement.classList.add("star");

    /*
       Use different star characters
       to make the game look cute.
    */
    const starTypes = ["⭐", "🌟", "✨", "💫"];

    const randomStar =
        starTypes[Math.floor(Math.random() * starTypes.length)];

    starElement.textContent = randomStar;


    /*
       Give this star a unique ID.
    */
    const star = {

        id: nextStarId++,

        element: starElement,

        /*
           Start slightly above the visible
           game area.
        */
        x: Math.random() * (gameArea.clientWidth - 50),

        y: -60,

        /*
           Speed gradually increases as
           the timer gets closer to zero.
        */
        speed: getStarSpeed(),

        /*
           This prevents double tapping.
        */
        tapped: false
    };


    /*
       Put the star at its random position.
    */
    starElement.style.left = `${star.x}px`;

    starElement.style.top = `${star.y}px`;


    /*
       When the player clicks/taps the star,
       call tapStar().
       
       pointerdown works for both:
       - mouse
       - touch
       - stylus
    */
    starElement.addEventListener("pointerdown", (event) => {

        event.preventDefault();

        tapStar(star);

    });


    /*
       Add the star to the screen.
    */
    gameArea.appendChild(starElement);


    /*
       Store the star in our stars array.
    */
    stars.push(star);
}


/* ==========================================
   STAR SPEED
========================================== */

function getStarSpeed() {

    /*
       At the beginning:

       around 1.5 pixels per frame

       Near the end:

       around 3.5 pixels per frame

       So the difficulty increases
       gradually instead of suddenly.
    */

    const progress = (30 - timeLeft) / 30;

    return 1.5 + (progress * 2);
}


/* ==========================================
   MOVE ALL STARS
========================================== */

function updateStars() {

    if (!gameRunning) {
        return;
    }


    /*
       Go through every star.
    */
    for (let i = stars.length - 1; i >= 0; i--) {

        const star = stars[i];


        /*
           Move the star downward.
        */
        star.y += star.speed;


        /*
           Update its position on screen.
        */
        star.element.style.transform =
            `translateY(${star.y}px)`;


        /*
           If the star goes below
           the game area, remove it.
        */
        if (star.y > gameArea.clientHeight + 60) {

            removeStar(i);
        }
    }


    /*
       Ask the browser to run this function
       again on the next animation frame.
    */
    animationFrame = requestAnimationFrame(updateStars);
}


/* ==========================================
   TAP STAR
========================================== */

function tapStar(star) {

    /*
       If the game isn't running,
       do nothing.
    */
    if (!gameRunning) {
        return;
    }


    /*
       If this star was already tapped,
       don't count it again.
    */
    if (star.tapped) {
        return;
    }


    /*
       Mark it as tapped immediately.
    */
    star.tapped = true;


    /*
       Increase score.
    */
    score++;

    scoreDisplay.textContent = score;


    /*
       Create the little sparkle effect.
    */
    createSparkle(star);


    /*
       Play the piano note.
    */
    playPianoNote();


    /*
       Find this star in the array.
    */
    const index = stars.indexOf(star);


    /*
       Remove it immediately.
    */
    if (index !== -1) {
        removeStar(index);
    }
}


/* ==========================================
   REMOVE STAR
========================================== */

function removeStar(index) {

    const star = stars[index];

    if (!star) {
        return;
    }


    /*
       Remove the HTML element.
    */
    if (star.element.parentNode) {

        star.element.remove();
    }


    /*
       Remove the star from the array.
    */
    stars.splice(index, 1);
}


/* ==========================================
   SPARKLE EFFECT
========================================== */

function createSparkle(star) {

    const sparkle = document.createElement("div");

    sparkle.classList.add("sparkle");

    sparkle.textContent = "✨";


    /*
       Position the sparkle where
       the star was tapped.
    */
    sparkle.style.left = `${star.x}px`;

    sparkle.style.top = `${star.y}px`;


    gameArea.appendChild(sparkle);


    /*
       Remove the sparkle after
       its animation finishes.
    */
    setTimeout(() => {

        sparkle.remove();

    }, 500);
}


/* ==========================================
   GAME OVER
========================================== */

function endGame() {

    /*
       Stop the game first.
    */
    gameRunning = false;


    /*
       Stop timer and spawning.
    */
    stopEverything();


    /*
       Remove every remaining star.
    */
    stars.forEach(star => {

        if (star.element.parentNode) {
            star.element.remove();
        }

    });

    stars = [];


    /*
       Show final score.
    */
    finalScoreDisplay.textContent = score;


    /*
       Give a cute message depending
       on the score.
    */
    if (score === 0) {

        scoreMessage.textContent =
            "The stars are waiting for you! 🌟";

    } else if (score < 10) {

        scoreMessage.textContent =
            "Nice start! Keep tapping! ✨";

    } else if (score < 20) {

        scoreMessage.textContent =
            "You're getting really good! 🌟";

    } else if (score < 30) {

        scoreMessage.textContent =
            "Star tapping superstar! ⭐";

    } else {

        scoreMessage.textContent =
            "WOW! You're a STAR TAPPER legend! 💫";
    }


    /*
       Show Game Over screen.
    */
    showScreen(gameOverScreen);
}


/* ==========================================
   STOP EVERYTHING
========================================== */

function stopEverything() {

    /*
       Stop timer.
    */
    if (timerInterval !== null) {

        clearInterval(timerInterval);

        timerInterval = null;
    }


    /*
       Stop spawning stars.
    */
    if (spawnInterval !== null) {

        clearInterval(spawnInterval);

        spawnInterval = null;
    }


    /*
       Stop animation.
    */
    if (animationFrame !== null) {

        cancelAnimationFrame(animationFrame);

        animationFrame = null;
    }
}


/* ==========================================
   HOME BUTTON
========================================== */

function goHome() {

    /*
       Stop the game.
    */
    gameRunning = false;

    stopEverything();


    /*
       Remove any stars.
    */
    stars.forEach(star => {

        if (star.element.parentNode) {
            star.element.remove();
        }

    });

    stars = [];


    /*
       Return to the home screen.
    */
    showScreen(homeScreen);
}


/* ==========================================
   SCREEN SWITCHER
========================================== */

function showScreen(screenToShow) {

    /*
       Hide every screen.
    */
    document.querySelectorAll(".screen").forEach(screen => {

        screen.classList.remove("active");

    });


    /*
       Show the requested screen.
    */
    screenToShow.classList.add("active");
}


/* ==========================================
   AUDIO
========================================== */

function startAudio() {

    /*
       Create the audio system only after
       the player interacts with the page.
    */
    if (!audioContext) {

        const AudioContext =
            window.AudioContext ||
            window.webkitAudioContext;

        if (AudioContext) {

            audioContext = new AudioContext();
        }
    }


    /*
       Some browsers start the audio system
       in a suspended state.
    */
    if (
        audioContext &&
        audioContext.state === "suspended"
    ) {

        audioContext.resume();
    }
}


/* ==========================================
   PIANO NOTE
========================================== */

function playPianoNote() {

    /*
       If audio isn't available,
       simply skip the sound.
    */
    if (!audioContext) {
        return;
    }


    const oscillator =
        audioContext.createOscillator();

    const gain =
        audioContext.createGain();


    /*
       Connect:

       oscillator → volume → speakers
    */
    oscillator.connect(gain);

    gain.connect(audioContext.destination);


    /*
       A pleasant piano-like note.
    */
    oscillator.type = "sine";

    oscillator.frequency.value = 523.25;


    /*
       Start quietly and fade out quickly.
    */
    const now = audioContext.currentTime;

    gain.gain.setValueAtTime(0.0001, now);

    gain.gain.exponentialRampToValueAtTime(
        0.12,
        now + 0.01
    );

    gain.gain.exponentialRampToValueAtTime(
        0.0001,
        now + 0.25
    );


    oscillator.start(now);

    oscillator.stop(now + 0.25);
}