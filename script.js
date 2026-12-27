const chatToggleBtn = document.getElementById("chat-toggle-btn");
const chatCloseBtn = document.getElementById("chat-close-btn");
const chatWidget = document.getElementById("chat-widget");
const chatForm = document.getElementById("chat-form");
const chatInput = document.getElementById("chat-input");
const chatMessages = document.getElementById("chat-messages");

// ১. চ্যাটবক্স খোলা এবং বন্ধ করা
chatToggleBtn.addEventListener("click", () => {
  chatWidget.classList.toggle("hidden");
  if (!chatWidget.classList.contains("hidden")) {
    chatInput.focus();
  }
});

chatCloseBtn.addEventListener("click", () => {
  chatWidget.classList.add("hidden");
});

// ২. চ্যাটে নতুন মেসেজ দেখানোর ফাংশন
function addMessage(text, sender) {
  const msgDiv = document.createElement("div");
  msgDiv.classList.add("message", sender === "user" ? "user-message" : "bot-message");
  msgDiv.textContent = text;
  chatMessages.appendChild(msgDiv);
  chatMessages.scrollTop = chatMessages.scrollHeight;
  return msgDiv;
}

// ৩. ফর্ম সাবমিট করলে AI-এর কাছে মেসেজ পাঠানো
chatForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const userText = chatInput.value.trim();
  if (!userText) return;

  // ইউজারের মেসেজ স্ক্রিনে দেখানো
  addMessage(userText, "user");
  chatInput.value = "";

  // Bot-এর Typing ইন্ডিকেটর দেখানো
  const loadingMsg = addMessage("Thinking...", "bot");

  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ message: userText }),
    });

    const data = await response.json();

    if (response.ok && data.reply) {
      loadingMsg.textContent = data.reply;
    } else {
      loadingMsg.textContent = "দুঃখিত, এই মুহূর্তে উত্তর দিতে পারছি না। একটু পর আবার চেষ্টা করুন।";
    }
  } catch (error) {
    console.error("Chat Error:", error);
    loadingMsg.textContent = "সার্ভারের সাথে সংযোগ পাওয়া যায়নি! (ধাপ ৪-এ ব্যাকএন্ড চালু করলে এটি কাজ করবে)";
  }
});
// ৪. Search এবং Category Filter ফাংশন
const searchInput = document.getElementById("search-input");
const searchBtn = document.getElementById("search-btn");
const catPills = document.querySelectorAll(".cat-pill");
const productCards = document.querySelectorAll(".product-card");

let activeCategory = "All";

function filterProducts() {
  const query = searchInput.value.toLowerCase().trim();

  productCards.forEach((card) => {
    const title = card.querySelector("h3").textContent.toLowerCase();
    const category = card.getAttribute("data-category");

    const matchesCategory = activeCategory === "All" || category === activeCategory;
    const matchesSearch = title.includes(query);

    card.style.display = matchesCategory && matchesSearch ? "block" : "none";
  });
}

// ক্যাটাগরি বাটনে ক্লিক করলে
catPills.forEach((pill) => {
  pill.addEventListener("click", () => {
    catPills.forEach((p) => p.classList.remove("active"));
    pill.classList.add("active");
    activeCategory = pill.textContent.trim();
    filterProducts();
  });
});

// সার্চ বক্সে টাইপ করলে বা বাটনে ক্লিক করলে
searchInput.addEventListener("input", filterProducts);
searchBtn.addEventListener("click", filterProducts);
