// Toggle navigation menu and hamburger animation
function toggleMenu() {
    var nav = document.querySelector(".nav");
    var hamburger = document.querySelector(".hamburger");
    
    nav.classList.toggle("open");
    hamburger.classList.toggle("change");
}

// Generate random hex color
function getRandomColor() {
    const letters = '0123456789ABCDEF';
    let color = '#';
    for (let i = 0; i < 6; i++) {
        color += letters[Math.floor(Math.random() * 16)];
    }
    return color;
}

// Wrap title letters in span + hover event
document.addEventListener("DOMContentLoaded", () => {
    const titleElement = document.getElementById("hover-title");
    if (!titleElement) return;

    function wrapLetters(node) {
        if (node.nodeType === Node.TEXT_NODE) {
            const text = node.nodeValue;
            const fragment = document.createDocumentFragment();

            for (let i = 0; i < text.length; i++) {
                const span = document.createElement("span");
                span.classList.add("letter");
                span.textContent = text[i];
                
                span.addEventListener("mouseenter", () => {
                    span.style.color = getRandomColor();
                });

                span.addEventListener("mouseleave", () => {
                    span.style.color = ""; 
                });

                fragment.appendChild(span);
            }
            node.parentNode.replaceChild(fragment, node);
        } else {
            Array.from(node.childNodes).forEach(child => wrapLetters(child));
        }
    }

    wrapLetters(titleElement);
});