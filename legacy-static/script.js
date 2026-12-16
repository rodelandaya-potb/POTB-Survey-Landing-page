// Palitan ito ng totoong link ng survey (Google Form o ibang page).
const SURVEY_URL = "";

document.querySelectorAll("[data-survey-link]").forEach((link) => {
  if (SURVEY_URL) {
    link.href = SURVEY_URL;
    link.target = "_blank";
    link.rel = "noopener";
  } else {
    // Walang link pa: huwag mag-jump sa taas ng page.
    link.addEventListener("click", (e) => {
      e.preventDefault();
      alert("Survey link coming soon.");
    });
  }
});
