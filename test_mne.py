import mne
import pandas as pd

print("🔍 Booting up Medical File Translator...")

# Put the path to ONE patient's .set file here
file_path = r"D:\mumen\neuro_data\sub-063\eeg\sub-063_task-eyesclosed_eeg.set"

# 1. Load the raw medical file
raw = mne.io.read_raw_eeglab(file_path, preload=True)

# 2. Print the Channel Names (The sensors)
print("\n📡 SENSORS FOUND:")
print(raw.ch_names)

# 3. Translate it back to the CSV format you are used to!
df = raw.to_data_frame()

print("\n📊 FIRST 5 ROWS OF BRAINWAVES (Pandas DataFrame):")
print(df.head())