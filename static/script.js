document.addEventListener('DOMContentLoaded', () => {
    const refreshBtn = document.getElementById('refresh-btn');
    const notesContainer = document.getElementById('notes-container');

    // Fetch initial notes
    fetchNotes();

    // Setup refresh button
    refreshBtn.addEventListener('click', () => {
        fetchNotes();
    });

    async function fetchNotes() {
        // Set loading state
        refreshBtn.classList.add('spinning');
        refreshBtn.disabled = true;
        
        // Show loader if container is empty
        if (notesContainer.children.length === 0 || notesContainer.querySelector('.loading-state')) {
            notesContainer.innerHTML = `
                <div class="loading-state">
                    <div class="loader"></div>
                    <p>Fetching the latest BigQuery updates...</p>
                </div>
            `;
        }

        try {
            const response = await fetch('/api/notes');
            const data = await response.json();

            if (data.status === 'success') {
                renderNotes(data.data);
            } else {
                throw new Error(data.message);
            }
        } catch (error) {
            console.error("Error fetching notes:", error);
            notesContainer.innerHTML = `
                <div class="error-state">
                    <i class="fa-solid fa-triangle-exclamation fa-3x" style="margin-bottom: 1rem;"></i>
                    <h3>Failed to load updates</h3>
                    <p>${error.message}</p>
                </div>
            `;
        } finally {
            // Remove loading state
            setTimeout(() => {
                refreshBtn.classList.remove('spinning');
                refreshBtn.disabled = false;
            }, 500); // Small delay to ensure animation looks smooth
        }
    }

    function renderNotes(notes) {
        if (!notes || notes.length === 0) {
            notesContainer.innerHTML = `
                <div class="note-card" style="text-align: center;">
                    <p>No release notes found.</p>
                </div>
            `;
            return;
        }

        notesContainer.innerHTML = '';

        notes.forEach((note, index) => {
            // Format date nicely
            const dateObj = new Date(note.published);
            const dateStr = dateObj.toLocaleDateString('en-US', { 
                year: 'numeric', 
                month: 'short', 
                day: 'numeric' 
            });

            // Clean HTML title if necessary
            const tempDiv = document.createElement('div');
            tempDiv.innerHTML = note.title;
            const plainTitle = tempDiv.textContent || tempDiv.innerText || "";

            // Create tweet intent text
            const tweetText = encodeURIComponent(`Check out this BigQuery update: ${plainTitle}\n\n`);
            const tweetUrl = encodeURIComponent(note.link);
            const twitterIntentUrl = `https://twitter.com/intent/tweet?text=${tweetText}&url=${tweetUrl}&hashtags=BigQuery,GoogleCloud`;

            const card = document.createElement('div');
            card.className = 'note-card';
            // Stagger animation delay based on index
            card.style.animation = `fadeInUp 0.5s ease forwards ${index * 0.1}s`;
            card.style.opacity = '0'; // Initial state for animation

            card.innerHTML = `
                <div class="note-header">
                    <a href="${note.link}" target="_blank" class="note-title">${note.title}</a>
                    <span class="note-date"><i class="fa-regular fa-calendar" style="margin-right: 5px;"></i> ${dateStr}</span>
                </div>
                <div class="note-content">
                    ${note.content}
                </div>
                <div class="note-actions">
                    <a href="${twitterIntentUrl}" target="_blank" class="tweet-btn" aria-label="Tweet this update">
                        <i class="fa-brands fa-twitter"></i> Tweet Update
                    </a>
                </div>
            `;

            notesContainer.appendChild(card);
        });
    }
});

// Add animation keyframes dynamically
const style = document.createElement('style');
style.innerHTML = `
    @keyframes fadeInUp {
        from {
            opacity: 0;
            transform: translateY(20px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }
`;
document.head.appendChild(style);
