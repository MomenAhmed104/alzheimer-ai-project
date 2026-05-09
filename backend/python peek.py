import pandas as pd

# Load the file
df = pd.read_csv(r"D:\mumen\neuro_data\participants.tsv", sep=None, engine='python')

print("🔍 --- PEEKING AT THE DATA ---")
print("COLUMNS: ", df.columns.tolist())
print("\nFIRST 5 ROWS:")
print(df.head())