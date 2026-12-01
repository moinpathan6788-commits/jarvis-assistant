
const statusText = document.getElementById("status");
const message = document.getElementById("message");
const chatBox = document.getElementById("chatBox");

const SpeechRecognition =
  window.SpeechRecognition || window.webkitSpeechRecognition;

let recognition = null;
let isListening = false;
let pendingCallNumber = null;
let currentLanguage = localStorage.getItem("jarvisLanguage") || "en-IN";

// SPEAK
function speak(text) {
  window.speechSynthesis.cancel();

  const speech = new SpeechSynthesisUtterance(text);
  speech.lang = currentLanguage;
  speech.rate = 1;
  window.speechSynthesis.speak(speech);
}

// CHAT DISPLAY
function addMessage(sender, text) {
  if (!chatBox) return;

  const item = document.createElement("p");
  item.textContent = sender + ": " + text;
  chatBox.appendChild(item);
  chatBox.scrollTop = chatBox.scrollHeight;
}

// STATUS
function setStatus(text) {
  if (statusText) statusText.textContent = text;
}

// OPEN WEBSITE
function openWebsite(url) {
  window.open(url, "_blank");
}

// ANDROID APP OPENING
function openAndroidApp(app) {
  const apps = {
    youtube: "https://www.youtube.com/",
    whatsapp: "https://wa.me/",
    chrome: "https://www.google.com/chrome/",
    maps: "https://www.google.com/maps/"
  };

  if (apps[app]) {
    openWebsite(apps[app]);
    speak("Opening " + app);
  }
}

// TIME AND DATE
function showTime() {
  const time = new Date().toLocaleTimeString();
  addMessage("JARVIS", "The time is " + time);
  speak("The time is " + time);
}

function showDate() {
  const date = new Date().toDateString();
  addMessage("JARVIS", "Today's date is " + date);
  speak("Today's date is " + date);
}

// GOOGLE SEARCH
function googleSearch(query) {
  if (!query.trim()) return;

  speak("Searching Google");
  openWebsite(
    "https://www.google.com/search?q=" +
    encodeURIComponent(query)
  );
}

// CALCULATOR
function calculate(expression) {
  const clean = expression
    .replace(/x/gi, "*")
    .replace(/÷/g, "/")
    .replace(/plus/gi, "+")
    .replace(/minus/gi, "-")
    .replace(/into/gi, "*")
    .replace(/multiplied by/gi, "*")
    .replace(/divided by/gi, "/")
    .replace(/[^0-9+\-*/().%\s]/g, "");

  if (!clean.trim() || !/^[0-9+\-*/().%\s]+$/.test(clean)) {
    speak("I could not understand that calculation");
    return;
  }

  try {
    const result = Function('"use strict"; return (' + clean + ')')();

    if (!Number.isFinite(result)) throw new Error("Invalid");

    addMessage("JARVIS", "Answer: " + result);
    speak("The answer is " + result);
  } catch (error) {
    speak("Sorry, I could not calculate that");
  }
}

// MEMORY
function rememberName(name) {
  localStorage.setItem("jarvisName", name);
  speak("I will remember your name as " + name);
}

function rememberFavourite(item) {
  localStorage.setItem("jarvisFavourite", item);
  speak("I will remember your favourite " + item);
}

// CALL WITH CONFIRMATION
function prepareCall(number) {
  const cleanNumber = number.replace(/[\s-]/g, "");

  if (!/^\+?[0-9]{7,15}$/.test(cleanNumber)) {
    speak("Please provide a valid phone number");
    return;
  }

  pendingCallNumber = cleanNumber;
  addMessage(
    "JARVIS",
    "Call " + cleanNumber + "? Say confirm call, then tap the call link."
  );
  speak("Should I call " + cleanNumber + "? Say confirm call");
}

function confirmCall() {
  if (!pendingCallNumber) {
    speak("There is no pending call");
    return;
  }

  const link = document.createElement("a");
  link.href = "tel:" + pendingCallNumber;
  link.textContent = "Tap here to call " + pendingCallNumber;
  link.style.display = "block";
  link.style.padding = "12px";

  chatBox.appendChild(link);

  speak("Please tap the call link to make the call");
  pendingCallNumber = null;
}

// ANDROID SETTINGS
function openSettings() {
  speak("Opening Android settings");
  window.location.href =
    "intent:#Intent;action=android.settings.SETTINGS;end";
}

// OTHER ANDROID ACTIONS
function androidAction(command) {
  if (command.includes("vibrate")) {
    if (navigator.vibrate) {
      navigator.vibrate(500);
      speak("Vibration activated");
    } else {
      speak("Vibration is not supported");
    }
    return;
  }

  if (command.includes("share")) {
    if (navigator.share) {
      navigator.share({
        title: "JARVIS",
        text: "Hello from my JARVIS assistant"
      }).catch(() => {});
    } else {
      speak("Sharing is not supported in this browser");
    }
    return;
  }

  speak("This Android action is not supported yet");
}

// COMMAND PROCESSOR
function processCommand(command) {
  const text = command.toLowerCase().trim();

  addMessage("YOU", command);

  if (!text) return;

  // CANCEL PENDING CALL
  if (text.includes("cancel call")) {
    pendingCallNumber = null;
    speak("Call cancelled");
    return;
  }

  // CONFIRM CALL
  if (
    text.includes("confirm call") ||
    text === "confirm"
  ) {
    confirmCall();
    return;
  }

  // PHONE CALL
  const callMatch = text.match(
    /(?:call|phone|dial)\s+(\+?[0-9][0-9\s-]{6,})/
  );

  if (callMatch) {
    prepareCall(callMatch[1]);
    return;
  }

  // OPEN APPS
  if (text.includes("youtube")) {
    openAndroidApp("youtube");
    return;
  }

  if (text.includes("whatsapp")) {
    openAndroidApp("whatsapp");
    return;
  }

  if (text.includes("chrome")) {
    openAndroidApp("chrome");
    return;
  }

  if (text.includes("maps") || text.includes("google map")) {
    openAndroidApp("maps");
    return;
  }

  // SETTINGS
  if (
    text.includes("open settings") ||
    text.includes("phone settings")
  ) {
    openSettings();
    return;
  }

  // VIBRATION AND SHARING
  if (text.includes("vibrate") || text.includes("share")) {
    androidAction(text);
    return;
  }

  // TIME
  if (text.includes("time")) {
    showTime();
    return;
  }

  // DATE
  if (text.includes("date") || text.includes("today")) {
    showDate();
    return;
  }

  // NAME MEMORY
  const nameMatch = text.match(/(?:my name is|remember my name)\s+(.+)/);

  if (nameMatch) {
    rememberName(nameMatch[1]);
    return;
  }

  if (text.includes("what is my name")) {
    const name = localStorage.getItem("jarvisName") || "I don't know yet";
    speak("Your name is " + name);
    addMessage("JARVIS", "Your name is " + name);
    return;
  }

  // FAVOURITE MEMORY
  const favouriteMatch = text.match(
    /(?:my favourite|my favorite)\s+(.+)/
  );

  if (favouriteMatch) {
    rememberFavourite(favouriteMatch[1]);
    return;
  }

  if (text.includes("what is my favourite") ||
      text.includes("what is my favorite")) {
    const favourite =
      localStorage.getItem("jarvisFavourite") || "not saved yet";

    speak("Your favourite is " + favourite);
    addMessage("JARVIS", "Your favourite is " + favourite);
    return;
  }

  // CALCULATOR
  const mathMatch = text.match(
    /(?:calculate|what is|how much is)\s+(.+)/
  );

  if (
    mathMatch &&
    /[0-9]/.test(mathMatch[1]) &&
    /[+\-*/x÷%]|plus|minus|divided|multiplied|into/i.test(mathMatch[1])
  ) {
    calculate(mathMatch[1]);
    return;
  }

  // GOOGLE SEARCH
  if (
    text.startsWith("search ") ||
    text.startsWith("google ")
  ) {
    googleSearch(
      command.replace(/^(search|google)\s+/i, "")
    );
    return;
  }

  // LANGUAGE MODE
  if (text.includes("hindi mode")) {
    currentLanguage = "hi-IN";
    localStorage.setItem("jarvisLanguage", currentLanguage);
    speak("Hindi mode activated");
    return;
  }

  if (text.includes("english mode")) {
    currentLanguage = "en-IN";
    localStorage.setItem("jarvisLanguage", currentLanguage);
    speak("English mode activated");
    return;
  }

  // GREETINGS
  if (text.includes("hello") || text.includes("hey jarvis")) {
    speak("Hello. I am JARVIS. How can I help you?");
    return;
  }

  if (text.includes("stop speaking")) {
    window.speechSynthesis.cancel();
    return;
  }

  speak("Sorry, I did not understand. Please try another command.");
}

// TEXT INPUT
function sendMessage() {
  if (!message) return;

  const text = message.value.trim();
  if (!text) return;

  message.value = "";
  processCommand(text);
}

// VOICE RECOGNITION
function startJarvis() {
  if (!SpeechRecognition) {
    setStatus("Voice recognition not supported. Try Chrome.");
    speak("Please use Google Chrome for voice recognition");
    return;
  }

  if (isListening) return;

  recognition = new SpeechRecognition();
  recognition.lang = currentLanguage;
  recognition.continuous = false;
  recognition.interimResults = false;

  recognition.onstart = function () {
    isListening = true;
    setStatus("JARVIS is listening...");
  };

  recognition.onresult = function (event) {
    const command = event.results[0][0].transcript;
    processCommand(command);
  };

  recognition.onerror = function (event) {
    setStatus("Voice error: " + event.error);
    isListening = false;
  };

  recognition.onend = function () {
    isListening = false;
    setStatus("JARVIS ready");
  };

  try {
    recognition.start();
  } catch (error) {
    isListening = false;
    setStatus("Please try again");
  }
}

// INITIALIZE
setStatus("JARVIS ready");

if (message) {
  message.addEventListener("keydown", function (event) {
    if (event.key === "Enter") sendMessage();
  });
}

    
      
      
    