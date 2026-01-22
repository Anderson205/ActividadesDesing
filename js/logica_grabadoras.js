const recorder = document.querySelector(".recorder");

const recorderType = recorder.dataset.recorder; // "audio" | "video"

const isAudio = recorderType === "audio";
const isVideo = recorderType === "video";

const controls = document.querySelector(".controls");
const title = document.getElementById("title");
const timerDisplay =
    document.getElementById("timer-display") || document.createElement("p");

let mediaRecorder;
let chunks = [];
let isPaused = false;
let startTime;
let elapsedTime = 0;
let timerInterval;

// AUDIO
const audioPlayer = document.getElementById("audio-player");

// VIDEO
const videoPlayer = document.getElementById("video-player");
const recordedVideo = document.getElementById("recorded-video");

const constraints = isAudio ? { audio: true } : { audio: true, video: true };

navigator.mediaDevices.getUserMedia(constraints).then((stream) => {
    if (isVideo && videoPlayer) {
        videoPlayer.srcObject = stream;
    }

    mediaRecorder = new MediaRecorder(stream);

    mediaRecorder.ondataavailable = (e) => chunks.push(e.data);

    mediaRecorder.onstop = handleStop;
});

function showAction(recorder, action) {
    recorder.querySelector(`[data-action="${action}"]`).style.display = "flex";
}

function hideAction(recorder, action) {
    recorder.querySelector(`[data-action="${action}"]`).style.display = "none";
}

function startRecording() {
    if (mediaRecorder.state === "recording") return;

    chunks = [];
    mediaRecorder.start();

    startTime = Date.now();
    startTimer("Grabando");

    showAction(recorder, "pause");
    showAction(recorder, "stop");
    hideAction(recorder, "start");
    hideAction(recorder, "delete");
}

function togglePause() {
    const pauseIcon = document.querySelector(".pause-icon");
    const resumeIcon = document.querySelector(".resume-icon");
    const btnText = document.querySelector('[data-action="pause"] button');

    if (isPaused) {
        mediaRecorder.resume();
        startTime = Date.now() - elapsedTime;
        startTimer("Grabando");

        btnText.textContent = "Pause";
        pauseIcon.style.display = "flex";
        resumeIcon.style.display = "none";
    } else {
        mediaRecorder.pause();
        stopTimer();

        const min = Math.floor(elapsedTime / 60000);
        const sec = Math.floor((elapsedTime % 60000) / 1000);
        const time = `${min}:${sec < 10 ? "0" : ""}${sec}`;

        title.textContent = `⏸ Grabación pausada... (${time})`;

        btnText.textContent = "Resume";
        pauseIcon.style.display = "none";
        resumeIcon.style.display = "flex";
    }

    isPaused = !isPaused;
}

function stopRecording() {
    mediaRecorder.stop();
    stopTimer();

    const min = Math.floor(elapsedTime / 60000);
    const sec = Math.floor((elapsedTime % 60000) / 1000);
    const time = `${min}:${sec < 10 ? "0" : ""}${sec}`;

    title.textContent = `✅ Grabación finalizada (${time})`;

    hideAction(recorder, "pause");
    hideAction(recorder, "stop");
    showAction(recorder, "delete");

    if (isVideo && videoPlayer) {
        videoPlayer.style.display = "none";
    }
}

function deleteRecording() {
    chunks = [];
    elapsedTime = 0;
    isPaused = false;

    resetTimer();
    title.textContent = "Haga clic para comenzar a grabar...";

    showAction(recorder, "start");
    hideAction(recorder, "pause");
    hideAction(recorder, "stop");
    hideAction(recorder, "delete");

    if (isAudio && audioPlayer) {
        audioPlayer.style.display = "none";
        audioPlayer.src = "";
    }

    if (isVideo && recordedVideo) {
        recordedVideo.style.display = "none";
        videoPlayer.style.display = "flex";
    }
}

function handleStop() {
    const blob = new Blob(chunks, {
        type: isAudio ? "audio/wav" : "video/webm",
    });

    const url = URL.createObjectURL(blob);

    if (isAudio && audioPlayer) {
        audioPlayer.src = url;
        audioPlayer.style.display = "block";
    }

    if (isVideo && recordedVideo) {
        recordedVideo.src = url;
        recordedVideo.style.display = "block";
    }
}

function startTimer(statusText = "Grabando") {
    clearInterval(timerInterval);

    timerInterval = setInterval(() => {
        elapsedTime = Date.now() - startTime;

        const min = Math.floor(elapsedTime / 60000);
        const sec = Math.floor((elapsedTime % 60000) / 1000);

        const time = `${min}:${sec < 10 ? "0" : ""}${sec}`;

        title.textContent = `🔴 ${statusText}... (${time})`;
    }, 500);
}

function stopTimer() {
    clearInterval(timerInterval);
}

function resetTimer() {
    timerDisplay.textContent = "";
    timerDisplay.style.display = "none";
}

controls.addEventListener("click", (e) => {
    const option = e.target.closest(".option");
    if (!option) return;

    switch (option.dataset.action) {
        case "start":
            startRecording();
            break;
        case "pause":
            togglePause();
            break;
        case "stop":
            stopRecording();
            break;
        case "delete":
            deleteRecording();
            break;
    }
});
