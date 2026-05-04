from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import pandas as pd
import numpy as np
import io
import json
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
import seaborn as sns
import base64

from ml.preprocessing import handle_missing_values, scale_features, encode_categorical
from ml.linear_regression import LinearRegressionEducational
from ml.metrics import mean_squared_error, mean_absolute_error, r2_score

app = FastAPI(title="Linear Regression API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# In-memory storage for simplicity (not for production use with multiple users)
session_data = {
    "df": None,
    "df_preprocessed": None,
    "model": None,
    "features": None,
    "y_test": None,
    "y_pred": None
}

@app.get("/")
def read_root():
    return {"message": "Welcome to the Linear Regression Learning System API"}

@app.post("/upload")
async def upload_file(file: UploadFile = File(...)):
    if not file.filename.endswith('.csv'):
        raise HTTPException(status_code=400, detail="Only CSV files are allowed.")
    
    contents = await file.read()
    try:
        df = pd.read_csv(io.BytesIO(contents))
        session_data["df"] = df
        session_data["df_preprocessed"] = df.copy()
        
        # Get head, shape, data types
        head = df.head().to_dict(orient="records")
        shape = df.shape
        dtypes = {col: str(dtype) for col, dtype in df.dtypes.items()}
        
        return {
            "head": head,
            "shape": shape,
            "dtypes": dtypes,
            "columns": df.columns.tolist()
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error reading CSV: {str(e)}")

class PreprocessRequest(BaseModel):
    impute_strategy: str = "mean"
    scale_method: str = "standardization"
    target_column: str
    encode: bool = True

@app.post("/preprocess")
async def preprocess_data(req: PreprocessRequest):
    df = session_data["df"]
    if df is None:
        raise HTTPException(status_code=400, detail="No dataset uploaded.")
    
    # 1. Missing Values
    df_clean, imputation_changes = handle_missing_values(df.copy(), strategy=req.impute_strategy)
    
    # 2. Categorical Encoding
    if req.encode:
        df_encoded = encode_categorical(df_clean, target_col=req.target_column)
    else:
        df_encoded = df_clean.copy()
        
    # 3. Scaling
    df_scaled = scale_features(df_encoded, target_col=req.target_column, method=req.scale_method)
    
    session_data["df_preprocessed"] = df_scaled
    
    return {
        "imputation_changes": imputation_changes,
        "head_after": df_scaled.head().to_dict(orient="records"),
        "shape_after": df_scaled.shape,
        "columns_after": df_scaled.columns.tolist()
    }

@app.get("/eda")
async def get_eda(target_column: str):
    df = session_data["df_preprocessed"]
    if df is None:
        raise HTTPException(status_code=400, detail="No preprocessed dataset available.")
    
    if target_column not in df.columns:
        raise HTTPException(status_code=400, detail="Target column not found.")
        
    numeric_df = df.select_dtypes(include=[np.number])
    corr_matrix = numeric_df.corr().fillna(0).to_dict()
    
    # Histograms for all numeric columns (up to 10 bins)
    histograms = {}
    for col in numeric_df.columns:
        counts, bins = np.histogram(numeric_df[col].dropna(), bins=10)
        histograms[col] = {"counts": counts.tolist(), "bins": bins.tolist()}
        
    # Scatter points against target
    scatters = {}
    features = [c for c in numeric_df.columns if c != target_column]
    # Sample down to 200 points for frontend performance
    sample_df = numeric_df.sample(n=min(200, len(numeric_df)))
    for col in features:
        scatters[col] = [{"x": row[col], "y": row[target_column]} for _, row in sample_df.iterrows()]
        
    return {
        "correlation": corr_matrix,
        "histograms": histograms,
        "scatters": scatters
    }

class TrainRequest(BaseModel):
    target_column: str
    features: list[str]
    learning_rate: float = 0.01
    iterations: int = 1000
    test_size: float = 0.2

@app.post("/train")
async def train_model(req: TrainRequest):
    df = session_data["df_preprocessed"]
    if df is None:
        raise HTTPException(status_code=400, detail="No preprocessed dataset.")
        
    X = df[req.features].values
    y = df[req.target_column].values
    
    # Train test split
    split_idx = int(len(X) * (1 - req.test_size))
    # Simple split (not randomized for educational reproducibility, or we can shuffle)
    indices = np.arange(len(X))
    np.random.shuffle(indices)
    X = X[indices]
    y = y[indices]
    
    X_train, X_test = X[:split_idx], X[split_idx:]
    y_train, y_test = y[:split_idx], y[split_idx:]
    
    try:
        model = LinearRegressionEducational(learning_rate=req.learning_rate, n_iterations=req.iterations)
        model.fit(X_train, y_train)
        
        session_data["model"] = model
        session_data["features"] = req.features
        
        # Evaluate
        y_pred = model.predict(X_test)
        
        session_data["y_test"] = y_test.tolist()
        session_data["y_pred"] = y_pred.tolist()
        
        mse = mean_squared_error(y_test, y_pred)
        mae = mean_absolute_error(y_test, y_pred)
        r2 = r2_score(y_test, y_pred)
        
        formula = model.get_formula_string(req.features)
        
        # Return sample data for visualization
        sample_points = [{"x": float(X_test[i][0]), "y": float(y_test[i])} for i in range(min(50, len(X_test)))]
        
        return {
            "metrics": {"MSE": mse, "MAE": mae, "R2": r2},
            "formula": formula,
            "history": model.history,
            "final_weights": model.weights.tolist(),
            "final_bias": float(model.bias),
            "sample_test_points": sample_points
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Training failed: {str(e)}")
    
class PredictRequest(BaseModel):
    feature_values: list[float]

@app.post("/predict")
async def predict(req: PredictRequest):
    model = session_data["model"]
    if model is None:
        raise HTTPException(status_code=400, detail="Model not trained.")
        
    X_new = np.array([req.feature_values])
    y_pred = model.predict(X_new)[0]
    
    # Provide step-by-step math
    terms = [f"({w:.4f} * {x:.4f})" for w, x in zip(model.weights, req.feature_values)]
    math_step = f"{model.bias:.4f} + " + " + ".join(terms)
    
    return {
        "prediction": float(y_pred),
        "math_step": math_step
    }

@app.get("/eda_plot")
async def get_eda_plot(target_column: str):
    df = session_data["df_preprocessed"]
    if df is None:
        raise HTTPException(status_code=400, detail="No dataset.")
    numeric_df = df.select_dtypes(include=[np.number])
    
    # Generate Seaborn Pairplot
    try:
        # Dark theme styling for seaborn/matplotlib
        plt.style.use('dark_background')
        g = sns.pairplot(numeric_df, y_vars=[target_column], x_vars=[c for c in numeric_df.columns if c != target_column], plot_kws={'color': '#3b82f6'})
        g.fig.set_size_inches(12, 4)
        
        buf = io.BytesIO()
        plt.savefig(buf, format='png', bbox_inches='tight', facecolor='#141414')
        buf.seek(0)
        plt.close('all')
        
        img_b64 = base64.b64encode(buf.read()).decode('utf-8')
        return {"image": img_b64}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/train_plot")
async def get_train_plot():
    model = session_data["model"]
    if model is None:
        raise HTTPException(status_code=400, detail="No model trained.")
        
    try:
        plt.style.use('dark_background')
        plt.figure(figsize=(8, 5))
        iterations = [x['iteration'] for x in model.history]
        costs = [x['cost'] for x in model.history]
        
        plt.plot(iterations, costs, color='#8b5cf6', linewidth=2)
        plt.title('Cost Function Convergence')
        plt.xlabel('Iteration')
        plt.ylabel('Cost (MSE)')
        plt.grid(True, linestyle='--', alpha=0.3)
        
        buf = io.BytesIO()
        plt.savefig(buf, format='png', bbox_inches='tight', facecolor='#141414')
        buf.seek(0)
        plt.close('all')
        
        img_b64 = base64.b64encode(buf.read()).decode('utf-8')
        return {"image": img_b64}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/eval_plot")
async def get_eval_plot():
    y_test = session_data.get("y_test")
    y_pred = session_data.get("y_pred")
    
    if y_test is None or y_pred is None:
        raise HTTPException(status_code=400, detail="No model evaluation data available.")
        
    try:
        plt.style.use('dark_background')
        plt.figure(figsize=(8, 6))
        
        # Plotting Predicted vs Actual
        plt.scatter(y_test, y_pred, alpha=0.6, color='#10b981')
        
        # Perfect prediction line
        min_val = min(min(y_test), min(y_pred))
        max_val = max(max(y_test), max(y_pred))
        plt.plot([min_val, max_val], [min_val, max_val], '--', color='#ef4444', label='Perfect Fit')
        
        plt.title('Predicted vs. Actual Values')
        plt.xlabel('Actual Values')
        plt.ylabel('Predicted Values')
        plt.legend()
        plt.grid(True, linestyle='--', alpha=0.3)
        
        buf = io.BytesIO()
        plt.savefig(buf, format='png', bbox_inches='tight', facecolor='#141414')
        buf.seek(0)
        plt.close('all')
        
        img_b64 = base64.b64encode(buf.read()).decode('utf-8')
        return {"image": img_b64}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/demo")
async def load_demo():
    # Create a synthetic advertising dataset
    np.random.seed(42)
    n = 200
    tv = np.random.normal(150, 50, n)
    radio = np.random.normal(30, 10, n)
    newspaper = np.random.normal(20, 10, n)
    sales = 2 + 0.05 * tv + 0.18 * radio + 0.002 * newspaper + np.random.normal(0, 1, n)
    
    df = pd.DataFrame({
        'TV_Budget': tv,
        'Radio_Budget': radio,
        'Newspaper_Budget': newspaper,
        'Sales': sales
    })
    
    session_data["df"] = df
    session_data["df_preprocessed"] = df.copy() # Demo is already clean
    
    return {
        "columns": df.columns.tolist(),
        "shape": df.shape,
        "dtypes": df.dtypes.astype(str).to_dict(),
        "head": df.head(10).to_dict(orient='records'),
        "filename": "demo_advertising_data.csv"
    }

