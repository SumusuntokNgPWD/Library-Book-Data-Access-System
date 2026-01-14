// When search button is clicked
document.getElementById('searchBtn').addEventListener('click', search);

function toggleInputType() {
    const type = document.getElementById('type').value;
    const queryInput = document.getElementById('query');

    if (type === "Year") {
        queryInput.type = "number";
        queryInput.min = 1900;
        queryInput.max = 2026;
        queryInput.placeholder = "Enter year (1900-2026)";
    } else {
        queryInput.type = "text";
        queryInput.removeAttribute("min");
        queryInput.removeAttribute("max");
        queryInput.placeholder = "Enter search term";
    }
}

function search() {
    const type = document.getElementById("type").value;
    const queryInput = document.getElementById("query"); // use same input for all categories
    const resultArea = document.getElementById("result");

    const query = queryInput.value.trim(); // always get value from #query

    if (!query) {
        resultArea.textContent = "⚠ Please enter a search value.";
        return;
    }

    resultArea.textContent = "Searching...";

    fetch(`search.php?type=${encodeURIComponent(type)}&query=${encodeURIComponent(query)}`)
        .then(response => {
            if (!response.ok) throw new Error("Server error");
            return response.json();
        })
        .then(data => {
            if (!Array.isArray(data) || data.length === 0) {
                resultArea.textContent = "⚠ Book not found.";
                return;
            }

            let out = "";
            const regex = new RegExp(`(${escapeRegExp(query)})`, "gi");

            data.forEach(b => {
                let title = b.title;
                let author = b.author;
                let genre = b.genre ? b.genre : "N/A";
                let year = b.year;

                // Only highlight selected category
                switch(type) {
                    case "Title": title = title.replace(regex, '<mark>$1</mark>'); break;
                    case "Author": author = author.replace(regex, '<mark>$1</mark>'); break;
                    case "Genre": genre = genre.replace(regex, '<mark>$1</mark>'); break;
                    case "Year": year = year.toString().replace(regex, '<mark>$1</mark>'); break;
                }

                // Teaser cards per category
                let teaser = "";
                if (type === "Title") {
                    teaser = `<h2>${title}</h2>`;
                } else if (type === "Author") {
                    teaser = `<h2>${title}</h2><p><strong>Author:</strong> ${author}</p>`;
                } else if (type === "Genre") {
                    teaser = `<h2>${title}</h2><p><strong>Genre:</strong> ${genre}</p>`;
                } else if (type === "Year") {
                    teaser = `<h2>${title}</h2><p><strong>Year:</strong> ${year}</p>`;
                }

                out += `
                    <div class="book-card" onclick="showDetails('${b.id}', '${b.title}', '${b.author}', '${b.genre}', '${b.year}')">
                        ${teaser}
                    </div>
                `;
            });

            resultArea.innerHTML = out;
        })
        .catch(() => {
            resultArea.textContent = "⚠ Search service unavailable. Please check database connection.";
        });
}

// Escape regex special characters
function escapeRegExp(string) {
    return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Show book details in modal
function showDetails(id, title, author, genre, year) {
    document.getElementById('modalTitle').textContent = title;
    document.getElementById('modalAuthor').textContent = author;
    document.getElementById('modalGenre').textContent = genre;
    document.getElementById('modalYear').textContent = year;

    const modal = document.getElementById('bookModal');
    modal.style.display = "block";

    // Close modal with X
    modal.querySelector(".close").onclick = () => { modal.style.display = "none"; };

    // Close modal by clicking outside
    window.onclick = (event) => { if (event.target === modal) modal.style.display = "none"; };
}
