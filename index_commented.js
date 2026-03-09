/**
 * ===================================================================
 * CINEVERSE - Movie Recommendations Application
 * ===================================================================
 * This JavaScript file handles all dynamic functionality including:
 * - Fetching movies from TMDB API
 * - Genre filtering
 * - Search functionality
 * - Movie rendering
 * - Pagination controls
 * ===================================================================
 */

// API endpoint reference documentation
// https://api.themoviedb.org/3/movie/popular?language=en-US&page=1

/**
 * CONFIGURATION: API Request Options
 * This object contains the HTTP request headers required to authenticate
 * with the TMDB API. It specifies GET method and includes the API token.
 */
const options = {
  method: 'GET', // HTTP method - GET is used for fetching data
  headers: {
    accept: 'application/json', // Accept JSON response format
    Authorization: 'Bearer eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiI3YjNkNDg2ZjNkMGUxNGRkNjJhMzUzNjg5MzNlZWVmOCIsIm5iZiI6MTc3MTI2NTkyNC42NzgwMDAyLCJzdWIiOiI2OTkzNWY4NGZmMGRkNDNmNWZmYTNhYjQiLCJzY29wZXMiOlsiYXBpX3JlYWQiXSwidmVyc2lvbiI6MX0.-4kAkSFIsEc-XVnbRk9KEHDpv0EtOZCxvqeh3tURkCA' // API authentication token
  }
};

// BASE API URL for all TMDB API v3 endpoints
const API_BASE_URL = "https://api.themoviedb.org/3";

/**
 * STATE VARIABLES
 * These variables track the application state across user interactions
 */
let currentPageTrending = 1; // Current page number for trending movies (for pagination)
let currentPageTopRated = 1; // Current page number for top-rated movies
let selectedGenre = null; // Stores the currently selected genre filter (null means no filter)
let searchQuery = ""; // Stores the current search query text

/**
 * DOM ELEMENT REFERENCES
 * Store references to commonly accessed HTML elements for efficient manipulation
 */
const trendingMoviesContainer = document.getElementById("trending-movies"); // Container where trending movies are rendered
const topRatedMoviesContainer = document.getElementById("top-rated-movies"); // Container where top-rated movies are rendered
const searchInput = document.getElementById("search-input"); // Search input field for user queries

// Debugging: Log the DOM elements to verify they were found successfully
console.log(trendingMoviesContainer, topRatedMoviesContainer, searchInput);

/**
 * GENRE MAPPING OBJECT
 * Maps friendly genre names (used in UI) to TMDB API genre IDs
 * Reference: https://www.themoviedb.org/settings/languages
 */
const genreMap = {
  action: 28,        // Action films
  drama: 18,         // Drama films
  comedy: 35,        // Comedy films
  'sci-fi': 878,     // Science Fiction films
  romance: 10749,    // Romance films
  thriller: 53,      // Thriller films
  animation: 16      // Animation films
};

/**
 * INITIALIZATION: Setup Event Listeners
 * This runs when the DOM is fully loaded and ready for manipulation
 */
document.addEventListener("DOMContentLoaded", () => {
  // Query all genre chips from the HTML
  const chips = document.querySelectorAll(".chip");
  
  // Add click event listener to each genre chip
  chips.forEach(chip => {
    chip.addEventListener("click", handleGenreClick);
  });

  // Add input event listener to search field if it exists
  if (searchInput) {
    searchInput.addEventListener("input", handleSearch);
  }
});

/**
 * EVENT HANDLER: Genre Chip Click
 * Triggered when user clicks on a genre chip
 * @param {Event} event - The click event object
 */
function handleGenreClick(event) {
  // Select all chips on the page
  const chips = document.querySelectorAll(".chip");
  
  // Remove the "active" class from all chips to deselect them
  chips.forEach(chip => chip.classList.remove("active"));
  
  // Get the clicked chip element
  const clickedChip = event.target;
  
  // Add "active" class to the clicked chip to highlight it
  clickedChip.classList.add("active");
  
  // Store the selected genre from the chip's data attribute
  selectedGenre = clickedChip.dataset.genre;
  
  // Reset pagination to page 1 when changing genre
  currentPageTrending = 1;
  
  // Fetch and display movies for this genre
  getPopularMoviesByGenre();
}

/**
 * EVENT HANDLER: Search Input
 * Triggered as user types in the search box
 * @param {Event} event - The input event object
 */
function handleSearch(event) {
  // Get the search text and remove leading/trailing whitespace
  searchQuery = event.target.value.trim();
  
  // Reset pagination when starting a new search
  currentPageTrending = 1;
  
  // If search is empty, reset to showing popular movies
  if (searchQuery.length === 0) {
    selectedGenre = null; // Clear genre filter
    
    // Remove "active" class from all genre chips
    document.querySelectorAll(".chip").forEach(chip => chip.classList.remove("active"));
    
    // Show popular movies
    getPopularMovies();
  } 
  // Only search if user has typed at least 2 characters
  else if (searchQuery.length >= 2) {
    searchMovies();
  }
}

/**
 * API FUNCTION: Fetch Movies by Genre
 * Queries the TMDB API to get movies filtered by the selected genre
 * Uses async/await for cleaner asynchronous code management
 */
async function getPopularMoviesByGenre() {
  try {
    // Get the numeric genre ID from the genre map
    const genreId = genreMap[selectedGenre];
    
    // Make API request to the discover endpoint with genre filter
    const response = await fetch(
      `${API_BASE_URL}/discover/movie?with_genres=${genreId}&language=en-US&page=${currentPageTrending}`,
      options
    );

    // Parse the response body as JSON
    const data = await response.json();

    // Check if the API response indicates an error
    if (!response.ok) {
      throw new Error(data.status_message || 'Failed to fetch genre movies');
    }

    // Verify that we have movie results to display
    if (data && data?.results && data?.results?.length > 0) {
      // Render the fetched movies to the container
      renderMovies(data.results, trendingMoviesContainer);
    } else {
      // Show a message if no movies were found for this genre
      trendingMoviesContainer.innerHTML = "<p style='color: var(--muted); text-align: center; grid-column: 1/-1;'>No movies found for this genre.</p>";
    }
  } catch (error) {
    // Log any errors that occur during the API call
    console.error('Error fetching genre movies:', error);
    
    // Display error message to the user
    trendingMoviesContainer.innerHTML = "<p style='color: var(--muted)'>Error loading movies</p>";
  }
}

/**
 * API FUNCTION: Search Movies
 * Queries the TMDB API to search for movies matching the search query
 * @async
 */
async function searchMovies() {
  try {
    // Make API request to the search endpoint with the search query
    // encodeURIComponent ensures special characters are properly encoded
    const response = await fetch(
      `${API_BASE_URL}/search/movie?query=${encodeURIComponent(searchQuery)}&language=en-US&page=${currentPageTrending}`,
      options
    );

    // Parse the response body as JSON
    const data = await response.json();

    // Check if the API response indicates an error
    if (!response.ok) {
      throw new Error(data.status_message || 'Failed to search movies');
    }

    // Verify that we have movie results to display
    if (data && data?.results && data?.results?.length > 0) {
      // Render the search results to the container
      renderMovies(data.results, trendingMoviesContainer);
    } else {
      // Show a message if no movies matched the search
      trendingMoviesContainer.innerHTML = "<p style='color: var(--muted); text-align: center; grid-column: 1/-1;'>No movies found matching your search.</p>";
    }
  } catch (error) {
    // Log the error
    console.error('Error searching movies:', error);
    
    // Display error message to the user
    trendingMoviesContainer.innerHTML = "<p style='color: var(--muted)'>Error searching movies</p>";
  }
}

/**
 * API FUNCTION: Fetch Popular Movies
 * Queries the TMDB API to get the most popular movies currently
 * Used when no genre or search filter is applied
 * @async
 */
async function getPopularMovies() {
  try {
    // Make API request to fetch popular movies for the current page
    const response = await fetch(`${API_BASE_URL}/movie/popular?language=en-US&page=${currentPageTrending}`, 
      options);

    // Parse the response body as JSON
    const data = await response.json();

    // Check if the API response indicates an error
    if (!response.ok) {
      throw new Error(data.status_message || 'Failed to fetch popular movies');
    }

    // Debug: Log the first movie result to inspect the data structure
    console.log(data?.results[0]);
    
    // Verify that we have movie results to display
    if (data && data?.results && data?.results?.length > 0) {
      // Render the popular movies to the container
      renderMovies(data.results, trendingMoviesContainer);
    }
  } catch (error) {
    // Log any errors that occur
    console.error('Error fetching popular movies:', error);
  }
}

/**
 * RENDERING FUNCTION: Render Movies to DOM
 * Takes an array of movie objects and creates HTML cards for each movie
 * Then inserts these cards into the specified container
 * @param {Array} movies - Array of movie objects from TMDB API
 * @param {HTMLElement} container - The DOM element where movies will be inserted
 */
function renderMovies(movies, container) {
  // Clear the container of any existing movie cards
  container.innerHTML = "";
  
  // Loop through each movie in the array
  for (let movie of movies){
    // Create a new <article> HTML element for the movie card
    const movieCard = document.createElement("article");
    
    // Add the "card" CSS class to style the movie card
    movieCard.classList.add("card");

    // Set the inner HTML of the card with movie data
    movieCard.innerHTML = ` <div class="poster"></div>
      <div class="card-body">
        <p class="title">${movie.original_title}</p>
        <div class="meta"><span>${movie?.release_date}</span><span>⭐ ${movie?.vote_average.toFixed(1)}</span></div>
      </div>`;

    // Get the poster div element from the card
    const poster = movieCard.querySelector(".poster");
    
    // Set the poster background image to the movie's poster from TMDB
    // Uses the w500 size (500px width) for optimal loading
    poster.style.backgroundImage = `url(https://image.tmdb.org/t/p/w500${movie?.poster_path})`;
    
    // Ensure the background image covers the entire poster area
    poster.style.backgroundSize = "cover";
    
    // Center the background image
    poster.style.backgroundPosition = "center";
    
    // Prevent the background image from repeating
    poster.style.backgroundRepeat = "no-repeat";
    
    // Add the completed movie card to the container
    container.appendChild(movieCard);
  }
}

/**
 * PAGE LOAD: Initial Data Fetch
 * This event fires when the entire page has loaded
 * It initializes the app by fetching and displaying initial movie data
 */
window.addEventListener("load", () => {
  // Fetch and display popular/trending movies
  getPopularMovies();
  
  // Fetch and display top-rated movies
  getTopRatedMovies();
});

/**
 * API FUNCTION: Fetch Top Rated Movies
 * Queries the TMDB API to get the highest-rated movies of all time
 * @async
 */
async function getTopRatedMovies() {
  try {
    // Make API request to fetch top-rated movies for the current page
    const response = await fetch(`${API_BASE_URL}/movie/top_rated?language=en-US&page=${currentPageTopRated}`, 
      options);

    // Parse the response body as JSON
    const data = await response.json();

    // Check if the API response indicates an error
    if (!response.ok) {
      throw new Error(data.status_message || 'Failed to fetch top rated movies');
    }

    // Debug: Log the first movie result
    console.log(data?.results[0]);
    
    // Verify that we have movie results to display
    if (data && data?.results && data?.results?.length > 0) {
      // Render the top-rated movies to the top-rated container
      renderMovies(data.results, topRatedMoviesContainer);
    }
  } catch (error) {
    // Log any errors that occur
    console.error('Error fetching top rated movies:', error);
  }
}

/**
 * ===================================================================
 * PAGINATION FUNCTIONS
 * ===================================================================
 * These functions handle moving between different pages of results
 * They support smart pagination that works with genre filters and searches
 */

/**
 * PAGINATION: Next Page for Trending Movies
 * Increments the page number and fetches the next set of trending movies
 * Respects the current filter (genre/search) or shows popular movies
 */
function nextTrendingPage() {
  // Increment the current page number
  currentPageTrending++;
  
  // Fetch movies using the appropriate method based on current filter
  if (selectedGenre) {
    // If a genre is selected, fetch movies for that genre
    getPopularMoviesByGenre();
  } else if (searchQuery) {
    // If a search query exists, fetch search results
    searchMovies();
  } else {
    // Otherwise, fetch popular movies
    getPopularMovies();
  }
  
  // Update the page counter display on the webpage
  document.getElementById("trending-current").textContent = currentPageTrending;
  
  // Scroll to the top of the page smoothly for better UX
  window.scrollTo({top: 0, behavior: 'smooth'});
}

/**
 * PAGINATION: Previous Page for Trending Movies
 * Decrements the page number and fetches the previous set of trending movies
 * Only works if we're not already on page 1
 */
function prevTrendingPage() {
  // Check that we're not already on the first page
  if (currentPageTrending > 1) {
    // Decrement the current page number
    currentPageTrending--;
    
    // Fetch movies using the appropriate method based on current filter
    if (selectedGenre) {
      // If a genre is selected, fetch movies for that genre
      getPopularMoviesByGenre();
    } else if (searchQuery) {
      // If a search query exists, fetch search results
      searchMovies();
    } else {
      // Otherwise, fetch popular movies
      getPopularMovies();
    }
    
    // Update the page counter display on the webpage
    document.getElementById("trending-current").textContent = currentPageTrending;
    
    // Scroll to the top of the page smoothly
    window.scrollTo({top: 0, behavior: 'smooth'});
  }
}

/**
 * PAGINATION: Next Page for Top Rated Movies
 * Increments the page number and fetches the next set of top-rated movies
 */
function nextTopRatedPage() {
  // Increment the current page number for top-rated movies
  currentPageTopRated++;
  
  // Fetch the next page of top-rated movies
  getTopRatedMovies();
  
  // Update the page counter display on the webpage
  document.getElementById("toprated-current").textContent = currentPageTopRated;
  
  // Scroll to the top of the page smoothly
  window.scrollTo({top: 0, behavior: 'smooth'});
}

/**
 * PAGINATION: Previous Page for Top Rated Movies
 * Decrements the page number and fetches the previous set of top-rated movies
 * Only works if we're not already on page 1
 */
function prevTopRatedPage() {
  // Check that we're not already on the first page
  if (currentPageTopRated > 1) {
    // Decrement the current page number for top-rated movies
    currentPageTopRated--;
    
    // Fetch the previous page of top-rated movies
    getTopRatedMovies();
    
    // Update the page counter display on the webpage
    document.getElementById("toprated-current").textContent = currentPageTopRated;
    
    // Scroll to the top of the page smoothly
    window.scrollTo({top: 0, behavior: 'smooth'});
  }
}

/**
 * ===================================================================
 * ARCHIVED CODE (For Reference)
 * ===================================================================
 * The following code snippets were used during development and testing
 * They are kept here for reference but are not actively used
 */

// Example: Fetch popular movies without pagination
// fetch('https://api.themoviedb.org/3/movie/popular', options)
//   .then(res => res.json())
//   .then(res => console.log(res))
//   .catch(err => console.error(err));

// Example: Fetch popular movies with specific page and language
// fetch('https://api.themoviedb.org/3/movie/popular?language=en-US&page=1', options)
//   .then(res => res.json())
//   .then(res => console.log(res))
//   .catch(err => console.error(err));

// TODO: Implement additional features for top-rated section
// - Add filtering by genre for top-rated movies
// - Add year-based filtering (e.g., top-rated from 2020-2025)
