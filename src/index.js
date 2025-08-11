import "./styles/style.css";

const cityInput = document.querySelector(".cityInput");
const weatherForm = document.querySelector(".weatherForm");
const apiKey = "DNZFK32JLT9QEDK7CLCX4HBSF";
const giphyApiKey = "Mp0pZyY032Fb5egX04FpnMsfLHNCPtE3";

weatherForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const city = capitalizeWords(cityInput.value.trim());

  function capitalizeWords(str) {
    return str
      .toLowerCase()
      .split(" ")
      .map((word) => {
        return word.charAt(0).toUpperCase() + word.slice(1);
      })
      .join(" ");
  }

  if (city) {
    try {
      const weatherData = await getWeatherData(city);
      displayWeatherInfo(weatherData);
      await displayWeatherGif(weatherData.currentConditions.conditions);
    } catch (error) {
      console.log("Error:", error);
    }
  }
});

async function getWeatherData(city) {
  const apiUrl = `https://weather.visualcrossing.com/VisualCrossingWebServices/rest/services/timeline/${city}?key=${apiKey}`;

  try {
    const response = await fetch(apiUrl, {
      method: "GET",
      mode: "cors",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error("Fetch error:", error);
    throw error;
  }
}

async function getWeatherGif(weatherCondition) {
  const weatherKeywords = {
    Clear: "anime girl happy sunshine",
    Sunny: "anime beach episode fun",
    "Partially cloudy": "anime cloud",
    "Rain, Partially cloudy": "anime rain",
    Cloudy: "anime cozy indoor",
    Rain: "anime rain scene",
    Thunderstorm: "anime lightning power attack",
    Snow: "anime winter snow falling",
    Hot: "anime sweating summer heat",
    Cold: "anime shivering winter coat",
  };
  const searchTerm =
    weatherKeywords[weatherCondition] || `${weatherCondition} weather`;

  const giphyUrl = `https://api.giphy.com/v1/gifs/translate?api_key=${giphyApiKey}&s=${encodeURIComponent(
    searchTerm
  )}`;

  try {
    const response = await fetch(giphyUrl, { mode: "cors" });

    if (!response.ok) {
      throw new Error(`Giphy API error! status: ${response.status}`);
    }

    const data = await response.json();

    if (!data.data || !data.data.images) {
      const fallbackUrl = `https://api.giphy.com/v1/gifs/translate?api_key=${giphyApiKey}&s=weather`;
      const fallbackResponse = await fetch(fallbackUrl, { mode: "cors" });
      const fallbackData = await fallbackResponse.json();

      return fallbackData.data?.images?.original?.url || null;
    }

    return data.data.images.original.url;
  } catch (error) {
    console.error("Error fetching Giphy GIF:", error);
    return null;
  }
}

async function displayWeatherGif(weatherCondition) {
  const giphyDivs = document.querySelectorAll(".giphy");
  giphyDivs.textContent = "";

  giphyDivs.forEach((div) => {
    div.innerHTML = '<div class="giphy-loading">Loading GIF...</div>';
  });

  try {
    const gifUrl = await getWeatherGif(weatherCondition);

    if (gifUrl) {
      giphyDivs.forEach((div) => {
        div.innerHTML = `
          <div class="gif-container">
            <img src="${gifUrl}" alt="${weatherCondition} GIF" class="weather-gif" />
            <p class="gif-caption">${weatherCondition}</p>
          </div>
        `;
      });
    } else {
      giphyDivs.forEach((div) => {
        div.innerHTML = `
          <div class="gif-container">
            <div class="gif-placeholder">🌤️</div>
            <p class="gif-caption">${weatherCondition}</p>
          </div>
        `;
      });
    }
  } catch (error) {
    console.error("Error displaying weather GIF:", error);

    giphyDivs.forEach((div) => {
      div.innerHTML = `
        <div class="gif-container">
          <div class="gif-error">Unable to load GIF</div>
          <p class="gif-caption">${weatherCondition}</p>
        </div>
      `;
    });
  }
}

function displayWeatherInfo(data) {
  console.log("Weather data received:", data);

  const card = document.querySelector(".card");
  card.textContent = "";

  if (data && data.currentConditions) {
    console.log("Current temperature:", data.currentConditions.temp);
    console.log("Weather condition:", data.currentConditions.conditions);
    console.log("Location:", data.address);

    const cityName = document.createElement("h3");
    cityName.textContent = data.address;

    const cityTemp = document.createElement("h3");
    cityTemp.textContent = `${Math.round(
      ((data.currentConditions.temp - 32) * 5) / 9
    )}°C`;

    const weatherCond = document.createElement("h3");
    weatherCond.textContent = data.currentConditions.conditions;

    card.appendChild(cityName);
    card.appendChild(cityTemp);
    card.appendChild(weatherCond);
  }
}
