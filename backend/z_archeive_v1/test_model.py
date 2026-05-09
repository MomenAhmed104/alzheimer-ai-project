import pandas as pd
import numpy as np
from tensorflow.keras.models import load_model
from sklearn.metrics import accuracy_score, recall_score, f1_score, confusion_matrix

print("🩺 Booting up Medical Evaluation Protocol...")

# --- 1. LOAD THE FINAL EXAM DATA ---
print("📂 Loading Test Set (Data the AI has never seen before)...")
test_df = pd.read_csv("ML_Datasets/test_set.csv")

# X = The 16 brainwave features
X_test = test_df.iloc[:, :16].values
# y = The actual truth (1 = Sick, 0 = Healthy)
y_true = test_df.iloc[:, 16].values

# --- 2. WAKE UP THE V2 BRAIN ---
print("🧠 Waking up the trained Keras model...")
model = load_model("alzheimer_v2_model.keras")

# --- 3. TAKE THE TEST ---
print("⏳ AI is making predictions...")
# The model outputs probabilities (e.g., 0.85 means 85% sure they are sick)
probabilities = model.predict(X_test, verbose=0)

# We need to turn those probabilities into strict 1s and 0s
# If it's over 50% sure, we say 1 (Sick). Otherwise, 0 (Healthy).
y_pred = np.round(probabilities).flatten()

# --- 4. GRADE THE EXAM ---
accuracy = accuracy_score(y_true, y_pred)
recall = recall_score(y_true, y_pred)
f1 = f1_score(y_true, y_pred)

# Let's also look at the Confusion Matrix to see exact false positives/negatives
cm = confusion_matrix(y_true, y_pred)
true_negatives = cm[0][0]
false_positives = cm[0][1] # Cried wolf
false_negatives = cm[1][0] # Sent a sick patient home (The worst one)
true_positives = cm[1][1]

# --- 5. PRINT THE REPORT ---
print("\n" + "="*40)
print("🏆 FINAL MEDICAL AI REPORT CARD 🏆")
print("="*40)
print(f"✅ Accuracy:  {accuracy * 100:.2f}% (Total correct guesses)")
print(f"🚨 Recall:    {recall * 100:.2f}% (How many sick patients it caught)")
print(f"⚖️ F1-Score:  {f1 * 100:.2f}% (Overall balance and reliability)")
print("-" * 40)
print("🩺 CONFUSION MATRIX (Patient Outcomes):")
print(f"   Correctly diagnosed as Healthy: {true_negatives}")
print(f"   Correctly diagnosed as Sick:    {true_positives}")
print(f"   False Alarms (Healthy but scared): {false_positives}")
print(f"   FATAL ERRORS (Sick but sent home): {false_negatives}")
print("="*40)