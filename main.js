const PLACE_ID = 'ChIJXWS3UaPpUjoRyL6HTkixTKk';

async function fetchGoogleReviews() {
    try {
        const response = await fetch('/functions/v1/google-reviews', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ placeId: PLACE_ID }),
        });

        if (!response.ok) throw new Error('Failed to fetch reviews');

        const data = await response.json();
        return data.reviews || [];
    } catch (error) {
        console.error('Error fetching reviews:', error);
        return [];
    }
}

function renderReviews(reviews) {
    const container = document.getElementById('reviews-container');

    if (!reviews || reviews.length === 0) {
        container.innerHTML = `
            <div class="review-empty">
                <p>Reviews will appear here. Check back soon!</p>
            </div>
        `;
        return;
    }

    container.innerHTML = reviews
        .map(review => {
            const date = new Date(review.time * 1000).toLocaleDateString('en-IN', {
                year: 'numeric',
                month: 'short',
                day: 'numeric'
            });

            const stars = '★'.repeat(review.rating) + '☆'.repeat(5 - review.rating);

            return `
                <div class="review-card">
                    <div class="review-header">
                        <div class="reviewer-info">
                            <h4>${escapeHtml(review.author)}</h4>
                            <span class="review-date">${date}</span>
                        </div>
                    </div>
                    <div class="review-rating">
                        <span class="stars">${stars}</span>
                    </div>
                    <p class="review-text">${escapeHtml(review.text)}</p>
                </div>
            `;
        })
        .join('');
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

document.addEventListener('DOMContentLoaded', () => {
    const navLinks = document.querySelectorAll('.nav-links a');

    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            const href = link.getAttribute('href');
            if (href.startsWith('#')) {
                e.preventDefault();
                const targetId = href;
                const targetSection = document.querySelector(targetId);

                if (targetSection) {
                    targetSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
            }
        });
    });

    fetchGoogleReviews().then(reviews => {
        renderReviews(reviews);
    });
});
