document.addEventListener("DOMContentLoaded", () => {
  // --- DATA SOURCE & CONFIG ---
  const tips = [
    {
      id: 1,
      category: "Belajar",
      text: "Gunakan teknik Pomodoro: belajar intensif selama 25 menit, lalu istirahat singkat selama 5 menit untuk menjaga fokus.",
      source: "Teknik Pomodoro oleh Francesco Cirillo",
    },
    {
      id: 2,
      category: "Belajar",
      text: "Ajarkan apa yang baru saja Anda pelajari kepada orang lain. Ini adalah cara terbaik untuk memperkuat pemahaman Anda.",
      source: "Teknik Belajar Feynman",
    },
    {
      id: 3,
      category: "Coding",
      text: "Jangan takut membaca dokumentasi resmi. Seringkali itu adalah sumber belajar terbaik dan paling akurat.",
      source: "Praktik Umum Pemrograman",
    },
    {
      id: 4,
      category: "Coding",
      text: "Tulis komentar pada kodemu seolah-olah kamu sedang menjelaskannya kepada dirimu sendiri enam bulan dari sekarang.",
      source: 'Prinsip "Clean Code"',
    },
    {
      id: 5,
      category: "Hidup Sehat",
      text: "Minum segelas air putih saat bangun tidur membantu rehidrasi tubuh dan melancarkan metabolisme.",
      source: "Studi Hidrasi Umum",
    },
    {
      id: 6,
      category: "Hidup Sehat",
      text: "Jalan kaki selama 30 menit setiap hari dapat meningkatkan kesehatan jantung dan mengurangi stres secara signifikan.",
      source: "Rekomendasi WHO",
    },
    {
      id: 7,
      category: "Life Hack",
      text: 'Gunakan mode "Do Not Disturb" di ponsel Anda saat bekerja untuk menghindari distraksi dan meningkatkan produktivitas.',
      source: "Prinsip Produktivitas Digital",
    },
    {
      id: 8,
      category: "Fakta Unik",
      text: "Gurita memiliki tiga jantung; dua memompa darah ke insang, dan satu lagi memompa ke seluruh tubuh.",
      source: "Fakta Biologi Kelautan",
    },
    {
      id: 9,
      category: "Produktifitas",
      text: 'Terapkan "aturan 2 menit": jika suatu tugas bisa diselesaikan dalam waktu kurang dari dua menit, lakukan sekarang juga.',
      source: '"Getting Things Done" oleh David Allen',
    },
  ];

  // Brutalist styles for categories
  const categoryStyles = {
    default: "bg-paperDark border-2 border-ink text-ink font-bold",
  };

  // --- DOM ELEMENTS ---
  const dom = {
    html: document.documentElement,
    themeBtn: document.getElementById("theme-btn"),
    tipText: document.getElementById("tip-text"),
    tipSource: document.getElementById("tip-source"),
    tipCategory: document.getElementById("tip-category"),
    newTipBtn: document.getElementById("new-tip-btn"),
    copyBtn: document.getElementById("copy-btn"),
    saveBtn: document.getElementById("save-btn"),
    shareBtn: document.getElementById("share-btn"),
    favoriteToggleBtn: document.getElementById("favorite-toggle-btn"),
    favoriteIcon: document.getElementById("favorite-icon"),
    favoritesBtn: document.getElementById("favorites-btn"),
    notification: document.getElementById("notification"),
    searchInput: document.getElementById("search-input"),
    resetBtn: document.getElementById("reset-btn"),
    categorySort: document.getElementById("category-sort"),
    captureContainer: document.getElementById("capture-container"),
    captureCategory: document.getElementById("capture-category"),
    captureText: document.getElementById("capture-text"),
    captureSource: document.getElementById("capture-source"),
    favoritesModal: document.getElementById("favorites-modal"),
    closeFavoritesModalBtn: document.getElementById(
      "close-favorites-modal-btn",
    ),
    favoritesList: document.getElementById("favorites-list"),
    themeModal: document.getElementById("theme-modal"),
    closeThemeModalBtn: document.getElementById("close-theme-modal-btn"),
    achievementsBtn: document.getElementById("achievements-btn"),
    achievementsModal: document.getElementById("achievements-modal"),
    closeAchievementsModalBtn: document.getElementById(
      "close-achievements-modal-btn",
    ),
    pointsDisplay: document.getElementById("points-display"),
    badgesList: document.getElementById("badges-list"),
    streakCount: document.getElementById("streak-count"),
    todText: document.getElementById("tod-text"),
    likeBtn: document.getElementById("like-btn"),
    likeIcon: document.getElementById("like-icon"),
    likeCount: document.getElementById("like-count"),
  };

  // --- STATE MANAGEMENT ---
  let state = {
    lastTipIndices: {},
    isTyping: false,
    currentTypingTimeout: null,
    activeCategory: null,
    currentTip: null,
    favorites: JSON.parse(localStorage.getItem("favoriteTips")) || [],
    streak: JSON.parse(localStorage.getItem("dailyStreak")) || {
      count: 0,
      lastVisit: "",
    },
    gamification: JSON.parse(localStorage.getItem("gamification")) || {
      points: 0,
      unlockedBadges: ["newbie"],
    },
    tipVotes: JSON.parse(localStorage.getItem("tipVotes")) || {},
    userVotes: JSON.parse(localStorage.getItem("userVotes")) || [],
    popularTipIndex: 0,
  };

  // --- Sound Effects ---
  let typeSound, clickSound, notificationSound, modalOpenSound;

  const setupSounds = () => {
    const volume = -18;
    typeSound = new Tone.PolySynth(Tone.Synth, {
      oscillator: { type: "sine" },
      envelope: { attack: 0.001, decay: 0.1, sustain: 0.1, release: 0.1 },
    }).toDestination();
    typeSound.volume.value = volume;

    clickSound = new Tone.MembraneSynth({
      octaves: 4,
      pitchDecay: 0.1,
    }).toDestination();
    clickSound.volume.value = volume;

    notificationSound = new Tone.PluckSynth().toDestination();
    notificationSound.volume.value = volume;

    modalOpenSound = new Tone.FMSynth({
      envelope: { attack: 0.01, decay: 0.2, release: 0.5 },
    }).toDestination();
    modalOpenSound.volume.value = volume;
  };

  const startAudioContext = () => {
    if (Tone.context.state !== "running") Tone.start().then(setupSounds);
  };

  document.body.addEventListener("click", startAudioContext, {
    once: true,
  });

  const playClickSound = () => {
    if (Tone.context.state === "running" && clickSound)
      clickSound.triggerAttackRelease("C2", "8n");
  };

  // --- FUNCTIONS ---
  const applyTheme = (theme) => {
    localStorage.setItem("theme", theme);
    if (theme === "dark") document.body.style.backgroundColor = "#f4f1ea";
    else if (theme === "light") document.body.style.backgroundColor = "#ffffff";
    else if (theme === "matcha")
      document.body.style.backgroundColor = "#d1dacb";
  };

  const toggleTheme = (theme) => {
    playClickSound();
    applyTheme(theme);
    closeModal(dom.themeModal);
  };

  const displayRandomTip = () => {
    if (state.isTyping) return;

    let tipsPool;
    if (state.activeCategory === "popular") {
      const sortedTips = tips
        .map((tip) => ({ ...tip, votes: state.tipVotes[tip.id] || 0 }))
        .sort((a, b) => b.votes - a.votes);
      state.currentTip = sortedTips[state.popularTipIndex % sortedTips.length];
      state.popularTipIndex++;
    } else {
      tipsPool = state.activeCategory
        ? tips.filter((tip) => tip.category === state.activeCategory)
        : tips;
      if (tipsPool.length === 0) tipsPool = tips;

      let randomIndex;
      const context = state.activeCategory || "all";
      let lastIndex = state.lastTipIndices[context];
      do {
        randomIndex = Math.floor(Math.random() * tipsPool.length);
      } while (tipsPool.length > 1 && randomIndex === lastIndex);

      state.lastTipIndices[context] = randomIndex;
      state.currentTip = tipsPool[randomIndex];
    }

    dom.tipCategory.textContent = `[ ${state.currentTip.category} ]`;
    typeWriter(state.currentTip.text, dom.tipText);
    updateFavoriteIcon();
    updateLikeButton();
  };

  const typeWriter = (text, element) => {
    clearTimeout(state.currentTypingTimeout);
    let i = 0;
    element.textContent = "";
    dom.tipSource.textContent = "";
    element.classList.remove("typing-done");
    state.isTyping = true;
    setButtonsDisabled(true);

    function type() {
      if (i < text.length) {
        element.textContent += text.charAt(i);
        i++;
        if (Tone.context.state === "running" && typeSound)
          typeSound.triggerAttackRelease("C6", "8n");
        state.currentTypingTimeout = setTimeout(type, 35);
      } else {
        element.classList.add("typing-done");
        dom.tipSource.textContent = `>> SUMBER: ${state.currentTip.source.toUpperCase()}`;
        state.isTyping = false;
        setButtonsDisabled(false);
      }
    }
    type();
  };

  const populateCategorySort = () => {
    const allCategories = [
      "🏆 TIPS TERPOPULER",
      "SEMUA KATEGORI",
      ...new Set(tips.map((tip) => tip.category)),
    ];
    dom.categorySort.innerHTML = "";
    allCategories.forEach((category) => {
      const option = document.createElement("option");
      option.value =
        category === "🏆 TIPS TERPOPULER"
          ? "popular"
          : category === "SEMUA KATEGORI"
            ? ""
            : category;
      option.textContent = category.toUpperCase();
      dom.categorySort.appendChild(option);
    });
  };

  const updateFavoriteIcon = () => {
    if (!state.currentTip) {
      dom.favoriteIcon.setAttribute("fill", "none");
      return;
    }
    const exists = state.favorites.some((t) => t.id === state.currentTip.id);
    dom.favoriteIcon.setAttribute("fill", exists ? "currentColor" : "none");
    if (exists) {
      dom.favoriteIcon.classList.add("icon-stamp");
      dom.favoriteToggleBtn.classList.add("active-state");
    } else {
      dom.favoriteIcon.classList.remove("icon-stamp");
      dom.favoriteToggleBtn.classList.remove("active-state");
    }
  };

  const toggleFavorite = () => {
    playClickSound();
    if (!state.currentTip) return;
    const id = state.currentTip.id;
    const index = state.favorites.findIndex((e) => e.id === id);
    if (index > -1) {
      state.favorites.splice(index, 1);
      showNotification("> DIHAPUS DARI FAVORIT.");
    } else {
      state.favorites.push(state.currentTip);
      showNotification("> DISIMPAN KE FAVORIT.");
      addPoints(5);
    }
    localStorage.setItem("favoriteTips", JSON.stringify(state.favorites));
    updateFavoriteIcon();
    checkAndUnlockBadges();
  };

  const renderFavorites = () => {
    dom.favoritesList.innerHTML = "";
    if (state.favorites.length === 0) {
      dom.favoritesList.innerHTML =
        '<p class="ui-text text-ink bg-paperDark p-4 border-2 border-ink">ARSIP KOSONG.</p>';
    } else {
      state.favorites.forEach((tip) => {
        const el = document.createElement("div");
        el.className =
          "bg-white border-2 border-ink p-4 flex justify-between items-start gap-4 mb-4 shadow-[4px_4px_0px_#1a1a1a]";
        el.innerHTML = `<div>
            <span class="ui-text text-xs bg-ink text-paper px-2 py-1">[ ${tip.category.toUpperCase()} ]</span>
            <p class="font-serif text-lg font-bold text-ink mt-3">${tip.text}</p>
            <p class="ui-text text-xs text-ink mt-3 border-t-2 border-dashed border-ink pt-2">> SUMBER: ${tip.source.toUpperCase()}</p>
          </div>
          <button data-id="${tip.id}" class="remove-fav-btn neo-btn p-2 text-stamp border-stamp shrink-0">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clip-rule="evenodd" /></svg>
          </button>`;
        dom.favoritesList.appendChild(el);
      });
    }
  };

  const openModal = (target) => {
    if (Tone.context.state === "running" && modalOpenSound)
      modalOpenSound.triggerAttackRelease("C4", "4n");
    target.classList.remove("modal-hidden");
  };

  const closeModal = (target) => target.classList.add("modal-hidden");

  const copyToClipboard = (text, successMessage) => {
    const textArea = document.createElement("textarea");
    textArea.value = text;
    textArea.style.position = "fixed";
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    try {
      document.execCommand("copy");
      showNotification(successMessage);
    } catch (err) {
      showNotification("GAGAL MENYALIN.");
    }
    document.body.removeChild(textArea);
  };

  const copyTipToClipboard = () => {
    playClickSound();
    if (state.isTyping || !state.currentTip) return;
    copyToClipboard(state.currentTip.text, "> TEKS DISALIN KE CLIPBOARD.");
  };

  const saveTipAsImage = () => {
    playClickSound();
    if (state.isTyping || !state.currentTip) return;
    dom.captureCategory.textContent = "[ " + state.currentTip.category + " ]";
    dom.captureText.textContent = state.currentTip.text;
    dom.captureSource.textContent = `> SUMBER: ${state.currentTip.source.toUpperCase()}`;
    html2canvas(dom.captureContainer, { useCORS: true, scale: 2 }).then(
      (canvas) => {
        const a = document.createElement("a");
        a.download = "arsip-tips-rahmad-sains.png";
        a.href = canvas.toDataURL("image/png");
        a.click();
        showNotification("> DOKUMEN VISUAL TERSIMPAN.");
      },
    );
  };

  const copyShareLink = () => {
    playClickSound();
    copyToClipboard(window.location.href, "> TAUTAN DISALIN.");
  };

  const showNotification = (text) => {
    if (Tone.context.state === "running" && notificationSound)
      notificationSound.triggerAttackRelease("G5", "8n");
    dom.notification.textContent = text;
    dom.notification.classList.remove("hidden");
    setTimeout(() => dom.notification.classList.add("hidden"), 2500);
  };

  const setButtonsDisabled = (value) => {
    dom.newTipBtn.disabled = value;
    dom.copyBtn.disabled = value;
    dom.saveBtn.disabled = value;
    dom.shareBtn.disabled = value;
    dom.favoriteToggleBtn.disabled = value;
    dom.likeBtn.disabled = value;
  };

  // --- Gamification & Voting ---
  const badges = {
    newbie: {
      icon: "🔰",
      title: "REKRUT BARU",
      description: "Akses sistem pertama.",
    },
    streak7: {
      icon: "🔥",
      title: "AGEN TETAP",
      description: "Akses 7 hari beruntun.",
    },
    collector10: {
      icon: "📚",
      title: "KOLEKTOR",
      description: "10 data tersimpan.",
    },
    coder5: {
      icon: "💻",
      title: "DIVISI SIBER",
      description: "5 data coding.",
    },
    healthy5: {
      icon: "🥗",
      title: "DIVISI MEDIS",
      description: "5 data kesehatan.",
    },
    productive5: {
      icon: "🚀",
      title: "DIVISI TAKTIK",
      description: "5 data produktivitas.",
    },
  };

  const addPoints = (amount) => {
    state.gamification.points += amount;
    checkAndUnlockBadges();
  };

  const checkAndUnlockBadges = () => {
    const unlocked = state.gamification.unlockedBadges;
    if (state.streak.count >= 7 && !unlocked.includes("streak7"))
      unlocked.push("streak7");
    if (state.favorites.length >= 10 && !unlocked.includes("collector10"))
      unlocked.push("collector10");
    if (
      state.favorites.filter((t) => t.category === "Coding").length >= 5 &&
      !unlocked.includes("coder5")
    )
      unlocked.push("coder5");
    if (
      state.favorites.filter((t) => t.category === "Hidup Sehat").length >= 5 &&
      !unlocked.includes("healthy5")
    )
      unlocked.push("healthy5");
    if (
      state.favorites.filter((t) => t.category === "Produktifitas").length >=
        5 &&
      !unlocked.includes("productive5")
    )
      unlocked.push("productive5");
    localStorage.setItem("gamification", JSON.stringify(state.gamification));
  };

  const renderAchievements = () => {
    dom.pointsDisplay.textContent = state.gamification.points;
    dom.badgesList.innerHTML = "";
    Object.keys(badges).forEach((key) => {
      const badge = badges[key];
      const isUnlocked = state.gamification.unlockedBadges.includes(key);
      const badgeEl = document.createElement("div");
      badgeEl.className = `neo-box p-4 text-center bg-white ${
        isUnlocked ? "" : "opacity-30 grayscale"
      }`;
      badgeEl.innerHTML = `<div class="text-4xl mb-2">${badge.icon}</div><h4 class="ui-text text-sm border-b-2 border-ink pb-1 mb-1">${badge.title}</h4><p class="ui-text text-[10px] leading-tight text-ink">${badge.description}</p>`;
      dom.badgesList.appendChild(badgeEl);
    });
  };

  const initStreak = () => {
    const today = new Date().toISOString().split("T")[0];
    const lastVisit = state.streak.lastVisit;
    if (lastVisit !== today) {
      const yesterday = new Date(new Date().setDate(new Date().getDate() - 1))
        .toISOString()
        .split("T")[0];
      state.streak.count = lastVisit === yesterday ? state.streak.count + 1 : 1;
      state.streak.lastVisit = today;
      localStorage.setItem("dailyStreak", JSON.stringify(state.streak));
      addPoints(10);
    }
    dom.streakCount.textContent = state.streak.count;
    checkAndUnlockBadges();
  };

  const displayTipOfTheDay = () => {
    const dayOfYear = Math.floor(
      (new Date() - new Date(new Date().getFullYear(), 0, 0)) /
        (1000 * 60 * 60 * 24),
    );
    const tip = tips[dayOfYear % tips.length];
    dom.todText.innerHTML = `"${tip.text}"<br><span class="ui-text text-xs border-t-2 border-ink border-dashed mt-2 pt-1 inline-block">> SUMBER: ${tip.source.toUpperCase()}</span>`;
  };

  const initializeVotes = () => {
    tips.forEach((tip) => {
      if (state.tipVotes[tip.id] === undefined) state.tipVotes[tip.id] = 0;
    });
    localStorage.setItem("tipVotes", JSON.stringify(state.tipVotes));
  };

  const updateLikeButton = () => {
    if (!state.currentTip) return;
    const hasVoted = state.userVotes.includes(state.currentTip.id);
    dom.likeCount.textContent = state.tipVotes[state.currentTip.id] || 0;
    dom.likeIcon.setAttribute("fill", hasVoted ? "currentColor" : "none");
    if (hasVoted) {
      dom.likeIcon.classList.add("icon-moss");
      dom.likeBtn.classList.add("active-state");
    } else {
      dom.likeIcon.classList.remove("icon-moss");
      dom.likeBtn.classList.remove("active-state");
    }
  };

  const handleLike = () => {
    playClickSound();
    if (!state.currentTip) return;
    const tipId = state.currentTip.id;
    const voteIndex = state.userVotes.indexOf(tipId);

    if (voteIndex > -1) {
      state.userVotes.splice(voteIndex, 1);
      state.tipVotes[tipId]--;
    } else {
      state.userVotes.push(tipId);
      state.tipVotes[tipId]++;
      addPoints(1);
    }
    localStorage.setItem("userVotes", JSON.stringify(state.userVotes));
    localStorage.setItem("tipVotes", JSON.stringify(state.tipVotes));
    updateLikeButton();
  };

  // --- EVENT LISTENERS ---
  dom.themeBtn.addEventListener("click", () => {
    playClickSound();
    openModal(dom.themeModal);
  });

  dom.newTipBtn.addEventListener("click", () => {
    playClickSound();
    displayRandomTip();
  });

  dom.copyBtn.addEventListener("click", copyTipToClipboard);
  dom.saveBtn.addEventListener("click", saveTipAsImage);
  dom.favoriteToggleBtn.addEventListener("click", toggleFavorite);
  dom.shareBtn.addEventListener("click", copyShareLink);

  dom.favoritesBtn.addEventListener("click", () => {
    playClickSound();
    renderFavorites();
    openModal(dom.favoritesModal);
  });

  dom.achievementsBtn.addEventListener("click", () => {
    playClickSound();
    renderAchievements();
    openModal(dom.achievementsModal);
  });

  dom.likeBtn.addEventListener("click", handleLike);

  dom.closeFavoritesModalBtn.addEventListener("click", () => {
    playClickSound();
    closeModal(dom.favoritesModal);
  });

  dom.favoritesModal
    .querySelector(".modal-overlay")
    .addEventListener("click", () => closeModal(dom.favoritesModal));

  dom.closeThemeModalBtn.addEventListener("click", () => {
    playClickSound();
    closeModal(dom.themeModal);
  });

  dom.themeModal
    .querySelector(".modal-overlay")
    .addEventListener("click", () => closeModal(dom.themeModal));

  dom.closeAchievementsModalBtn.addEventListener("click", () => {
    playClickSound();
    closeModal(dom.achievementsModal);
  });

  dom.achievementsModal
    .querySelector(".modal-overlay")
    .addEventListener("click", () => closeModal(dom.achievementsModal));

  dom.themeModal.querySelectorAll(".theme-select-btn").forEach((btn) => {
    btn.addEventListener("click", () => toggleTheme(btn.dataset.theme));
  });

  dom.searchInput.addEventListener("input", (e) => {
    const searchTerm = e.target.value.toLowerCase();
    const matchingCategory = [...new Set(tips.map((t) => t.category))].find(
      (c) => c.toLowerCase().startsWith(searchTerm),
    );
    dom.categorySort.value = matchingCategory
      ? matchingCategory === "🏆 TIPS TERPOPULER"
        ? "popular"
        : matchingCategory
      : "";
    state.activeCategory = matchingCategory || null;
    if (searchTerm === "") displayRandomTip();
  });

  dom.categorySort.addEventListener("change", (e) => {
    playClickSound();
    state.activeCategory = e.target.value;
    dom.searchInput.value = "";
    state.popularTipIndex = 0;
    displayRandomTip();
  });

  dom.resetBtn.addEventListener("click", () => {
    playClickSound();
    dom.searchInput.value = "";
    dom.categorySort.value = "";
    state.activeCategory = null;
    displayRandomTip();
  });

  dom.favoritesList.addEventListener("click", (e) => {
    const removeBtn = e.target.closest(".remove-fav-btn");
    if (removeBtn) {
      playClickSound();
      const tipId = parseInt(removeBtn.dataset.id);
      const favIndex = state.favorites.findIndex((fav) => fav.id === tipId);
      if (favIndex > -1) {
        state.favorites.splice(favIndex, 1);
        localStorage.setItem("favoriteTips", JSON.stringify(state.favorites));
        renderFavorites();
        updateFavoriteIcon();
        checkAndUnlockBadges();
      }
    }
  });

  // --- INITIALIZATION ---
  applyTheme(localStorage.getItem("theme") || "dark");
  initStreak();
  initializeVotes();
  populateCategorySort();
  displayTipOfTheDay();
  displayRandomTip();
});
