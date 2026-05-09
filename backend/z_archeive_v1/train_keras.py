import pandas as pd
import numpy as np
from tensorflow.keras.models import Sequential
from tensorflow.keras.layers import Dense
from tensorflow.keras.optimizers import Adam

print("🧠 Booting up Keras V2 Medical AI Trainer...")

# --- 1. THE DATA LOADER ---
print("⏳ Loading Datasets into RAM...")

# Load Train Data
train_df = pd.read_csv("ML_Datasets/train_set.csv")
X_train = train_df.iloc[:, :16].values
y_train = train_df.iloc[:, 16].values

# Load Validation Data
val_df = pd.read_csv("ML_Datasets/val_set.csv")
X_val = val_df.iloc[:, :16].values
y_val = val_df.iloc[:, 16].values

# --- 2. THE NEURAL NETWORK ---
# Keras makes this incredibly clean. Just stack the layers!
model = Sequential([
    # Input layer expects 16 features
    Dense(64, activation='relu', input_shape=(16,)),
    Dense(32, activation='relu'),
    # Output layer uses sigmoid to predict 0 (Healthy) or 1 (Sick)
    Dense(1, activation='sigmoid')
])

# Compile the model with binary crossentropy (perfect for two categories)
model.compile(
    optimizer=Adam(learning_rate=0.001),
    loss='binary_crossentropy',
    metrics=['accuracy']
)

# --- 3. THE TRAINING PROCESS ---
epochs = 20

print(f"🚀 Starting Training for {epochs} Epochs...")

# Keras handles the entire training and validation loop automatically
history = model.fit(
    X_train, 
    y_train, 
    validation_data=(X_val, y_val), 
    epochs=epochs, 
    batch_size=64
)

# --- 4. SAVE THE SUPER-BRAIN ---
# .keras is the modern, highly optimized save format
model.save("alzheimer_v2_model.keras")
print("💾 Keras Model V2 saved successfully as alzheimer_v2_model.keras!")
