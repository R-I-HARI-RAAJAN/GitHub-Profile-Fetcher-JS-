const API_URL = 'https://api.github.com/users/';

const main = document.getElementById('main');
const form = document.getElementById('user-form');
const search = document.getElementById('search');

// Function to fetch user data and repositories
async function getGithubProfile(username) {
    try {
        // Fetching both profile and repos concurrently for better performance
        const [userRes, reposRes] = await Promise.all([
            fetch(API_URL + username),
            fetch(API_URL + username + '/repos?sort=created&per_page=5') // Get up to 5 latest repos
        ]);

        // Check if either request failed (e.g., 404 Not Found)
        if (!userRes.ok) {
            if (userRes.status === 404) {
                createErrorCard('No GitHub profile found with that username.');
            } else {
                createErrorCard('Error fetching profile. Please try again later.');
            }
            return;
        }

        // Parse JSON data
        const userData = await userRes.json();
        const reposData = await reposRes.json();

        // Display the data
        createProfileCard(userData, reposData);

    } catch (error) {
        // Handle network errors (e.g., no internet connection)
        createErrorCard('Network Error. Could not connect to GitHub API.');
        console.error(error);
    }
}

// Function to create and display the profile card
function createProfileCard(user, repos) {
    const name = user.name || user.login;
    const bio = user.bio || 'This user has no public bio.';
    const location = user.location ? `<p><i class="fas fa-map-marker-alt"></i> ${user.location}</p>` : '';
    const twitter = user.twitter_username ? `<p><i class="fab fa-twitter"></i> <a href="https://twitter.com/${user.twitter_username}" target="_blank">@${user.twitter_username}</a></p>` : '';
    
    // Convert the array of repos to HTML links
    const reposHTML = repos.map(repo => `
        <a class="repo" href="${repo.html_url}" target="_blank">${repo.name}</a>
    `).join('');

    const cardHTML = `
        <div class="profile-card">
            <div>
                <img class="avatar" src="${user.avatar_url}" alt="${user.login}">
            </div>
            <div class="user-info">
                <h2>${name}</h2>
                <p>@${user.login}</p>
                <p class="bio">${bio}</p>
                ${location}
                ${twitter}

                <ul class="stats">
                    <li><strong>${user.followers}</strong> Followers</li>
                    <li><strong>${user.following}</strong> Following</li>
                    <li><strong>${user.public_repos}</strong> Repos</li>
                </ul>
            </div>
            
            <div class="repos-section">
                <h3>Latest Public Repositories (Top 5)</h3>
                <div id="repos">
                    ${reposHTML || '<p>No public repositories found.</p>'}
                </div>
            </div>
        </div>
    `;

    main.innerHTML = cardHTML;
}

// Function to display an error message
function createErrorCard(message) {
    const errorCardHTML = `<div class="error-message"><h2>${message}</h2></div>`;
    main.innerHTML = errorCardHTML;
}

// Event listener for the form submission
form.addEventListener('submit', (e) => {
    e.preventDefault(); // Prevent default form submission

    const username = search.value.trim();

    if (username) {
        // Clear previous content and fetch the new profile
        main.innerHTML = '';
        getGithubProfile(username);
        search.value = ''; // Clear search bar
    }
});

// Initial message cleanup (optional)
document.addEventListener('DOMContentLoaded', () => {
    // If you want to remove the initial message on load, you can do it here.
    // For now, it's displayed by default in the HTML.
});