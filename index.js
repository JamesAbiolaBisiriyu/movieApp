// https://api.themoviedb.org/3/movie/popular?language=en-US&page=1

const options = {
  method: 'GET',
  headers: {
    accept: 'application/json',
    Authorization: 'Bearer eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiI3YjNkNDg2ZjNkMGUxNGRkNjJhMzUzNjg5MzNlZWVmOCIsIm5iZiI6MTc3MTI2NTkyNC42NzgwMDAyLCJzdWIiOiI2OTkzNWY4NGZmMGRkNDNmNWZmYTNhYjQiLCJzY29wZXMiOlsiYXBpX3JlYWQiXSwidmVyc2lvbiI6MX0.-4kAkSFIsEc-XVnbRk9KEHDpv0EtOZCxvqeh3tURkCA'
  }
};

const API_BASE_URL = "https://api.themoviedb.org/3";

let currentPageTrending = 1;
let currentPageTopRated = 1;
let selectedGenre = null;
let searchQuery = "";

const trendingMoviesContainer = document.getElementById("trending-movies");
const topRatedMoviesContainer = document.getElementById("top-rated-movies");
const searchInput = document.getElementById("search-input");
console.log(trendingMoviesContainer, topRatedMoviesContainer, searchInput);

// Genre mapping for API
const genreMap = {
  action: 28,
  drama: 18,
  comedy: 35,
  'sci-fi': 878,
  romance: 10749,
  thriller: 53,
  animation: 16
};

// Initialize chip event listeners
document.addEventListener("DOMContentLoaded", () => {
  const chips = document.querySelectorAll(".chip");
  chips.forEach(chip => {
    chip.addEventListener("click", handleGenreClick);
  });

  if (searchInput) {
    searchInput.addEventListener("input", handleSearch);
  }
});

function handleGenreClick(event) {
  const chips = document.querySelectorAll(".chip");
  chips.forEach(chip => chip.classList.remove("active"));
  
  const clickedChip = event.target;
  clickedChip.classList.add("active");
  
  selectedGenre = clickedChip.dataset.genre;
  currentPageTrending = 1;
  getPopularMoviesByGenre();
}

function handleSearch(event) {
  searchQuery = event.target.value.trim();
  currentPageTrending = 1;
  
  if (searchQuery.length === 0) {
    selectedGenre = null;
    document.querySelectorAll(".chip").forEach(chip => chip.classList.remove("active"));
    getPopularMovies();
  } else if (searchQuery.length >= 2) {
    searchMovies();
  }
}

async function getPopularMoviesByGenre() {
  try {
    const genreId = genreMap[selectedGenre];
    const response = await fetch(
      `${API_BASE_URL}/discover/movie?with_genres=${genreId}&language=en-US&page=${currentPageTrending}`,
      options
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.status_message || 'Failed to fetch genre movies');
    }

    if (data && data?.results && data?.results?.length > 0) {
      renderMovies(data.results, trendingMoviesContainer);
    } else {
      trendingMoviesContainer.innerHTML = "<p style='color: var(--muted); text-align: center; grid-column: 1/-1;'>No movies found for this genre.</p>";
    }
  } catch (error) {
    console.error('Error fetching genre movies:', error);
    trendingMoviesContainer.innerHTML = "<p style='color: var(--muted)'>Error loading movies</p>";
  }
}

async function searchMovies() {
  try {
    const response = await fetch(
      `${API_BASE_URL}/search/movie?query=${encodeURIComponent(searchQuery)}&language=en-US&page=${currentPageTrending}`,
      options
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.status_message || 'Failed to search movies');
    }

    if (data && data?.results && data?.results?.length > 0) {
      renderMovies(data.results, trendingMoviesContainer);
    } else {
      trendingMoviesContainer.innerHTML = "<p style='color: var(--muted); text-align: center; grid-column: 1/-1;'>No movies found matching your search.</p>";
    }
  } catch (error) {
    console.error('Error searching movies:', error);
    trendingMoviesContainer.innerHTML = "<p style='color: var(--muted)'>Error searching movies</p>";
  }
}

async function getPopularMovies() {
  try {
    const response = await fetch(`${API_BASE_URL}/movie/popular?language=en-US&page=${currentPageTrending}`, 
      options);

       const data = await response.json();

      if (!response.ok) {
        throw new Error(data.status_message || 'Failed to fetch popular movies');
      }

      console.log(data?.results[0]);
      
      if (data && data?.results && data?.results?.length > 0) {
        renderMovies(data.results, trendingMoviesContainer);
      }
  } catch (error) {
    console.error('Error fetching popular movies:', error);
  }
}

function renderMovies(movies, container) {
  container.innerHTML = "";
  for (let movie of movies){
    const movieCard = document.createElement("article");
    movieCard.classList.add("card");

    movieCard.innerHTML = ` <div class="poster"></div>
      <div class="card-body">
        <p class="title">${movie.original_title}</p>
        <div class="meta"><span>${movie?.release_date}</span><span>⭐ ${movie?.vote_average.toFixed(1)}</span></div>
      </div>`;

      const poster = movieCard.querySelector(".poster");
      poster.style.backgroundImage = `url(https://image.tmdb.org/t/p/w500${movie?.poster_path})`;
      poster.style.backgroundSize = "cover";
      poster.style.backgroundPosition = "center";
      poster.style.backgroundRepeat = "no-repeat";
      container.appendChild(movieCard);
  }
}

window.addEventListener("load", () => {
  getPopularMovies();
  getTopRatedMovies();
});

async function getTopRatedMovies() {
  try {
    const response = await fetch(`${API_BASE_URL}/movie/top_rated?language=en-US&page=${currentPageTopRated}`, 
      options);

       const data = await response.json();

      if (!response.ok) {
        throw new Error(data.status_message || 'Failed to fetch top rated movies');
      }

      console.log(data?.results[0]);
      
      if (data && data?.results && data?.results?.length > 0) {
        renderMovies(data.results, topRatedMoviesContainer);
      }
  } catch (error) {
    console.error('Error fetching top rated movies:', error);
  }
}

// Pagination functions
function nextTrendingPage() {
  currentPageTrending++;
  if (selectedGenre) {
    getPopularMoviesByGenre();
  } else if (searchQuery) {
    searchMovies();
  } else {
    getPopularMovies();
  }
  document.getElementById("trending-current").textContent = currentPageTrending;
  window.scrollTo({top: 0, behavior: 'smooth'});
}

function prevTrendingPage() {
  if (currentPageTrending > 1) {
    currentPageTrending--;
    if (selectedGenre) {
      getPopularMoviesByGenre();
    } else if (searchQuery) {
      searchMovies();
    } else {
      getPopularMovies();
    }
    document.getElementById("trending-current").textContent = currentPageTrending;
    window.scrollTo({top: 0, behavior: 'smooth'});
  }
}

function nextTopRatedPage() {
  currentPageTopRated++;
  getTopRatedMovies();
  document.getElementById("toprated-current").textContent = currentPageTopRated;
  window.scrollTo({top: 0, behavior: 'smooth'});
}

function prevTopRatedPage() {
  if (currentPageTopRated > 1) {
    currentPageTopRated--;
    getTopRatedMovies();
    document.getElementById("toprated-current").textContent = currentPageTopRated;
    window.scrollTo({top: 0, behavior: 'smooth'});
  }
}

// fetch('https://api.themoviedb.org/3/movie/popular', options)
//   .then(res => res.json())
//   .then(res => console.log(res))
//   .catch(err => console.error(err));

// fetch('https://api.themoviedb.org/3/movie/popular?language=en-US&page=1', options)
//   .then(res => res.json())
//   .then(res => console.log(res))
//   .catch(err => console.error(err));

// Top Rated section
