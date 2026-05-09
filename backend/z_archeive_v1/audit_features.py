import pandas as pd

print("🕵️ Booting up Feature Leakage Auditor...")
# We only need to load the training set for this, which saves RAM!
df = pd.read_csv("backend/ML_Datasets/train_set.csv")

# The 17th column (index 16) is our Target (Sick/Healthy)
target_column = df.columns[16]

print(f"\n📊 Checking which features are secretly the 'Answer Key' for: {target_column}\n")

# Calculate how closely every single column matches the target diagnosis
correlations = df.corr()[target_column].sort_values(ascending=False)

print(correlations)