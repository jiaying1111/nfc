const about = document.getElementById("about");
const body = document.body;

document.getElementById("aboutBtn").onclick = () => {
  about.classList.add("show");
  body.classList.add("about-open");
};

document.getElementById("closeAbout").onclick = () => {
  about.classList.remove("show");
  body.classList.remove("about-open");
};
