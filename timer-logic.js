const start = document.getElementById("start-button");
const reset = document.getElementById("reset-button");
const pause = document.getElementById("pause-button");
const add5mins = document.getElementById("minutes-button");

const timer = document.getElementById("timer");
const ring =  document.getElementById("ring");
const timeFocus = document.getElementById("focus")
const timeBreak = document.getElementById("break")

const session = document.getElementById("session")
const sessionRename = document.getElementById("session-rename")
const sessionWindow = document.getElementById("session-dialog");

const customizeNav = document.getElementById("customize");
const customizeWindow = document.getElementById("customize-dialog");

const settingsNav = document.getElementById("settings");
const settingsWindow = document.getElementById("settings-dialog");

const statsNav = document.getElementById("statistics");
const statsWindow = document.getElementById("statistics-dialog");

const focusInput = document.getElementById("input-focus");
const breakInput = document.getElementById("input-break");
const breakToggle = document.getElementById("break-toggle");

const clearButton = document.querySelector(".clear-button");
const closeButton = document.querySelectorAll(".close-button");
const cancelButton = document.querySelectorAll(".cancel-button");

let mode = "focus"
let autoSwitch = true; //breakToggle default

const durations = {
   focus: 25 * 60,
   break: 5 * 60
}

const clearDurations = { ...durations} //copied for clearing input values

let total = durations[mode];
let timeRemaining = total;

let interval;
let isRunning = false;

const updateTimer = () => {
    const minutes = Math.floor(timeRemaining / 60);
    const seconds = timeRemaining % 60; 

    timer.textContent = `${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}` 

    //padstart for adding 0 in front of numbers below 10. 
    // 2 to make sure it stays 2 digits
    //padstart works on strings only 

    if (isRunning) {
        document.title = `${timer.textContent} ${mode.charAt(0).toUpperCase() + mode.slice(1)} - Pomodoro Web`;
    }
    else if (!isRunning && timeRemaining < total) {
        document.title = `(Paused) ${timer.textContent} - Pomodoro Web`
    }
    else {
        document.title = "Pomodoro Web";
    }
    updateRing();
}


const startToPause = () => {
  if (isRunning) {
    start.classList.add("hidden");
    pause.classList.remove("hidden");
  } else {
    start.dataset.state = "idle";
    start.classList.remove("hidden");
    pause.classList.add("hidden");
  }
}

const updateRing = () => ring.style.strokeDashoffset = -(1 - timeRemaining / total); //pathlength 1; 1=3000

const dimLabels = () => {
    timeFocus.classList.add("text-countdown/60")
    timeBreak.classList.add("text-countdown/60")
    timeFocus.classList.remove("font-bold","text-countdown")
    timeBreak.classList.remove("font-bold","text-countdown")
}
const updateModeLabels = () => {
    dimLabels()

    if (mode === "focus") {
        timeFocus.classList.remove("text-countdown/60")
        timeFocus.classList.add("font-bold", "text-countdown")
    } else if (mode === "break") {
        timeBreak.classList.remove("text-countdown/60")
        timeBreak.classList.add("font-bold", "text-countdown")
    }
}

const getToday = () => new Date().toDateString(); //todays date
let sessionCount = 1

if (localStorage.getItem("sessionDate") === getToday()) {
  sessionCount = Number(localStorage.getItem("sessionCount")) || 1
} else {
  localStorage.setItem("sessionDate", getToday()); //reset
  localStorage.setItem("sessionCount", sessionCount);
}

let completedToday = sessionCount - 1
session.textContent = `Session ${sessionCount}`;

let customName = localStorage.getItem("customSessionName") || "";

const sessionInput = document.getElementById("session-text")
const sessionField = document.getElementById("session-field")

const updateCustomSession = () => {
  session.textContent = customName || `Session ${sessionCount}`;
}

const sessionSaveButton = sessionWindow.querySelector(".save-button");
sessionSaveButton.addEventListener("click", () => {
  customName = sessionInput.value.trim();
  localStorage.setItem("customSessionName", customName);

  updateCustomSession();
  sessionWindow.close();
});

const checkLimit = () => {
  const atLimit = sessionInput.value.length >= sessionInput.maxLength
  sessionField.toggleAttribute("data-limit", atLimit)
}

sessionInput.addEventListener("input", checkLimit)

sessionWindow.addEventListener("close", () => {
  sessionInput.value = ""
  checkLimit()
})

updateCustomSession();

const toggleTimer = () => {
    if (isRunning) { //pause event! stop interval, timeRemaining stores its value
        clearInterval(interval)
        interval = null;
        isRunning = false;
        updateTimer();
        startToPause();
        dimLabels();
        return;
    }

    if (timeRemaining <= 0) return;

    isRunning = true; //start event
    startToPause();
    updateModeLabels();
    
    interval = setInterval(() => {
        timeRemaining = timeRemaining - 1; //subtracted with each run
        updateTimer()   

    if (timeRemaining < 0) { //timer is below 0, switching to break/focus
        if (mode === "focus") {
            const currentDay = getToday();
            if (localStorage.getItem("sessionDate") !== currentDay) {
            sessionCount = 2; //counts towards new day, if session is spanning past midnight
            } else {
            sessionCount++;
            }
            localStorage.setItem("sessionCount", sessionCount)
            localStorage.setItem("sessionDate", currentDay)
            completedToday = sessionCount - 1;

            mode = "break"
            ring.classList.remove("stroke-accent");
            ring.classList.add("stroke-break-ring")
          } else {
            mode = "focus"
            session.textContent = `Session ${sessionCount}` //display after break is over
            ring.classList.remove("stroke-break-ring");
            ring.classList.add("stroke-accent")
          }   

        total = durations[mode]
        timeRemaining = total
        updateTimer()

        if (!autoSwitch) {
            clearInterval(interval);
            interval = null;
            isRunning = false;

            startToPause();
            dimLabels();
            return;
        }

        startToPause();
        updateModeLabels();
    }   

    updateTimer();  
  }, 1000); //runs every sec
}

const resetTimer = () => {
   clearInterval(interval)
   interval = null;
   isRunning = false
   mode = "focus"
   total = durations[mode]
   timeRemaining = total;
   session.textContent = `Session ${sessionCount}`
   
   updateTimer();
   dimLabels();

   ring.classList.remove("stroke-break-ring")
   ring.classList.add("stroke-accent");

   startToPause();
}

add5mins.addEventListener("click", () => { 
  if (timeRemaining + 300 > 59400) return //990 mins 

  timeRemaining = timeRemaining + 300
  total = total + 300

  updateTimer();
  updateRing();
})

document.addEventListener("keydown", (e) => {
  if (e.target.matches("input, textarea")) return;

  if (e.key === " ") {
    e.preventDefault(); 
    toggleTimer();
  }
});

document.addEventListener("keydown", (e) => {
  if (e.target.matches("input, textarea")) return;

  if (e.key === "r" || e.key === "R") {
    e.preventDefault(); 
    resetTimer();
  }
});

document.addEventListener("keydown", (e) => {
  if (e.target.matches("input, textarea")) return;

  if (e.key === "ArrowUp") {
    e.preventDefault(); 
    add5mins.click();
  }
});

start.addEventListener("click", toggleTimer);
pause.addEventListener("click", toggleTimer);
reset.addEventListener("click", resetTimer);

//modals
settingsNav.addEventListener("click", () => {
    settingsWindow.showModal();
})

customizeNav.addEventListener("click", () => {
    customizeWindow.showModal();
})

statsNav.addEventListener("click", () => {
    statsWindow.showModal();
})

sessionRename.addEventListener("click", () => {
    sessionWindow.showModal();
})

closeButton.forEach((button) => {
    button.addEventListener("click", () => {
        button.closest("dialog").close(); //closest dialog to button
    });
});

cancelButton.forEach((button) => {
    button.addEventListener("click", () => {
        button.closest("dialog").close();
    });
});

const presets = document.querySelectorAll("#presets button");

let presetFocus = null;
let presetBreak = null;

presets.forEach((preset, index) => {
  preset.addEventListener("click", () => {
    const [focus, breakTime] = preset.textContent.split("/").map(Number);
    if (!focus || !breakTime) return;

    presetFocus = focus;
    presetBreak = breakTime;

    presets.forEach((currentPreset) => {
      if (currentPreset === preset) { //active state
        currentPreset.classList.remove("text-accent");
        currentPreset.classList.add("bg-accent", "text-text");
      } else { //inactive state
        currentPreset.classList.remove("bg-accent", "text-text");
        currentPreset.classList.add("text-accent");
      }
    });
  });

  preset.addEventListener("keydown", (e) => {
    let newIndex //to store values

    if (e.key === "ArrowLeft") {
      newIndex = (index - 1 + presets.length) % presets.length
    } else if (e.key === "ArrowRight"){
      newIndex = (index + 1) % presets.length
    } else return

    e.preventDefault();
    presets[newIndex].focus();
    presets[newIndex].click();
  })
});

const inputs = document.querySelectorAll("#settings-dialog input[type='text']");

inputs.forEach((input) => {
  input.addEventListener("input", () => {
    const characters = input.value.split("");
    const digits = characters.filter((char) => char >= "0" && char <= "9");
    input.value = digits.join("");
  });
});

const saveChanges = () => {
  const defaultFocusMinutes = durations.focus / 60;
  const defaultBreakMinutes = durations.break / 60;

  const focusMinutes = focusInput.value !== "" ? Number(focusInput.value) : (presetFocus ?? defaultFocusMinutes); //if input !empty use value, else if preset exists use that, else use default value
  const breakMinutes = breakInput.value !== "" ? Number(breakInput.value) : (presetBreak ?? defaultBreakMinutes);
  
  focusInput.classList.toggle("border-red-700", focusInput.value !== "" && focusMinutes === 0);
  breakInput.classList.toggle("border-red-700", breakInput.value !== "" && breakMinutes === 0);

  if (focusMinutes === 0 || breakMinutes === 0) return;
  
  durations.focus = focusMinutes * 60;
  durations.break = breakMinutes * 60;

  autoSwitch = breakToggle.checked;
  
  presetFocus = null;
  presetBreak = null;

  resetTimer();
  settingsWindow.close();
};

const settingsSaveButton = settingsWindow.querySelector(".save-button");
settingsSaveButton.addEventListener("click", saveChanges)

const resetInputs = () => {
  focusInput.value = "";
  breakInput.value = "";
  focusInput.classList.remove("border-red-700");
  breakInput.classList.remove("border-red-700");
};

clearButton.addEventListener("click", () => {
  resetInputs();
  durations.focus = clearDurations.focus;
  durations.break = clearDurations.break;
});

settingsWindow.addEventListener("close", () => {
  resetInputs();
  presetFocus = null;
  presetBreak = null;
});

settingsWindow.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    saveChanges();
  }
});

//theme modes
const modeInputs = document.querySelectorAll('input[name="mode"]');
const theme = document.querySelectorAll('input[name="theme"]');

const systemDark = window.matchMedia("(prefers-color-scheme: dark)");

let themeColor = localStorage.getItem("theme") || ""
let themeMode = localStorage.getItem("mode") || (themeColor ? "" : "auto"); //theme modes are auto,light,dark 

const applyMode = () => {
  const isDark = themeMode === "dark" || (themeMode === "auto" && systemDark.matches); //if mode is dark or auto matches dark
  document.documentElement.classList.toggle("dark", isDark);
}

const applyColor = () => {
  document.documentElement.dataset.state = themeColor 
}

modeInputs.forEach(input => {
  input.checked = input.value === themeMode; 

  input.addEventListener("change", () => {
    themeMode = input.value;
    localStorage.setItem("mode", themeMode);
    delete document.documentElement.dataset.state
    localStorage.removeItem("theme")

    theme.forEach(input => {
      input.checked = false;
      themeColor = ""
      applyColor()
    })
    
    applyMode()
  });

});

theme.forEach(input => {
  input.checked = input.value === themeColor

  input.addEventListener("change", () => {
    themeColor = input.value

    localStorage.setItem("theme", themeColor)
    localStorage.removeItem("mode")

    modeInputs.forEach(input => {
      input.checked = false;
      themeMode = ""
      applyMode()
    })

    applyColor()
  })

})

systemDark.addEventListener("change", applyMode);

//utilities
const controls = document.getElementById("controls")
const deepFocusSpan = document.getElementById("deep-focus-span")
const focusModes = document.getElementById("focus-modes")
const backgroundBlack = document.getElementById("black-transition");
const hideBorder = document.getElementById("hide-border")

let on = false;

const toggleDeepFocus = () => {
  on = !on;

  const keepElements = [backgroundBlack, timer, controls, focusModes, pause, reset, start, add5mins];

  backgroundBlack.classList.toggle("opacity-100", on);
  backgroundBlack.classList.toggle("opacity-0", !on);

  document.documentElement.style.setProperty("--theme-countdown", on ? "#ffffff" : "");

  document.querySelectorAll("body *").forEach(el => {
    const keep = keepElements.some(target => target && (target.contains(el) || el.contains(target))); //returns true if el is inside target or target is inside el 
    if (!keep) {
      el.classList.add("transition-opacity", "duration-1000");
      el.classList.toggle("opacity-0", on);
      el.classList.toggle("pointer-events-none", on); //prevent clicking hidden elements
    }
  });

  hideBorder.classList.add("transition-colors", "duration-1000");
  hideBorder.classList.toggle("border-transparent", on);

  timer.classList.toggle("visible", on);
  timer.classList.toggle("text-white", on);

  focusModes.classList.toggle("visible", on);

  controls.classList.toggle("visible", on);
  controls.classList.toggle("text-white/30", on);

  pause.classList.toggle("visible", on);
  pause.classList.toggle("text-white/40", on);
  pause.classList.toggle("border-white/60", on);

  reset.classList.toggle("visible", on);
  reset.classList.toggle("text-white/60", on);
  reset.classList.toggle("border-white/60", on);

  start.classList.toggle("bg-text", !on);
  start.classList.toggle("text-bg", !on);

  start.classList.toggle("visible", on);
  start.classList.toggle("border-white/60", on);
  start.classList.toggle("text-white/60", on);

  add5mins.classList.toggle("visible", on);
  add5mins.classList.toggle("text-white/60", on);
  add5mins.classList.toggle("border-white/60", on);

  controls.querySelectorAll("*").forEach(control => { //for each, hover states
  control.classList.toggle("hover:text-text", !on);
  control.classList.toggle("hover:text-white/60", on);
});
};

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && on) toggleDeepFocus();
});

deepFocusSpan.addEventListener("click", toggleDeepFocus);

//statistics
const charts = document.querySelectorAll(".chart")
const statsHours = document.querySelectorAll(".hours")
const weeklyHours = document.getElementById("weekly-hours")

const dailyTotals = [0, 0, 0, 0, 0, 0, 0] 

applyMode()
applyColor()

updateTimer()
dimLabels()