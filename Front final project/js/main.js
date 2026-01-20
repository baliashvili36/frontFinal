const moviesContainer = document.getElementById("movies");
const burger = document.getElementById("burger");
const nav = document.getElementById("nav");
const header = document.getElementById("header");
const searchInput = document.getElementById("searchInput");


const API_TOKEN = "eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiI1MGExYTgzZmIyMGYyMmEwOGEwNzBlYzBhNGEwMDgwNiIsIm5iZiI6MTc2ODc3MzQ2My45MTIsInN1YiI6IjY5NmQ1NzU3NzZlNjgzYTMyNWFhYWNmOSIsInNjb3BlcyI6WyJhcGlfcmVhZCJdLCJ2ZXJzaW9uIjoxfQ.91sLRuvHVZzeSUcX8ojPJC4d0WbP6ADrVB5HKt46OGQ";

let allMovies = [];
let currentGenre = "all";

const genresMap = {
  28: "Action",
  12: "Adventure",
  16: "Animation",
  35: "Comedy",
  80: "Crime",
  99: "Documentary",
  18: "Drama",
  10751: "Family",
  14: "Fantasy",
  36: "History",
  27: "Horror",
  10402: "Music",
  9648: "Mystery",
  10749: "Romance",
  878: "Sci-Fi",
  10770: "TV Movie",
  53: "Thriller",
  10752: "War",
  37: "Western"
};

const genresNameToId = Object.fromEntries(
  Object.entries(genresMap).map(([id, name]) => [name, Number(id)])
);

async function loadMovies() {
  try {
    let movies = [];

    for (let page = 1; page <= 3; page++) {
      const res = await fetch(
        `https://api.themoviedb.org/3/movie/popular?language=en-US&page=${page}`,
        {
          headers: {
            Authorization: `Bearer ${API_TOKEN}`,
            "Content-Type": "application/json"
          }
        }
      );

      const data = await res.json();
      movies.push(...data.results);
    }

    allMovies = movies.map(movie => ({
      title: movie.title,
      genre: movie.genre_ids,
      poster: movie.poster_path
        ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
        : "assets/images/fallback.jpg",
      rating: movie.vote_average,
      release: movie.release_date,
      url: `https://www.themoviedb.org/movie/${movie.id}`
    }));

    renderMovies(allMovies);
  } catch (err) {
    console.error(err);
    moviesContainer.innerHTML = "<p>Failed to load movies.</p>";
  }
}

function renderMovies(list) {
  moviesContainer.innerHTML = "";

  if (!list.length) {
    moviesContainer.innerHTML = "<p>No movies found.</p>";
    return;
  }

  list.forEach(movie => {
    moviesContainer.innerHTML += `
      <div class="movie">
        <a href="${movie.url}" target="_blank">
          <img src="${movie.poster}" alt="${movie.title}" loading="lazy">
          <div class="movie-info">
            <h3>${movie.title}</h3>
            <p>${getGenreName(movie.genre)}</p>
            <p>⭐ ${movie.rating} | ${formatDate(movie.release)}</p>
          </div>
        </a>
      </div>
    `;
  });
}

function formatDate(dateStr) {
  if (!dateStr) return "Unknown";
  return new Date(dateStr).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric"
  });
}

function getGenreName(ids) {
  return ids.map(id => genresMap[id] || "Other").join(", ");
}

function filterMovies(genreName) {
  currentGenre = genreName;
  const genreId = genresNameToId[genreName];

  let filtered =
    genreName === "all"
      ? allMovies
      : allMovies.filter(m => m.genre.includes(genreId));

  const text = searchInput.value.toLowerCase();
  if (text) {
    filtered = filtered.filter(m =>
      m.title.toLowerCase().includes(text)
    );
  }

  renderMovies(filtered);
}

searchInput.addEventListener("input", () => {
  let filtered = allMovies;

  if (currentGenre !== "all") {
    const genreId = genresNameToId[currentGenre];
    filtered = filtered.filter(m => m.genre.includes(genreId));
  }

  const text = searchInput.value.toLowerCase();
  filtered = filtered.filter(m =>
    m.title.toLowerCase().includes(text)
  );

  renderMovies(filtered);
});

burger.addEventListener("click", () => {
  nav.classList.toggle("open");
});

window.addEventListener("resize", () => {
  if (window.innerWidth > 420) nav.classList.remove("open");
});

window.addEventListener("scroll", () => {
  header.classList.toggle("sticky", window.scrollY > 20);
});

loadMovies();
