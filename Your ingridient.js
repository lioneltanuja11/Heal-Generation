// Global variables
let remediesData = [];
let currentIngredients = [];

// Load dataset
async function loadRemediesData() {
    try {
        const response = await fetch('../data/remedies.json');
        const data = await response.json();
        remediesData = data.remedies;
        initializeIngredients();
        setupHealthSuggestions();
    } catch (error) {
        console.error('Error loading remedies data:', error);
    }
}

// Initialize with 3 ingredient boxes
function initializeIngredients() {
    const container = document.getElementById('ingredientsContainer');
    container.innerHTML = '';
    currentIngredients = [];

    for (let i = 0; i < 3; i++) {
        addIngredientBox();
    }
}

// Add new ingredient box
function addIngredientBox() {
    const container = document.getElementById('ingredientsContainer');
    const index = currentIngredients.length;

    const ingredientDiv = document.createElement('div');
    ingredientDiv.className = 'ingredient-box';
    ingredientDiv.innerHTML = `
        <input type="text" class="ingredient-input" placeholder="Ingredient ${index + 1}" 
               oninput="updateIngredient(${index}, this.value)">
        <button class="remove-btn" onclick="removeIngredientBox(${index})">×</button>
    `;

    container.appendChild(ingredientDiv);
    currentIngredients.push('');
}

// Update ingredient in array
function updateIngredient(index, value) {
    currentIngredients[index] = value.toLowerCase().trim();
}

// Remove ingredient box
function removeIngredientBox(index) {
    if (currentIngredients.length > 1) {
        currentIngredients.splice(index, 1);
        initializeIngredients(); // Re-render
    }
}

// Health issue suggestions
function setupHealthSuggestions() {
    const healthInput = document.getElementById('healthIssue');
    const suggestionsDiv = document.getElementById('suggestions');

    const commonIssues = ['cold', 'headache', 'fever', 'cough', 'sore throat', 'indigestion', 'stress', 'insomnia'];

    healthInput.addEventListener('input', function () {
        const value = this.value.toLowerCase();
        suggestionsDiv.innerHTML = '';

        if (value.length > 1) {
            const filtered = commonIssues.filter(issue =>
                issue.includes(value) && issue !== value
            );

            filtered.forEach(issue => {
                const suggestion = document.createElement('span');
                suggestion.className = 'suggestion-item';
                suggestion.textContent = issue;
                suggestion.onclick = () => {
                    healthInput.value = issue;
                    suggestionsDiv.innerHTML = '';
                };
                suggestionsDiv.appendChild(suggestion);
            });
        }
    });
}

// Find matching remedies
function findRemedies() {
    const healthIssue = document.getElementById('healthIssue').value.toLowerCase();
    const allergies = document.getElementById('allergies').value.toLowerCase().split(',');

    // Filter out empty ingredients
    const availableIngredients = currentIngredients.filter(ing => ing.length > 0);

    if (!healthIssue || availableIngredients.length === 0) {
        alert('Please enter your health issue and at least one ingredient');
        return;
    }

    // Find matching remedies
    const matchingRemedies = remediesData.filter(remedy => {
        const issueMatch = remedy.health_issue.includes(healthIssue) ||
            remedy.symptoms.some(symptom => symptom.includes(healthIssue));

        const ingredientMatch = availableIngredients.some(userIngredient =>
            remedy.ingredients.some(remedyIngredient =>
                remedyIngredient.includes(userIngredient)
            )
        );

        const allergySafe = !remedy.allergies.some(allergy =>
            allergies.some(userAllergy => userAllergy.includes(allergy))
        );

        return issueMatch && ingredientMatch && allergySafe;
    });

    displayResults(matchingRemedies, availableIngredients);
}

// Display results
function displayResults(remedies, userIngredients) {
    const resultsSection = document.getElementById('resultsSection');
    const resultsDiv = document.getElementById('remedyResults');

    resultsDiv.innerHTML = '';

    if (remedies.length === 0) {
        resultsDiv.innerHTML = `
            <div class="remedy-card">
                <h3>No exact matches found</h3>
                <p>Try different ingredients or consider ordering a healthy meal tailored to your needs.</p>
                <button class="order-btn" onclick="showOrderOptions()">Order Healthy Meal</button>
            </div>
        `;
    } else {
        remedies.forEach(remedy => {
            const matchingIngredients = userIngredients.filter(userIng =>
                remedy.ingredients.some(remIng => remIng.includes(userIng))
            );

            const remedyCard = document.createElement('div');
            remedyCard.className = 'remedy-card';
            remedyCard.innerHTML = `
                <h3>${remedy.health_issue.charAt(0).toUpperCase() + remedy.health_issue.slice(1)} Remedy</h3>
                <div class="benefits">
                    <strong>Benefits:</strong> ${remedy.benefits}
                </div>
                <p><strong>Ingredients used:</strong> ${matchingIngredients.join(', ')}</p>
                <p><strong>Preparation:</strong> ${remedy.remedy}</p>
                <p><strong>Time:</strong> ${remedy.prep_time} | <strong>Difficulty:</strong> ${remedy.difficulty}</p>
                <button onclick="orderThisRemedy('${remedy.health_issue}')" class="order-btn">
                    Order This Meal - ₹149
                </button>
            `;
            resultsDiv.appendChild(remedyCard);
        });
    }

    resultsSection.style.display = 'block';
    resultsSection.scrollIntoView({ behavior: 'smooth' });
}

// Order functionality
function showOrderOptions() {
    document.getElementById('orderSection').style.display = 'block';
    document.getElementById('orderSection').scrollIntoView({ behavior: 'smooth' });
}

function orderMeal(type) {
    const healthIssue = document.getElementById('healthIssue').value || 'general health';
    alert(`Order placed! ${type === 'homecooked' ? 'Home-cooked' : 'Dietician'} meal for ${healthIssue} will be delivered in 45 minutes.`);
    // Here you would integrate with actual payment/order system
}

function orderThisRemedy(issue) {
    alert(`Meal order placed for "${issue}" remedy! Our chef will prepare this and deliver within 45 minutes.`);
}

// Initialize when page loads
document.addEventListener('DOMContentLoaded', loadRemediesData);
