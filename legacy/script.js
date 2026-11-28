async function Search() {
    const city = document.getElementById("myCity").value;
    const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${city}`;
    
    document.getElementById("loader").classList.remove("hidden");
    document.getElementById("mysection").classList.add("hidden");

    let geoData;

     try {
        const geoRes = await fetch(geoUrl);

        if (!geoRes.ok) {
            throw new Error("Weather fetch failed");
        }
        geoData = await geoRes.json();

    } catch (error) {
        console.log(error);

        document.getElementById("err").innerHTML =`
        <div class="myError">
            Unable to fetch data. Check your connection!!
        </div>`;

        document.getElementById("loader").classList.add("hidden");

        return;
    }
    console.log(geoData);

     if (!geoData.results) {
        document.getElementById("err").innerHTML =`
        <div class="myError">
             No data found!!.</div>`;
        document.getElementById("mysection").style.display = "none" 
    }

    const lat = geoData.results[0].latitude;
    const lon = geoData.results[0].longitude;
    const location = geoData.results[0];

    updateMap(lat, lon);
    updateApp (lat, lon);

    const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&hourly=relativehumidity_2m,weathercode,apparent_temperature,temperature_2m,precipitation&daily=temperature_2m_max,weathercode,temperature_2m_min`;
    const weatherRes = await fetch(weatherUrl);
    const weatherData = await weatherRes.json();

    const cityElement = document.getElementById("areaCity");
    const tempElement = document.getElementById("Tempe");

    tempElement.textContent = weatherData.current_weather.temperature + "°";
    cityElement.textContent = location.name + "," + " " + location.country;
    
    const humidity = weatherData.hourly.relativehumidity_2m[0];
    const feelsLike = weatherData.hourly.apparent_temperature[0];
    const precipitation = weatherData.hourly.precipitation[0];
    const wind = weatherData.current_weather.windspeed;

    const humidityEl = document.getElementById("Humidity");
    const feelsLikeEl = document.getElementById("FeelsLike");
    const precipitationEl = document.getElementById("Precipitation");
    const windEl = document.getElementById("Wind");

    humidityEl.textContent = humidity + "%";
    
//Conversion Identity
    let tempUnit = "c"
    let windUnit = "km/h"
    let rainUnit = "mm"

function convertTemp(tempd) {
    
    if (tempUnit === "f") {
        return Math.round((tempd * 9/5) + 32);
    }
    return Math.round(tempd);
}

function convertWind (speed) {
    if (windUnit === "mph") {
        return Math.round(speed * 0.621371)
    }
    return Math.round(speed);
}

function convertRain (rain) {
    if (rainUnit === "in") {
        return (rain * 0.03937).toFixed(2)
    }
    return rain;
}

document.querySelectorAll(".option").forEach(option => {

  option.addEventListener("click", function () {

    const type = this.dataset.type;
    const value = this.dataset.value;

    if (type === "temp") tempUnit = value;
    if (type === "wind") windUnit = value;
    if (type === "rain") rainUnit = value;

    updateChecks();
    refreshUI();
  });

});

document.getElementById("switchImperial").addEventListener("click", () => {

  tempUnit = "f";
  windUnit = "mph";
  rainUnit = "in";

  updateChecks();
  refreshUI();
});
function updateChecks() {

  document.querySelectorAll(".option").forEach(option => {
    const type = option.dataset.type;
    const value = option.dataset.value;

    const check = option.querySelector(".check");

    if (
      (type === "temp" && value === tempUnit) ||
      (type === "wind" && value === windUnit) ||
      (type === "rain" && value === rainUnit)
    ) {
      check.classList.remove("hidden");
    } else {
      check.classList.add("hidden");
    }
  });

}

feelsLikeEl.textContent = `${convertTemp(feelsLike)}°${tempUnit.toUpperCase()}`;
precipitationEl.textContent =`${convertRain(precipitation)} ${rainUnit}`;
windEl.textContent = `${convertWind(wind)} ${windUnit}`;

function refreshUI() {
showHourly(today);
feelsLikeEl.textContent = `${convertTemp(feelsLike)}°${tempUnit.toUpperCase()}`;
precipitationEl.textContent =`${convertRain(precipitation)} ${rainUnit}`;
windEl.textContent = `${convertWind(wind)} ${windUnit}`;
showDaily();
}

    //Hourly Forecast
    const weatherIcon = weatherData.hourly.weathercode;
    const times = weatherData.hourly.time;
    const temps = weatherData.hourly.temperature_2m;

    function showHourly(selectedDay) {

    const container = document.getElementById("Hourly");

    let results = " ";
    let count = 0;

    for (let i = 0; i < times.length; i++) {

        if (times[i].startsWith(selectedDay) && count < 9) {

        count++;

        const Code = weatherIcon[i];
        const Icon = getweatherIcon(Code);
        const hour = times[i].split("T")[1].slice(0,2);
        const hourNum = parseInt(hour);

         let displayhour;

         if (hourNum === 0) {
            displayhour = "12 AM";
         } else if ( hourNum < 12) {
            displayhour = hourNum + " AM";
         } else if (hourNum === 12) {
            displayhour = "12 PM";
         } else {
            displayhour = (hourNum - 12) + "PM";
         }

       results += ` 
                <div class = "hour-item"> 
                <div class = "left">
                <img src="${Icon}" class="icon1">
                <span class = "displayhour">${displayhour}</span>
                </div>
                <span class = "temps">${convertTemp(temps[i])}º${tempUnit.toUpperCase()}</span>
       </div>
       `;
    }
}
    container.innerHTML = results;
}
const today = new Date().toISOString().split("T")[0];

showHourly(today);

document.getElementById("daySelector").addEventListener("change", function () {
    showHourly(this.value);
} );


//Weather Image
    function getweatherIcon(code) {
    if (code === 0) {
        return "icon-sunny.webp";
    }
    else if (code >=1 && code <= 3 ) {
        return "icon-partly-cloudy.webp";
    }
    else if (code >=45 && code <= 48) {
        return "icon-fog.webp";
    }
    else if (code >=51 && code <= 55) {
        return "icon-rain.webp";
    }
    else if (code >=61 && code <= 65 ) {
        return "icon-rain.webp";
    }
    else if (code >=71 && code <= 75 ) {
        return "icon-snow.webp";
    }
    else if ( code >= 80 && code <= 82) {
        return "icon-rain.webp";
    }
    else if (code >= 95 && code <= 99) {
        return "icon-storm.webp";
    }
    else { 
        return "icon-partly-cloudy.webp" ;
    }
}

// Date for Location
const now = new Date();

const options = {
    weekday: "long",
    year: "numeric",
    month: "short",
    day: "numeric"
};

const formattedDate = now.toLocaleDateString("en-US", options);

document.getElementById("myTime").innerHTML = formattedDate;

//Daily Forecast
const days = weatherData.daily.time;
const dailyCode = weatherData.daily.weathercode;
const maxTemps = weatherData.daily.temperature_2m_max;
const minTemps = weatherData.daily.temperature_2m_min;

function showDaily() {
let dailyHtml = "";

for (let i = 0; i < 7; i++) {

const dayName = new Date(days[i]);
const Code = dailyCode[i];
const Icon = getweatherIcon(Code);

const formattedDay = dayName.toLocaleDateString("en-US", {weekday : "short"});

    dailyHtml += `
    <div class="day-item">
      <span class="spa1">${formattedDay}</span>
      <img src="${Icon}" class="icon">
      <span class="spa3"><p>${convertTemp(maxTemps[i])}°${tempUnit.toUpperCase()}</p> <p>${convertTemp(minTemps[i])}°${tempUnit.toUpperCase()}</p></span>
    </div>
    `;
}
document.getElementById("myDays").innerHTML = dailyHtml;
}
showDaily();


//Day Selector
const select = document.getElementById("daySelector");

let option = " ";

for (let i = 0; i < days.length; i++) {

    const newDate = new Date(days[i]);
    const dayID = newDate.toLocaleDateString("en-US", {
        weekday: "long"
    });

    option += `<option  class= "dayOption" value="${days[i]}">${dayID}</option>`
}

select.innerHTML = option;

//Unit Dropdown
const btn = document.getElementById("unitBtn");

const panel = document.getElementById("unitPanel");

btn.addEventListener("click", () => {
    panel.classList.toggle("hidden");
});

document.addEventListener("click", (e) => {
  if (!btn.contains(e.target) && !panel.contains(e.target)) {
    panel.classList.add("hidden");
  }
});
document.getElementById("loader").classList.add("hidden");
document.getElementById("mysection").classList.remove("hidden");
}

const clickInput = document.getElementById("myCity");
const fake = document.querySelector(".searchIcon");

clickInput.addEventListener("focus", () => {
    fake.style.display = "none";
});

clickInput.addEventListener("blur", () => {
    if(!clickInput.value) { 
        fake.style.display = "flex";
    }
});


//Map Function

let map;
let marker;

 function initmap() {
     map = L.map("map").setView([9.0820, 8.6753], 6);
           L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
  attribution: '&copy; OpenStreetMap contributors'
}).addTo(map);

map.on("click", function(e) {
    const lat = e.latlng.lat;
    const lon = e.latlng.lng;

    updateMap(lat,lon);
    updateApp(lat,lon);
    document.getElementById()
})

 }
    initmap(); 

const toggleMapBtn = document.getElementById("toggleMapBtn");
const mapSection = document.getElementById("map");
let mapOpen = false;

function toggleMap() {
    mapOpen = !mapOpen;
    
    if (mapOpen) {
        mapSection.style.display = "block";
        toggleMapBtn.textContent = "Hide Map";
        if (map) {
            map.invalidateSize();
        }
    } else {
        mapSection.style.display = "none";
        toggleMapBtn.textContent = "Show Map";
    }
}

toggleMapBtn.addEventListener("click", toggleMap);

    function updateMap(lat, lon) {

        if (!map) return;

         map.setView([lat, lon], 10);

         if(marker) {
            marker.remove()
         }

        marker = L.marker([lat, lon]).addTo(map);
}
async function getlocationName(lat, lon) {
      const url = `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json`;
      const res = await fetch(url);
      const data = await res.json();

      return data.address;
}

async function updateApp (lat, lon){

    document.getElementById("loader").classList.remove("hidden");
 
    const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&hourly=relativehumidity_2m,weathercode,apparent_temperature,temperature_2m,precipitation&daily=temperature_2m_max,weathercode,temperature_2m_min`;
    const weatherRes = await fetch(weatherUrl);
    const weatherData = await weatherRes.json();
    const location = await getlocationName(lat, lon);

    const name = location.city;
    const country = location.country;

    updateCurrentUI(`${name}, ${country}`);

    document.getElementById("areaCity").textContent = weatherData.current_weather.temperature + "°";
    document.getElementById("Humidity").textContent =  weatherData.hourly.relativehumidity_2m[0]; + "%";
    document.getElementById("FeelsLike").textContent = `${convertTemp(weatherData.hourly.apparent_temperature[0])}°${tempUnit.toUpperCase()}`;
    document.getElementById("Precipitation").textContent =`${convertRain(weatherData.hourly.precipitation[0])} ${rainUnit}`;
    document.getElementById("Wind").textContent = `${convertWind(weatherData.current_weather.windspeed)} ${windUnit}`;

    showDaily();
    showHourly();

    document.getElementById("loader").classList.add("hidden");
    document.getElementById("mysection").classList.remove("hidden");
}



