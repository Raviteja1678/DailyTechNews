
const newsBtn = document.getElementById("newsBtn");
const statusDiv = document.getElementById("status");
const newsSection = document.getElementById("newsSection");
const newsList = document.getElementById("newsList");

const explanationSection =
    document.getElementById("explanationSection");

const explanationDiv =
    document.getElementById("explanation");


// 1. Fetch today's news
async function getTodayNews() {

    newsBtn.disabled = true;
    statusDiv.textContent = "Fetching latest news...";

    newsList.replaceChildren();
    newsSection.hidden = true;
    explanationSection.hidden = true;

    try {

        const response = await fetch("/api/news/today");

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.detail || "Unable to fetch news");
        }

        newsSection.hidden = false;

        statusDiv.textContent =
            `Retrieved ${data.total} headlines. Select one to understand it.`;

        // Display all headlines
        data.news.forEach(article => {

            const item = document.createElement("div");
            item.className = "news-item";

            const heading = document.createElement("h3");
            heading.textContent = article.title;

            const source = document.createElement("p");
            source.textContent = "Source: TechCrunch";

            item.appendChild(heading);
            item.appendChild(source);

            item.addEventListener("click", () => {
                explainNews(article.id, article.title);
            });

            newsList.appendChild(item);

        });

    } catch (error) {

        statusDiv.textContent = error.message;

    } finally {

        newsBtn.disabled = false;

    }
}


// 2. Explain selected news
async function explainNews(newsId, title) {

    explanationSection.hidden = false;

    document.getElementById("articleTitle").textContent = title;

    explanationDiv.textContent =
        "Reading the article and generating an explanation...";

    document.getElementById("originalLink").style.display = "none";

    explanationSection.scrollIntoView({
        behavior: "smooth"
    });

    try {

        const response = await fetch("/api/news/explain", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                news_id: newsId
            })

        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.detail || "Explanation failed");
        }

        // Render AI-generated Markdown safely
        const html = marked.parse(data.explanation);

        explanationDiv.innerHTML =
            DOMPurify.sanitize(html);

        const originalLink =
            document.getElementById("originalLink");

        originalLink.href = data.original_url;
        originalLink.style.display = "inline-block";

    } catch (error) {

        explanationDiv.textContent = error.message;

    }

}
