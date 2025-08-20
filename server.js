const express = require('express');
const { MongoClient, ObjectId } = require('mongodb');
const path = require('path');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;
const JWT_SECRET = process.env.JWT_SECRET || 'your-default-jwt-secret-for-development';

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB Connection
const uri = process.env.MONGODB_URI || "mongodb+srv://sravanthigurram955:Srav%4022bce2020@cluster0.7m8nuxs.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0";
const dbName = "nutriflow";
let db;

async function connectToDatabase() {
    if (!uri) {
        console.error("MONGODB_URI not set. Please ensure it's in your .env file or connection string is correct.");
        process.exit(1);
    }
    const client = new MongoClient(uri);
    try {
        await client.connect();
        db = client.db(dbName);
        console.log("Connected to MongoDB successfully");
    } catch (err) {
        console.error("Failed to connect to MongoDB", err);
        process.exit(1);
    }
}

// Data for new users
const initialData = {
    user_details: {
        age: 30, height: '5\'10"', weight: 75, activity_level: 'moderately-active', dietary_restrictions: [],
        goals: { calories: 2200, protein: 120, carbs: 275, fat: 73 },
        preferences: { mealPlanDuration: '7', maxCookingTime: '30', cuisines: [] },
        notifications: { mealReminders: true, workoutReminders: true, expiryAlerts: true, shoppingUpdates: false }
    },
    nutrition: {
        today: { calories: 0, protein: 0, carbs: 0, fat: 0, meals: [] },
        weekly: [
            { day: 'Mon', calories: 0 }, { day: 'Tue', calories: 0 }, { day: 'Wed', calories: 0 },
            { day: 'Thu', calories: 0 }, { day: 'Fri', calories: 0 }, { day: 'Sat', calories: 0 }, { day: 'Sun', calories: 0 }
        ]
    },
    workouts: {
        stats: { total_workouts: 0, total_calories: 0, avg_duration: 0, weekly_goal: 5 },
        recent: []
    },
    recipes: [
        { name: 'Mediterranean Quinoa Bowl', image: 'https://placehold.co/600x400/a7c957/ffffff?text=Quinoa+Bowl', time: 25, servings: 2, calories: 520, protein: 22, rating: 4.8, tags: ['Vegetarian', 'High-Protein'] }
    ]
};


// --- AUTH MIDDLEWARE ---
const authMiddleware = (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ message: 'Authorization token required' });
    }
    const token = authHeader.split(' ')[1];
    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        req.userId = decoded.userId;
        next();
    } catch (error) {
        res.status(401).json({ message: 'Invalid or expired token' });
    }
};

// =============================
// API ROUTES
// =============================
const apiRouter = express.Router();

// --- AUTH ROUTES ---
apiRouter.post('/register', async (req, res) => {
    const { email, password, name } = req.body;
    if (!email || !password || !name) return res.status(400).json({ message: 'All fields are required' });
    
    try {
        const existingUser = await db.collection('users').findOne({ email });
        if (existingUser) return res.status(400).json({ message: 'User already exists' });

        const hashedPassword = await bcrypt.hash(password, 12);
        const result = await db.collection('users').insertOne({ name, email, password: hashedPassword });
        
        const userId = result.insertedId;
        // Seed initial data collections for the new user
        await db.collection('user_details').insertOne({ userId, ...initialData.user_details });
        await db.collection('nutrition').insertOne({ userId, ...initialData.nutrition });
        await db.collection('workouts').insertOne({ userId, ...initialData.workouts });
        if (initialData.recipes.length > 0) {
            await db.collection('recipes').insertMany(initialData.recipes.map(r => ({ ...r, userId })));
        }
        // Create empty collections for inventory and shopping list
        await db.collection('inventory').insertOne({ userId, items: [] });
        await db.collection('shopping').insertOne({ userId, items: [] });
        
        const token = jwt.sign({ userId }, JWT_SECRET, { expiresIn: '24h' });
        res.status(201).json({ token, userId, name });
    } catch (error) {
        console.error("Registration Error:", error);
        res.status(500).json({ message: 'Server error during registration' });
    }
});

apiRouter.post('/login', async (req, res) => {
    const { email, password } = req.body;
    try {
        const user = await db.collection('users').findOne({ email });
        if (!user) return res.status(400).json({ message: 'Invalid credentials' });

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(400).json({ message: 'Invalid credentials' });

        const token = jwt.sign({ userId: user._id }, JWT_SECRET, { expiresIn: '24h' });
        res.json({ token, userId: user._id, name: user.name });
    } catch (error) {
        console.error("Login Error:", error);
        res.status(500).json({ message: 'Server error during login' });
    }
});

// --- PROTECTED DATA ROUTES ---
apiRouter.get('/data', authMiddleware, async (req, res) => {
    try {
        const userId = new ObjectId(req.userId);
        const userAccount = await db.collection('users').findOne({ _id: userId }, { projection: { password: 0 } });
        const userDetails = await db.collection('user_details').findOne({ userId });
        const nutrition = await db.collection('nutrition').findOne({ userId });
        const workouts = await db.collection('workouts').findOne({ userId });
        const recipes = await db.collection('recipes').find({ userId }).toArray();
        const inventory = await db.collection('inventory').find({ userId }).toArray();
        const shopping = await db.collection('shopping').find({ userId }).toArray();

        res.json({ user: { ...userAccount, ...userDetails }, nutrition, workouts, recipes, inventory, shopping });
    } catch (err) {
        console.error("Error fetching data:", err);
        res.status(500).json({ message: 'Failed to fetch data' });
    }
});



// --- GEMINI API ROUTE ---
apiRouter.post('/generate-recipe', authMiddleware, async (req, res) => {
    const { prompt, inventory, user } = req.body;
    
    const inventoryList = inventory.map(item => item.name).join(', ');
    const fullPrompt = `Generate 3 diverse recipes based on the following information.
    Available ingredients: ${inventoryList || 'common pantry items'}.
    Dietary restrictions/preferences: ${user.dietary_restrictions.join(', ')}.
    User's request: "${prompt}".
    For each recipe, provide: name, image (a placeholder URL from placehold.co), time in minutes, servings, calories, protein in grams, difficulty (Easy, Medium, or Hard), rating (1-5), and tags (an array of strings).
    `;

    try {
        let chatHistory = [{ role: "user", parts: [{ text: fullPrompt }] }];
        const payload = { 
            contents: chatHistory,
            generationConfig: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: "ARRAY",
                    items: {
                        type: "OBJECT",
                        properties: {
                            "name": { "type": "STRING" }, "image": { "type": "STRING" }, "time": { "type": "NUMBER" },
                            "servings": { "type": "NUMBER" }, "calories": { "type": "NUMBER" }, "protein": { "type": "NUMBER" },
                            "difficulty": { "type": "STRING" }, "rating": { "type": "NUMBER" }, "tags": { "type": "ARRAY", "items": { "type": "STRING" } }
                        },
                    }
                }
            }
        };
        // **SECURITY IMPROVEMENT**: Use the .env file for the API key
        const apiKey = process.env.GEMINI_API_KEY;
        if (!apiKey) {
            return res.status(500).json({ message: "Gemini API key not found. Please set it in the .env file." });
        }
        const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-05-20:generateContent?key=${apiKey}`;
        
        const apiResponse = await fetch(apiUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        if (!apiResponse.ok) {
            const errorBody = await apiResponse.text();
            throw new Error(`API request failed with status ${apiResponse.status}: ${errorBody}`);
        }

        const result = await apiResponse.json();
        
        if (result.candidates && result.candidates[0].content && result.candidates[0].content.parts[0]) {
            const generatedRecipes = JSON.parse(result.candidates[0].content.parts[0].text);
            const userId = new ObjectId(req.userId);

            // Add userId to each generated recipe and insert into the database
            const recipesToInsert = generatedRecipes.map(recipe => ({
                ...recipe,
                userId: userId,
                createdAt: new Date()
            }));
            
            await db.collection('recipes').insertMany(recipesToInsert);

            // Respond with the newly generated recipes
            res.json(generatedRecipes);

        } else {
            res.status(500).json({ message: 'Could not generate recipes from the model.' });
        }
    } catch (err) {
        console.error("Gemini API error:", err);
        res.status(500).json({ message: `Failed to generate recipes: ${err.message}` });
    }
});

// Use the apiRouter for all /api routes
app.use('/api', apiRouter);

// Serve static files for production
app.use(express.static(path.join(__dirname, 'build')));
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'build', 'index.html'));
});

// Start server
connectToDatabase().then(() => {
    app.listen(PORT, () => {
        console.log(`Server is running on http://localhost:${PORT}`);
    });
});