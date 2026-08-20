const iliganTemp = document.querySelector(".temperature-iligan")
const url = "https://api.open-meteo.com/v1/forecast?latitude=8.2289&longitude=124.2434&hourly=temperature_2m&timezone=auto"

const iligan = fetch(url)
    .then(response => response.json())
    .then(data => {


        const index = data.hourly.time.indexOf(time)
        const currentTemp = data.hourly.temperature_2m[index]

        return currentTemp
    })
    .then(currentTemp => {
        iliganTemp.textContent = currentTemp;
    })
    .catch(error => console.error(error))

console.log(iligan)

const addButton = document.querySelector(".button")

const list = document.querySelector(".view")

const form = document.createElement("div")

const deleteButton = document.querySelectorAll(".delete")

form.className = "form"
form.innerHTML = `
    <div class="card">
        <input type="text" class="latitude" placeholder="Enter Latitude">
        <input type="text" class="longitude" placeholder="Enter Longitude">
    </div>
    <div class="card-buttons">
        <button class="buttons saveButton" data-id="save">Save</button>
        <button class="buttons cancelButton" data-id="cancel">Cancel</button>
    </div>`

/* cards */

/* Add Button */

let lat = 0
let long = 0

const now = new Date()
const year = now.getFullYear()
const month = String(now.getMonth() + 1).padStart(2, "0")
const day = String(now.getDate()).padStart(2, "0")
const hour = String(now.getHours()).padStart(2, "0")

const time = `${year}-${month}-${day}T${hour}:00`

const details = JSON.parse(localStorage.getItem("stored")) || []

renderTask()

addButton.addEventListener("click", () => {

    if (details.length >= 3) return;

    const addlocation = document.querySelector(".addlocation")
    list.insertBefore(form, addlocation)  
    document.querySelector(".latitude").focus()   
    
    const saveButton = document.querySelector(".saveButton")
    const cancelButton = document.querySelector(".cancelButton")

    const latitude = document.querySelector(".latitude")
    const longitude = document.querySelector(".longitude")

    saveButton.addEventListener("click", async () => {
        lat = latitude.value
        long = longitude.value

        form.remove();

        try {
        const currentLocation = await getLocation()
        const currentTemperature = await getTemperature()

        details.push({
            location: currentLocation,
            temperature: currentTemperature,
            id: crypto.randomUUID()
        })

        }
        catch (error) { 
            console.error(error)
        }
        

        localStorage.setItem("stored", JSON.stringify(details))

        renderTask()

        latitude.value = ""
        longitude.value = ""        

    })
    
    cancelButton.addEventListener("click", () => form.remove())

})

async function getLocation() {
    try {
        const locationResponse = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${long}&format=json`)

        if(!locationResponse.ok) {
            throw new Error("Enter a Proper Place!")
        }

        const location = await locationResponse.json()

        const place = 
            location.address.city ||
            location. address.town ||
            location.address.state

        return place
    }

    catch (error) {
        console.error(error)
    }
    
    

}

async function getTemperature() {
    try {
        const weatherResponse = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${long}&hourly=temperature_2m&timezone=auto`)

        if(!weatherResponse.ok) {
            throw new Error("Enter a Proper Place!")
        }

        const weather = await weatherResponse.json()

        const index = weather.hourly.time.indexOf(time)
        const currentTemp = weather.hourly.temperature_2m[index]

        return currentTemp
    }

    catch (error) {
        console.error(error)
    }

    

}

function renderTask() {
    for (let i = 0; i < details.length; i++) {
        const card = document.getElementById(`card-${i + 1}`); 
        const place = document.querySelector(`.place-${i + 1}`)
        const temperature = document.querySelector(`.temperature-${i + 1}`)
        const deleteBtn = document.getElementById(`delete-${i + 1}`)

        card.classList.remove("hidden")
        place.textContent = details[i].location
        temperature.textContent = details[i].temperature

        card.dataset.id = details[i].id
        deleteBtn.dataset.id = details[i].id

        
    }

    deleteButton.forEach((btn) => {
        btn.addEventListener("click", () => {
            const id = btn.dataset.id
            const index = details.findIndex(item => item.id === id)

            console.log(index)

            details.splice(index, 1)

            const card = document.querySelector(`[data-id="${id}"]`)
            card.classList.add("hidden")

            console.log(details)

            localStorage.setItem("stored", JSON.stringify(details))
        })
    })
}

console.log(details)