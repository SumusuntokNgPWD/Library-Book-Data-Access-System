const number = document.getElementById("number")
const fahrenheit = document.getElementById("fahrenheit")
const celsius = document.getElementById("celsius")
const result = document.getElementById("result")
let temp

function convert(){
  if(fahrenheit.checked){
    temp = number.value
    temp = (temp * 9 / 5) + 32
    result.textContent = temp + "°F"
  }else if(celsius.checked){
    temp = number.value
    temp = (temp - 32) * 5 / 9
    result.textContent = temp + "°C"
  }else{
    result.textContent = "Please select a unit."
  }
}