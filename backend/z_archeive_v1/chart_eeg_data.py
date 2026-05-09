import numpy as np
import matplotlib.pyplot as plt
import seaborn as sns

# Set up the styling to look like a professional data science report
sns.set_theme(style="whitegrid")

print("📊 Loading Golden Dataset for Visualization...")
X = np.load("X_clinical.npy")
y = np.load("y_clinical.npy")

# Our channel list (Cz is at index 9)
CHANNELS = ['Fp1', 'Fp2', 'F7', 'F3', 'Fz', 'F4', 'F8', 'T3', 'C3', 'Cz', 'C4', 'T4', 'T5', 'P3', 'Pz', 'P4', 'T6', 'O1', 'O2']
SENSOR_INDEX = 9 # Let's look at Cz (top of the head)

# 1. Find the first Healthy (0) and Alzheimer's (1) samples
healthy_idx = np.where(y == 0)[0][0]
alzheimers_idx = np.where(y == 1)[0][0]

# 2. Extract the exact 2-second window (1000 rows) for the Cz sensor
healthy_wave = X[healthy_idx, :, SENSOR_INDEX]
alzheimers_wave = X[alzheimers_idx, :, SENSOR_INDEX]

# Create a time axis (1000 samples at 500Hz = 2 seconds)
time_axis = np.linspace(0, 2, 1000)

print(f"📈 Plotting Sensor: {CHANNELS[SENSOR_INDEX]}")

# 3. Create the Charts
fig, axes = plt.subplots(2, 1, figsize=(12, 8), sharey=True)
fig.suptitle(f'Clinical EEG Comparison - 2 Second Window (Sensor: {CHANNELS[SENSOR_INDEX]})', fontsize=16)

# Top Chart: Healthy
axes[0].plot(time_axis, healthy_wave, color='#2ecc71', linewidth=1.5)
axes[0].set_title('Healthy Control (CN) - Notice the faster rhythm', fontsize=12)
axes[0].set_ylabel('Microvolts (µV)')

# Bottom Chart: Alzheimer's
axes[1].plot(time_axis, alzheimers_wave, color='#e74c3c', linewidth=1.5)
axes[1].set_title('Alzheimer\'s Patient (AD) - Notice the "slowing" of the wave', fontsize=12)
axes[1].set_xlabel('Time (Seconds)')
axes[1].set_ylabel('Microvolts (µV)')

plt.tight_layout()

# Save the chart as an image file in your folder!
plt.savefig('EEG_Comparison_Chart.png', dpi=300)
print("✅ Saved chart as 'EEG_Comparison_Chart.png'. Open it in your folder!")

# Show it on the screen
plt.show()