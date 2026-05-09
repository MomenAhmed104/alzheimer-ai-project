import torch
import torch.nn as nn
import torch.nn.functional as F
import torch.optim as optim
import numpy as np
from torch.utils.data import TensorDataset, DataLoader
from sklearn.model_selection import train_test_split

print("🚀 --- INITIALIZING DEEP ST-GCN AI ENGINE ---")

# ==========================================
# 1. HARDWARE DETECTION
# ==========================================
device = torch.device('cuda' if torch.cuda.is_available() else 'cpu')
print(f"💻 Compute Device Selected: {device}")

# ==========================================
# 2. LOAD & NORMALIZE DATA
# ==========================================
print("📂 Loading 3D Temporal and Spatial Data...")
X_temp = np.load("X_temporal_2class.npy") 
A_spat = np.load("A_spatial_2class.npy")  
y_labels = np.load("y_labels_2class.npy") 

X_tensor = torch.tensor(X_temp, dtype=torch.float32)
A_tensor = torch.tensor(A_spat, dtype=torch.float32)
y_tensor = torch.tensor(y_labels, dtype=torch.long)

print("⚖️ Normalizing EEG Voltages (Z-Score Scaling)...")
X_tensor = (X_tensor - X_tensor.mean(dim=-1, keepdim=True)) / (X_tensor.std(dim=-1, keepdim=True) + 1e-8)

X_train, X_test, A_train, A_test, y_train, y_test = train_test_split(
    X_tensor, A_tensor, y_tensor, test_size=0.2, random_state=42
)

train_dataset = TensorDataset(X_train, A_train, y_train)
test_dataset = TensorDataset(X_test, A_test, y_test)

train_loader = DataLoader(train_dataset, batch_size=32, shuffle=True)
test_loader = DataLoader(test_dataset, batch_size=32, shuffle=False)

# ==========================================
# 3. THE DEEP 19-NODE NEURAL NETWORK
# ==========================================
class ST_GCN(nn.Module):
    def __init__(self, num_nodes=19, num_classes=2):
        super().__init__()
        
        # Layer 1: Captures fast waves (high frequency)
        self.conv1d_1 = nn.Conv1d(in_channels=num_nodes, out_channels=32, kernel_size=15, stride=2)
        self.bn1 = nn.BatchNorm1d(32) 
        
        # Layer 2: Captures slow rhythms (low frequency)
        self.conv1d_2 = nn.Conv1d(in_channels=32, out_channels=64, kernel_size=7, stride=2)
        self.bn2 = nn.BatchNorm1d(64)
        
        self.pool = nn.AdaptiveAvgPool1d(10) 
        
        # Brain Classifier
        self.fc1 = nn.Linear(64 * 10, 128)
        self.dropout = nn.Dropout(0.5) # Increased dropout to prevent memorization
        self.fc2 = nn.Linear(128, num_classes)

    def forward(self, x, a):
        # The Spatial Graph
        x_spatial = torch.bmm(a, x) 
        
        # Temporal Block 1
        x_temp = F.relu(self.bn1(self.conv1d_1(x_spatial)))
        
        # Temporal Block 2
        x_temp = F.relu(self.bn2(self.conv1d_2(x_temp)))
        
        x_temp = self.pool(x_temp)
        x_flat = torch.flatten(x_temp, 1)
        x_flat = F.relu(self.fc1(x_flat))
        x_flat = self.dropout(x_flat)
        return self.fc2(x_flat)

# ==========================================
# 4. THE FORCED TRAINING ENGINE
# ==========================================
model = ST_GCN().to(device)

# --- THE PENALTY CALCULATOR ---
print("⚖️ Calculating Class Imbalance Penalties...")
class_counts = torch.bincount(y_train)
total_samples = len(y_train)
# If Healthy is rare, its weight goes up. If AD is common, its weight goes down.
class_weights = total_samples / (2.0 * class_counts.float()) 
print(f"Weights Applied -> Healthy: {class_weights[0]:.2f}, AD: {class_weights[1]:.2f}")

# Feed the penalty weights into the Loss function
criterion = nn.CrossEntropyLoss(weight=class_weights.to(device))
optimizer = optim.Adam(model.parameters(), lr=0.0005)

epochs = 15

print("\n🔥 COMMENCING DEEP ST-GCN TRAINING LOOP...")
for epoch in range(epochs):
    model.train()
    running_loss = 0.0
    correct = 0
    total = 0
    
    for batch_X, batch_A, batch_y in train_loader:
        batch_X, batch_A, batch_y = batch_X.to(device), batch_A.to(device), batch_y.to(device)
        
        optimizer.zero_grad()
        
        outputs = model(batch_X, batch_A)
        loss = criterion(outputs, batch_y)
        
        loss.backward()
        optimizer.step()
        
        running_loss += loss.item()
        
        _, predicted = torch.max(outputs.data, 1)
        total += batch_y.size(0)
        correct += (predicted == batch_y).sum().item()
        
    epoch_acc = 100 * correct / total
    print(f"Epoch [{epoch+1}/{epochs}] - Loss: {running_loss/len(train_loader):.4f} - Accuracy: {epoch_acc:.2f}%")

print("\n💾 Saving Clinical Model as 'OpenNeuro_STGCN_2Class.pth'...")
torch.save(model.state_dict(), "OpenNeuro_STGCN_2Class.pth")
print("✅ PIPELINE COMPLETE.")