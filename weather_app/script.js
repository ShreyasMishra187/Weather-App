async function getWeather(){

let city = document.getElementById("city").value.trim();

let apiKey = "201ae1807e9c52aea54ac9b8f155c644";

let url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`;

try{

let response = await fetch(url);

let data = await response.json();

if(data.cod != 200){
alert("City not found");
return;
}

document.getElementById("cityName").innerText = data.name;

document.getElementById("temperature").innerText =
Math.round(data.main.temp) + "°C";

document.getElementById("description").innerText =
data.weather[0].description;

document.getElementById("icon").src =
`https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;

let today = new Date();

document.getElementById("date").innerText =
today.toDateString();

changeBackground(data.weather[0].main);

}

catch(error){

alert("Error fetching weather data");

}

}


function changeBackground(weather){

if(weather === "Clear"){
document.body.style.background =
"linear-gradient(135deg,#fceabb,#f8b500)";
}

else if(weather === "Clouds"){
document.body.style.background =
"linear-gradient(135deg,#bdc3c7,#2c3e50)";
}

else if(weather === "Rain"){
document.body.style.background =
"linear-gradient(135deg,#4b79a1,#283e51)";
}

else{
document.body.style.background =
"linear-gradient(135deg,#2193b0,#6dd5ed)";
}

}