"""
=============================================================================
AI-Based Insurance Claim Fraud Detection System
=============================================================================
Dataset    : fraud_oracle.csv  (15,420 records, 33 features)
Target     : FraudFound_P  (1 = Fraud, 0 = Not Fraud)
Models     : Logistic Regression, Decision Tree, Random Forest, XGBoost
Techniques : SMOTE (class balancing), StandardScaler, Label Encoding,
             Cross-Validation, Feature Importance, Pickle Model Saving
Author     : AI Lab Project – 6th Semester
=============================================================================
"""

# ─────────────────────────────────────────────────────────────────────────────
# SECTION 1 – IMPORTS
# ─────────────────────────────────────────────────────────────────────────────
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
import pickle
import warnings
warnings.filterwarnings('ignore')
import antigravity

# Scikit-learn – preprocessing & models
from sklearn.model_selection import train_test_split, cross_val_score, StratifiedKFold
from sklearn.preprocessing import LabelEncoder, StandardScaler
from sklearn.linear_model import LogisticRegression
from sklearn.tree import DecisionTreeClassifier
from sklearn.ensemble import RandomForestClassifier, IsolationForest
from sklearn.metrics import (accuracy_score, precision_score, recall_score,
                             f1_score, confusion_matrix, classification_report)

# SMOTE – handle class imbalance  (pip install imbalanced-learn)
from imblearn.over_sampling import SMOTE

# XGBoost                         (pip install xgboost)
from xgboost import XGBClassifier


# ─────────────────────────────────────────────────────────────────────────────
# SECTION 2 – LOAD DATASET
# ─────────────────────────────────────────────────────────────────────────────
print("=" * 65)
print("  AI-Based Insurance Claim Fraud Detection System")
print("=" * 65)

df = pd.read_csv("fraud_oracle.csv")

print(f"\n[INFO] Dataset loaded: {df.shape[0]} rows × {df.shape[1]} columns")
print("\n--- First 5 rows ---")
print(df.head())

print("\n--- Column data types ---")
print(df.dtypes)

print(f"\n--- Target variable distribution ---")
print(df['FraudFound_P'].value_counts())
print(f"\n  Non-Fraud (0): {(df['FraudFound_P']==0).sum()}")
print(f"  Fraud     (1): {(df['FraudFound_P']==1).sum()}")
print(f"  Fraud %       : {df['FraudFound_P'].mean()*100:.2f}%")


# ─────────────────────────────────────────────────────────────────────────────
# SECTION 3 – DATA PREPROCESSING
# ─────────────────────────────────────────────────────────────────────────────
print("\n\n[STEP 3]  Data Preprocessing")
print("-" * 40)

# 3a. Drop columns not useful for prediction
drop_cols = ['PolicyNumber', 'RepNumber']     # IDs – not predictive features
df.drop(columns=drop_cols, inplace=True)
print(f"[3a] Dropped ID columns: {drop_cols}")

# 3b. Missing values
print(f"[3b] Missing values before cleaning: {df.isnull().sum().sum()}")
# Fill numerical NaN with median, categorical NaN with mode
for col in df.columns:
    if df[col].isnull().sum() > 0:
        if df[col].dtype == 'object':
            df[col].fillna(df[col].mode()[0], inplace=True)
        else:
            df[col].fillna(df[col].median(), inplace=True)
print(f"[3b] Missing values after  cleaning: {df.isnull().sum().sum()}")

# 3c. Encode categorical columns with LabelEncoder
print("[3c] Encoding categorical columns …")
label_encoders = {}
categorical_cols = df.select_dtypes(include='object').columns.tolist()
print(f"     Categorical columns: {categorical_cols}")

for col in categorical_cols:
    le = LabelEncoder()
    df[col] = le.fit_transform(df[col])
    label_encoders[col] = le          # store encoder for later use in prediction

print(f"     {len(categorical_cols)} columns encoded.")

# 3d. Separate features (X) and target (y)
X = df.drop('FraudFound_P', axis=1)
y = df['FraudFound_P']
print(f"\n[3d] Features shape : {X.shape}")
print(f"     Target   shape : {y.shape}")

# 3e. Train-Test Split (80 / 20)
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42, stratify=y
)
print(f"\n[3e] Train set: {X_train.shape}  |  Test set: {X_test.shape}")

# 3f. Feature scaling with StandardScaler
scaler = StandardScaler()
X_train_scaled = scaler.fit_transform(X_train)
X_test_scaled  = scaler.transform(X_test)
print("[3f] Feature scaling done (StandardScaler).")

# 3g. Handle class imbalance with SMOTE
print(f"\n[3g] Class distribution BEFORE SMOTE:")
print(f"     Not Fraud (0): {(y_train==0).sum()}")
print(f"     Fraud     (1): {(y_train==1).sum()}")

smote = SMOTE(random_state=42)
X_train_sm, y_train_sm = smote.fit_resample(X_train_scaled, y_train)

print(f"\n[3g] Class distribution AFTER SMOTE:")
print(f"     Not Fraud (0): {(y_train_sm==0).sum()}")
print(f"     Fraud     (1): {(y_train_sm==1).sum()}")


# ─────────────────────────────────────────────────────────────────────────────
# SECTION 4 – DATA VISUALIZATION
# ─────────────────────────────────────────────────────────────────────────────
print("\n\n[STEP 4]  Data Visualization")
print("-" * 40)

fig, axes = plt.subplots(2, 2, figsize=(14, 10))
fig.suptitle("Insurance Fraud Data – Exploratory Analysis", fontsize=16, fontweight='bold')

# ── Graph 1: Fraud vs Non-Fraud (bar chart) ──────────────────────────────────
ax1 = axes[0, 0]
fraud_counts = y.value_counts()
bars = ax1.bar(['Not Fraud (0)', 'Fraud (1)'], fraud_counts.values,
               color=['steelblue', 'tomato'], edgecolor='black', width=0.5)
for bar, val in zip(bars, fraud_counts.values):
    ax1.text(bar.get_x() + bar.get_width()/2, bar.get_height() + 100,
             str(val), ha='center', fontweight='bold', fontsize=12)
ax1.set_title("Fraud vs Non-Fraud Distribution", fontweight='bold')
ax1.set_ylabel("Number of Claims")
ax1.set_ylim(0, max(fraud_counts.values) * 1.15)

# ── Graph 2: Age Distribution by Fraud Status ────────────────────────────────
ax2 = axes[0, 1]
fraud_ages     = df[df['FraudFound_P'] == 1]['Age']
no_fraud_ages  = df[df['FraudFound_P'] == 0]['Age']
ax2.hist(no_fraud_ages, bins=20, alpha=0.7, color='steelblue', label='Not Fraud', edgecolor='black')
ax2.hist(fraud_ages,    bins=20, alpha=0.7, color='tomato',    label='Fraud',     edgecolor='black')
ax2.set_title("Age Distribution by Fraud Status", fontweight='bold')
ax2.set_xlabel("Age")
ax2.set_ylabel("Frequency")
ax2.legend()

# ── Graph 3: Deductible Amount by Fraud Status ───────────────────────────────
ax3 = axes[1, 0]
deductible_fraud    = df[df['FraudFound_P'] == 1]['Deductible']
deductible_no_fraud = df[df['FraudFound_P'] == 0]['Deductible']
ax3.hist(deductible_no_fraud, bins=15, alpha=0.7, color='steelblue', label='Not Fraud', edgecolor='black')
ax3.hist(deductible_fraud,    bins=15, alpha=0.7, color='tomato',    label='Fraud',     edgecolor='black')
ax3.set_title("Deductible Distribution by Fraud Status", fontweight='bold')
ax3.set_xlabel("Deductible Amount ($)")
ax3.set_ylabel("Frequency")
ax3.legend()

# ── Graph 4: SMOTE – Class Balance Before vs After ───────────────────────────
ax4 = axes[1, 1]
before_counts = [int((y_train==0).sum()), int((y_train==1).sum())]
after_counts  = [int((y_train_sm==0).sum()), int((y_train_sm==1).sum())]
x_pos = np.arange(2)
width = 0.35
bars1 = ax4.bar(x_pos - width/2, before_counts, width, label='Before SMOTE', color='steelblue', edgecolor='black')
bars2 = ax4.bar(x_pos + width/2, after_counts,  width, label='After SMOTE',  color='tomato',   edgecolor='black')
ax4.set_title("Class Distribution Before vs After SMOTE", fontweight='bold')
ax4.set_ylabel("Count")
ax4.set_xticks(x_pos)
ax4.set_xticklabels(['Not Fraud (0)', 'Fraud (1)'])
ax4.legend()
for bar in list(bars1) + list(bars2):
    ax4.text(bar.get_x() + bar.get_width()/2, bar.get_height() + 50,
             str(int(bar.get_height())), ha='center', fontsize=9, fontweight='bold')

plt.tight_layout()
plt.savefig("fraud_eda.png", dpi=150, bbox_inches='tight')
plt.show()
print("[DONE] Saved: fraud_eda.png")

# ── Correlation Heatmap ──────────────────────────────────────────────────────
print("[INFO] Generating correlation heatmap …")
plt.figure(figsize=(16, 12))
corr = df.corr()
im = plt.imshow(corr, cmap='coolwarm', aspect='auto', vmin=-1, vmax=1)
plt.colorbar(im, label='Correlation Coefficient')
plt.xticks(range(len(corr.columns)), corr.columns, rotation=90, fontsize=8)
plt.yticks(range(len(corr.columns)), corr.columns, fontsize=8)
plt.title("Feature Correlation Heatmap", fontsize=14, fontweight='bold', pad=20)
plt.tight_layout()
plt.savefig("fraud_correlation.png", dpi=150, bbox_inches='tight')
plt.show()
print("[DONE] Saved: fraud_correlation.png")


# ─────────────────────────────────────────────────────────────────────────────
# SECTION 5 – MODEL DEVELOPMENT
# ─────────────────────────────────────────────────────────────────────────────
print("\n\n[STEP 5]  Model Development & Training")
print("-" * 40)

# ── Helper function: evaluate and display metrics ────────────────────────────
def evaluate_model(name, model, X_tr, y_tr, X_te, y_te):
    """Train model and return evaluation metrics dict."""
    model.fit(X_tr, y_tr)
    y_pred = model.predict(X_te)

    acc  = accuracy_score(y_te, y_pred)
    prec = precision_score(y_te, y_pred, zero_division=0)
    rec  = recall_score(y_te, y_pred, zero_division=0)
    f1   = f1_score(y_te, y_pred, zero_division=0)
    cm   = confusion_matrix(y_te, y_pred)

    print(f"\n{'='*50}")
    print(f"  {name}")
    print(f"{'='*50}")
    print(f"  Accuracy  : {acc:.4f}")
    print(f"  Precision : {prec:.4f}")
    print(f"  Recall    : {rec:.4f}")
    print(f"  F1-Score  : {f1:.4f}")
    print(f"\n  Confusion Matrix:\n{cm}")
    print(f"\n  Classification Report:\n{classification_report(y_te, y_pred)}")

    return {
        'Model': name, 'Accuracy': acc, 'Precision': prec,
        'Recall': rec, 'F1-Score': f1, 'trained_model': model, 'cm': cm
    }


# ── 5a. Logistic Regression ──────────────────────────────────────────────────
lr_model  = LogisticRegression(max_iter=1000, random_state=42)
lr_result = evaluate_model("Logistic Regression", lr_model,
                            X_train_sm, y_train_sm, X_test_scaled, y_test)

# ── 5b. Decision Tree ────────────────────────────────────────────────────────
dt_model  = DecisionTreeClassifier(max_depth=10, random_state=42)
dt_result = evaluate_model("Decision Tree", dt_model,
                            X_train_sm, y_train_sm, X_test_scaled, y_test)

# ── 5c. Random Forest (main model) ──────────────────────────────────────────
rf_model  = RandomForestClassifier(n_estimators=100, max_depth=12,
                                   random_state=42, n_jobs=-1)
rf_result = evaluate_model("Random Forest", rf_model,
                            X_train_sm, y_train_sm, X_test_scaled, y_test)

# ── 5d. XGBoost ──────────────────────────────────────────────────────────────
xgb_model  = XGBClassifier(n_estimators=200, max_depth=6, learning_rate=0.1,
                            use_label_encoder=False, eval_metric='logloss',
                            random_state=42)
xgb_result = evaluate_model("XGBoost", xgb_model,
                             X_train_sm, y_train_sm, X_test_scaled, y_test)

# ── 5e. Isolation Forest (Anomaly Detection – bonus) ─────────────────────────
print("\n\n[INFO] Isolation Forest (Anomaly Detection) …")
iso_forest = IsolationForest(contamination=0.06, random_state=42)
iso_forest.fit(X_train_scaled)
iso_preds = iso_forest.predict(X_test_scaled)
iso_preds = np.where(iso_preds == -1, 1, 0)   # -1 = anomaly → fraud
iso_acc   = accuracy_score(y_test, iso_preds)
print(f"  Isolation Forest Accuracy : {iso_acc:.4f}")
print(f"  (Note: Isolation Forest is unsupervised – no labels during training)")


# ─────────────────────────────────────────────────────────────────────────────
# SECTION 6 – MODEL COMPARISON TABLE
# ─────────────────────────────────────────────────────────────────────────────
print("\n\n[STEP 6]  Model Comparison Summary")
print("-" * 65)

results = [lr_result, dt_result, rf_result, xgb_result]
comparison_df = pd.DataFrame([
    {k: v for k, v in r.items() if k not in ('trained_model', 'cm')}
    for r in results
])
comparison_df = comparison_df.set_index('Model').round(4)
print(comparison_df.to_string())

best_model_name = comparison_df['F1-Score'].idxmax()
best_model      = next(r['trained_model'] for r in results if r['Model'] == best_model_name)
print(f"\n  ✅  Best Model (highest F1-Score): {best_model_name}")


# ─────────────────────────────────────────────────────────────────────────────
# SECTION 7 – OVERFITTING CHECK (Cross-Validation)
# ─────────────────────────────────────────────────────────────────────────────
print("\n\n[STEP 7]  Cross-Validation (5-Fold StratifiedKFold)")
print("-" * 50)

cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
# Use original training set (before SMOTE) for CV to avoid data leakage
for clf, name in [(lr_model, "Logistic Regression"),
                  (dt_model, "Decision Tree"),
                  (rf_model, "Random Forest"),
                  (xgb_model, "XGBoost")]:
    scores = cross_val_score(clf, X_train_scaled, y_train, cv=cv,
                             scoring='f1', n_jobs=-1)
    print(f"  {name:<25}  CV F1: {scores.mean():.4f} ± {scores.std():.4f}")


# ─────────────────────────────────────────────────────────────────────────────
# SECTION 8 – VISUALIZATION: Confusion Matrices & Feature Importance
# ─────────────────────────────────────────────────────────────────────────────
print("\n\n[STEP 8]  Plotting Confusion Matrices & Feature Importance …")

# Confusion Matrices (2x2 grid)
fig, axes = plt.subplots(1, 4, figsize=(18, 4))
model_results = [lr_result, dt_result, rf_result, xgb_result]
for ax, res in zip(axes, model_results):
    cm = res['cm']
    im = ax.imshow(cm, interpolation='nearest', cmap='Blues')
    ax.set_title(res['Model'], fontweight='bold', fontsize=10)
    ax.set_xlabel("Predicted"); ax.set_ylabel("Actual")
    ax.set_xticks([0,1]); ax.set_yticks([0,1])
    ax.set_xticklabels(['No Fraud','Fraud']); ax.set_yticklabels(['No Fraud','Fraud'])
    for i in range(2):
        for j in range(2):
            ax.text(j, i, str(cm[i,j]), ha='center', va='center',
                    fontsize=14, fontweight='bold',
                    color='white' if cm[i,j] > cm.max()/2 else 'black')

plt.suptitle("Confusion Matrices – All Models", fontsize=14, fontweight='bold')
plt.tight_layout()
plt.savefig("fraud_confusion_matrices.png", dpi=150, bbox_inches='tight')
plt.show()
print("[DONE] Saved: fraud_confusion_matrices.png")

# Feature Importance – Random Forest
feature_importances = pd.Series(rf_model.feature_importances_, index=X.columns)
top_features = feature_importances.sort_values(ascending=False).head(15)

plt.figure(figsize=(10, 6))
colors = ['tomato' if i < 5 else 'steelblue' for i in range(len(top_features))]
plt.barh(top_features.index[::-1], top_features.values[::-1], color=colors[::-1], edgecolor='black')
plt.title("Top 15 Feature Importances – Random Forest", fontweight='bold', fontsize=13)
plt.xlabel("Importance Score")
plt.tight_layout()
plt.savefig("fraud_feature_importance.png", dpi=150, bbox_inches='tight')
plt.show()
print("[DONE] Saved: fraud_feature_importance.png")

# Model Comparison Bar Chart
fig, ax = plt.subplots(figsize=(10, 5))
metrics = ['Accuracy', 'Precision', 'Recall', 'F1-Score']
model_names = comparison_df.index.tolist()
x = np.arange(len(metrics))
bar_width = 0.18
palette = ['steelblue', 'tomato', 'seagreen', 'darkorange']
for i, (mname, color) in enumerate(zip(model_names, palette)):
    vals = [comparison_df.loc[mname, m] for m in metrics]
    ax.bar(x + i * bar_width, vals, bar_width, label=mname, color=color, edgecolor='black')
ax.set_xticks(x + bar_width * 1.5)
ax.set_xticklabels(metrics)
ax.set_ylim(0, 1.1)
ax.set_ylabel("Score")
ax.set_title("Model Performance Comparison", fontweight='bold', fontsize=13)
ax.legend(loc='lower right')
plt.tight_layout()
plt.savefig("fraud_model_comparison.png", dpi=150, bbox_inches='tight')
plt.show()
print("[DONE] Saved: fraud_model_comparison.png")


# ─────────────────────────────────────────────────────────────────────────────
# SECTION 9 – FINAL PREDICTION SYSTEM
# ─────────────────────────────────────────────────────────────────────────────
print("\n\n[STEP 9]  Final Prediction System")
print("=" * 55)

# Use the best model (XGBoost / Random Forest) for live prediction
final_model = xgb_result['trained_model']   # swap to rf_result if preferred

def predict_fraud(sample_dict, feature_order, encoders, sc, model):
    """
    Predict whether a single insurance claim is fraudulent.

    Parameters
    ----------
    sample_dict   : dict   – raw input values (same column names as training data)
    feature_order : list   – column order used during training
    encoders      : dict   – fitted LabelEncoders per categorical column
    sc            : object – fitted StandardScaler
    model         : object – trained classifier

    Returns
    -------
    label       : str   – 'FRAUD' or 'NOT FRAUD'
    probability : float – probability of fraud
    """
    sample_df = pd.DataFrame([sample_dict])

    # Encode categorical columns
    for col, le in encoders.items():
        if col in sample_df.columns:
            # Handle unseen labels gracefully
            sample_df[col] = sample_df[col].apply(
                lambda x: le.transform([x])[0] if x in le.classes_ else -1
            )

    # Reorder to match training feature order
    sample_df = sample_df[feature_order]

    # Scale
    sample_scaled = sc.transform(sample_df)

    # Predict
    pred  = model.predict(sample_scaled)[0]
    proba = model.predict_proba(sample_scaled)[0][1]

    return ('FRAUD' if pred == 1 else 'NOT FRAUD'), round(float(proba), 4)


# ── Sample claim input ───────────────────────────────────────────────────────
sample_claim = {
    'Month'               : 'Dec',
    'WeekOfMonth'         : 5,
    'DayOfWeek'           : 'Wednesday',
    'Make'                : 'Honda',
    'AccidentArea'        : 'Urban',
    'DayOfWeekClaimed'    : 'Monday',
    'MonthClaimed'        : 'Jan',
    'WeekOfMonthClaimed'  : 1,
    'Sex'                 : 'Male',
    'MaritalStatus'       : 'Single',
    'Age'                 : 35,
    'Fault'               : 'Policy Holder',
    'PolicyType'          : 'Sport - Collision',
    'VehicleCategory'     : 'Sport',
    'VehiclePrice'        : 'more than 69000',
    'Deductible'          : 400,
    'DriverRating'        : 1,
    'Days_Policy_Accident': '15 to 30',
    'Days_Policy_Claim'   : '15 to 30',
    'PastNumberOfClaims'  : 'none',
    'AgeOfVehicle'        : '3 years',
    'AgeOfPolicyHolder'   : '26 to 30',
    'PoliceReportFiled'   : 'No',
    'WitnessPresent'      : 'No',
    'AgentType'           : 'External',
    'NumberOfSuppliments' : 'none',
    'AddressChange_Claim' : 'no change',
    'NumberOfCars'        : '3 to 4',
    'Year'                : 1994,
    'BasePolicy'          : 'Liability',
}

feature_order = X.columns.tolist()
label, prob = predict_fraud(sample_claim, feature_order, label_encoders, scaler, final_model)

print(f"\n  📋  Sample Claim Input:")
for k, v in sample_claim.items():
    print(f"       {k:<30} : {v}")
print(f"\n  🔍  Prediction  : {label}")
print(f"  📊  Fraud Probability : {prob * 100:.2f}%")
print(f"\n  {'⚠️  HIGH RISK – FLAG FOR INVESTIGATION' if label == 'FRAUD' else '✅  LOW RISK – LIKELY LEGITIMATE'}")


# ─────────────────────────────────────────────────────────────────────────────
# SECTION 10 – SAVE & LOAD MODEL WITH PICKLE
# ─────────────────────────────────────────────────────────────────────────────
print("\n\n[STEP 10]  Saving Model with Pickle")
print("-" * 40)

# Save model, scaler, and encoders together in one bundle
model_bundle = {
    'model'          : final_model,
    'scaler'         : scaler,
    'label_encoders' : label_encoders,
    'feature_order'  : feature_order,
}

with open("fraud_model.pkl", "wb") as f:
    pickle.dump(model_bundle, f)
print("[SAVED]  fraud_model.pkl")

# ── How to load the model later ──────────────────────────────────────────────
print("\n[INFO]  To load and reuse the model later, run:")
print("""
    import pickle

    with open("fraud_model.pkl", "rb") as f:
        bundle = pickle.load(f)

    model          = bundle['model']
    scaler         = bundle['scaler']
    label_encoders = bundle['label_encoders']
    feature_order  = bundle['feature_order']

    # Then call predict_fraud(sample_claim, feature_order, label_encoders, scaler, model)
""")

# Quick verification: reload and predict
with open("fraud_model.pkl", "rb") as f:
    loaded_bundle = pickle.load(f)

loaded_model   = loaded_bundle['model']
loaded_scaler  = loaded_bundle['scaler']
loaded_encs    = loaded_bundle['label_encoders']
loaded_order   = loaded_bundle['feature_order']

label2, prob2 = predict_fraud(sample_claim, loaded_order, loaded_encs, loaded_scaler, loaded_model)
print(f"\n[VERIFY] Loaded model prediction : {label2}  (prob={prob2})")
print("\n" + "=" * 65)
print("  ✅  All steps completed successfully!")
print("=" * 65)
