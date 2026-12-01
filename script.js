
const getData = (key, fallback) => {
    try {
        return JSON.parse(localStorage.getItem(key)) ?? fallback;
    } catch {
        return fallback;
    }
};

const saveData = (key, value) => {
    localStorage.setItem(key, JSON.stringify(value));
};

const showMessage = (element, message) => {
    if (!element) return;
    element.textContent = message;
    element.classList.add("show");
};

const formatPrice = (price) => `EGP ${Number(price).toLocaleString("en-US")}`;

const meals = document.querySelectorAll(".meal-checkbox");
const mealPlan = document.getElementById("mealPlan");
const selectedCount = document.getElementById("selectedCount");
const dietFilter = document.getElementById("dietFilter");
const mealList = document.getElementById("mealList");

const getSelectedMeals = () => {
    return Array.from(meals)
        .filter(meal => meal.checked)
        .map(meal => ({
            name: meal.value,
            price: Number(meal.dataset.price)
        }));
};

const updateMealCount = () => {
    const selected = getSelectedMeals();

    if (selectedCount) {
        selectedCount.textContent = selected.length;
    }

    meals.forEach(meal => {
        meal.closest(".meal-card").classList.toggle("selected", meal.checked);
    });
};

meals.forEach(meal => {
    meal.addEventListener("change", () => {
        const maximum = Number(mealPlan?.value || 3);
        const selected = getSelectedMeals();

        if (selected.length > maximum) {
            meal.checked = false;
            alert(`You can select a maximum of ${maximum} meals.`);
        }

        updateMealCount();
    });
});

mealPlan?.addEventListener("change", () => {
    const maximum = Number(mealPlan.value);
    const selected = getSelectedMeals();

    if (selected.length > maximum) {
        meals.forEach(meal => {
            if (meal.checked) {
                meal.checked = false;
            }
        });
    }

    updateMealCount();
});

dietFilter?.addEventListener("change", () => {
    document.querySelectorAll(".meal-card").forEach(card => {
        const category = card.dataset.diet;
        const filter = dietFilter.value;

        card.style.display =
            filter === "all" || category === filter ? "" : "none";
    });
});

document.getElementById("saveMeals")?.addEventListener("click", () => {
    const selected = getSelectedMeals();
    const maximum = Number(mealPlan?.value || 3);
    const message = document.getElementById("mealMessage");

    if (selected.length !== maximum) {
        showMessage(message, `Please select exactly ${maximum} meals.`);
        return;
    }

    saveData("nutriboxMeals", selected);
    showMessage(message, "Your meals have been saved successfully!");
});

const choosePlanButtons = document.querySelectorAll(".choose-plan");

choosePlanButtons.forEach(button => {
    button.addEventListener("click", () => {
        const plan = {
            name: button.dataset.plan,
            price: Number(button.dataset.price)
        };

        saveData("nutriboxSubscription", plan);

        document.querySelectorAll(".choose-plan").forEach(item => {
            item.textContent = "Choose Plan";
        });

        button.textContent = "Selected";
        button.closest(".plan-card").classList.add("featured");

        const details = document.getElementById("subscriptionDetails");

        if (details) {
            details.innerHTML = `
                <h3>${plan.name}</h3>
                <p class="price">${formatPrice(plan.price)} per week</p>
            `;
        }

        showMessage(
            document.getElementById("subscriptionMessage"),
            `${plan.name} selected successfully!`
        );
    });
});

document.getElementById("saveSubscription")?.addEventListener("click", () => {
    const plan = getData("nutriboxSubscription", null);
    const day = document.getElementById("deliveryDay").value;
    const time = document.getElementById("deliveryTime").value;

    if (!plan) {
        showMessage(
            document.getElementById("subscriptionMessage"),
            "Please choose a subscription plan first."
        );
        return;
    }

    if (!day || !time) {
        showMessage(
            document.getElementById("subscriptionMessage"),
            "Please select your delivery day and time."
        );
        return;
    }

    saveData("nutriboxDelivery", { day, time });

    showMessage(
        document.getElementById("subscriptionMessage"),
        "Your subscription and delivery preferences have been saved!"
    );
});

const profileFields = [
    "fullName",
    "email",
    "phone",
    "address",
    "allergies"
];

const savedProfile = getData("nutriboxProfile", {});

profileFields.forEach(id => {
    const field = document.getElementById(id);

    if (field && savedProfile[id]) {
        field.value = savedProfile[id];
    }
});

const savedPreferences = getData("nutriboxPreferences", []);

document.querySelectorAll('input[name="preferences"]').forEach(input => {
    input.checked = savedPreferences.includes(input.value);
    input.closest(".preference").classList.toggle("selected", input.checked);

    input.addEventListener("change", () => {
        input.closest(".preference").classList.toggle("selected", input.checked);
    });
});

document.getElementById("saveProfile")?.addEventListener("click", () => {
    const profile = {};

    profileFields.forEach(id => {
        profile[id] = document.getElementById(id).value.trim();
    });

    if (!profile.fullName || !profile.email || !profile.phone || !profile.address) {
        showMessage(
            document.getElementById("profileMessage"),
            "Please complete your name, email, phone number, and address."
        );
        return;
    }

    if (!document.getElementById("email").checkValidity()) {
        showMessage(
            document.getElementById("profileMessage"),
            "Please enter a valid email address."
        );
        return;
    }

    const preferences = Array.from(
        document.querySelectorAll('input[name="preferences"]:checked')
    ).map(input => input.value);

    saveData("nutriboxProfile", profile);
    saveData("nutriboxPreferences", preferences);

    showMessage(
        document.getElementById("profileMessage"),
        "Your profile has been saved successfully!"
    );
});

const trackingMessage = document.getElementById("trackingMessage");

document.getElementById("trackOrder")?.addEventListener("click", () => {
    const enteredNumber = document.getElementById("orderNumber").value.trim();
    const order = getData("nutriboxOrder", null);

    if (!enteredNumber) {
        showMessage(trackingMessage, "Please enter an order number.");
        return;
    }

    if (order && enteredNumber.toUpperCase() === order.number.toUpperCase()) {
        document.getElementById("displayOrder").textContent = order.number;
        document.getElementById("orderStatus").textContent = "Order Confirmed";
        document.getElementById("deliveryProgress").style.width = "25%";

        showMessage(trackingMessage, "Your order was found successfully!");
    } else if (enteredNumber.toUpperCase() === "NB1001") {
        document.getElementById("displayOrder").textContent = "NB1001";
        document.getElementById("orderStatus").textContent = "Preparing";
        document.getElementById("deliveryProgress").style.width = "60%";

        showMessage(trackingMessage, "Sample order found. Your meals are being prepared.");
    } else {
        showMessage(trackingMessage, "Order not found. Please check your order number.");
    }
});

document.getElementById("saveDeliveryInfo")?.addEventListener("click", () => {
    const address = document.getElementById("deliveryAddress").value.trim();
    const notes = document.getElementById("deliveryNotes").value.trim();

    if (!address) {
        showMessage(
            document.getElementById("deliveryMessage"),
            "Please enter your delivery address."
        );
        return;
    }

    saveData("nutriboxDeliveryInfo", { address, notes });

    showMessage(
        document.getElementById("deliveryMessage"),
        "Your delivery information has been saved!"
    );
});

const cartItems = document.getElementById("cartItems");
const cartSubscription = document.getElementById("cartSubscription");

const renderCart = () => {
    const selectedMeals = getData("nutriboxMeals", []);
    const subscription = getData("nutriboxSubscription", null);

    if (cartItems) {
        if (selectedMeals.length === 0) {
            cartItems.innerHTML = "<p class='muted'>No meals selected yet.</p>";
        } else {
            cartItems.innerHTML = selectedMeals.map((meal, index) => `
                <div class="summary-row">
                    <span>${meal.name}</span>
                    <span>${formatPrice(meal.price)}</span>
                    <button class="btn btn-outline remove-meal" data-index="${index}" type="button">Remove</button>
                </div>
            `).join("");
        }
    }

    if (cartSubscription) {
        cartSubscription.innerHTML = subscription
            ? `<p>${subscription.name}</p><p class="price">${formatPrice(subscription.price)} per week</p>`
            : "<p class='muted'>No subscription selected.</p>";
    }

    const mealsPrice = selectedMeals.reduce((total, meal) => total + meal.price, 0);
    const subscriptionPrice = subscription ? subscription.price : 0;
    const deliveryPrice = 50;
    const total = mealsPrice + subscriptionPrice + deliveryPrice;

    const mealsTotal = document.getElementById("mealsTotal");
    const subscriptionTotal = document.getElementById("subscriptionTotal");
    const deliveryFee = document.getElementById("deliveryFee");
    const orderTotal = document.getElementById("orderTotal");

    if (mealsTotal) mealsTotal.textContent = formatPrice(mealsPrice);
    if (subscriptionTotal) subscriptionTotal.textContent = formatPrice(subscriptionPrice);
    if (deliveryFee) deliveryFee.textContent = formatPrice(deliveryPrice);
    if (orderTotal) orderTotal.textContent = formatPrice(total);
};

renderCart();

cartItems?.addEventListener("click", event => {
    const button = event.target.closest(".remove-meal");

    if (!button) return;

    const selectedMeals = getData("nutriboxMeals", []);
    selectedMeals.splice(Number(button.dataset.index), 1);
    saveData("nutriboxMeals", selectedMeals);
    renderCart();
});

const checkoutProfile = getData("nutriboxProfile", {});
const checkoutAddress = getData("nutriboxDeliveryInfo", {});

if (document.getElementById("checkoutName")) {
    document.getElementById("checkoutName").value = checkoutProfile.fullName || "";
    document.getElementById("checkoutPhone").value = checkoutProfile.phone || "";
    document.getElementById("checkoutAddress").value =
        checkoutAddress.address || checkoutProfile.address || "";
}

document.getElementById("placeOrder")?.addEventListener("click", () => {
    const name = document.getElementById("checkoutName").value.trim();
    const phone = document.getElementById("checkoutPhone").value.trim();
    const address = document.getElementById("checkoutAddress").value.trim();
    const payment = document.getElementById("paymentMethod").value;

    const selectedMeals = getData("nutriboxMeals", []);
    const subscription = getData("nutriboxSubscription", null);

    const message = document.getElementById("checkoutMessage");

    if (!name || !phone || !address || !payment) {
        showMessage(message, "Please complete all delivery and payment information.");
        return;
    }

    if (selectedMeals.length === 0 && !subscription) {
        showMessage(message, "Please select meals or a subscription before placing your order.");
        return;
    }

    const mealsPrice = selectedMeals.reduce((total, meal) => total + meal.price, 0);
    const subscriptionPrice = subscription ? subscription.price : 0;
    const total = mealsPrice + subscriptionPrice + 50;

    const orderNumber = "NB" + Date.now().toString().slice(-6);

    const order = {
        number: orderNumber,
        name,
        phone,
        address,
        payment,
        meals: selectedMeals,
        subscription,
        total,
        status: "Order Confirmed"
    };

    saveData("nutriboxOrder", order);
    saveData("nutriboxMeals", []);

    showMessage(
        message,
        `Order placed successfully! Your order number is ${orderNumber}.`
    );

    renderCart();
});

const createWeatherSection = () => {
    if (!document.getElementById("trackOrder")) return;

    const section = document.createElement("div");
    section.className = "tracking-box";
    section.innerHTML = `
        <h2>Weather in Your City</h2>
        <p class="muted">Check the current weather in your delivery city.</p>
        <div class="form-group">
            <label for="weatherCity">City</label>
            <input type="text" id="weatherCity" placeholder="Enter a city name">
        </div>
        <button class="btn" id="getWeather" type="button">Check Weather</button>
        <div id="weatherResult" class="message"></div>
    `;

    document.querySelector("main").appendChild(section);

    document.getElementById("getWeather").addEventListener("click", async () => {
        const city = document.getElementById("weatherCity").value.trim();
        const result = document.getElementById("weatherResult");

        if (!city) {
            showMessage(result, "Please enter a city name.");
            return;
        }

        showMessage(result, "Loading weather information...");

        try {
            const locationResponse = await fetch(
                `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`
            );

            if (!locationResponse.ok) {
                throw new Error("Location search failed.");
            }

            const locationData = await locationResponse.json();

            if (!locationData.results || locationData.results.length === 0) {
                showMessage(result, "City not found. Please try another city.");
                return;
            }

            const location = locationData.results[0];

            const weatherResponse = await fetch(
                `https://api.open-meteo.com/v1/forecast?latitude=${location.latitude}&longitude=${location.longitude}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m`
            );

            if (!weatherResponse.ok) {
                throw new Error("Weather information could not be loaded.");
            }

            const weatherData = await weatherResponse.json();
            const current = weatherData.current;

            const weatherDescriptions = {
                0: "Clear sky",
                1: "Mainly clear",
                2: "Partly cloudy",
                3: "Overcast",
                45: "Foggy",
                48: "Foggy",
                51: "Light drizzle",
                53: "Moderate drizzle",
                55: "Heavy drizzle",
                61: "Light rain",
                63: "Moderate rain",
                65: "Heavy rain",
                71: "Light snow",
                73: "Moderate snow",
                75: "Heavy snow",
                80: "Rain showers",
                81: "Rain showers",
                82: "Heavy rain showers",
                95: "Thunderstorm"
            };

            const description =
                weatherDescriptions[current.weather_code] || "Weather information available";

            showMessage(
                result,
                `${location.name}: ${description}. Temperature: ${current.temperature_2m}°C. Humidity: ${current.relative_humidity_2m}%. Wind speed: ${current.wind_speed_10m} km/h.`
            );

        } catch (error) {
            showMessage(result, "Unable to load weather. Please try again later.");
        }
    });
};

createWeatherSection();
