import axios from "axios";
import React, { useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { storeContext } from "../Store/Store";

export default function Home() {
  const data = useContext(storeContext);

  const [moviesData, setMoviesData] = useState([]);
  const [tvData, setTvData] = useState([]);
  const [personData, setPersonData] = useState([]);
  const [searchMovies, setSearchMovies] = useState([]);

  async function getData(category, setData) {
    try {
      const { data } = await axios.get(
        `https://api.themoviedb.org/3/trending/${category}/day?api_key=a094bd460be88d7a171b786fa78bfd56`
      );
      setData(data?.results ?? []);
    } catch (e) {
      console.warn(`Failed to fetch ${category}:`, e);
      setData([]);
    }
  }

  useEffect(() => {
    getData("movie", setMoviesData);
    getData("tv", setTvData);
    getData("person", setPersonData);
  }, []); // fetch once

  // keep a local copy of search results; update when context changes
  useEffect(() => {
    setSearchMovies(data?.searchMovie ?? []);
  }, [data?.searchMovie]);

  const hasSearch = (searchMovies?.length ?? 0) > 0;

  return (
    <>
      <div className="container margo">
        {!hasSearch ? (
          <div className="row">
            {/* Movies */}
            <div className="col-lg-4">
              <div>
                <h1>
                  Trending <br /> Movies <br /> to watch now
                </h1>
              </div>
            </div>

            {(moviesData ?? []).slice(0, 10).map((movie) => (
              <div key={movie.id} className="col-lg-2">
                <div className="position-relative">
                  <Link to={`/movieDetails/${movie.id}`}>
                    <img
                      className="w-100"
                      src={
                        movie.poster_path
                          ? `https://image.tmdb.org/t/p/w500/${movie.poster_path}`
                          : "/placeholder-movie.png"
                      }
                      alt={movie.title || "Movie"}
                    />
                  </Link>
                  <p>{movie.title}</p>
                  {Number.isFinite(movie?.vote_average) && (
                    <div className="position-absolute top-0 end-0 p-2 bg-info">
                      {movie.vote_average.toFixed(1)}
                    </div>
                  )}
                </div>
              </div>
            ))}

            {/* TV */}
            <div className="col-lg-4">
              <div>
                <h1>
                  Trending <br /> Tv <br /> to watch now
                </h1>
              </div>
            </div>

            {(tvData ?? []).slice(0, 10).map((tv) => (
              <div key={tv.id} className="col-lg-2">
                <div className="position-relative">
                  <Link to={`/tvDetails/${tv.id}`}>
                    <img
                      className="w-100"
                      src={
                        tv.poster_path
                          ? `https://image.tmdb.org/t/p/w500/${tv.poster_path}`
                          : "/placeholder-tv.png"
                      }
                      alt={tv.name || "TV"}
                    />
                  </Link>
                  <p>{tv.name}</p>
                  {Number.isFinite(tv?.vote_average) && (
                    <div className="position-absolute top-0 end-0 p-2 bg-info">
                      {tv.vote_average.toFixed(1)}
                    </div>
                  )}
                  <p>{tv.id}</p>
                </div>
              </div>
            ))}

            {/* People */}
            <div className="col-lg-4">
              <div>
                <h1>
                  Trending <br /> Person <br /> to watch now
                </h1>
              </div>
            </div>

            {(personData ?? []).slice(0, 10).map((person) => {
              // pick a known_for item that has a numeric rating
              const knownFor = Array.isArray(person?.known_for)
                ? person.known_for
                : [];
              const rated = knownFor.find((k) =>
                Number.isFinite(k?.vote_average)
              );
              const rating = rated?.vote_average;

              return (
                <div key={person.id} className="col-lg-2">
                  <div className="position-relative">
                    <Link to={`/personDetails/${person.id}`}>
                      <img
                        className="w-100"
                        src={
                          person.profile_path
                            ? `https://image.tmdb.org/t/p/w500/${person.profile_path}`
                            : "/placeholder-person.png"
                        }
                        alt={person.name || "Person"}
                      />
                    </Link>
                    <p>{person.name}</p>
                    {Number.isFinite(rating) && (
                      <div className="position-absolute top-0 end-0 p-2 bg-info">
                        {rating.toFixed(1)}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          // Search results
          <div className="row">
            {(searchMovies ?? []).map((movie) => (
              <div key={movie.id} className="col-lg-2">
                <div className="position-relative">
                  <Link to={`/movieDetails/${movie.id}`}>
                    <img
                      className="w-100"
                      src={
                        movie.poster_path
                          ? `https://image.tmdb.org/t/p/w500/${movie.poster_path}`
                          : "/placeholder-movie.png"
                      }
                      alt={movie.title || "Movie"}
                    />
                  </Link>
                  <p>{movie.title}</p>
                  {Number.isFinite(movie?.vote_average) && (
                    <div className="position-absolute top-0 end-0 p-2 bg-info">
                      {movie.vote_average.toFixed(1)}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
